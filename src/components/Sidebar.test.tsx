import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import { Sidebar } from './Sidebar';

describe('Sidebar Component', () => {
  const mockOnChangeTheme = jest.fn();
  const mockOnOpenSettings = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    // Mock localStorage
    Storage.prototype.getItem = jest.fn(() => 'false');
    Storage.prototype.setItem = jest.fn();
  });

  const renderSidebar = (currentTheme = 'classic') => {
    return render(
      <MemoryRouter>
        <Sidebar
          currentTheme={currentTheme}
          onChangeTheme={mockOnChangeTheme}
          onOpenSettings={mockOnOpenSettings}
        />
      </MemoryRouter>
    );
  };

  it('renders the sidebar and navigation items', () => {
    renderSidebar();

    // Check header
    expect(screen.getByText('AETHER')).toBeInTheDocument();

    // Check navigation items
    expect(screen.getByText('Catalog')).toBeInTheDocument();
    expect(screen.getByText('Agents')).toBeInTheDocument();
    expect(screen.getByText('Deployments')).toBeInTheDocument();
    expect(screen.getByText('Infrastructure')).toBeInTheDocument();
    expect(screen.getByText('Substrate')).toBeInTheDocument();
  });

  it('toggles collapse state when the toggle button is clicked', () => {
    renderSidebar();

    const toggleButton = screen.getByTitle('Collapse Sidebar');
    fireEvent.click(toggleButton);

    expect(localStorage.setItem).toHaveBeenCalledWith('sidebar-collapsed', 'true');
    expect(screen.queryByText('AETHER')).not.toBeInTheDocument(); // Header should be hidden
    expect(screen.getByTitle('Expand Sidebar')).toBeInTheDocument();

    const expandButton = screen.getByTitle('Expand Sidebar');
    fireEvent.click(expandButton);
    expect(localStorage.setItem).toHaveBeenCalledWith('sidebar-collapsed', 'false');
    expect(screen.getByText('AETHER')).toBeInTheDocument();
  });

  it('calls onOpenSettings when settings option is clicked', () => {
    renderSidebar();

    const settingsButton = screen.getByTitle('Open System Settings');
    fireEvent.click(settingsButton);

    expect(mockOnOpenSettings).toHaveBeenCalledTimes(1);
  });

  describe('Theme Switching', () => {
    it('allows selecting a theme from the grid when expanded', () => {
      renderSidebar();

      const cyberThemeBtn = screen.getByTitle('Cyber-Onyx');
      fireEvent.click(cyberThemeBtn);

      expect(mockOnChangeTheme).toHaveBeenCalledWith('cyber');
    });

    it('cycles through themes when collapsed', () => {
      // Start with collapsed state
      Storage.prototype.getItem = jest.fn(() => 'true');
      renderSidebar('classic');

      const cycleBtn = screen.getByTitle('Cycle theme (Active: classic)');
      fireEvent.click(cycleBtn);

      expect(mockOnChangeTheme).toHaveBeenCalledWith('cyber');
    });
  });
});
