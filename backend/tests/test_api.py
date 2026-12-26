"""Automated pytest suite for the AI Tower Detection System FastAPI backend.

Uses a module-scoped TestClient fixture so the YOLO11m model loads only once.
"""

from __future__ import annotations

import base64
from io import BytesIO
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from PIL import Image

from app.core.config import settings
from app.main import app

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
SAMPLE_MONOPOLE = PROJECT_ROOT / "dataset" / "raw" / "all_images" / "img_dd25675378654e39.jpg"
SAMPLE_MPO = PROJECT_ROOT / "dataset" / "raw" / "all_images" / "img_00eeee4fc7754a82.JPG"


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as test_client:
        yield test_client


def _make_blank_png_bytes(width: int = 320, height: int = 320) -> bytes:
    buf = BytesIO()
    Image.new("RGB", (width, height), color=(255, 255, 255)).save(buf, format="PNG")
    return buf.getvalue()


def test_root_endpoint(client: TestClient) -> None:
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["docs_url"] == "/docs"
    assert "version" in data


def test_health_endpoint(client: TestClient) -> None:
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert data["model_exists"] is True
    assert data["model_loaded"] is True
    assert data["image_size"] == 960
    assert data["confidence_threshold"] == pytest.approx(0.40)
    assert data["iou_threshold"] == pytest.approx(0.50)
    assert data["classes"] == {"0": "monopole_tower", "1": "supporting_tower"}


def test_classes_endpoint(client: TestClient) -> None:
    response = client.get("/api/v1/classes")
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["total_classes"] == 2
    assert data["classes"] == {"0": "monopole_tower", "1": "supporting_tower"}


def test_swagger_docs_and_openapi(client: TestClient) -> None:
    docs_res = client.get("/docs")
    assert docs_res.status_code == 200
    openapi_res = client.get("/openapi.json")
    assert openapi_res.status_code == 200
    paths = openapi_res.json()["paths"]
    assert "/" in paths
    assert "/health" in paths
    assert "/api/v1/classes" in paths
    assert "/api/v1/detect" in paths


def test_detect_empty_file_returns_400(client: TestClient) -> None:
    response = client.post(
        "/api/v1/detect",
        files={"file": ("empty.jpg", b"", "image/jpeg")},
    )
    assert response.status_code == 400
    assert "empty" in response.json()["detail"].lower()


def test_detect_unsupported_extension_returns_415(client: TestClient) -> None:
    response = client.post(
        "/api/v1/detect",
        files={"file": ("notes.txt", b"not an image", "text/plain")},
    )
    assert response.status_code == 415


def test_detect_unsupported_content_type_returns_415(client: TestClient) -> None:
    response = client.post(
        "/api/v1/detect",
        files={"file": ("image.jpg", _make_blank_png_bytes(64, 64), "application/octet-stream")},
    )
    assert response.status_code == 415


def test_detect_fake_jpeg_returns_400(client: TestClient) -> None:
    response = client.post(
        "/api/v1/detect",
        files={"file": ("fake.jpg", b"plain text pretending to be jpeg", "image/jpeg")},
    )
    assert response.status_code == 400


def test_detect_corrupted_truncated_jpeg_returns_400(client: TestClient) -> None:
    response = client.post(
        "/api/v1/detect",
        files={"file": ("corrupt.jpg", b"\xff\xd8\xff\xe0truncated_bytes", "image/jpeg")},
    )
    assert response.status_code == 400


def test_detect_oversized_file_returns_413(client: TestClient) -> None:
    oversized = b"\xff\xd8\xff" + (b"\x00" * (settings.max_upload_size_bytes + 1))
    response = client.post(
        "/api/v1/detect",
        files={"file": ("huge.jpg", oversized, "image/jpeg")},
    )
    assert response.status_code == 413


@pytest.mark.parametrize(
    "params",
    [
        {"conf": 0.0},
        {"conf": 1.5},
        {"iou": 0.0},
        {"iou": 1.2},
        {"imgsz": 100},
        {"imgsz": 4000},
    ],
)
def test_detect_invalid_query_params_return_422(client: TestClient, params: dict) -> None:
    response = client.post(
        "/api/v1/detect",
        params=params,
        files={"file": ("blank.png", _make_blank_png_bytes(64, 64), "image/png")},
    )
    assert response.status_code == 422


def test_detect_blank_image_returns_zero_detections(client: TestClient) -> None:
    response = client.post(
        "/api/v1/detect",
        params={"imgsz": 640},
        files={"file": ("blank.png", _make_blank_png_bytes(320, 320), "image/png")},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["total_detections"] == 0
    assert data["detections"] == []
    assert data["image_width"] == 320
    assert data["image_height"] == 320
    annotated = base64.b64decode(data["annotated_image"])
    assert annotated.startswith(b"\xff\xd8\xff")


@pytest.mark.skipif(not SAMPLE_MONOPOLE.exists(), reason="Sample monopole image not present")
def test_detect_real_monopole_image(client: TestClient) -> None:
    response = client.post(
        "/api/v1/detect",
        files={"file": (SAMPLE_MONOPOLE.name, SAMPLE_MONOPOLE.read_bytes(), "image/jpeg")},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["image_width"] > 0
    assert data["image_height"] > 0
    assert data["total_detections"] == len(data["detections"])
    assert data["total_detections"] >= 1

    for det in data["detections"]:
        assert det["class_id"] in (0, 1)
        assert det["class_name"] in ("monopole_tower", "supporting_tower")
        assert 0.0 <= det["confidence"] <= 1.0
        bbox = det["bounding_box"]
        assert 0 <= bbox["x1"] <= bbox["x2"] <= data["image_width"]
        assert 0 <= bbox["y1"] <= bbox["y2"] <= data["image_height"]

    annotated = base64.b64decode(data["annotated_image"])
    assert annotated.startswith(b"\xff\xd8\xff")


def test_detect_corrupted_mpo_returns_400(client: TestClient) -> None:
    response = client.post(
        "/api/v1/detect",
        files={"file": ("broken.mpo", b"\xff\xd8\xff\xe2corrupted_mpo", "image/mpo")},
    )
    assert response.status_code == 400


@pytest.mark.skipif(not SAMPLE_MPO.exists(), reason="Sample MPO image not present")
def test_detect_real_mpo_image(client: TestClient) -> None:
    response = client.post(
        "/api/v1/detect",
        files={"file": (SAMPLE_MPO.name, SAMPLE_MPO.read_bytes(), "image/jpeg")},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["image_width"] > 0
    assert data["image_height"] > 0
    assert data["total_detections"] == len(data["detections"])
    for det in data["detections"]:
        assert det["class_id"] in (0, 1)
        assert det["class_name"] in ("monopole_tower", "supporting_tower")
        assert 0.0 <= det["confidence"] <= 1.0
    annotated = base64.b64decode(data["annotated_image"])
    assert annotated.startswith(b"\xff\xd8\xff")
