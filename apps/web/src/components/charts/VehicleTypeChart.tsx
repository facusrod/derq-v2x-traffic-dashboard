import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { ChartCard } from '../ChartCard';
import { useTrafficData } from '../../hooks/useTrafficData';
import { usePrefersDarkMode } from '../../hooks/usePrefersDarkMode';
import { CATEGORICAL_COLORS_DARK, CATEGORICAL_COLORS_LIGHT, CHART_INK_DARK, CHART_INK_LIGHT } from '../../styles/palette';
import type { VehicleTypeTraffic } from '../../types/traffic';

const LABELS: Record<string, string> = {
  CAR: 'Car',
  TRUCK: 'Truck',
  BUS: 'Bus',
  MOTORCYCLE: 'Motorcycle',
  BICYCLE: 'Bicycle',
  PEDESTRIAN: 'Pedestrian',
};

export function VehicleTypeChart() {
  const { data, loading, error, refetch } = useTrafficData<VehicleTypeTraffic[]>(
    '/api/traffic/by-vehicle-type',
  );
  const isDark = usePrefersDarkMode();
  const colors = isDark ? CATEGORICAL_COLORS_DARK : CATEGORICAL_COLORS_LIGHT;
  const ink = isDark ? CHART_INK_DARK : CHART_INK_LIGHT;

  const chartData = data?.map((d) => ({ ...d, label: LABELS[d.vehicleType] ?? d.vehicleType }));

  return (
    <ChartCard
      title="Vehicle Type Distribution"
      loading={loading}
      error={error}
      isEmpty={!data || data.length === 0}
      onRetry={refetch}
    >
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={chartData}
            dataKey="count"
            nameKey="label"
            innerRadius={55}
            outerRadius={90}
            paddingAngle={2}
          >
            {chartData?.map((entry, index) => (
              <Cell key={entry.vehicleType} fill={colors[index % colors.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ fontSize: 13 }}
            formatter={(value: number, _name, item) => [
              `${value} detections`,
              item.payload.label,
            ]}
          />
          <Legend
            verticalAlign="bottom"
            wrapperStyle={{ fontSize: 12, color: ink.secondary }}
          />
        </PieChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
