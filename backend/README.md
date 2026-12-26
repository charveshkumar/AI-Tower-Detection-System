# AI Tower Detection System — Backend

FastAPI backend serving a trained **YOLO11m** object detection model to detect telecommunication towers (`monopole_tower` and `supporting_tower`).

## Project Overview

- **Model:** YOLO11m (`backend/models/best.pt`)
- **Classes:**
  - `0`: `monopole_tower`
  - `1`: `supporting_tower`
- **Training Summary (Google Colab, Tesla T4):**
  - Training / Validation / Test images: `251 / 23 / 12`
  - Image size during training: `640 × 640`, batch size `8`, stopped at epoch `60` (early stopping from `100`)
  - Independent test metrics: Precision `57.39%`, Recall `66.67%`, mAP@50 `69.81%`, mAP@50-95 `49.80%`
- **Default Inference Settings (experimental, configurable via env vars):**
  - `YOLO_IMAGE_SIZE`: `960`
  - `YOLO_CONF_THRESHOLD`: `0.40`
  - `YOLO_IOU_THRESHOLD`: `0.50`
  - `INFERENCE_DEVICE`: auto-detects `cuda:0` if available, otherwise `cpu`

## Technology Stack

- Python, FastAPI, Uvicorn
- Ultralytics YOLO, PyTorch, Torchvision
- OpenCV, NumPy, Pillow, Pydantic

## Backend Structure

```text
backend/
├── models/
│   └── best.pt              # Trained YOLO11m weights (do not overwrite)
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI app, lifespan model loading, CORS, error handler
│   ├── core/
│   │   ├── __init__.py
│   │   └── config.py        # Centralized environment-based settings
│   ├── schemas/
│   │   ├── __init__.py
│   │   └── detection.py     # Pydantic request/response models
│   ├── services/
│   │   ├── __init__.py
│   │   └── detector.py      # Single-instance YOLO11m inference & annotation service
│   └── api/
│       ├── __init__.py
│       └── routes.py        # API endpoints & upload validation
├── requirements.txt
└── README.md
```

## Setup & Startup (Windows PowerShell)

Use the existing virtual environment in the project root (`tower_env`).

### 1. Navigate to `backend/`
```powershell
cd "C:\Users\charv\Projects\New folder\Tower_Detection_Project\backend"
```

### 2. Verify dependencies (already installed in `tower_env`)
If you ever need to reinstall:
```powershell
..\tower_env\Scripts\python.exe -m pip install -r requirements.txt
```

### 3. Verify model placement
```powershell
Test-Path ".\models\best.pt"
```
Must return `True`.

### 4. Start the FastAPI server
```powershell
..\tower_env\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Interactive Swagger UI: `http://127.0.0.1:8000/docs`

## API Endpoints

### `GET /`
Returns API welcome message and version.

### `GET /health`
Reports API status, whether `best.pt` exists and is loaded, active device (`cpu` or `cuda:0`), inference defaults, and class mapping.

### `GET /api/v1/classes`
Returns the tower classes loaded directly from `best.pt`:
```json
{
  "success": true,
  "total_classes": 2,
  "classes": {
    "0": "monopole_tower",
    "1": "supporting_tower"
  }
}
```

### `POST /api/v1/detect`
Accepts a `multipart/form-data` image upload (`file` field: `.jpg`, `.jpeg`, or `.png`, max `15 MB`).

Optional query parameters:
- `conf` (`0.05`–`1.0`, default `0.40`)
- `iou` (`0.05`–`1.0`, default `0.50`)
- `imgsz` (`320`–`1280`, default `960`)

Example response (illustrative):
```json
{
  "success": true,
  "message": "Tower detection completed successfully",
  "total_detections": 1,
  "image_width": 1536,
  "image_height": 2048,
  "detections": [
    {
      "class_id": 0,
      "class_name": "monopole_tower",
      "confidence": 0.6719,
      "bounding_box": {
        "x1": 604,
        "y1": 128,
        "x2": 912,
        "y2": 1211
      }
    }
  ],
  "annotated_image": "<BASE64_JPEG_STRING>"
}
```

## Testing Checklist (Swagger UI)

Open `http://127.0.0.1:8000/docs` and verify:
- `GET /` → `200 OK`
- `GET /health` → `200 OK`, `model_loaded: true`
- `GET /api/v1/classes` → `200 OK`, `{ "0": "monopole_tower", "1": "supporting_tower" }`
- `POST /api/v1/detect` with supporting tower image → `200 OK`, `supporting_tower` detection
- `POST /api/v1/detect` with monopole tower image → `200 OK`, `monopole_tower` detection
- `POST /api/v1/detect` with both classes → `200 OK`, multiple detections
- `POST /api/v1/detect` with no-tower image → `200 OK`, `total_detections: 0`
- `POST /api/v1/detect` with `.txt` file → `415 Unsupported Media Type`
- `POST /api/v1/detect` with empty file → `400 Bad Request`
- `POST /api/v1/detect` with fake/corrupted `.jpg` → `400 Bad Request`

## CPU Performance Notes

- On an Intel i5 13th Gen / 16 GB RAM CPU-only machine, `imgsz=960` takes a few seconds per image; `imgsz=640` can be tested via query parameter or `YOLO_IMAGE_SIZE=640` for lower latency.
- The YOLO11m model is loaded **once** at startup and reused across all requests.
- Uploaded images are processed in memory and are **not** saved to disk.
- To deploy on a GPU host later, install CUDA-enabled PyTorch and optionally set `INFERENCE_DEVICE=cuda:0`.

## Common Errors & Solutions

- **PowerShell execution policy blocks `Activate.ps1`:** Call Python directly via `..\tower_env\Scripts\python.exe` (no activation needed), or run `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass`.
- **`503 Service Unavailable` / `model_loaded: false`:** Verify `backend/models/best.pt` exists and restart Uvicorn.
- **`415 Unsupported Media Type`:** Upload only `.jpg`, `.jpeg`, or `.png` images.
- **`413 Payload Too Large`:** Image exceeds `15 MB` (adjust `MAX_UPLOAD_SIZE_MB` if needed).
- **CORS error from React/Vite:** Add your frontend origin to `CORS_ORIGINS` (comma-separated).
