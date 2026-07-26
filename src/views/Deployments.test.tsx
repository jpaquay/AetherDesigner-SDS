import React from 'react';
import { render, screen, waitFor, fireEvent, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Deployments } from './Deployments';

// Mock motion/react to avoid jsdom rendering issues with animations
jest.mock('motion/react', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  },
}));

// Mock InfrastructureStats as it does its own data fetching which we don't want to deal with here
jest.mock('../components/InfrastructureStats', () => ({
  InfrastructureStats: () => <div data-testid="mock-infra-stats">Infrastructure Stats</div>
}));

describe('Deployments Component', () => {
  let mockEventSourceInstance: any;

  beforeEach(() => {
    global.fetch = jest.fn();

    // Mock EventSource
    mockEventSourceInstance = {
      onmessage: null,
      onerror: null,
      close: jest.fn(),
    };
    global.EventSource = jest.fn(() => mockEventSourceInstance) as any;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  const mockDeployments = [
    {
      id: 'dep-1',
      component: 'auth-service',
      environment: 'production',
      provider: 'gcp',
      status: 'success',
      timestamp: new Date().toISOString(),
      namespace: 'core-services'
    },
    {
      id: 'dep-2',
      component: 'payment-processor',
      environment: 'staging',
      provider: 'aws',
      status: 'running',
      timestamp: new Date().toISOString(),
      namespace: 'finance'
    },
    {
      id: 'dep-3',
      component: 'legacy-backend',
      environment: 'production',
      provider: 'azure',
      status: 'failed',
      timestamp: new Date().toISOString(),
      namespace: 'legacy'
    }
  ];

  const mockNamespaces = ['core-services', 'finance', 'legacy', 'frontend'];

  const setupFetchMock = () => {
    (global.fetch as jest.Mock).mockImplementation((url) => {
      if (url === '/api/deployments') {
        return Promise.resolve({ json: () => Promise.resolve(mockDeployments) });
      }
      if (url === '/api/namespaces') {
        return Promise.resolve({ json: () => Promise.resolve(mockNamespaces) });
      }
      return Promise.reject(new Error(`Unhandled request: ${url}`));
    });
  };

  it('fetches and renders deployments and namespaces', async () => {
    setupFetchMock();
    render(<Deployments />);

    // Verify loading state
    expect(screen.getByText('Loading dynamic pipeline stats...')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('auth-service')).toBeInTheDocument();
    });

    expect(screen.getByText('payment-processor')).toBeInTheDocument();
    expect(screen.getByText('legacy-backend')).toBeInTheDocument();

    // Verify namespaces in dropdown
    const select = screen.getByRole('combobox');
    expect(select).toBeInTheDocument();

    // We can't directly check the options exist simply by text without considering the select role because option text may not be rendered alone, but we can verify the values are present in options
    expect(screen.getByRole('option', { name: 'core-services' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'finance' })).toBeInTheDocument();

    expect(global.fetch).toHaveBeenCalledWith('/api/deployments');
    expect(global.fetch).toHaveBeenCalledWith('/api/namespaces');
  });

  it('filters deployments based on search query', async () => {
    setupFetchMock();
    render(<Deployments />);

    await waitFor(() => {
      expect(screen.getByText('auth-service')).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText('Search deployments...');
    fireEvent.change(searchInput, { target: { value: 'payment' } });

    expect(screen.queryByText('auth-service')).not.toBeInTheDocument();
    expect(screen.getByText('payment-processor')).toBeInTheDocument();
    expect(screen.queryByText('legacy-backend')).not.toBeInTheDocument();
  });

  it('filters deployments based on selected namespace', async () => {
    setupFetchMock();
    render(<Deployments />);

    await waitFor(() => {
      expect(screen.getByText('auth-service')).toBeInTheDocument();
    });

    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: 'finance' } });

    expect(screen.queryByText('auth-service')).not.toBeInTheDocument();
    expect(screen.getByText('payment-processor')).toBeInTheDocument();
    expect(screen.queryByText('legacy-backend')).not.toBeInTheDocument();
  });

  it('shows no deployments found when filters do not match anything', async () => {
    setupFetchMock();
    render(<Deployments />);

    await waitFor(() => {
      expect(screen.getByText('auth-service')).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText('Search deployments...');
    fireEvent.change(searchInput, { target: { value: 'nonexistent-query' } });

    expect(screen.getByText('No deployments found matching current criteria.')).toBeInTheDocument();
  });

  it('receives and renders SSE events for agent_dispatched', async () => {
    setupFetchMock();
    render(<Deployments />);

    await waitFor(() => {
      expect(screen.getByText('auth-service')).toBeInTheDocument();
    });

    const testEventData = {
      type: 'agent_dispatched',
      data: { agent_id: 'agent-789', bead_id: 'bead-123', status: 'In Progress' },
      timestamp: new Date().toISOString()
    };

    act(() => {
      if (mockEventSourceInstance.onmessage) {
        mockEventSourceInstance.onmessage({ data: JSON.stringify(testEventData) });
      }
    });

    await waitFor(() => {
      expect(screen.getByText('Agent agent-789 dispatched for bead bead-123 (In Progress)')).toBeInTheDocument();
    });
  });

  it('receives and renders SSE events for infrastructure_scaled', async () => {
    setupFetchMock();
    render(<Deployments />);

    await waitFor(() => {
      expect(screen.getByText('auth-service')).toBeInTheDocument();
    });

    const testEventData = {
      type: 'infrastructure_scaled',
      data: { nodes: 5, status: 'Success' },
      timestamp: new Date().toISOString()
    };

    act(() => {
      if (mockEventSourceInstance.onmessage) {
        mockEventSourceInstance.onmessage({ data: JSON.stringify(testEventData) });
      }
    });

    await waitFor(() => {
      expect(screen.getByText('Infrastructure scaled to 5 nodes (Success)')).toBeInTheDocument();
    });
  });

  it('cleans up EventSource on unmount', async () => {
    setupFetchMock();
    const { unmount } = render(<Deployments />);

    unmount();

    expect(mockEventSourceInstance.close).toHaveBeenCalled();
  });
});
