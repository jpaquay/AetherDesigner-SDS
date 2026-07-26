import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { SettingsModal } from './components/SettingsModal';
import { Catalog } from './views/Catalog';
import { Agents } from './views/Agents';
import { Deployments } from './views/Deployments';
import { Infrastructure } from './views/Infrastructure';
import { Substrate } from './views/Substrate';
import { SubstrateMonitoring } from './views/SubstrateMonitoring';
import { Platform } from './views/Platform';
import { A2UICanvas } from './views/A2UICanvas';
import { SREAgentLogs } from './views/SREAgentLogs';
import { VoiceSRETerminal } from './components/VoiceSRETerminal';

export default function App() {
  const [theme, setTheme] = useState<string>(() => {
    return localStorage.getItem('platform-theme') || 'classic';
  });
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('platform-theme', theme);
    // Apply theme class directly to document element for global transitions
    const html = document.documentElement;
    html.className = `theme-${theme}`;
  }, [theme]);

  return (
    <Router>
      <div className={`flex h-screen bg-bg-primary text-text-primary font-sans antialiased overflow-hidden theme-${theme} ${theme === 'cyber' ? 'cyber-grid-bg' : ''} ${theme === 'tactical' ? 'tactical-scanlines' : ''}`}>
        <Sidebar currentTheme={theme} onChangeTheme={setTheme} onOpenSettings={() => setIsSettingsOpen(true)} />
        <div className="flex-1 flex flex-col overflow-hidden relative">
          <VoiceSRETerminal />
          <main className="flex-1 overflow-y-auto">
          <Routes>
            <Route path="/platform" element={<Platform />} />
            <Route path="/" element={<Catalog />} />
            <Route path="/agents" element={<Agents />} />
            <Route path="/deployments" element={<Deployments />} />
            <Route path="/infrastructure" element={<Infrastructure />} />
            <Route path="/substrate" element={<Substrate />} />
            <Route path="/substrate-monitoring" element={<SubstrateMonitoring />} />
            <Route path="/a2ui" element={<A2UICanvas />} />
            <Route path="/sre-outputs" element={<SREAgentLogs />} />
          </Routes>
        </main>
        </div>
        <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
      </div>
    </Router>
  );
}
