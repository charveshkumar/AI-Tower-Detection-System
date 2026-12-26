# AI Tower Detection System — Frontend

React + Vite + Tailwind CSS dashboard for the **AI Tower Detection System (YOLO11m + FastAPI)**.

## Pages

- **Dashboard:** Live backend & model status, real aggregate counters from history, recent detections.
- **Tower Detection:** Drag-and-drop JPG/JPEG/PNG upload, configurable `conf`, `iou`, and `imgsz`, comparison view (original vs. annotated), zoom modal, download button, object table.
- **History:** Lightweight `localStorage` metadata (no large Base64 images stored), detail modal, individual delete, clear all.
- **Analytics:** Recharts bar, pie, and activity line charts computed strictly from actual detection history.
- **About Model:** YOLO11m architecture, dataset split (`251/23/12`), training config, independent test metrics, and limitations.

## Environment Configuration

Copy `.env.example` to `.env` if needed:

```text
VITE_API_BASE_URL=http://127.0.0.1:8000
```

## Setup & Startup (Windows PowerShell)

Use `npm.cmd` because PowerShell execution policy blocks `npm.ps1` by default:

```powershell
cd "C:\Users\charv\Projects\New folder\Tower_Detection_Project\frontend"
npm.cmd install
npm.cmd run dev
```

Frontend dev server: `http://localhost:5173`
