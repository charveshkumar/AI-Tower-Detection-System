import { useState } from 'react';
import { Trash2, Eye, X, History as HistoryIcon } from 'lucide-react';
import ConfidenceBadge, { ClassBadge } from '../components/ConfidenceBadge';

export default function History({ history, onDelete, onClear }) {
  const [selected, setSelected] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const handleDeleteRecord = (item) => {
    if (window.confirm(`Delete detection record for "${item.filename}"?`)) {
      onDelete(item.id);
      if (selected?.id === item.id) setSelected(null);
    }
  };

  const handleConfirmClear = () => {
    onClear();
    setConfirmClear(false);
    setSelected(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            <HistoryIcon className="h-6 w-6 text-[#2563EB]" />
            Detection History
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            Lightweight metadata stored locally in your browser (annotated images are not stored in
            localStorage).
          </p>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="btn-danger inline-flex items-center gap-1.5 px-4 py-2 text-xs"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear History
          </button>
        )}
      </div>

      <div className="saas-card overflow-hidden">
        {history.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#BFDBFE] bg-[#EFF6FF] text-xs uppercase tracking-wider text-[#1E3A8A]">
                <tr>
                  <th className="px-5 py-3">Image Name</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Time</th>
                  <th className="px-5 py-3">Total Detections</th>
                  <th className="px-5 py-3">Monopole</th>
                  <th className="px-5 py-3">Supporting</th>
                  <th className="px-5 py-3">Avg Confidence</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {history.map((item) => {
                  const dt = new Date(item.timestamp);
                  return (
                    <tr key={item.id} className="hover:bg-[#F8FAFC]">
                      <td className="max-w-[220px] truncate px-5 py-3.5 font-medium text-[#0F172A]">
                        {item.filename}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-xs text-[#64748B]">
                        {dt.toLocaleDateString()}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-xs text-[#64748B]">
                        {dt.toLocaleTimeString()}
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-[#0F172A]">
                        {item.totalDetections}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-semibold text-[#2563EB]">
                          {item.monopoleCount}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-xs font-semibold text-[#047857]">
                          {item.supportingCount}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        {item.totalDetections > 0 ? (
                          <ConfidenceBadge confidence={item.avgConfidence} />
                        ) : (
                          <span className="text-xs text-[#94A3B8]">—</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelected(item)}
                            className="btn-secondary p-1.5"
                            title="View detection details"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteRecord(item)}
                            className="btn-danger p-1.5"
                            title="Delete record"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-5 py-14 text-center text-sm text-[#64748B]">
            No detection records saved yet. Run a detection on the Tower Detection page to start
            building your history.
          </div>
        )}
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#EFF6FF] px-5 py-4">
              <div>
                <h3 className="text-sm font-bold text-[#1E3A8A]">{selected.filename}</h3>
                <p className="text-xs text-[#64748B]">
                  {new Date(selected.timestamp).toLocaleString()} • {selected.imageWidth} ×{' '}
                  {selected.imageHeight} px
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-white hover:text-[#0F172A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div className="grid grid-cols-3 gap-3 text-center text-xs">
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                  <p className="text-[#64748B]">Confidence Threshold</p>
                  <p className="mt-1 font-mono font-semibold text-[#2563EB]">
                    {selected.confThreshold}
                  </p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                  <p className="text-[#64748B]">IoU Threshold</p>
                  <p className="mt-1 font-mono font-semibold text-[#2563EB]">
                    {selected.iouThreshold}
                  </p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                  <p className="text-[#64748B]">Inference Size</p>
                  <p className="mt-1 font-mono font-semibold text-[#0F172A]">{selected.imgsz} px</p>
                </div>
              </div>

              {selected.detections.length > 0 ? (
                <div className="max-h-64 overflow-y-auto rounded-xl border border-[#E2E8F0]">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F8FAFC] text-[#64748B]">
                      <tr>
                        <th className="px-4 py-2.5">Class</th>
                        <th className="px-4 py-2.5">Confidence</th>
                        <th className="px-4 py-2.5">Bounding Box (x1, y1, x2, y2)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {selected.detections.map((d, i) => (
                        <tr key={i}>
                          <td className="px-4 py-2.5">
                            <ClassBadge className={d.class_name} />
                          </td>
                          <td className="px-4 py-2.5">
                            <ConfidenceBadge confidence={d.confidence} />
                          </td>
                          <td className="px-4 py-2.5 font-mono text-[#0F172A]">
                            ({d.bounding_box.x1}, {d.bounding_box.y1}, {d.bounding_box.x2},{' '}
                            {d.bounding_box.y2})
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] py-6 text-center text-xs text-[#64748B]">
                  No tower structures were detected in this image.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {confirmClear && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-4 backdrop-blur-sm"
          onClick={() => setConfirmClear(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-[#0F172A]">Clear all detection history?</h3>
            <p className="mt-2 text-xs text-[#64748B]">
              This will permanently remove all {history.length} saved detection record
              {history.length === 1 ? '' : 's'} from your browser.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="btn-secondary px-4 py-2 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmClear}
                className="btn-danger px-4 py-2 text-xs"
              >
                Yes, Clear All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
