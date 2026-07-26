import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutGrid, Bot, Rocket, Cloud, Settings, Terminal, Sun, Zap, Droplet, Shield, ChevronLeft, ChevronRight, Box, BrainCircuit, Activity, Layers, AppWindow } from 'lucide-react';
import { cn } from '../lib/utils';

const navItems = [
  { icon: Layers, label: 'Platform', path: '/platform' },
  { icon: LayoutGrid, label: 'Catalog', path: '/' },
  { icon: Bot, label: 'Agents', path: '/agents' },
  { icon: Rocket, label: 'Deployments', path: '/deployments' },
  { icon: Cloud, label: 'Infrastructure', path: '/infrastructure' },
  { icon: Box, label: 'Substrate', path: '/substrate' },
  { icon: Activity, label: 'Substrate Telemetry', path: '/substrate-monitoring' },
  { icon: Box, label: 'A2UI Canvas', path: '/a2ui' },
  { icon: Terminal, label: 'SRE Output Stream', path: '/sre-outputs' },
];

interface SidebarProps {
  currentTheme: string;
  onChangeTheme: (theme: string) => void;
  onOpenSettings: () => void;
}

export function Sidebar({ currentTheme, onChangeTheme, onOpenSettings }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(() => {
    return localStorage.getItem('sidebar-collapsed') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('sidebar-collapsed', String(isCollapsed));
  }, [isCollapsed]);

  const themesList = ['classic', 'cyber', 'glass', 'tactical'];
  
  const handleCycleTheme = () => {
    const currentIndex = themesList.indexOf(currentTheme);
    const nextIndex = (currentIndex + 1) % themesList.length;
    onChangeTheme(themesList[nextIndex]);
  };

  return (
    <div className={cn(
      "bg-bg-secondary text-text-primary h-screen flex flex-col border-r border-border-color transition-all duration-300 ease-in-out",
      isCollapsed ? "w-20" : "w-64"
    )}>
      {/* Header */}
      <div className={cn(
        "h-20 border-b border-border-color flex items-center justify-between gap-2 px-6",
        isCollapsed && "px-4"
      )}>
        {!isCollapsed ? (
          <div className="flex items-center gap-3 overflow-hidden animate-in fade-in duration-200">
            <div className="w-8 h-8 bg-accent rounded flex items-center justify-center transition-colors">
              <Terminal size={20} className={currentTheme === 'classic' ? 'text-white' : 'text-text-primary'} />
            </div>
            <div className="flex flex-col">
              <h1 className={cn(
                "text-xl font-bold tracking-tighter italic font-serif",
                currentTheme === 'cyber' && "cyber-neon-glow text-text-secondary"
              )}>AETHER</h1>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex justify-center animate-in fade-in duration-200">
            <div className="w-8 h-8 bg-accent rounded flex items-center justify-center transition-colors hover:scale-105">
              <Terminal size={20} className={currentTheme === 'classic' ? 'text-white' : 'text-text-primary'} />
            </div>
          </div>
        )}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          className="p-1.5 rounded-lg border border-border-color/40 hover:bg-bg-tertiary text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
        >
          {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              cn(
                "flex items-center rounded-md transition-all duration-200 group font-medium cursor-pointer",
                isCollapsed ? "justify-center p-3.5" : "gap-3 px-4 py-3",
                isActive 
                  ? "bg-accent text-white shadow-sm" 
                  : "text-text-secondary hover:bg-bg-tertiary hover:text-text-primary"
              )
            }
          >
            <item.icon size={18} className="flex-shrink-0" />
            {!isCollapsed && <span className="text-sm font-semibold animate-in fade-in duration-200">{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Footer / Controls */}
      <div className={cn("p-6 border-t border-border-color space-y-5", isCollapsed && "px-4 py-6")}>
        {/* Real-time Theme Switcher or Cycle Button */}
        <div>
          {!isCollapsed ? (
            <div className="animate-in fade-in duration-200">
              <div className="text-[9px] uppercase font-bold tracking-widest text-text-secondary mb-2 px-1 font-mono">
                System Theme
              </div>
              <div className="grid grid-cols-4 gap-1 p-1 bg-bg-tertiary rounded-lg border border-border-color">
                {[
                  { id: 'classic', icon: Sun, label: 'Classic' },
                  { id: 'cyber', icon: Zap, label: 'Cyber-Onyx' },
                  { id: 'glass', icon: Droplet, label: 'Liquid Glass' },
                  { id: 'tactical', icon: Shield, label: 'Tactical Ops' },
                ].map((themeOpt) => (
                  <button
                    key={themeOpt.id}
                    onClick={() => onChangeTheme(themeOpt.id)}
                    title={themeOpt.label}
                    className={cn(
                      "p-2 rounded flex items-center justify-center transition-all duration-200 interactive-lift cursor-pointer",
                      currentTheme === themeOpt.id
                        ? "bg-accent text-white shadow-sm"
                        : "text-text-secondary hover:text-text-primary hover:bg-bg-secondary"
                    )}
                  >
                    <themeOpt.icon size={15} />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-1.5 animate-in fade-in duration-200">
              <div className="text-[8px] uppercase font-bold tracking-widest text-text-secondary font-mono scale-90">
                Theme
              </div>
              <button
                onClick={handleCycleTheme}
                title={`Cycle theme (Active: ${currentTheme})`}
                className="p-3 bg-bg-tertiary rounded-lg border border-border-color text-accent hover:text-accent-hover hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center justify-center"
              >
                {currentTheme === 'classic' && <Sun size={15} />}
                {currentTheme === 'cyber' && <Zap size={15} />}
                {currentTheme === 'glass' && <Droplet size={15} />}
                {currentTheme === 'tactical' && <Shield size={15} />}
              </button>
            </div>
          )}
        </div>

        {/* Dynamic Settings Toggle Trigger */}
        <div 
          onClick={onOpenSettings}
          className={cn(
            "flex items-center text-text-secondary hover:text-text-primary cursor-pointer transition-colors pt-1.5 border-t border-border-color/30",
            isCollapsed ? "justify-center" : "gap-3"
          )}
          title="Open System Settings"
        >
          <Settings size={18} className="hover:rotate-45 transition-transform duration-300" />
          {!isCollapsed && <span className="text-sm font-semibold animate-in fade-in duration-200">Settings</span>}
        </div>
      </div>
    </div>
  );
}
