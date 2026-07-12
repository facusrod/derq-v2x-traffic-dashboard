import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { AddDetectionForm } from '../src/components/AddDetectionForm';
import { apiClient, ApiError } from '../src/api/client';

vi.mock('../src/api/client', () => ({
  apiClient: { get: vi.fn(), post: vi.fn() },
  ApiError: class ApiError extends Error {
    status: number;
    constructor(status: number, message: string) {
      super(message);
      this.status = status;
    }
  },
}));

const mockPost = apiClient.post as unknown as ReturnType<typeof vi.fn>;

describe('AddDetectionForm', () => {
  beforeEach(() => {
    mockPost.mockReset();
  });

  it('submits the form and notifies the parent on success', async () => {
    mockPost.mockResolvedValue({ data: { id: '1' } });
    const onCreated = vi.fn();
    const user = userEvent.setup();

    render(<AddDetectionForm onCreated={onCreated} />);

    await user.type(screen.getByLabelText(/^country$/i), 'Brazil');
    await user.type(screen.getByLabelText(/country code/i), 'br');
    await user.clear(screen.getByLabelText(/confidence/i));
    await user.type(screen.getByLabelText(/confidence/i), '0.95');

    await user.click(screen.getByRole('button', { name: /add detection/i }));

    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith(
        '/api/traffic',
        expect.objectContaining({ country: 'Brazil', countryCode: 'BR', confidence: 0.95 }),
      );
    });
    expect(onCreated).toHaveBeenCalled();
    expect(await screen.findByText(/added successfully/i)).toBeInTheDocument();
  });

  it('shows a validation error message from the API without calling onCreated', async () => {
    mockPost.mockRejectedValue(new ApiError(400, 'Validation failed'));
    const onCreated = vi.fn();
    const user = userEvent.setup();

    render(<AddDetectionForm onCreated={onCreated} />);

    await user.type(screen.getByLabelText(/^country$/i), 'Brazil');
    await user.type(screen.getByLabelText(/country code/i), 'br');

    await user.click(screen.getByRole('button', { name: /add detection/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/validation failed/i);
    expect(onCreated).not.toHaveBeenCalled();
  });
});
