"""FastAPI application entry point with CORS and router registration."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import CORS_ORIGINS, CORS_ORIGIN_REGEX
from routers import upload, process, download

app = FastAPI(
    title="Resume Tailoring API",
    description="Tailor resumes to job descriptions while maintaining factual accuracy.",
    version="1.0.0",
)

# --- CORS ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_origin_regex=CORS_ORIGIN_REGEX,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Routers ---
app.include_router(upload.router, prefix="/api", tags=["Upload"])
app.include_router(process.router, prefix="/api", tags=["Process"])
app.include_router(download.router, prefix="/api", tags=["Download"])


@app.get("/", tags=["Health"])
async def health_check():
    return {"status": "ok", "service": "Resume Tailoring API"}
