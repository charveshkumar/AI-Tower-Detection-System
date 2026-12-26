import { useCallback, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'ai_tower_detection_history_v1';
const MAX_RECORDS = 100;

function readStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useDetectionHistory() {
  const [history, setHistory] = useState(readStorage);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors cleanly.
    }
  }, [history]);

  const addRecord = useCallback((entry) => {
    const detections = Array.isArray(entry.detections) ? entry.detections : [];
    const monopoleCount = detections.filter((d) => d.class_name === 'monopole_tower').length;
    const supportingCount = detections.filter((d) => d.class_name === 'supporting_tower').length;
    const avgConfidence =
      detections.length > 0
        ? detections.reduce((sum, d) => sum + Number(d.confidence || 0), 0) / detections.length
        : 0;

    const record = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      filename: entry.filename,
      timestamp: new Date().toISOString(),
      imageWidth: entry.imageWidth,
      imageHeight: entry.imageHeight,
      totalDetections: detections.length,
      monopoleCount,
      supportingCount,
      avgConfidence: Number(avgConfidence.toFixed(4)),
      confThreshold: entry.confThreshold,
      iouThreshold: entry.iouThreshold,
      imgsz: entry.imgsz,
      status: detections.length > 0 ? 'Detected' : 'No Tower',
      detections: detections.map((d) => ({
        class_id: d.class_id,
        class_name: d.class_name,
        confidence: d.confidence,
        bounding_box: d.bounding_box,
      })),
    };

    setHistory((prev) => [record, ...prev].slice(0, MAX_RECORDS));
    return record;
  }, []);

  const deleteRecord = useCallback((id) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  const stats = useMemo(() => {
    const totalImages = history.length;
    const totalTowers = history.reduce((sum, r) => sum + r.totalDetections, 0);
    const totalMonopole = history.reduce((sum, r) => sum + r.monopoleCount, 0);
    const totalSupporting = history.reduce((sum, r) => sum + r.supportingCount, 0);

    const allConfidences = history.flatMap((r) =>
      (r.detections || []).map((d) => Number(d.confidence || 0))
    );
    const avgConfidence =
      allConfidences.length > 0
        ? allConfidences.reduce((sum, c) => sum + c, 0) / allConfidences.length
        : 0;

    return {
      totalImages,
      totalTowers,
      totalMonopole,
      totalSupporting,
      avgConfidence,
    };
  }, [history]);

  return {
    history,
    stats,
    addRecord,
    deleteRecord,
    clearHistory,
  };
}
