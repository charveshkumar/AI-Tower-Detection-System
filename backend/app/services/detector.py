"""YOLO11m detection service for telecommunication tower detection."""

from __future__ import annotations

import base64
import logging
from io import BytesIO
from typing import Any

import cv2
import numpy as np
from PIL import Image, ImageOps, UnidentifiedImageError
from ultralytics import YOLO

from app.core.config import Settings, settings
from app.schemas.detection import BoundingBox, DetectionItem, DetectionResponse

logger = logging.getLogger(__name__)


class ModelNotReadyError(RuntimeError):
    """Raised when the YOLO11m model is missing or failed to load."""


class InvalidImageError(ValueError):
    """Raised when uploaded bytes cannot be decoded as a supported image."""


class TowerDetectorService:
    """Manages a single in-memory YOLO11m model instance for inference."""

    def __init__(self, config: Settings = settings) -> None:
        self.config = config
        self._model: YOLO | None = None
        self._class_names: dict[int, str] = {}
        self._load_error: str | None = None

    @property
    def model_exists(self) -> bool:
        return self.config.model_path.is_file()

    @property
    def is_loaded(self) -> bool:
        return self._model is not None

    @property
    def load_error(self) -> str | None:
        return self._load_error

    @property
    def class_names(self) -> dict[int, str]:
        return dict(self._class_names)

    def load_model(self) -> None:
        """Load YOLO11m weights once into memory."""
        if self._model is not None:
            return

        model_path = self.config.model_path
        if not model_path.is_file():
            self._load_error = (
                f"Model weights not found at '{model_path}'. "
                "Place the trained YOLO11m best.pt file in backend/models/best.pt."
            )
            logger.error(self._load_error)
            return

        try:
            logger.info("Loading YOLO11m model from %s on device=%s", model_path, self.config.device)
            model = YOLO(str(model_path))
            raw_names: Any = model.names
            if isinstance(raw_names, dict):
                self._class_names = {int(k): str(v) for k, v in raw_names.items()}
            elif isinstance(raw_names, list):
                self._class_names = {idx: str(name) for idx, name in enumerate(raw_names)}
            else:
                self._class_names = {}

            self._model = model
            self._load_error = None
            logger.info("Model loaded successfully. Classes: %s", self._class_names)
        except Exception as exc:
            self._model = None
            self._class_names = {}
            self._load_error = f"Failed to load YOLO11m model: {exc}"
            logger.exception("Failed to load YOLO11m model from %s", model_path)

    def _decode_image(self, image_bytes: bytes) -> tuple[np.ndarray, int, int]:
        """Validate and decode image bytes strictly in memory."""
        if not image_bytes:
            raise InvalidImageError("Uploaded image file is empty.")

        # Check magic bytes first so invalid uploads never trigger Ultralytics'
        # patched PIL.Image.open fallback (which tries to import pi_heif).
        # MPO (Multi-Picture Object) containers also start with the JPEG SOI marker.
        is_jpeg_or_mpo = image_bytes.startswith(b"\xff\xd8\xff")
        is_png = image_bytes.startswith(b"\x89PNG\r\n\x1a\n")
        if not (is_jpeg_or_mpo or is_png):
            raise InvalidImageError(
                "Uploaded file is not a valid JPEG, PNG, or MPO image."
            )

        try:
            with Image.open(BytesIO(image_bytes)) as img:
                img_format = (img.format or "").upper()
                if img_format not in self.config.allowed_pil_formats:
                    raise InvalidImageError(
                        f"Unsupported image format '{img_format or 'unknown'}'. "
                        "Only JPEG, PNG, and MPO images are allowed."
                    )
                # For multi-frame MPO files, safely select the primary frame (index 0).
                if img_format == "MPO" or getattr(img, "n_frames", 1) > 1:
                    img.seek(0)
                img = ImageOps.exif_transpose(img).convert("RGB")
                width, height = img.size
                rgb_array = np.array(img)
        except InvalidImageError:
            raise
        except (UnidentifiedImageError, OSError, SyntaxError, ModuleNotFoundError, EOFError) as exc:
            raise InvalidImageError("Uploaded file is not a valid readable image.") from exc

        bgr_array = cv2.cvtColor(rgb_array, cv2.COLOR_RGB2BGR)
        return bgr_array, width, height

    def detect_from_bytes(
        self,
        image_bytes: bytes,
        conf: float | None = None,
        iou: float | None = None,
        imgsz: int | None = None,
    ) -> DetectionResponse:
        """Run YOLO11m inference on in-memory image bytes and return structured results."""
        if self._model is None:
            raise ModelNotReadyError(self._load_error or "Model is not loaded.")

        bgr_image, image_width, image_height = self._decode_image(image_bytes)

        infer_conf = self.config.confidence_threshold if conf is None else conf
        infer_iou = self.config.iou_threshold if iou is None else iou
        infer_imgsz = self.config.image_size if imgsz is None else imgsz

        results = self._model.predict(
            source=bgr_image,
            imgsz=infer_imgsz,
            conf=infer_conf,
            iou=infer_iou,
            device=self.config.device,
            verbose=False,
        )
        result = results[0]

        detections: list[DetectionItem] = []
        if result.boxes is not None and len(result.boxes) > 0:
            for box in result.boxes:
                cls_id = int(box.cls[0].item())
                confidence = round(float(box.conf[0].item()), 4)
                x1, y1, x2, y2 = box.xyxy[0].tolist()

                detections.append(
                    DetectionItem(
                        class_id=cls_id,
                        class_name=self._class_names.get(cls_id, f"class_{cls_id}"),
                        confidence=confidence,
                        bounding_box=BoundingBox(
                            x1=max(0, min(image_width, int(round(x1)))),
                            y1=max(0, min(image_height, int(round(y1)))),
                            x2=max(0, min(image_width, int(round(x2)))),
                            y2=max(0, min(image_height, int(round(y2)))),
                        ),
                    )
                )

        annotated_bgr = result.plot()
        ok, encoded_buffer = cv2.imencode(".jpg", annotated_bgr, [int(cv2.IMWRITE_JPEG_QUALITY), 90])
        if not ok:
            raise RuntimeError("Failed to encode annotated output image.")

        annotated_base64 = base64.b64encode(encoded_buffer.tobytes()).decode("utf-8")

        message = (
            "Tower detection completed successfully"
            if detections
            else "No towers detected in the uploaded image"
        )

        return DetectionResponse(
            success=True,
            message=message,
            total_detections=len(detections),
            image_width=image_width,
            image_height=image_height,
            detections=detections,
            annotated_image=annotated_base64,
        )


detector_service = TowerDetectorService(settings)
