import platform
import shutil
import socket
import time

import psutil

from app.config import settings
from app.schemas.system import HostInfo, InterfaceAddress, NetworkInterface, PrivilegeStatus, SecurityWarning

_FAMILY_NAMES = {
    socket.AF_INET: "IPv4",
    socket.AF_INET6: "IPv6",
}
if hasattr(psutil, "AF_LINK"):
    _FAMILY_NAMES[psutil.AF_LINK] = "MAC"


def get_host_info() -> HostInfo:
    boot_time = psutil.boot_time()
    return HostInfo(
        hostname=socket.gethostname(),
        platform=platform.system(),
        platform_version=platform.version(),
        architecture=platform.machine(),
        boot_time=boot_time,
        uptime_seconds=max(0.0, time.time() - boot_time),
        default_gateway=_default_gateway(),
    )


def _default_gateway() -> str | None:
    try:
        gateways = psutil.net_if_stats()
        # psutil has no direct gateway API; best-effort via a UDP socket trick.
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        try:
            s.connect(("8.8.8.8", 80))
            local_ip = s.getsockname()[0]
        finally:
            s.close()
        if gateways:
            return local_ip
        return None
    except OSError:
        return None


def get_interfaces() -> list[NetworkInterface]:
    addrs_by_if = psutil.net_if_addrs()
    stats_by_if = psutil.net_if_stats()
    interfaces: list[NetworkInterface] = []
    for name, addrs in addrs_by_if.items():
        stats = stats_by_if.get(name)
        interfaces.append(
            NetworkInterface(
                name=name,
                is_up=bool(stats.isup) if stats else False,
                speed_mbps=stats.speed if stats and stats.speed > 0 else None,
                addresses=[
                    InterfaceAddress(
                        family=_FAMILY_NAMES.get(a.family, str(a.family)),
                        address=a.address,
                        netmask=a.netmask,
                        broadcast=a.broadcast,
                    )
                    for a in addrs
                ],
            )
        )
    return interfaces


def get_privilege_status() -> PrivilegeStatus:
    system = platform.system()
    if system == "Windows":
        try:
            import ctypes

            is_elevated = bool(ctypes.windll.shell32.IsUserAnAdmin())
        except Exception:
            is_elevated = False
        message = (
            "Running with administrator privileges."
            if is_elevated
            else "Running without administrator privileges — some process and port data may be incomplete, and some actions will be unavailable."
        )
    else:
        try:
            is_elevated = hasattr(__import__("os"), "geteuid") and __import__("os").geteuid() == 0
        except Exception:
            is_elevated = False
        message = (
            "Running with root privileges."
            if is_elevated
            else "Running without root privileges — some process and port data may be incomplete, and some actions will be unavailable."
        )
    return PrivilegeStatus(is_elevated=is_elevated, platform=system, message=message)


def get_security_warnings() -> list[SecurityWarning]:
    warnings: list[SecurityWarning] = []
    privilege = get_privilege_status()
    if not privilege.is_elevated:
        warnings.append(
            SecurityWarning(
                id="unelevated",
                severity="warning",
                title=f"Running without {'administrator' if privilege.platform == 'Windows' else 'root'} privileges",
                detail=privilege.message,
            )
        )
    if shutil.which("nmap") is None:
        warnings.append(
            SecurityWarning(
                id="nmap-missing",
                severity="warning",
                title="Nmap is not installed",
                detail="Remote scanning features will be limited or unavailable until nmap is installed and on PATH.",
            )
        )
    if settings.host not in ("127.0.0.1", "localhost"):
        warnings.append(
            SecurityWarning(
                id="exposed-host",
                severity="critical",
                title="Dashboard is exposed beyond localhost",
                detail=f"The backend is bound to {settings.host}, which may be reachable from other machines on the network.",
            )
        )
    warnings.append(
        SecurityWarning(
            id="tls-not-configured",
            severity="warning",
            title="TLS is not configured",
            detail="This instance is serving plain HTTP. Configure a reverse proxy with TLS before exposing it beyond localhost.",
        )
    )
    return warnings
