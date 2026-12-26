"""Centralized configuration for the AI Tower Detection System backend."""

from __future__ import annotations

import os
from dataclasses import dataclass, field
from pathlib import Path

import torch

BACKEND_DIR = Path(__file__).resolve().parent.parent.parent
DEFAULT_MODEL_PATH = BACKEND_DIR / "models" / "best.pt"


def _parse_cors_origins(raw: str | None) -> list[str]:
    if not raw:
        return [
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://localhost:3000",
            "http://127.0.0.1:3000",
        ]
    return [origin.strip() for origin in raw.split(",") if origin.strip()]


@dataclass(frozen=True)
class Settings:
    """Application settings configurable via environment variables."""

    app_name: str = "AI Tower Detection System API"
    app_version: str = "1.0.0"
    api_prefix: str = "/api/v1"

    model_path: Path = field(
        default_factory=lambda: Path(os.getenv("MODEL_PATH", str(DEFAULT_MODEL_PATH)))
    )
    device: str = field(
        default_factory=lambda: os.getenv(
            "INFERENCE_DEVICE",
            "cuda:0" if torch.cuda.is_available() else "cpu",
        )
    )

    # Initial experimental inference configuration (configurable without code edits).
    image_size: int = field(default_factory=lambda: int(os.getenv("YOLO_IMAGE_SIZE", "960")))
    confidence_threshold: float = field(
        default_factory=lambda: float(os.getenv("YOLO_CONF_THRESHOLD", "0.40"))
    )
    iou_threshold: float = field(
        default_factory=lambda: float(os.getenv("YOLO_IOU_THRESHOLD", "0.50"))
    )

    # Upload validation rules.
    max_upload_size_mb: int = field(
        default_factory=lambda: int(os.getenv("MAX_UPLOAD_SIZE_MB", "15"))
    )
    allowed_extensions: frozenset[str] = frozenset({".jpg", ".jpeg", ".png", ".mpo"})
    allowed_content_types: frozenset[str] = frozenset(
        {"image/jpeg", "image/jpg", "image/png", "image/mpo"}
    )
    allowed_pil_formats: frozenset[str] = frozenset({"JPEG", "PNG", "MPO"})

    # CORS origins for React / Vite frontend integration.
    cors_origins: list[str] = field(
        default_factory=lambda: _parse_cors_origins(os.getenv("CORS_ORIGINS"))
    )

    @property
    def max_upload_size_bytes(self) -> int:
        return self.max_upload_size_mb * 1024 * 1024


settings = Settings()
