import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ChartCard } from '../ChartCard';
import { useTrafficData } from '../../hooks/useTrafficData';
import { usePrefersDarkMode } from '../../hooks/usePrefersDarkMode';
import {
  CATEGORICAL_COLORS_DARK,
  CATEGORICAL_COLORS_LIGHT,
  CHART_INK_DARK,
  CHART_INK_LIGHT,
} from '../../styles/palette';
import type { CountryTraffic } from '../../types/traffic';

export function CountryTrafficChart() {
  const { data, loading, error, refetch } = useTrafficData<CountryTraffic[]>(
    '/api/traffic/by-country',
  );
  const isDark = usePrefersDarkMode();
  const colors = isDark ? CATEGORICAL_COLORS_DARK : CATEGORICAL_COLORS_LIGHT;
  const ink = isDark ? CHART_INK_DARK : CHART_INK_LIGHT;

  return (
    <ChartCard
      title="Country-wise Traffic"
      loading={loading}
      error={error}
      isEmpty={!data || data.length === 0}
      onRetry={refetch}
    >
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16 }}>
          <CartesianGrid horizontal={false} stroke={ink.gridline} />
          <XAxis type="number" tick={{ fill: ink.muted, fontSize: 12 }} stroke={ink.baseline} />
          <YAxis
            type="category"
            dataKey="country"
            width={130}
            tick={{ fill: ink.secondary, fontSize: 12 }}
            stroke={ink.baseline}
          />
          <Tooltip
            cursor={{ fill: 'transparent' }}
            contentStyle={{ fontSize: 13 }}
            formatter={(value: number) => [`${value} detections`, undefined]}
          />
          <Bar dataKey="count" radius={[0, 4, 4, 0]} maxBarSize={22}>
            {data?.map((entry, index) => (
              <Cell key={entry.countryCode} fill={colors[index % colors.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
