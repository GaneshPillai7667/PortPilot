from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, PlainTextResponse
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.routers import processes, system

app = FastAPI(title="PortPilot API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(system.router)
app.include_router(processes.router)


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


_DIST_DIR = (Path(__file__).resolve().parent / settings.frontend_dist_dir).resolve()
_ASSETS_DIR = _DIST_DIR / "assets"
_INDEX_FILE = _DIST_DIR / "index.html"

if _ASSETS_DIR.is_dir():
    app.mount("/assets", StaticFiles(directory=_ASSETS_DIR), name="assets")


@app.get("/{full_path:path}")
def serve_spa(full_path: str):
    if _INDEX_FILE.is_file():
        return FileResponse(_INDEX_FILE)
    return PlainTextResponse(
        "Frontend build not found. Run `npm run build` in frontend/ to produce "
        f"{_DIST_DIR}, or run the Vite dev server separately for development.",
        status_code=503,
    )
