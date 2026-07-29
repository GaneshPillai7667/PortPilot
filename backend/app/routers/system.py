import time

from fastapi import APIRouter

from app.schemas.system import HostInfo, NetworkInterface, PrivilegeStatus, SummaryCounts
from app.services import audit, system_info
from app.services.collector import collector

router = APIRouter(prefix="/api/system", tags=["system"])


@router.get("/host")
def get_host() -> HostInfo:
    return system_info.get_host_info()


@router.get("/interfaces")
def get_interfaces() -> list[NetworkInterface]:
    return system_info.get_interfaces()


@router.get("/privilege")
def get_privilege() -> PrivilegeStatus:
    return system_info.get_privilege_status()


@router.get("/summary")
def get_summary() -> SummaryCounts:
    rows, limited = collector.get_processes()
    listening = sum(1 for r in rows if r.status == "listening")
    established = sum(1 for r in rows if r.status == "established")
    running_processes = len({r.pid for r in rows if r.pid is not None})
    return SummaryCounts(
        listening_ports=listening,
        running_processes=running_processes,
        established_connections=established,
        detected_hosts=1,
        managed_agents=0,
        blocked_ports=0,
        security_warnings=system_info.get_security_warnings(),
        recent_actions=audit.recent(),
        generated_at=time.time(),
        limited_privilege=limited,
    )
