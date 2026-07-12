import { useState } from 'react';
import { Layout } from './components/Layout';
import { CountryTrafficChart } from './components/charts/CountryTrafficChart';
import { VehicleTypeChart } from './components/charts/VehicleTypeChart';
import { AddDetectionForm } from './components/AddDetectionForm';

export default function App() {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <Layout>
      <div className="charts-grid" key={refreshKey}>
        <CountryTrafficChart />
        <VehicleTypeChart />
      </div>
      <AddDetectionForm onCreated={() => setRefreshKey((k) => k + 1)} />
    </Layout>
  );
}
