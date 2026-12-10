import React from 'react';
import { Wrench, Bell, ShieldCheck, ExternalLink } from 'lucide-react';

interface HeaderBarProps {
  plateNumber: string;
  vehicleName: string;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({ plateNumber, vehicleName }) => {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-pearl-200 px-4 py-3 shadow-sm">
      <div className="flex items-center justify-between">
        
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-cobalt-600 flex items-center justify-center text-white shadow-sm shadow-cobalt-600/30">
            <Wrench className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-black text-graphite-950 font-heading">
                Mecánica Automotriz <span className="text-cobalt-600">D</span>
              </span>
              <span className="bg-cobalt-50 text-cobalt-700 text-[10px] font-bold px-1.5 py-0.2 rounded border border-cobalt-200">
                PWA
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-graphite-700">
              <span className="font-bold text-graphite-900 bg-pearl-100 px-1.5 py-0.5 rounded">
                {plateNumber}
              </span>
              <span>•</span>
              <span className="truncate max-w-[130px] font-medium">{vehicleName}</span>
            </div>
          </div>
        </div>

        {/* Action Icons */}
        <div className="flex items-center gap-2">
          <a
            href="http://localhost:3000"
            target="_blank"
            rel="noreferrer"
            title="Ir a Landing Ecommerce"
            className="p-2 rounded-xl bg-pearl-100 text-graphite-700 hover:text-cobalt-600 transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
          </a>
          <button
            className="relative p-2 rounded-xl bg-pearl-100 text-graphite-700 hover:text-cobalt-600 transition-colors"
            title="Notificaciones de taller"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          </button>
        </div>

      </div>
    </header>
  );
};
