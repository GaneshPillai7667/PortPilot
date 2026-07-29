from pydantic import BaseModel


class InterfaceAddress(BaseModel):
    family: str
    address: str
    netmask: str | None = None
    broadcast: str | None = None


class NetworkInterface(BaseModel):
    name: str
    is_up: bool
    speed_mbps: int | None = None
    addresses: list[InterfaceAddress]


class HostInfo(BaseModel):
    hostname: str
    platform: str
    platform_version: str
    architecture: str
    boot_time: float
    uptime_seconds: float
    default_gateway: str | None = None


class PrivilegeStatus(BaseModel):
    is_elevated: bool
    platform: str
    message: str


class SecurityWarning(BaseModel):
    id: str
    severity: str  # "warning" | "critical"
    title: str
    detail: str


class RecentAction(BaseModel):
    id: str
    action: str
    target: str
    success: bool
    message: str
    timestamp: float


class SummaryCounts(BaseModel):
    listening_ports: int
    running_processes: int
    established_connections: int
    detected_hosts: int
    managed_agents: int
    blocked_ports: int
    security_warnings: list[SecurityWarning]
    recent_actions: list[RecentAction]
    generated_at: float
    limited_privilege: bool
