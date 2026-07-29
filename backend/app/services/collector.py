import platform
import socket
import time

import psutil

from app.schemas.common import ActionResult
from app.schemas.process import ProcessConnection, ProcessDetail, ProcessPortRow
from app.services import audit, ports

_PROTECTED_PIDS = {0, 4} if platform.system() == "Windows" else {0, 1}

_TCP_STATUS_MAP = {
    "LISTEN": "listening",
    "ESTABLISHED": "established",
    "TIME_WAIT": "closed",
    "CLOSE_WAIT": "closed",
    "CLOSING": "closed",
    "FIN_WAIT1": "closed",
    "FIN_WAIT2": "closed",
    "LAST_ACK": "closed",
    "CLOSE": "closed",
    "SYN_SENT": "unknown",
    "SYN_RECV": "unknown",
    "NONE": "unknown",
}


def _row_status(protocol: str, raw_status: str) -> str:
    if protocol == "udp":
        return "listening" if raw_status in ("NONE", "") else "unknown"
    return _TCP_STATUS_MAP.get(raw_status, "unknown")


class Collector:
    """Singleton wrapper around psutil so Process objects (and therefore
    cpu_percent() deltas) persist across polls instead of resetting every request."""

    def __init__(self) -> None:
        self._process_cache: dict[int, psutil.Process] = {}

    def _sync_process_cache(self) -> None:
        current_pids: set[int] = set()
        for proc in psutil.process_iter():
            current_pids.add(proc.pid)
            if proc.pid not in self._process_cache:
                self._process_cache[proc.pid] = proc
                try:
                    proc.cpu_percent(None)  # prime the internal delta timer
                except (psutil.NoSuchProcess, psutil.AccessDenied):
                    pass
        for pid in list(self._process_cache):
            if pid not in current_pids:
                del self._process_cache[pid]

    def _snapshot_connections(self):
        try:
            return psutil.net_connections(kind="inet"), False
        except (psutil.AccessDenied, PermissionError):
            pass
        conns = []
        for proc in psutil.process_iter():
            try:
                conns.extend(proc.net_connections(kind="inet"))
            except (psutil.AccessDenied, psutil.NoSuchProcess):
                continue
        return conns, True

    def get_processes(self) -> tuple[list[ProcessPortRow], bool]:
        self._sync_process_cache()
        conns, limited = self._snapshot_connections()
        now = time.time()
        rows: list[ProcessPortRow] = []
        for idx, c in enumerate(conns):
            pid = c.pid
            proc = self._process_cache.get(pid) if pid else None
            name = user = None
            cpu = mem = None
            if proc is not None:
                try:
                    name = proc.name()
                    user = proc.username()
                    cpu = proc.cpu_percent(None)
                    mem = proc.memory_info().rss / (1024 * 1024)
                except (psutil.NoSuchProcess, psutil.AccessDenied):
                    pass
            protocol = "udp" if c.type == socket.SOCK_DGRAM else "tcp"
            laddr = c.laddr
            local_ip = laddr.ip if laddr else "0.0.0.0"
            local_port = laddr.port if laddr else None
            raw_status = c.status or "NONE"
            rows.append(
                ProcessPortRow(
                    id=f"{idx}-{pid or 0}-{local_ip}-{local_port}-{protocol}",
                    status=_row_status(protocol, raw_status),
                    host="localhost",
                    ip_address=local_ip,
                    port=local_port,
                    protocol=protocol,
                    service=ports.lookup(local_port, protocol),
                    version=None,
                    process_name=name,
                    pid=pid,
                    user=user,
                    state=raw_status,
                    cpu_percent=round(cpu, 1) if cpu is not None else None,
                    memory_mb=round(mem, 1) if mem is not None else None,
                    last_checked=now,
                )
            )
        return rows, limited

    def get_process_detail(self, pid: int) -> ProcessDetail | None:
        self._sync_process_cache()
        try:
            proc = self._process_cache.get(pid) or psutil.Process(pid)
        except psutil.NoSuchProcess:
            return None

        try:
            name = proc.name()
        except (psutil.NoSuchProcess, psutil.AccessDenied):
            return None

        def safe(fn, default=None):
            try:
                return fn()
            except (psutil.NoSuchProcess, psutil.AccessDenied):
                return default

        exe = safe(proc.exe)
        cmdline = safe(proc.cmdline, [])
        user = safe(proc.username)
        create_time = safe(proc.create_time, 0.0)
        cpu = safe(lambda: proc.cpu_percent(None))
        mem = safe(lambda: proc.memory_info().rss / (1024 * 1024))
        status = safe(proc.status, "unknown")

        parent_pid = None
        parent_name = None
        parent = safe(proc.parent)
        if parent is not None:
            parent_pid = parent.pid
            parent_name = safe(parent.name)

        listening_ports: list[int] = []
        connections: list[ProcessConnection] = []
        for c in safe(lambda: proc.net_connections(kind="inet"), []) or []:
            protocol = "udp" if c.type == socket.SOCK_DGRAM else "tcp"
            laddr = c.laddr
            raddr = c.raddr
            if c.status == "LISTEN" and laddr:
                listening_ports.append(laddr.port)
            connections.append(
                ProcessConnection(
                    local_address=laddr.ip if laddr else "",
                    local_port=laddr.port if laddr else None,
                    remote_address=raddr.ip if raddr else None,
                    remote_port=raddr.port if raddr else None,
                    protocol=protocol,
                    status=c.status or "NONE",
                )
            )

        can_stop = pid not in _PROTECTED_PIDS
        cannot_stop_reason = None
        if not can_stop:
            cannot_stop_reason = "This is a protected system process and cannot be stopped."

        return ProcessDetail(
            pid=pid,
            name=name,
            exe=exe,
            cmdline=cmdline or [],
            user=user,
            parent_pid=parent_pid,
            parent_name=parent_name,
            start_time=create_time or 0.0,
            cpu_percent=round(cpu, 1) if cpu is not None else None,
            memory_mb=round(mem, 1) if mem is not None else None,
            listening_ports=sorted(set(listening_ports)),
            connections=connections,
            status=status or "unknown",
            can_stop=can_stop,
            cannot_stop_reason=cannot_stop_reason,
        )

    def stop(self, pid: int, force: bool = False) -> ActionResult:
        action = "force-stop" if force else "stop"
        if pid in _PROTECTED_PIDS:
            result = ActionResult(
                success=False,
                message=f"PID {pid} is a protected system process and cannot be stopped.",
                pid=pid,
            )
            audit.record(action, f"pid:{pid}", result.success, result.message)
            return result
        try:
            proc = psutil.Process(pid)
            name = proc.name()
            if force:
                proc.kill()
            else:
                proc.terminate()
            try:
                proc.wait(timeout=3)
            except psutil.TimeoutExpired:
                pass
            verb = "Force stopped" if force else "Stopped"
            result = ActionResult(success=True, message=f"{verb} {name} (PID {pid}).", pid=pid)
        except psutil.NoSuchProcess:
            result = ActionResult(success=False, message=f"Process {pid} no longer exists.", pid=pid)
        except psutil.AccessDenied:
            elevated_term = "administrator" if platform.system() == "Windows" else "root"
            result = ActionResult(
                success=False,
                message=(
                    f"Access denied stopping PID {pid}. Run PortPilot as {elevated_term}, "
                    "or use Copy Command to run the equivalent command yourself."
                ),
                pid=pid,
            )
        audit.record(action, f"pid:{pid}", result.success, result.message)
        return result


collector = Collector()
