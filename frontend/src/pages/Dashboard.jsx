import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import {
  Images,
  RadioTower,
  ScanSearch,
  Layers,
  Server,
  ArrowRight,
  Clock,
} from 'lucide-react';
import StatisticsCard from '../components/StatisticsCard';

const CLASS_COLORS = ['#2563EB', '#10B981'];

export default function Dashboard({ health, stats, history }) {
  const isOnline = Boolean(health?.status === 'ok' && health?.model_loaded);
  const recent = history.slice(0, 5);

  const classData = useMemo(
    () => [
      { name: 'Monopole Tower', count: stats.totalMonopole },
      { name: 'Supporting Tower', count: stats.totalSupporting },
    ],
    [stats]
  );

  const activityData = useMemo(() => {
    const grouped = {};
    for (const item of [...history].reverse()) {
      const label = new Date(item.timestamp).toLocaleDateString();
      if (!grouped[label]) {
        grouped[label] = { date: label, images: 0, detections: 0 };
      }
      grouped[label].images += 1;
      grouped[label].detections += item.totalDetections;
    }
    return Object.values(grouped);
  }, [history]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            AI Tower Detection Dashboard
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            Monitor tower detection performance and analyse computer vision results.
          </p>
        </div>
        <Link
          to="/detect"
          className="btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm shadow-sm"
        >
          <ScanSearch className="h-4 w-4" />
          Run Tower Detection
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatisticsCard
          title="Total Images Processed"
          value={stats.totalImages}
          subtitle="From local detection history"
          icon={Images}
          accent="blue"
        />
        <StatisticsCard
          title="Total Towers Detected"
          value={stats.totalTowers}
          subtitle="Combined across both classes"
          icon={RadioTower}
          accent="green"
        />
        <StatisticsCard
          title="Monopole Towers"
          value={stats.totalMonopole}
          subtitle="Class 0 detections"
          icon={Layers}
          accent="blue"
          valueColor="blue"
        />
        <StatisticsCard
          title="Supporting Towers"
          value={stats.totalSupporting}
          subtitle="Class 1 detections"
          icon={Layers}
          accent="green"
          valueColor="green"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="saas-card p-5">
          <h3 className="text-base font-semibold text-[#0F172A]">Tower Class Distribution</h3>
          <p className="mb-4 text-xs text-[#64748B]">Monopole (Blue) vs Supporting Tower (Green)</p>
          {stats.totalTowers > 0 ? (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={classData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" stroke="#64748B" fontSize={12} />
                  <YAxis stroke="#64748B" fontSize={12} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: '12px',
                      color: '#0F172A',
                    }}
                  />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                    {classData.map((_, idx) => (
                      <Cell key={idx} fill={CLASS_COLORS[idx]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] text-xs text-[#64748B]">
              Run detections to populate class distribution chart.
            </div>
          )}
        </div>

        <div className="saas-card p-5">
          <h3 className="text-base font-semibold text-[#0F172A]">Detection Activity</h3>
          <p className="mb-4 text-xs text-[#64748B]">Images processed and towers detected over time</p>
          {activityData.length > 0 ? (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={activityData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="date" stroke="#64748B" fontSize={12} />
                  <YAxis stroke="#64748B" fontSize={12} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: '12px',
                      color: '#0F172A',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="images"
                    name="Images Processed"
                    stroke="#2563EB"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="detections"
                    name="Towers Detected"
                    stroke="#10B981"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] text-xs text-[#64748B]">
              No activity recorded yet.
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="saas-card p-5 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-base font-semibold text-[#0F172A]">
              <Clock className="h-4 w-4 text-[#2563EB]" />
              Recent Detection Activity
            </h3>
            <Link
              to="/history"
              className="text-xs font-semibold text-[#2563EB] hover:text-[#1E3A8A]"
            >
              View all
            </Link>
          </div>

          {recent.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#BFDBFE] bg-[#EFF6FF] text-xs uppercase tracking-wider text-[#1E3A8A]">
                  <tr>
                    <th className="rounded-l-lg px-4 py-2.5">Image</th>
                    <th className="px-4 py-2.5">Date</th>
                    <th className="px-4 py-2.5">Total</th>
                    <th className="px-4 py-2.5">Monopole</th>
                    <th className="rounded-r-lg px-4 py-2.5">Supporting</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {recent.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F8FAFC]">
                      <td className="max-w-[200px] truncate px-4 py-3 font-medium text-[#0F172A]">
                        {item.filename}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#64748B]">
                        {new Date(item.timestamp).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#0F172A]">
                        {item.totalDetections}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 text-xs font-semibold text-[#2563EB]">
                          {item.monopoleCount}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-[#ECFDF5] px-2 py-0.5 text-xs font-semibold text-[#047857]">
                          {item.supportingCount}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] px-4 py-10 text-center">
              <p className="text-sm text-[#64748B]">No images have been processed yet.</p>
              <Link
                to="/detect"
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:text-[#1E3A8A]"
              >
                Run your first tower detection <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>

        <div className="saas-card p-5">
          <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-[#0F172A]">
            <Server className="h-4 w-4 text-[#2563EB]" />
            System Status
          </h3>
          <dl className="space-y-3 text-sm">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
              <dt className="text-[#64748B]">Backend API</dt>
              <dd className={isOnline ? 'font-semibold text-[#10B981]' : 'font-semibold text-[#EF4444]'}>
                {isOnline ? 'Connected' : 'Unavailable'}
              </dd>
            </div>
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
              <dt className="text-[#64748B]">Model Loaded</dt>
              <dd className={health?.model_loaded ? 'font-semibold text-[#10B981]' : 'font-semibold text-[#F59E0B]'}>
                {health?.model_loaded ? 'Yes (best.pt)' : 'No'}
              </dd>
            </div>
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
              <dt className="text-[#64748B]">Architecture</dt>
              <dd className="font-semibold text-[#0F172A]">YOLO11m</dd>
            </div>
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
              <dt className="text-[#64748B]">Inference Device</dt>
              <dd className="font-semibold text-[#0F172A]">
                {health?.device ? String(health.device).toUpperCase() : 'Unknown'}
              </dd>
            </div>
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
              <dt className="text-[#64748B]">Default ImgSz</dt>
              <dd className="font-semibold text-[#0F172A]">{health?.image_size ?? 960} px</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[#64748B]">Engine</dt>
              <dd className="font-semibold text-[#0F172A]">Ultralytics YOLO</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
