import axios from 'axios';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '') || 'http://127.0.0.1:8000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
});

export function extractApiError(error) {
  if (axios.isAxiosError(error)) {
    if (error.response?.data?.detail) {
      return typeof error.response.data.detail === 'string'
        ? error.response.data.detail
        : JSON.stringify(error.response.data.detail);
    }
    if (error.code === 'ERR_NETWORK') {
      return `Cannot connect to FastAPI backend at ${API_BASE_URL}. Make sure Uvicorn is running.`;
    }
    if (error.code === 'ECONNABORTED') {
      return 'Request timed out while running CPU inference. Try reducing image size to 640.';
    }
    return error.message || 'An unexpected API error occurred.';
  }
  return error?.message || 'An unexpected error occurred.';
}

export async function getRoot() {
  const { data } = await apiClient.get('/');
  return data;
}

export async function checkHealth() {
  const { data } = await apiClient.get('/health', { timeout: 8000 });
  return data;
}

export async function getClasses() {
  const { data } = await apiClient.get('/api/v1/classes');
  return data;
}

export async function detectTowers(file, { conf = 0.4, iou = 0.5, imgsz = 960 } = {}) {
  const formData = new FormData();
  formData.append('file', file);

  const { data } = await apiClient.post('/api/v1/detect', formData, {
    params: { conf, iou, imgsz },
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export default apiClient;
