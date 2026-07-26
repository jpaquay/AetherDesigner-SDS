import React from 'react';

export function FlutterPortal() {
  return (
    <div className="w-full h-full min-h-screen bg-slate-950 flex flex-col relative overflow-hidden">
      <iframe
        id="flutter-standalone-frame"
        src="/a2ui_flutter/index.html"
        className="w-full flex-1 border-0 h-full"
        title="Flutter Web Standalone Dashboard Portal"
      />
    </div>
  );
}
