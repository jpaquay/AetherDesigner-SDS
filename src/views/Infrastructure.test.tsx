import React from 'react';
import { render, screen, waitFor, fireEvent, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Infrastructure } from './Infrastructure';
import { InfraResource } from '@/src/types';

describe('Infrastructure Component', () => {
  let mockEventSourceInstance: any;

  beforeEach(() => {
    // Mock fetch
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

  const mockResources: InfraResource[] = [
    { id: '1', name: 'my-gcp-cluster', provider: 'gcp', type: 'Kubernetes Cluster', status: 'Ready' },
    { id: '2', name: 'my-aws-rds', provider: 'aws', type: 'RDS Database', status: 'Synced' },
    { id: '3', name: 'my-azure-storage', provider: 'azure', type: 'Storage Account', status: 'Ready' },
    { id: '4', name: 'local-edge-node', provider: 'local', type: 'Edge Node', status: 'Offline' },
  ];

  it('fetches and renders infrastructure resources', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      json: async () => mockResources,
    });

    render(<Infrastructure />);

    await waitFor(() => {
      expect(screen.getByText('my-gcp-cluster')).toBeInTheDocument();
      expect(screen.getByText('my-aws-rds')).toBeInTheDocument();
      expect(screen.getByText('my-azure-storage')).toBeInTheDocument();
      expect(screen.getByText('local-edge-node')).toBeInTheDocument();
    });

    // Check fetch URL
    expect(global.fetch).toHaveBeenCalledWith('/api/infrastructure');
  });

  it('filters resources based on search query', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      json: async () => mockResources,
    });

    render(<Infrastructure />);

    // Wait for initial render
    await waitFor(() => {
      expect(screen.getByText('my-gcp-cluster')).toBeInTheDocument();
    });

    // Search for AWS resource
    const searchInput = screen.getByPlaceholderText('Search resources...');
    fireEvent.change(searchInput, { target: { value: 'aws' } });

    await waitFor(() => {
      expect(screen.getByText('my-aws-rds')).toBeInTheDocument();
      expect(screen.queryByText('my-gcp-cluster')).not.toBeInTheDocument();
      expect(screen.queryByText('my-azure-storage')).not.toBeInTheDocument();
    });
  });

  it('calculates provider percentages correctly', async () => {
    // 1 gcp, 1 aws, 1 azure, 1 local = 25% each
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      json: async () => mockResources,
    });

    render(<Infrastructure />);

    await waitFor(() => {
      expect(screen.getByText('my-gcp-cluster')).toBeInTheDocument();
    });

    // Find the percentage text values in the document.
    // Given the component renders percentages like <span>{getProviderPercentage('gcp')}%</span>
    // There are 4 providers in mockResources, each is 1 out of 4 (25%).
    const percentageElements = screen.getAllByText('25%');
    expect(percentageElements.length).toBe(4); // gcp, aws, azure, local
  });

  it('receives and renders SSE events', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      json: async () => [],
    });

    render(<Infrastructure />);

    // Trigger an SSE message
    const testEventData = {
      type: 'agent_dispatched',
      data: { agent_id: 'agent-123', bead_id: 'bead-456', status: 'Running' },
      timestamp: new Date().toISOString()
    };

    act(() => {
      if (mockEventSourceInstance.onmessage) {
        mockEventSourceInstance.onmessage({ data: JSON.stringify(testEventData) });
      }
    });

    // Wait for the new event to appear in the Recent Events list
    await waitFor(() => {
      expect(screen.getByText('Agent agent-123 dispatched for bead bead-456 (Running)')).toBeInTheDocument();
    });

    // Verify it connects to correct URL
    expect(global.EventSource).toHaveBeenCalledWith('/api/events');
  });

  it('cleans up EventSource on unmount', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      json: async () => [],
    });

    const { unmount } = render(<Infrastructure />);

    unmount();

    expect(mockEventSourceInstance.close).toHaveBeenCalled();
  });
});
