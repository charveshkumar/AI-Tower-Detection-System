"""FastAPI route definitions for the AI Tower Detection System."""

from __future__ import annotations

import logging
from pathlib import Path

from fastapi import APIRouter, File, HTTPException, Query, UploadFile, status

from app.core.config import settings
from app.schemas.detection import (
    ClassesResponse,
    DetectionResponse,
    HealthResponse,
    RootResponse,
)
from app.services.detector import (
    InvalidImageError,
    ModelNotReadyError,
    detector_service,
)

logger = logging.getLogger(__name__)

router = APIRouter()


@router.get("/", response_model=RootResponse, tags=["System"])
def root() -> RootResponse:
    """Return API welcome message."""
    return RootResponse(
        message="Welcome to the AI Tower Detection System API",
        version=settings.app_version,
        docs_url="/docs",
    )


@router.get("/health", response_model=HealthResponse, tags=["System"])
def health_check() -> HealthResponse:
    """Report API health, model availability, and active inference defaults."""
    return HealthResponse(
        status="ok" if detector_service.is_loaded else "degraded",
        model_loaded=detector_service.is_loaded,
        model_exists=detector_service.model_exists,
        device=settings.device,
        image_size=settings.image_size,
        confidence_threshold=settings.confidence_threshold,
        iou_threshold=settings.iou_threshold,
        classes=detector_service.class_names,
        detail=detector_service.load_error,
    )


@router.get(
    f"{settings.api_prefix}/classes",
    response_model=ClassesResponse,
    tags=["Detection"],
)
def get_classes() -> ClassesResponse:
    """Return the tower classes retrieved from the loaded YOLO11m model."""
    if not detector_service.is_loaded:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Model is not loaded. Verify backend/models/best.pt and restart the server.",
        )

    classes = detector_service.class_names
    return ClassesResponse(
        total_classes=len(classes),
        classes=classes,
    )


@router.post(
    f"{settings.api_prefix}/detect",
    response_model=DetectionResponse,
    tags=["Detection"],
)
async def detect_towers(
    file: UploadFile = File(..., description="Tower image file (JPG, JPEG, PNG, or MPO)."),
    conf: float | None = Query(
        default=None,
        ge=0.05,
        le=1.0,
        description="Optional confidence threshold override (default from config: 0.40).",
    ),
    iou: float | None = Query(
        default=None,
        ge=0.05,
        le=1.0,
        description="Optional IoU threshold override (default from config: 0.50).",
    ),
    imgsz: int | None = Query(
        default=None,
        ge=320,
        le=1280,
        description="Optional inference image size override (default from config: 960).",
    ),
) -> DetectionResponse:
    """Detect monopole and supporting telecommunication towers in an uploaded image."""
    if not detector_service.is_loaded:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Model is not available. Please check backend/models/best.pt.",
        )

    filename = Path(file.filename or "").name
    extension = Path(filename).suffix.lower()
    if extension not in settings.allowed_extensions:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail=(
                f"Unsupported file extension '{extension or 'none'}'. "
                "Allowed formats: .jpg, .jpeg, .png, .mpo."
            ),
        )

    content_type = (file.content_type or "").lower().split(";")[0].strip()
    if content_type and content_type not in settings.allowed_content_types:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail=(
                f"Unsupported content type '{content_type}'. "
                "Allowed types: image/jpeg, image/png, image/mpo."
            ),
        )

    # Read up to limit + 1 bytes to prevent unbounded memory consumption.
    image_bytes = await file.read(settings.max_upload_size_bytes + 1)
    await file.close()

    if not image_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )

    if len(image_bytes) > settings.max_upload_size_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_CONTENT_TOO_LARGE,
            detail=f"File exceeds the maximum allowed size of {settings.max_upload_size_mb} MB.",
        )

    try:
        return detector_service.detect_from_bytes(
            image_bytes=image_bytes,
            conf=conf,
            iou=iou,
            imgsz=imgsz,
        )
    except InvalidImageError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc
    except ModelNotReadyError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc
    except Exception:
        logger.exception("Unexpected error during inference for file '%s'", filename)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An unexpected error occurred while processing the image.",
        )
