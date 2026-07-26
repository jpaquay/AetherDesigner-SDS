import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { AgentDashboard } from './AgentDashboard';

// Mock the global fetch API
beforeEach(() => {
  global.fetch = jest.fn((url: string) => {
    if (url.includes('/api/substrate/actors')) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve([
          { id: 'actor-001', name: 'polecat-1', status: 'active', runtime: 'gvisor', nodeAffinity: 'sweetsixty6', memoryMb: 512, cpuMillicores: 500, beadId: 'gt-task-1' },
          { id: 'actor-002', name: 'polecat-2', status: 'suspended', runtime: 'gvisor', nodeAffinity: 'rpj', memoryMb: 1024, cpuMillicores: 1000, beadId: undefined }
        ])
      } as Response);
    }
    if (url.includes('/api/ax/status')) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({
          id: 'ax-ctrl-001',
          isLeader: true,
          leaseExpiresAt: new Date(Date.now() + 30000).toISOString(),
          nodeId: 'sweetsixty6',
          eventLogSize: 1247,
          activeActors: 2
        })
      } as Response);
    }
    return Promise.reject(new Error(`Unhandled URL in mock: ${url}`));
  }) as jest.Mock;
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('AgentDashboard', () => {
  it('renders the swarm dashboard title', async () => {
    render(<AgentDashboard />);
    await waitFor(() => {
      expect(screen.getByText('🤖 Agentic Swarm Cockpit')).toBeInTheDocument();
    });
  });

  it('displays mock agent data on load', async () => {
    render(<AgentDashboard />);
    
    // Check if the mock actors loaded
    await waitFor(() => {
      expect(screen.getByText('polecat-1')).toBeInTheDocument();
      expect(screen.getByText('polecat-2')).toBeInTheDocument();
      expect(screen.getByText('Bead: gt-task-1')).toBeInTheDocument();
    });
  });

  it('checks teleport button disabled states correctly', async () => {
    render(<AgentDashboard />);
    
    await waitFor(() => {
      // Find all Teleport buttons
      const teleportButtons = screen.getAllByRole('button', { name: /Teleport/i });
      expect(teleportButtons).toHaveLength(2);
      
      // Active actor's teleport button should be disabled
      expect(teleportButtons[0]).toBeDisabled();
      
      // Suspended actor's teleport button should be active
      expect(teleportButtons[1]).not.toBeDisabled();
    });
  });
});
