import type { ReactNode } from 'react';

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="app">
      <header className="app-header">
        <h1>DERQ V2X Traffic Dashboard</h1>
        <p>Real-time detection data from smart intersections, by country and vehicle type.</p>
      </header>
      {children}
    </div>
  );
}
