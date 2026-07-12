import { render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { VehicleTypeChart } from '../src/components/charts/VehicleTypeChart';
import { apiClient } from '../src/api/client';

vi.mock('../src/api/client', () => ({
  apiClient: { get: vi.fn(), post: vi.fn() },
  ApiError: class ApiError extends Error {},
}));

const mockGet = apiClient.get as unknown as ReturnType<typeof vi.fn>;

describe('VehicleTypeChart', () => {
  beforeEach(() => {
    mockGet.mockReset();
  });

  it('renders a legend entry per vehicle type', async () => {
    mockGet.mockResolvedValue({
      data: [
        { vehicleType: 'CAR', count: 20 },
        { vehicleType: 'BUS', count: 4 },
      ],
    });

    render(<VehicleTypeChart />);

    await waitFor(() => {
      expect(screen.getByText('Car')).toBeInTheDocument();
    });
    expect(screen.getByText('Bus')).toBeInTheDocument();
  });

  it('shows an empty state when there is no data', async () => {
    mockGet.mockResolvedValue({ data: [] });

    render(<VehicleTypeChart />);

    await waitFor(() => {
      expect(screen.getByText(/no data yet/i)).toBeInTheDocument();
    });
  });
});
