import { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import { Images, RadioTower, Layers, Info } from 'lucide-react';
import StatisticsCard from '../components/StatisticsCard';

const CLASS_COLORS = ['#2563EB', '#10B981'];

export default function Analytics({ history, stats }) {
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
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">Analytics</h2>
        <p className="mt-1 text-sm text-[#64748B]">
          Real-time statistics calculated strictly from your actual detection history.
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-4 text-xs text-[#1E3A8A]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
        <p>
          Prediction confidence scores reflect model certainty for individual detections and are{' '}
          <strong>not</strong> model accuracy. View independent test evaluation metrics on the About
          Model page.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatisticsCard
          title="Total Images"
          value={stats.totalImages}
          subtitle="Processed runs"
          icon={Images}
          accent="blue"
        />
        <StatisticsCard
          title="Total Detections"
          value={stats.totalTowers}
          subtitle="Monopole + Supporting"
          icon={RadioTower}
          accent="green"
        />
        <StatisticsCard
          title="Monopole Count"
          value={stats.totalMonopole}
          subtitle="Class 0 total"
          icon={Layers}
          accent="blue"
          valueColor="blue"
        />
        <StatisticsCard
          title="Supporting Count"
          value={stats.totalSupporting}
          subtitle="Class 1 total"
          icon={Layers}
          accent="green"
          valueColor="green"
        />
      </div>

      {stats.totalImages > 0 ? (
        <>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <div className="saas-card p-5">
              <h3 className="mb-4 text-base font-semibold text-[#1E3A8A]">
                Tower Distribution Chart
              </h3>
              <div className="h-72">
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
                      {classData.map((_, index) => (
                        <Cell key={index} fill={CLASS_COLORS[index]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="saas-card p-5">
              <h3 className="mb-4 text-base font-semibold text-[#1E3A8A]">
                Detection Activity Chart
              </h3>
              <div className="h-72">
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
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <div className="saas-card flex flex-col justify-center p-6">
              <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
                Average Detection Confidence
              </p>
              <p className="mt-2 text-4xl font-bold text-[#2563EB]">
                {stats.totalTowers > 0 ? `${(stats.avgConfidence * 100).toFixed(1)}%` : 'N/A'}
              </p>
              <p className="mt-2 text-xs text-[#64748B]">
                Mean bounding-box confidence score across all {stats.totalTowers} detected tower
                {stats.totalTowers === 1 ? '' : 's'} (not model accuracy).
              </p>
            </div>

            <div className="saas-card p-5">
              <h3 className="mb-3 text-base font-semibold text-[#1E3A8A]">
                Class-Wise Detection Summary
              </h3>
              <div className="h-56">
                {stats.totalTowers > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={classData}
                        dataKey="count"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={52}
                        outerRadius={86}
                        paddingAngle={4}
                        label
                      >
                        {classData.map((_, index) => (
                          <Cell key={index} fill={CLASS_COLORS[index]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#FFFFFF',
                          border: '1px solid #E2E8F0',
                          borderRadius: '12px',
                          color: '#0F172A',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-[#64748B]">
                    No towers detected yet across processed images.
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="saas-card border-dashed p-14 text-center text-sm text-[#64748B]">
          Process one or more images on the Tower Detection page to populate live analytics charts.
        </div>
      )}
    </div>
  );
}
