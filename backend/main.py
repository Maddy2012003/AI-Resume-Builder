from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel, field_validator
from dotenv import load_dotenv
from compiler import compile_latex
import logging
import os
import time
from collections import defaultdict

# Load environment variables from .env file if it exists
load_dotenv()

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    datefmt="%H:%M:%S",
)
logger = logging.getLogger("resumeai")

app = FastAPI(
    title="ResumeAI Backend",
    description="LaTeX compilation service for ResumeAI",
    version="1.0.0",
)

# Configurable CORS origins via environment variable
# Default to localhost:5173 for development
CORS_ORIGINS = os.environ.get(
    "CORS_ORIGINS", "http://localhost:5173"
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)

TEMPLATES_DIR = os.path.join(os.path.dirname(__file__), "templates")

# Rate limiting configuration (configurable via environment)
# Default 60 req/min for development, can be lowered in production
RATE_LIMIT_REQUESTS = int(os.environ.get("RATE_LIMIT_PER_MINUTE", "60"))
RATE_LIMIT_WINDOW = 60  # seconds (1 minute)
MAX_LATEX_SIZE = int(os.environ.get("MAX_LATEX_SIZE", str(100 * 1024)))  # Default 100KB

# In-memory rate limit storage: {ip: [(timestamp, ...], ...}
rate_limit_store: dict[str, list[float]] = defaultdict(list)


def get_client_ip(request: Request) -> str:
    """Extract client IP from request, handling proxies."""
    forwarded = request.headers.get("X-Forwarded-For")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def check_rate_limit(ip: str) -> bool:
    """
    Check if IP is within rate limit.
    Returns True if request is allowed, False if rate limited.
    """
    now = time.time()
    window_start = now - RATE_LIMIT_WINDOW

    # Clean old entries and keep only recent ones
    rate_limit_store[ip] = [
        ts for ts in rate_limit_store[ip] if ts > window_start
    ]

    if len(rate_limit_store[ip]) >= RATE_LIMIT_REQUESTS:
        return False

    rate_limit_store[ip].append(now)
    return True


class CompileRequest(BaseModel):
    latex_source: str

    @field_validator("latex_source")
    @classmethod
    def validate_latex_size(cls, v: str) -> str:
        size = len(v.encode("utf-8"))
        if size > MAX_LATEX_SIZE:
            raise ValueError(
                f"LaTeX source exceeds maximum size of {MAX_LATEX_SIZE // 1024}KB "
                f"(received {size // 1024}KB)"
            )
        return v


@app.get("/health")
async def health_check():
    """Health check endpoint for monitoring."""
    return {"status": "healthy", "service": "resumeai-backend"}


@app.post("/compile")
async def compile_pdf(req: CompileRequest, request: Request):
    client_ip = get_client_ip(request)

    # Request logging
    src_size = len(req.latex_source.encode("utf-8"))
    src_lines = req.latex_source.count("\n")
    logger.info(
        f"[{client_ip}] POST /compile - {src_lines} lines, {src_size:,} bytes"
    )

    # Rate limiting
    if not check_rate_limit(client_ip):
        logger.warning(f"[{client_ip}] Rate limit exceeded")
        raise HTTPException(
            status_code=429,
            detail=f"Rate limit exceeded. Maximum {RATE_LIMIT_REQUESTS} requests per minute."
        )

    pdf_bytes, errors = compile_latex(req.latex_source)
    if pdf_bytes is None:
        logger.warning(f"[{client_ip}] Compile FAILED:\n{errors[:400]}")
        raise HTTPException(status_code=422, detail=errors)

    logger.info(f"[{client_ip}] Compile OK - {len(pdf_bytes):,} bytes PDF")
    return Response(content=pdf_bytes, media_type="application/pdf")


@app.get("/templates")
async def list_templates(request: Request):
    client_ip = get_client_ip(request)
    logger.info(f"[{client_ip}] GET /templates")

    # Rate limiting
    if not check_rate_limit(client_ip):
        logger.warning(f"[{client_ip}] Rate limit exceeded")
        raise HTTPException(
            status_code=429,
            detail=f"Rate limit exceeded. Maximum {RATE_LIMIT_REQUESTS} requests per minute."
        )

    templates = []
    for fname in sorted(os.listdir(TEMPLATES_DIR)):
        if fname.endswith(".tex"):
            path = os.path.join(TEMPLATES_DIR, fname)
            with open(path, "r") as f:
                content = f.read()
            templates.append({
                "name": fname.replace(".tex", "").title(),
                "filename": fname,
                "content": content,
            })

    logger.info(f"[{client_ip}] Returned {len(templates)} templates")
    return templates
