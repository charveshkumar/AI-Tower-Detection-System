import { Cpu, Database, AlertTriangle, BarChart2, Layers } from 'lucide-react';

const TEST_METRICS = [
  { label: 'Precision', value: '57.39%', tone: 'text-[#2563EB]' },
  { label: 'Recall', value: '66.67%', tone: 'text-[#10B981]' },
  { label: 'mAP@50', value: '69.81%', tone: 'text-[#2563EB]' },
  { label: 'mAP@50-95', value: '49.80%', tone: 'text-[#0F172A]' },
];

const DATASET_SPLIT = [
  { split: 'Training', images: 251 },
  { split: 'Validation', images: 23 },
  { split: 'Testing', images: 12 },
  { split: 'Total', images: 286 },
];

export default function About({ health }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
          About Model
        </h2>
        <p className="mt-1 text-sm text-[#64748B]">
          YOLO11m architecture, dataset split, and independent test evaluation metrics.
        </p>
      </div>

      <div className="saas-card p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#2563EB]">
            <Cpu className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#0F172A]">YOLO11m Tower Detection Model</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
              Fine-tuned using the <strong className="text-[#0F172A]">Ultralytics YOLO11m</strong>{' '}
              object detection framework in Google Colab (NVIDIA Tesla T4 GPU) to detect two
              telecommunication tower categories: <strong className="text-[#2563EB]">Monopole Tower</strong>{' '}
              and <strong className="text-[#047857]">Supporting Tower</strong>.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {TEST_METRICS.map((metric) => (
          <div key={metric.label} className="saas-card p-5">
            <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[#64748B]">
              <BarChart2 className="h-3.5 w-3.5 text-[#2563EB]" />
              {metric.label}
            </p>
            <p className={`mt-2 text-3xl font-bold ${metric.tone}`}>{metric.value}</p>
            <p className="mt-1 text-xs text-[#64748B]">Independent test set (n = 12)</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="saas-card p-5">
          <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-[#0F172A]">
            <Layers className="h-4 w-4 text-[#2563EB]" />
            Model &amp; Training Information
          </h3>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between border-b border-[#E2E8F0] pb-2">
              <dt className="text-[#64748B]">Architecture</dt>
              <dd className="font-semibold text-[#0F172A]">YOLO11m</dd>
            </div>
            <div className="flex justify-between border-b border-[#E2E8F0] pb-2">
              <dt className="text-[#64748B]">Framework</dt>
              <dd className="font-semibold text-[#0F172A]">Ultralytics</dd>
            </div>
            <div className="flex justify-between border-b border-[#E2E8F0] pb-2">
              <dt className="text-[#64748B]">Number of Classes</dt>
              <dd className="font-semibold text-[#0F172A]">2 (monopole_tower, supporting_tower)</dd>
            </div>
            <div className="flex justify-between border-b border-[#E2E8F0] pb-2">
              <dt className="text-[#64748B]">Inference Device</dt>
              <dd className="font-semibold text-[#10B981]">
                {health?.device ? String(health.device).toUpperCase() : 'CPU (offline)'}
              </dd>
            </div>
            <div className="flex justify-between border-b border-[#E2E8F0] pb-2">
              <dt className="text-[#64748B]">Training Image Size / Batch</dt>
              <dd className="text-[#0F172A]">640 × 640 / 8</dd>
            </div>
            <div className="flex justify-between border-b border-[#E2E8F0] pb-2">
              <dt className="text-[#64748B]">Epochs (Configured / Actual)</dt>
              <dd className="text-[#0F172A]">100 / 60 (early stopping)</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#64748B]">Weights File</dt>
              <dd className="font-mono text-xs text-[#0F172A]">best.pt (38.64 MB)</dd>
            </div>
          </dl>
        </div>

        <div className="saas-card p-5">
          <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-[#0F172A]">
            <Database className="h-4 w-4 text-[#2563EB]" />
            Dataset Information
          </h3>
          <table className="w-full text-left text-sm">
            <thead className="bg-[#EFF6FF] text-xs uppercase tracking-wider text-[#1E3A8A]">
              <tr>
                <th className="rounded-l-lg px-4 py-2.5">Dataset</th>
                <th className="rounded-r-lg px-4 py-2.5 text-right">Images</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {DATASET_SPLIT.map((row) => (
                <tr key={row.split}>
                  <td
                    className={`px-4 py-2.5 ${
                      row.split === 'Total' ? 'font-bold text-[#0F172A]' : 'text-[#64748B]'
                    }`}
                  >
                    {row.split}
                  </td>
                  <td
                    className={`px-4 py-2.5 text-right font-mono ${
                      row.split === 'Total'
                        ? 'font-bold text-[#2563EB]'
                        : 'font-semibold text-[#0F172A]'
                    }`}
                  >
                    {row.images}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <p className="mt-4 text-xs leading-relaxed text-[#64748B]">
            An additional experimental inference configuration (imgsz = 960, conf = 0.40, IoU =
            0.50) detected towers in 11 of 12 test images. These settings are experimental and not
            yet independently validated as optimal.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-5">
        <h3 className="flex items-center gap-2 text-sm font-bold text-[#92400E]">
          <AlertTriangle className="h-4 w-4 text-[#F59E0B]" />
          Known Limitations &amp; Responsible Interpretation
        </h3>
        <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-[#92400E]">
          <li>
            The independent test dataset contains only <strong>12 images and 12 annotated instances</strong>,
            so reported metrics should be interpreted cautiously and do not claim production
            readiness.
          </li>
          <li>
            Prediction confidence scores represent individual box certainty and are distinct from
            dataset-level evaluation metrics (Precision, Recall, mAP).
          </li>
          <li>
            Local inference runs on CPU, so larger image sizes (960/1280) take longer than 640.
          </li>
        </ul>
      </div>
    </div>
  );
}
