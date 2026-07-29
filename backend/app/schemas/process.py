from typing import Literal

from pydantic import BaseModel

Protocol = Literal["tcp", "udp"]
RowStatus = Literal["listening", "established", "closed", "blocked", "unknown"]


class ProcessPortRow(BaseModel):
    id: str
    status: RowStatus
    host: str
    ip_address: str
    port: int | None = None
    protocol: Protocol
    service: str
    version: str | None = None
    process_name: str | None = None
    pid: int | None = None
    user: str | None = None
    state: str
    cpu_percent: float | None = None
    memory_mb: float | None = None
    last_checked: float


class ProcessListResponse(BaseModel):
    rows: list[ProcessPortRow]
    total: int
    limited_privilege: bool
    generated_at: float


class ProcessConnection(BaseModel):
    local_address: str
    local_port: int | None = None
    remote_address: str | None = None
    remote_port: int | None = None
    protocol: Protocol
    status: str


class ProcessDetail(BaseModel):
    pid: int
    name: str
    exe: str | None = None
    cmdline: list[str]
    user: str | None = None
    parent_pid: int | None = None
    parent_name: str | None = None
    start_time: float
    cpu_percent: float | None = None
    memory_mb: float | None = None
    listening_ports: list[int]
    connections: list[ProcessConnection]
    status: str
    can_stop: bool
    cannot_stop_reason: str | None = None
