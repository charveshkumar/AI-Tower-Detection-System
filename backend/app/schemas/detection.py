"""Pydantic response and data schemas for tower detection APIs."""

from __future__ import annotations

from pydantic import BaseModel, Field


class BoundingBox(BaseModel):
    """Axis-aligned pixel bounding box coordinates."""

    x1: int = Field(..., description="Top-left X coordinate in pixels.")
    y1: int = Field(..., description="Top-left Y coordinate in pixels.")
    x2: int = Field(..., description="Bottom-right X coordinate in pixels.")
    y2: int = Field(..., description="Bottom-right Y coordinate in pixels.")


class DetectionItem(BaseModel):
    """Single detected telecommunication tower."""

    class_id: int = Field(..., description="Model class ID.")
    class_name: str = Field(..., description="Model class name.")
    confidence: float = Field(..., ge=0.0, le=1.0, description="Detection confidence score.")
    bounding_box: BoundingBox = Field(..., description="Pixel bounding-box coordinates.")


class DetectionResponse(BaseModel):
    """Standard response returned by POST /api/v1/detect."""

    success: bool = Field(..., description="Whether detection completed successfully.")
    message: str = Field(..., description="Human-readable status message.")
    total_detections: int = Field(..., ge=0, description="Total number of detected towers.")
    image_width: int = Field(..., gt=0, description="Original image width in pixels.")
    image_height: int = Field(..., gt=0, description="Original image height in pixels.")
    detections: list[DetectionItem] = Field(
        default_factory=list, description="List of detected towers."
    )
    annotated_image: str = Field(
        ..., description="Base64-encoded JPEG image with bounding boxes and labels."
    )


class RootResponse(BaseModel):
    """Response returned by GET /."""

    success: bool = True
    message: str
    version: str
    docs_url: str = "/docs"


class HealthResponse(BaseModel):
    """Response returned by GET /health."""

    status: str
    model_loaded: bool
    model_exists: bool
    device: str
    image_size: int
    confidence_threshold: float
    iou_threshold: float
    classes: dict[int, str]
    detail: str | None = None


class ClassesResponse(BaseModel):
    """Response returned by GET /api/v1/classes."""

    success: bool = True
    total_classes: int
    classes: dict[int, str]
