import { useEffect, useState } from 'react';
import { ScanSearch, Loader2, SlidersHorizontal, AlertCircle } from 'lucide-react';
import ImageUploader from '../components/ImageUploader';
import DetectionResult from '../components/DetectionResult';
import { detectTowers, extractApiError } from '../services/api';

const IMAGE_SIZES = [640, 800, 960, 1280];

export default function Detection({ health, onDetectionComplete }) {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [imageDims, setImageDims] = useState(null);
  const [conf, setConf] = useState(health?.confidence_threshold ?? 0.4);
  const [iou, setIou] = useState(health?.iou_threshold ?? 0.5);
  const [imgsz, setImgsz] = useState(health?.image_size ?? 960);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileSelect = (selectedFile) => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const objectUrl = URL.createObjectURL(selectedFile);
    setFile(selectedFile);
    setPreviewUrl(objectUrl);
    setImageDims(null);
    setResult(null);
    setError('');

    const img = new Image();
    img.onload = () => {
      setImageDims({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.src = objectUrl;
  };

  const handleRemove = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl('');
    setImageDims(null);
    setResult(null);
    setError('');
  };

  const handleDetect = async () => {
    if (!file) {
      setError('Please upload a JPG, JPEG, or PNG image first.');
      return;
    }
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await detectTowers(file, { conf, iou, imgsz });
      setResult(response);
      onDetectionComplete?.({
        filename: file.name,
        imageWidth: response.image_width,
        imageHeight: response.image_height,
        detections: response.detections,
        confThreshold: conf,
        iouThreshold: iou,
        imgsz,
      });
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
          Tower Detection
        </h2>
        <p className="mt-1 text-sm text-[#64748B]">
          Upload an image to run YOLO11m detection and inspect bounding boxes and confidence scores.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="saas-card p-5 xl:col-span-2">
          <h3 className="mb-4 text-base font-semibold text-[#0F172A]">Upload Tower Image</h3>
          <ImageUploader
            file={file}
            previewUrl={previewUrl}
            imageDims={imageDims}
            onFileSelect={handleFileSelect}
            onRemove={handleRemove}
            disabled={loading}
          />
        </div>

        <div className="saas-card flex flex-col justify-between p-5">
          <div className="space-y-5">
            <h3 className="flex items-center gap-2 text-base font-semibold text-[#0F172A]">
              <SlidersHorizontal className="h-4 w-4 text-[#2563EB]" />
              Detection Configuration
            </h3>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="conf-slider" className="font-medium text-[#0F172A]">
                  Confidence Threshold
                </label>
                <span className="rounded-md bg-[#EFF6FF] px-2 py-0.5 font-mono font-semibold text-[#2563EB]">
                  {conf.toFixed(2)}
                </span>
              </div>
              <input
                id="conf-slider"
                type="range"
                min="0.05"
                max="0.95"
                step="0.05"
                value={conf}
                disabled={loading}
                onChange={(e) => setConf(parseFloat(e.target.value))}
                className="w-full accent-[#2563EB]"
              />
              <p className="text-[11px] text-[#64748B]">
                Lower values show more candidates; higher values keep only confident detections.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="iou-slider" className="font-medium text-[#0F172A]">
                  IoU Threshold
                </label>
                <span className="rounded-md bg-[#EFF6FF] px-2 py-0.5 font-mono font-semibold text-[#2563EB]">
                  {iou.toFixed(2)}
                </span>
              </div>
              <input
                id="iou-slider"
                type="range"
                min="0.10"
                max="0.90"
                step="0.05"
                value={iou}
                disabled={loading}
                onChange={(e) => setIou(parseFloat(e.target.value))}
                className="w-full accent-[#2563EB]"
              />
              <p className="text-[11px] text-[#64748B]">
                Controls overlap suppression (NMS) between nearby bounding boxes.
              </p>
            </div>

            <div className="space-y-2">
              <label htmlFor="imgsz-select" className="block text-xs font-medium text-[#0F172A]">
                Image Size
              </label>
              <select
                id="imgsz-select"
                value={imgsz}
                disabled={loading}
                onChange={(e) => setImgsz(parseInt(e.target.value, 10))}
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              >
                {IMAGE_SIZES.map((size) => (
                  <option key={size} value={size}>
                    {size} × {size}{' '}
                    {size === 960 ? '(Default experimental)' : size === 640 ? '(Faster CPU)' : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-6 space-y-2.5">
            <button
              type="button"
              onClick={handleDetect}
              disabled={!file || loading}
              className="btn-primary flex w-full items-center justify-center gap-2 px-4 py-3 text-sm shadow-sm disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analysing tower structures...
                </>
              ) : (
                <>
                  <ScanSearch className="h-4 w-4" />
                  Run Tower Detection
                </>
              )}
            </button>

            <p className="text-center text-[11px] text-[#64748B]">
              Inference runs on FastAPI backend (
              {health?.device ? String(health.device).toUpperCase() : 'CPU'}).
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm text-[#991B1B]">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#EF4444]" />
          <div>
            <p className="font-semibold">Detection Failed</p>
            <p className="mt-0.5 text-xs">{error}</p>
          </div>
        </div>
      )}

      {result && (
        <DetectionResult result={result} originalUrl={previewUrl} filename={file?.name} />
      )}
    </div>
  );
}
