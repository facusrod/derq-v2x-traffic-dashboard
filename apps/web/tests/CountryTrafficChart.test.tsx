import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { CountryTrafficChart } from '../src/components/charts/CountryTrafficChart';
import { apiClient } from '../src/api/client';

vi.mock('../src/api/client', () => ({
  apiClient: { get: vi.fn(), post: vi.fn() },
  ApiError: class ApiError extends Error {},
}));

const mockGet = apiClient.get as unknown as ReturnType<typeof vi.fn>;

describe('CountryTrafficChart', () => {
  beforeEach(() => {
    mockGet.mockReset();
  });

  it('shows a loading state, then renders country labels', async () => {
    mockGet.mockResolvedValue({
      data: [
        { country: 'United Arab Emirates', countryCode: 'AE', count: 10 },
        { country: 'Germany', countryCode: 'DE', count: 5 },
      ],
    });

    render(<CountryTrafficChart />);

    expect(screen.getByText(/loading/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(document.querySelectorAll('.recharts-rectangle')).toHaveLength(2);
    });
    expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
  });

  it('shows an error state with a working retry button', async () => {
    mockGet.mockRejectedValueOnce(new Error('network down'));

    render(<CountryTrafficChart />);

    await waitFor(() => {
      expect(screen.getByText(/failed to load data/i)).toBeInTheDocument();
    });

    mockGet.mockResolvedValueOnce({
      data: [
        { country: 'Japan', countryCode: 'JP', count: 3 },
        { country: 'Brazil', countryCode: 'BR', count: 2 },
      ],
    });

    await userEvent.click(screen.getByRole('button', { name: /retry/i }));

    await waitFor(() => {
      expect(document.querySelectorAll('.recharts-rectangle')).toHaveLength(2);
    });
    expect(screen.queryByText(/failed to load data/i)).not.toBeInTheDocument();
    expect(mockGet).toHaveBeenCalledTimes(2);
  });

  it('shows an empty state when there is no data', async () => {
    mockGet.mockResolvedValue({ data: [] });

    render(<CountryTrafficChart />);

    await waitFor(() => {
      expect(screen.getByText(/no data yet/i)).toBeInTheDocument();
    });
  });
});
