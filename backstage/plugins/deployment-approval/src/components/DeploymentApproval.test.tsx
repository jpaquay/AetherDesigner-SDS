import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { DeploymentApproval } from './DeploymentApproval';

describe('DeploymentApproval', () => {
  it('renders the title', () => {
    render(<DeploymentApproval />);
    expect(screen.getByText('🚀 Pending Cloud Deploy Rollouts')).toBeInTheDocument();
  });

  it('renders pending approvals from internal state', async () => {
    render(<DeploymentApproval />);
    
    await waitFor(() => {
      expect(screen.getByText('release-v1.4.0 -> production')).toBeInTheDocument();
      expect(screen.getByText(/Rollout ID: rollout-a1b2/)).toBeInTheDocument();
    });
  });

  it('removes the rollout when approved is clicked', async () => {
    render(<DeploymentApproval />);
    
    await waitFor(() => {
      expect(screen.getByText('release-v1.4.0 -> production')).toBeInTheDocument();
    });

    const approveButton = screen.getByRole('button', { name: /Approve & Deploy/i });
    fireEvent.click(approveButton);

    await waitFor(() => {
      expect(screen.queryByText('release-v1.4.0 -> production')).not.toBeInTheDocument();
    });
  });
});
