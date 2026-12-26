import { useState } from 'react';
import { Download, Maximize2, X, CheckCircle2, AlertTriangle } from 'lucide-react';
import ConfidenceBadge, { ClassBadge } from './ConfidenceBadge';

export default function DetectionResult({ result, originalUrl, filename }) {
  const [viewMode, setViewMode] = useState('compare');
  const [zoomOpen, setZoomOpen] = useState(false);

  if (!result) return null;

  const annotatedSrc = `data:image/jpeg;base64,${result.annotated_image}`;
  const hasDetections = result.total_detections > 0;

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = annotatedSrc;
    const baseName = (filename || 'tower_image').replace(/\.[^.]+$/, '');
    link.download = `${baseName}_detected.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="saas-card space-y-5 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
        <div className="flex items-center gap-3">
          {hasDetections ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-1 text-xs font-bold text-[#047857]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              SUCCESS
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-1 text-xs font-bold text-[#B45309]">
              <AlertTriangle className="h-3.5 w-3.5" />
              NO DETECTION
            </span>
          )}
          <div>
            <p className="text-sm font-semibold text-[#0F172A]">{result.message}</p>
            <p className="text-xs text-[#64748B]">
              {result.total_detections} tower{result.total_detections === 1 ? '' : 's'} detected •{' '}
              {result.image_width} × {result.image_height} px
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-1 text-xs">
            {[
              { id: 'annotated', label: 'Annotated' },
              { id: 'original', label: 'Original' },
              { id: 'compare', label: 'Compare' },
            ].map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setViewMode(mode.id)}
                className={`rounded-lg px-3 py-1 font-medium transition ${
                  viewMode === mode.id
                    ? 'bg-[#2563EB] text-white shadow-sm'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setZoomOpen(true)}
            className="btn-secondary inline-flex items-center gap-1.5 px-3 py-2 text-xs"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            Zoom
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="btn-success inline-flex items-center gap-1.5 px-4 py-2 text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            Download Annotated Image
          </button>
        </div>
      </div>

      <div
        className={`grid gap-4 ${
          viewMode === 'compare' ? 'grid-cols-1 xl:grid-cols-2' : 'grid-cols-1'
        }`}
      >
        {(viewMode === 'original' || viewMode === 'compare') && originalUrl && (
          <div className="overflow-hidden rounded-xl border border-[#E2E8F0]">
            <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Original Image
            </div>
            <div className="flex max-h-[500px] items-center justify-center bg-[#F8FAFC] p-3">
              <img
                src={originalUrl}
                alt="Original upload"
                className="max-h-[460px] w-auto rounded-lg object-contain"
              />
            </div>
          </div>
        )}

        {(viewMode === 'annotated' || viewMode === 'compare') && (
          <div className="overflow-hidden rounded-xl border border-[#BFDBFE]">
            <div className="border-b border-[#BFDBFE] bg-[#EFF6FF] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              Annotated Detection Image
            </div>
            <div className="flex max-h-[500px] items-center justify-center bg-[#F8FAFC] p-3">
              <img
                src={annotatedSrc}
                alt="Annotated detection output"
                onClick={() => setZoomOpen(true)}
                className="max-h-[460px] w-auto cursor-zoom-in rounded-lg object-contain"
              />
            </div>
          </div>
        )}
      </div>

      <div>
        <h3 className="mb-3 text-sm font-semibold text-[#0F172A]">Bounding Box Information</h3>
        {hasDetections ? (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {result.detections.map((det, idx) => {
              const isMonopole = det.class_name === 'monopole_tower';
              return (
                <div
                  key={`${det.class_id}-${idx}`}
                  className={`rounded-xl border p-4 ${
                    isMonopole
                      ? 'border-[#BFDBFE] bg-[#EFF6FF]/60'
                      : 'border-[#A7F3D0] bg-[#ECFDF5]/60'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[#64748B]">#{idx + 1}</span>
                      <ClassBadge className={det.class_name} />
                    </div>
                    <ConfidenceBadge confidence={det.confidence} />
                  </div>

                  <div className="mt-3 grid grid-cols-4 gap-2 text-center">
                    {[
                      { label: 'X1', val: det.bounding_box.x1 },
                      { label: 'Y1', val: det.bounding_box.y1 },
                      { label: 'X2', val: det.bounding_box.x2 },
                      { label: 'Y2', val: det.bounding_box.y2 },
                    ].map((coord) => (
                      <div
                        key={coord.label}
                        className="rounded-lg border border-[#E2E8F0] bg-white px-2 py-1.5"
                      >
                        <p className="text-[10px] font-medium text-[#64748B]">{coord.label}</p>
                        <p className="font-mono text-xs font-semibold text-[#0F172A]">
                          {coord.val}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] px-5 py-10 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFFBEB] text-[#F59E0B]">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <p className="text-sm font-semibold text-[#0F172A]">No tower structures detected.</p>
            <p className="mt-1 text-xs text-[#64748B]">
              Try another image or adjust the detection configuration.
            </p>
          </div>
        )}
      </div>

      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/80 p-4 backdrop-blur-sm"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            className="absolute right-5 top-5 rounded-xl bg-white p-2 text-[#0F172A] shadow-lg hover:bg-[#EFF6FF]"
            aria-label="Close zoom preview"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={annotatedSrc}
            alt="Zoomed annotated detection"
            className="max-h-[90vh] max-w-[92vw] rounded-2xl border border-white/20 bg-white object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
