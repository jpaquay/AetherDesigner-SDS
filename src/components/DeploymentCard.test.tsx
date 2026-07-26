import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { DeploymentCard } from './DeploymentCard';
import { Deployment } from '@/src/types';

// Mock motion/react to prevent jsdom errors with animations
jest.mock('motion/react', () => ({
  motion: {
    div: ({ children, className }: any) => <div className={className}>{children}</div>,
  },
}));

// Mock ProviderIcon
jest.mock('./ProviderIcon', () => ({
  ProviderIcon: ({ provider }: { provider: string }) => <span data-testid={`provider-icon-${provider}`}>{provider}</span>,
}));

describe('DeploymentCard Component', () => {
  const baseDeployment: Deployment = {
    id: 'dep-123',
    component: 'test-service',
    environment: 'production',
    provider: 'gcp',
    status: 'success',
    timestamp: '2023-10-27T10:00:00Z',
  };

  it('renders a successful deployment correctly', () => {
    render(<DeploymentCard deployment={baseDeployment} index={0} />);

    // Check component name
    expect(screen.getByText('test-service')).toBeInTheDocument();

    // Check ID and timestamp (using regex as format depends on local timezone)
    expect(screen.getByText(/dep-123/)).toBeInTheDocument();

    // Check environment
    expect(screen.getByText('production')).toBeInTheDocument();

    // Check provider icon and text
    expect(screen.getByTestId('provider-icon-gcp')).toBeInTheDocument();

    // Check status-specific text colors (indicates success)
    expect(screen.getByText('Crossplane Provision')).toHaveClass('text-emerald-500');
    expect(screen.getByText('Traffic Shift')).toHaveClass('text-emerald-500');
  });

  it('renders a running deployment correctly', () => {
    const runningDeployment: Deployment = {
      ...baseDeployment,
      status: 'running',
    };
    render(<DeploymentCard deployment={runningDeployment} index={1} />);

    // Check status-specific text colors (indicates running)
    expect(screen.getByText('Crossplane Provision')).toHaveClass('text-blue-500');
    expect(screen.getByText('Traffic Shift')).toHaveClass('opacity-40');
  });

  it('renders a failed deployment correctly', () => {
    const failedDeployment: Deployment = {
      ...baseDeployment,
      status: 'failed',
    };
    render(<DeploymentCard deployment={failedDeployment} index={2} />);

    // Check status-specific text colors (indicates failed)
    expect(screen.getByText('Crossplane Provision')).toHaveClass('text-blue-500');
    expect(screen.getByText('Traffic Shift')).toHaveClass('opacity-40');
  });

  it('renders namespace when provided', () => {
    const deploymentWithNamespace: Deployment = {
      ...baseDeployment,
      namespace: 'test-namespace',
    };
    render(<DeploymentCard deployment={deploymentWithNamespace} index={0} />);

    expect(screen.getByText('test-namespace')).toBeInTheDocument();
  });
});
