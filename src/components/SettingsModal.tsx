import React, { useState, useEffect } from 'react';
import { X, Eye, EyeOff, Key, Sliders, ShieldAlert, Cpu, Sparkles, CheckCircle2, RotateCcw } from 'lucide-react';
import { cn } from '../lib/utils';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState<'ai' | 'visuals'>('ai');
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [keyStatus, setKeyStatus] = useState<{ hasKey: boolean; checked: boolean }>({ hasKey: false, checked: false });
  const [notification, setNotification] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Visual state toggles persisted in localStorage
  const [scanlines, setScanlines] = useState(() => localStorage.getItem('pref-scanlines') !== 'false');
  const [glowGrid, setGlowGrid] = useState(() => localStorage.getItem('pref-glow') !== 'false');
  const [animations, setAnimations] = useState(() => localStorage.getItem('pref-animations') !== 'false');

  useEffect(() => {
    if (!isOpen) return;

    // Fetch key presence on mount
    fetch('/api/settings')
      .then(res => res.json())
      .then(data => setKeyStatus({ hasKey: data.hasKey, checked: true }))
      .catch(err => {
        console.error('Failed to check backend settings:', err);
        setKeyStatus({ hasKey: false, checked: true });
      });
  }, [isOpen]);

  useEffect(() => {
    localStorage.setItem('pref-scanlines', String(scanlines));
    localStorage.setItem('pref-glow', String(glowGrid));
    localStorage.setItem('pref-animations', String(animations));

    // Dynamic class bindings for real-time visual overrides
    const html = document.documentElement;
    if (scanlines) html.classList.add('enable-scanlines');
    else html.classList.remove('enable-scanlines');

    if (glowGrid) html.classList.add('enable-glow');
    else html.classList.remove('enable-glow');

    if (animations) html.classList.remove('disable-animations');
    else html.classList.add('disable-animations');
  }, [scanlines, glowGrid, animations]);

  const handleApplyKey = async () => {
    if (!apiKeyInput.trim()) return;
    setIsSubmitting(true);
    setNotification(null);

    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ geminiApiKey: apiKeyInput })
      });

      if (!res.ok) throw new Error('Failed to update key');
      const data = await res.json();

      setKeyStatus({ hasKey: data.hasKey, checked: true });
      setNotification({ type: 'success', text: 'Gemini AI Key applied successfully to the backend!' });
      setApiKeyInput('');
    } catch (err) {
      setNotification({ type: 'error', text: 'Error applying key to backend gateway.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClearKey = async () => {
    setIsSubmitting(true);
    setNotification(null);

    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ geminiApiKey: '' })
      });

      if (!res.ok) throw new Error('Failed to clear key');
      const data = await res.json();

      setKeyStatus({ hasKey: data.hasKey, checked: true });
      setNotification({ type: 'success', text: 'Dynamic key cleared. Reverted to server defaults.' });
      setApiKeyInput('');
    } catch (err) {
      setNotification({ type: 'error', text: 'Error reverting backend key.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Glass Backdrop */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" 
      />

      {/* Modal Dialog Card */}
      <div className="relative w-full max-w-lg bg-card-bg border border-card-border rounded-2xl shadow-2xl glass-effect overflow-hidden z-10 flex flex-col text-text-primary transition-all animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-6 border-b border-border-color flex justify-between items-center bg-bg-secondary/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-accent/15 border border-accent/25 rounded-lg text-accent">
              <Sliders size={18} />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight">System Settings</h2>
              <p className="text-[10px] text-text-secondary uppercase tracking-widest font-mono font-bold mt-0.5">Control Plane & Engine Preferences</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg border border-border-color/50 text-text-secondary hover:text-text-primary hover:bg-bg-tertiary/60 transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex bg-bg-tertiary/40 border-b border-border-color font-mono text-xs font-bold uppercase tracking-wider">
          <button
            onClick={() => setActiveTab('ai')}
            className={cn(
              "flex-1 py-3 text-center border-b-2 transition-all cursor-pointer",
              activeTab === 'ai' ? "border-accent text-accent bg-bg-secondary/30" : "border-transparent text-text-secondary hover:text-text-primary"
            )}
          >
            <span className="flex items-center justify-center gap-2"><Cpu size={14} /> AI Engine</span>
          </button>
          <button
            onClick={() => setActiveTab('visuals')}
            className={cn(
              "flex-1 py-3 text-center border-b-2 transition-all cursor-pointer",
              activeTab === 'visuals' ? "border-accent text-accent bg-bg-secondary/30" : "border-transparent text-text-secondary hover:text-text-primary"
            )}
          >
            <span className="flex items-center justify-center gap-2"><Sparkles size={14} /> Aesthetics</span>
          </button>
        </div>

        {/* Form Content */}
        <div className="p-6 flex-1 space-y-6">
          {notification && (
            <div className={cn(
              "p-3 rounded-lg border text-xs font-bold font-mono tracking-wide flex items-center gap-2.5",
              notification.type === 'success' 
                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" 
                : "bg-red-500/10 border-red-500/20 text-red-500"
            )}>
              {notification.type === 'success' ? <CheckCircle2 size={14} /> : <ShieldAlert size={14} />}
              {notification.text}
            </div>
          )}

          {activeTab === 'ai' ? (
            /* AI Engine Tab */
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] uppercase font-bold tracking-widest font-mono text-text-secondary">Gemini API Key</label>
                  {keyStatus.checked && (
                    <span className={cn(
                      "text-[9px] uppercase font-mono font-bold px-2 py-0.5 rounded border tracking-wider",
                      keyStatus.hasKey 
                        ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" 
                        : "bg-amber-500/10 border-amber-500/20 text-amber-500"
                    )}>
                      {keyStatus.hasKey ? "Live Key Configured" : "Default Mock Fallback"}
                    </span>
                  )}
                </div>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Enter your secure `GEMINI_API_KEY` to enable the platform engineer agent (`Aether`) to run real LLM workloads dynamically without server restarts.
                </p>
                <div className="relative">
                  <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary opacity-60" size={16} />
                  <input
                    type={showKey ? "text" : "password"}
                    value={apiKeyInput}
                    onChange={(e) => setApiKeyInput(e.target.value)}
                    placeholder={keyStatus.hasKey ? "••••••••••••••••••••••••••••••••••••" : "Paste your GEMINI_API_KEY here..."}
                    className="w-full bg-bg-tertiary border border-border-color rounded-lg pl-10 pr-10 py-2.5 text-sm text-text-primary focus:outline-none focus:border-accent transition-colors font-mono"
                  />
                  <button
                    onClick={() => setShowKey(!showKey)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary p-0.5 cursor-pointer"
                  >
                    {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={handleApplyKey}
                  disabled={isSubmitting || !apiKeyInput.trim()}
                  className="flex-1 py-2 bg-accent text-white font-bold font-mono text-xs uppercase tracking-wider rounded-lg hover:bg-accent/90 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {isSubmitting ? "Syncing..." : "Apply dynamic key"}
                </button>
                {keyStatus.hasKey && (
                  <button
                    onClick={handleClearKey}
                    disabled={isSubmitting}
                    title="Clear key and revert to system defaults"
                    className="p-2 border border-border-color text-text-secondary hover:text-text-primary hover:bg-bg-tertiary rounded-lg transition-all cursor-pointer flex items-center justify-center"
                  >
                    <RotateCcw size={16} />
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* Visual Preferences Tab */
            <div className="space-y-4">
              <p className="text-xs text-text-secondary leading-relaxed">
                Fine-tune portal layouts and visuals to achieve the absolute best performance and SRE aesthetic.
              </p>

              <div className="space-y-3.5 pt-2">
                {/* Scanlines Toggle */}
                <div className="flex items-center justify-between p-3 border border-border-color/60 rounded-xl bg-bg-tertiary/20 hover:bg-bg-tertiary/40 transition-colors">
                  <div>
                    <h4 className="text-xs font-bold text-text-primary font-mono uppercase tracking-wider">Tactical Scanlines</h4>
                    <p className="text-[10px] text-text-secondary mt-0.5 leading-relaxed">Toggle CRT overlay on Tactical Ops theme</p>
                  </div>
                  <button
                    onClick={() => setScanlines(!scanlines)}
                    className={cn(
                      "w-10 h-5 rounded-full p-0.5 transition-colors cursor-pointer",
                      scanlines ? "bg-accent" : "bg-bg-tertiary border border-border-color"
                    )}
                  >
                    <div className={cn(
                      "w-4 h-4 rounded-full bg-white shadow transition-transform",
                      scanlines ? "translate-x-5" : "translate-x-0"
                    )} />
                  </button>
                </div>

                {/* Animated Glowing Grids */}
                <div className="flex items-center justify-between p-3 border border-border-color/60 rounded-xl bg-bg-tertiary/20 hover:bg-bg-tertiary/40 transition-colors">
                  <div>
                    <h4 className="text-xs font-bold text-text-primary font-mono uppercase tracking-wider">Cyber Neon Grid</h4>
                    <p className="text-[10px] text-text-secondary mt-0.5 leading-relaxed">Toggle grid scan animations on Cyber-Onyx theme</p>
                  </div>
                  <button
                    onClick={() => setGlowGrid(!glowGrid)}
                    className={cn(
                      "w-10 h-5 rounded-full p-0.5 transition-colors cursor-pointer",
                      glowGrid ? "bg-accent" : "bg-bg-tertiary border border-border-color"
                    )}
                  >
                    <div className={cn(
                      "w-4 h-4 rounded-full bg-white shadow transition-transform",
                      glowGrid ? "translate-x-5" : "translate-x-0"
                    )} />
                  </button>
                </div>

                {/* Micro-animations */}
                <div className="flex items-center justify-between p-3 border border-border-color/60 rounded-xl bg-bg-tertiary/20 hover:bg-bg-tertiary/40 transition-colors">
                  <div>
                    <h4 className="text-xs font-bold text-text-primary font-mono uppercase tracking-wider">Visual Micro-Lifts</h4>
                    <p className="text-[10px] text-text-secondary mt-0.5 leading-relaxed">Toggle motion transitions and 3D card lift animations</p>
                  </div>
                  <button
                    onClick={() => setAnimations(!animations)}
                    className={cn(
                      "w-10 h-5 rounded-full p-0.5 transition-colors cursor-pointer",
                      animations ? "bg-accent" : "bg-bg-tertiary border border-border-color"
                    )}
                  >
                    <div className={cn(
                      "w-4 h-4 rounded-full bg-white shadow transition-transform",
                      animations ? "translate-x-5" : "translate-x-0"
                    )} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border-color bg-bg-tertiary/40 text-center font-mono text-[9px] text-text-secondary">
          AETHER OS BUILD v1.1.2 • HOST sweetsixty6 (amd64)
        </div>
      </div>
    </div>
  );
}
