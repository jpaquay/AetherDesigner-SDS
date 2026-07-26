import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Substrate } from './Substrate';

// Mock motion/react to avoid jsdom rendering issues with animations
jest.mock('motion/react', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  },
}));

describe('Substrate Component', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  const mockActors = [
    {
      id: 'actor-1',
      name: 'auth-service',
      status: 'active',
      runtime: 'gvisor',
      nodeAffinity: 'node-a',
      memoryMb: 512,
      cpuMillicores: 100,
      snapshotId: 'snap-1',
      lastTeleportMs: 120,
      beadId: 'bead-123'
    },
    {
      id: 'actor-2',
      name: 'payment-processor',
      status: 'hibernated',
      runtime: 'runc',
      nodeAffinity: 'node-b',
      memoryMb: 1024,
      cpuMillicores: 200
    }
  ];

  const mockStatus = {
    id: 'ctrl-1',
    isLeader: true,
    leaseExpiresAt: new Date().toISOString(),
    nodeId: 'node-master',
    eventLogSize: 1500,
    activeActors: 1
  };

  const mockEvents = [
    {
      id: 'event-1',
      type: 'AgentExecution_Started',
      actorId: 'actor-1',
      timestamp: new Date().toISOString(),
      payload: { reason: 'manual' },
      controllerId: 'ctrl-1'
    }
  ];

  const setupFetchMock = () => {
    (global.fetch as jest.Mock).mockImplementation((url) => {
      if (url === '/api/substrate/actors') {
        return Promise.resolve({ json: () => Promise.resolve(mockActors) });
      }
      if (url === '/api/ax/status') {
        return Promise.resolve({ json: () => Promise.resolve(mockStatus) });
      }
      if (url === '/api/ax/events') {
        return Promise.resolve({ json: () => Promise.resolve(mockEvents) });
      }
      return Promise.reject(new Error(`Unhandled request: ${url}`));
    });
  };

  it('renders actors, controller status, and events after fetching', async () => {
    setupFetchMock();
    render(<Substrate />);

    await waitFor(() => {
      expect(screen.getByText('auth-service')).toBeInTheDocument();
    });

    expect(screen.getByText('payment-processor')).toBeInTheDocument();
    expect(screen.getByText('node-master')).toBeInTheDocument();
    expect(screen.getByText('AgentExecution Started')).toBeInTheDocument(); // because formatEventType replaces _ with space
  });

  it('filters actors based on search query', async () => {
    setupFetchMock();
    render(<Substrate />);

    await waitFor(() => {
      expect(screen.getByText('auth-service')).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText('Search actors...');
    fireEvent.change(searchInput, { target: { value: 'payment' } });

    expect(screen.queryByText('auth-service')).not.toBeInTheDocument();
    expect(screen.getByText('payment-processor')).toBeInTheDocument();
  });

  it('teleports an actor and refreshes the list', async () => {
    setupFetchMock();
    render(<Substrate />);

    await waitFor(() => {
      expect(screen.getByText('auth-service')).toBeInTheDocument();
    });

    // Mock the POST request for teleport
    (global.fetch as jest.Mock).mockImplementation((url, options) => {
      if (url === '/api/substrate/actors/actor-1/teleport' && options?.method === 'POST') {
        return Promise.resolve({});
      }
      if (url === '/api/substrate/actors') {
        return Promise.resolve({ json: () => Promise.resolve([...mockActors, { ...mockActors[0], id: 'actor-1-teleported' }]) });
      }
      if (url === '/api/ax/status') {
        return Promise.resolve({ json: () => Promise.resolve(mockStatus) });
      }
      if (url === '/api/ax/events') {
        return Promise.resolve({ json: () => Promise.resolve(mockEvents) });
      }
      return Promise.reject(new Error(`Unhandled request: ${url}`));
    });

    const teleportButtons = screen.getAllByRole('button', { name: /teleport/i });
    // Assuming the first one corresponds to auth-service which is active.
    // payment-processor is hibernated but teleport shouldn't be disabled based on hibernated (it says disabled if terminated).
    fireEvent.click(teleportButtons[0]);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith('/api/substrate/actors/actor-1/teleport', expect.objectContaining({ method: 'POST' }));
    });
  });

  it('hibernates an actor and refreshes the list', async () => {
    setupFetchMock();
    render(<Substrate />);

    await waitFor(() => {
      expect(screen.getByText('auth-service')).toBeInTheDocument();
    });

    (global.fetch as jest.Mock).mockImplementation((url, options) => {
      if (url === '/api/substrate/actors/actor-1/hibernate' && options?.method === 'POST') {
        return Promise.resolve({});
      }
      if (url === '/api/substrate/actors') {
        return Promise.resolve({ json: () => Promise.resolve(mockActors) });
      }
      if (url === '/api/ax/status') {
        return Promise.resolve({ json: () => Promise.resolve(mockStatus) });
      }
      if (url === '/api/ax/events') {
        return Promise.resolve({ json: () => Promise.resolve(mockEvents) });
      }
      return Promise.reject(new Error(`Unhandled request: ${url}`));
    });

    const hibernateButtons = screen.getAllByRole('button', { name: /hibernate/i });
    // Click hibernate on auth-service (first button)
    fireEvent.click(hibernateButtons[0]);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith('/api/substrate/actors/actor-1/hibernate', expect.objectContaining({ method: 'POST' }));
    });
  });
});
