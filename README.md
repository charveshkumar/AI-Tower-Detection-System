# AI Tower Detection System (YOLO11m)

An end-to-end computer vision web application that detects and classifies telecommunication and transmission towers (**Monopole Tower** and **Supporting Tower**) from uploaded images using **YOLO11m**, **FastAPI**, **React**, and **Vite**.

---

## 1. Project Overview

The **AI Tower Detection System** provides an interactive Blue + White + Green AI analytics dashboard backed by a modular FastAPI inference API. Users can upload JPG, JPEG, PNG, or MPO photographs, tune inference parameters, compare original and annotated images side-by-side, inspect bounding-box coordinates and confidence scores, download annotated outputs, review lightweight detection history, and monitor real-time class distribution analytics.

---

## 2. Problem Statement

Manual visual inspection of telecommunication tower photographs to classify tower structures is time-consuming, error-prone, and difficult to scale across large field datasets. Automated object detection accelerates tower identification and classification directly from standard photographs.

---

## 3. Project Objectives

- Detect and localize **Monopole Towers** (`class 0`) and **Supporting Towers** (`class 1`) using bounding boxes.
- Fine-tune and serve a trained **YOLO11m** model through a clean, validated **FastAPI** backend.
- Support real-world camera image formats including **JPG, JPEG, PNG, and multi-frame MPO** images.
- Build a responsive **React + Vite + Tailwind CSS** dashboard for detection, history, and analytics.
- Run reliably on CPU-only consumer hardware without requiring a dedicated GPU at inference time.

---

## 4. Technologies Used

| Layer | Technologies |
|---|---|
| **Computer Vision / ML** | Ultralytics YOLO11m, PyTorch (CPU), Torchvision, OpenCV, NumPy, Pillow |
| **Backend API** | Python 3.14, FastAPI, Uvicorn, Pydantic v2, Python Multipart |
| **Frontend UI** | React 19, Vite 6, Tailwind CSS v4, Axios, React Router DOM, Recharts, Lucide React |
| **Storage** | Browser `localStorage` (lightweight detection metadata only) |
| **Testing** | pytest, FastAPI TestClient, httpx, Swagger UI |

---

## 5. YOLO11m Model Information

- **Architecture:** Ultralytics **YOLO11m** (`backend/models/best.pt`, `38.64 MB`)
- **Training Platform:** Google Colab (NVIDIA Tesla T4 GPU)
- **Classes:**
  - `0`: `monopole_tower`
  - `1`: `supporting_tower`
- **Training Configuration:**
  - Image size: `640 × 640`
  - Batch size: `8`
  - Configured epochs: `100`
  - Actual epochs completed: `60` (early stopping)
- **Default Inference Settings (experimental, configurable via env vars or UI):**
  - Image size: `960`
  - Confidence threshold: `0.40`
  - IoU threshold: `0.50`

---

## 6. Dataset Information

| Split | Images |
|---|---:|
| Training | 251 |
| Validation | 23 |
| Testing | 12 |
| **Total** | **286** |

> Raw dataset images (`dataset/`) are excluded from Git tracking due to repository size (~816 MB).

---

## 7. Model Evaluation Metrics

### Validation Set

| Metric | Result |
|---|---:|
| Precision | 77.3% |
| Recall | 83.8% |
| mAP@50 | 82.6% |
| mAP@50-95 | 58.2% |

### Independent Test Set (`n = 12` images)

| Metric | Result |
|---|---:|
| Precision | 57.39% |
| Recall | 66.67% |
| mAP@50 | 69.81% |
| mAP@50-95 | 49.80% |

> **Important:** The independent test set contains only **12 images**, so these evaluation results should be interpreted cautiously and do not establish production-grade generalization. Individual prediction confidence scores are distinct from dataset-level evaluation metrics.

---

## 8. System Architecture

```text
React + Vite Frontend (http://localhost:5173)
        │  Axios (multipart/form-data)
        ▼
FastAPI Backend (http://127.0.0.1:8000)
        │  Magic-byte + PIL validation (JPEG / PNG / multi-frame MPO)
        ▼
YOLO11m Inference Service (Ultralytics / PyTorch CPU)
        │  backend/models/best.pt (loaded once during startup lifespan)
        ▼
JSON Response (class ID/name, confidence, bbox coordinates, Base64 annotated JPEG)
```

---

## 9. Project Folder Structure

