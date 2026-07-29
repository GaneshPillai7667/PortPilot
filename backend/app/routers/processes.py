import time

from fastapi import APIRouter, HTTPException

from app.schemas.common import ActionResult
from app.schemas.process import ProcessDetail, ProcessListResponse
from app.services.collector import collector

router = APIRouter(prefix="/api/processes", tags=["processes"])


@router.get("")
def list_processes() -> ProcessListResponse:
    rows, limited = collector.get_processes()
    return ProcessListResponse(
        rows=rows,
        total=len(rows),
        limited_privilege=limited,
        generated_at=time.time(),
    )


@router.get("/{pid}")
def get_process(pid: int) -> ProcessDetail:
    detail = collector.get_process_detail(pid)
    if detail is None:
        raise HTTPException(status_code=404, detail=f"Process {pid} not found.")
    return detail


@router.post("/{pid}/stop")
def stop_process(pid: int) -> ActionResult:
    return collector.stop(pid, force=False)


@router.post("/{pid}/force-stop")
def force_stop_process(pid: int) -> ActionResult:
    return collector.stop(pid, force=True)
