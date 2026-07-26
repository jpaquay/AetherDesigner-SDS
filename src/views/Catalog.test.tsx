import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Catalog } from './Catalog';

describe('Catalog Component', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders the loading state initially', async () => {
    (global.fetch as jest.Mock)
      .mockResolvedValueOnce({ json: async () => [] })
      .mockResolvedValueOnce({ json: async () => [] });

    render(<Catalog />);
    expect(screen.getByText('Loading dynamic components graph...')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.queryByText('Loading dynamic components graph...')).not.toBeInTheDocument();
    });
  });

  it('renders the components after fetching and handles tab switching', async () => {
    const mockComponents = [
      { id: '1', name: 'service-a', type: 'service', owner: 'team-a', lifecycle: 'production', status: 'healthy', buildReport: { slsaLevel: 3 }, vulnerabilities: { total: 0 }, crypto: { signatureStatus: 'verified' } },
      { id: '2', name: 'service-b', type: 'service', owner: 'team-b', lifecycle: 'experimental', status: 'failed', buildReport: { slsaLevel: 1 }, vulnerabilities: { total: 1, critical: 1 }, crypto: { signatureStatus: 'failed' } },
      { id: '3', name: 'service-c', type: 'service', owner: 'team-c', lifecycle: 'deprecated', status: 'degraded', buildReport: { slsaLevel: 2 }, vulnerabilities: { total: 0 }, crypto: { signatureStatus: 'verified' } },
      { id: '4', name: 'library-a', type: 'library', owner: 'team-d', lifecycle: 'production', status: 'healthy', buildReport: { slsaLevel: 3 }, vulnerabilities: { total: 0 }, crypto: { signatureStatus: 'verified', hash: 'sha256:1234567890abcdef' } },
    ];

    (global.fetch as jest.Mock)
      .mockResolvedValueOnce({ json: async () => mockComponents })
      .mockResolvedValueOnce({ json: async () => [] });

    render(<Catalog />);

    // Wait for initial render of services
    await waitFor(() => {
      expect(screen.getByText('service-a')).toBeInTheDocument();
      expect(screen.getByText('service-b')).toBeInTheDocument();
      expect(screen.getByText('service-c')).toBeInTheDocument();
    });

    // Verify library is NOT in the document initially
    expect(screen.queryByText('library-a')).not.toBeInTheDocument();

    // Switch to Libraries tab
    const librariesTab = screen.getByRole('button', { name: /Installed Libraries/i });
    fireEvent.click(librariesTab);

    // Verify library IS in the document and services are NOT
    await waitFor(() => {
      expect(screen.getByText('library-a')).toBeInTheDocument();
      expect(screen.queryByText('service-a')).not.toBeInTheDocument();
      expect(screen.queryByText('service-b')).not.toBeInTheDocument();
      expect(screen.queryByText('service-c')).not.toBeInTheDocument();
    });
  });

  it('renders empty state correctly if no components returned', async () => {
    (global.fetch as jest.Mock)
      .mockResolvedValueOnce({ json: async () => [] })
      .mockResolvedValueOnce({ json: async () => [] });

    render(<Catalog />);

    await waitFor(() => {
      expect(screen.queryByText('Loading dynamic components graph...')).not.toBeInTheDocument();
    });

    // It should render the headers but no rows
    expect(screen.getByText('Service Name')).toBeInTheDocument();
    expect(screen.queryByText('service-a')).not.toBeInTheDocument();
  });
});