```text
AI-Tower-Detection-System/
├── backend/
│   ├── models/
│   │   └── best.pt              # Trained YOLO11m weights (38.64 MB)
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py              # FastAPI app, startup lifespan, CORS, error handler
│   │   ├── core/config.py       # Centralized environment configuration
│   │   ├── schemas/detection.py # Pydantic v2 response schemas
│   │   ├── services/detector.py # Single-instance YOLO11m & MPO-safe decoder
│   │   └── api/routes.py        # API endpoints & upload validation
│   ├── tests/
│   │   └── test_api.py          # 20 automated pytest tests
│   ├── requirements.txt
│   └── README.md
├── frontend/
│   ├── src/
│   │   ├── components/          # Sidebar, Navbar, ImageUploader, DetectionResult, Badges
│   │   ├── pages/               # Dashboard, Detection, History, Analytics, About
│   │   ├── services/api.js      # Centralized Axios API client
│   │   ├── hooks/useDetectionHistory.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css            # Blue + White + Green design tokens
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── README.md
├── scripts/                     # Dataset inspection, quality & duplicate scripts
├── docs/
│   ├── architecture/
│   ├── screenshots/
│   └── evaluation/
├── .gitignore
├── check_libraries.py
├── requirements.txt
└── README.md
```

---

## 10. Installation Instructions

### Prerequisites
- Python 3.10+ (developed with Python 3.14.4)
- Node.js 18+ and npm

### Backend Setup
```powershell
python -m venv tower_env
.\tower_env\Scripts\python.exe -m pip install -r backend\requirements.txt
```

### Frontend Setup
```powershell
cd frontend
npm.cmd install
copy .env.example .env
```

*(On Windows PowerShell, `npm.cmd` avoids execution-policy blocks on `npm.ps1`.)*

---

## 11. Backend Execution Instructions

```powershell
cd backend
..\tower_env\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

- API root: `http://127.0.0.1:8000/`
- Health check: `http://127.0.0.1:8000/health`
- Swagger UI: `http://127.0.0.1:8000/docs`

Run automated tests (20 passing tests including real JPEG, PNG, and multi-frame MPO):
```powershell
..\tower_env\Scripts\python.exe -m pytest -v
```

---

## 12. Frontend Execution Instructions

```powershell
cd frontend
npm.cmd run dev
```

Open `http://localhost:5173` in your browser.

---

## 13. API Endpoint Documentation

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | API welcome message and version |
| `GET` | `/health` | Model load status, inference device, active defaults |
| `GET` | `/api/v1/classes` | Tower class mapping read from `best.pt` |
| `POST` | `/api/v1/detect` | Upload JPG/JPEG/PNG/MPO image (max 15 MB) for detection |

Optional query parameters on `POST /api/v1/detect`:
- `conf` (`0.05`–`1.0`, default `0.40`)
- `iou` (`0.05`–`1.0`, default `0.50`)
- `imgsz` (`320`–`1280`, default `960`)

---

## 14. Detection Workflow

1. User uploads a JPG, JPEG, PNG, or MPO image via drag-and-drop or file browser.
2. Frontend sends the image via `multipart/form-data` to `POST /api/v1/detect`.
3. Backend validates extension, MIME type, file size (≤ 15 MB), magic bytes, and decodes the primary frame safely in memory (converting to RGB → NumPy BGR).
4. YOLO11m runs CPU/GPU inference using the single startup-loaded model instance.
5. Backend plots bounding boxes, encodes the annotated image as JPEG Base64, and returns structured JSON.
6. Frontend displays side-by-side comparison, pill badges, coordinate cards, download button, and saves lightweight metadata to `localStorage` for History and Analytics.

---

## 15. Screenshots

> Add captured application screenshots into `docs/screenshots/` and link them below:

- `docs/screenshots/dashboard.png` — *Dashboard overview (placeholder)*
- `docs/screenshots/detection.png` — *Tower Detection side-by-side results (placeholder)*
- `docs/screenshots/history.png` — *Detection History table (placeholder)*
- `docs/screenshots/analytics.png` — *Analytics charts (placeholder)*
- `docs/screenshots/about-model.png` — *About Model metrics page (placeholder)*

---

## 16. Future Enhancements

- Expand the labeled dataset and independent test set for stronger generalization.
- Add persistent database storage (PostgreSQL / SQLite) for multi-user detection history.
- Support batch image uploads and CSV/PDF report exports.
- Export YOLO11m to ONNX / OpenVINO for faster CPU inference.
- Add Docker Compose configuration for one-command deployment.

---

## 17. Author Information

- **Author:** Charvesh Kumar
- **GitHub:** [charveshkumar](https://github.com/charveshkumar)
- **Repository:** [AI-Tower-Detection-System](https://github.com/charveshkumar/AI-Tower-Detection-System)
- **Program:** B.Tech CSE (Artificial Intelligence & Machine Learning) — Final-Year Project
