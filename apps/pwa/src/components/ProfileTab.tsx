import React from 'react';
import { User, Car, ShieldCheck, Clock, Phone, MapPin, ChevronRight, Gauge, AlertCircle } from 'lucide-react';

export const ProfileTab: React.FC = () => {
  return (
    <div className="p-4 space-y-4 pb-28">
      
      {/* Profile Header */}
      <div className="bg-white p-5 rounded-3xl border border-pearl-200 shadow-sm flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cobalt-600 to-cobalt-800 text-white font-black text-xl flex items-center justify-center shadow-md shadow-cobalt-600/30">
          CM
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-extrabold text-graphite-900 truncate">
              Carlos Mendoza Ramos
            </h2>
            <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-1.5 py-0.5 rounded border border-emerald-200">
              Cliente VIP
            </span>
          </div>
          <p className="text-xs text-graphite-600 truncate">+51 984 123 456</p>
          <span className="text-[11px] text-cobalt-600 font-bold">5 servicios completados</span>
        </div>
      </div>

      {/* Next Oil Change Mileage Countdown */}
      <div className="bg-gradient-to-br from-cobalt-50 to-pearl-100 p-5 rounded-3xl border border-cobalt-200 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-cobalt-700 flex items-center gap-1.5">
            <Gauge className="w-4 h-4 text-cobalt-600" /> Próximo Mantenimiento
          </span>
          <span className="text-xs font-extrabold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
            A los 50,000 km
          </span>
        </div>

        <div className="mt-3">
          <div className="flex justify-between items-baseline mb-1">
            <span className="text-xs font-bold text-graphite-700">Odómetro actual: 48,500 km</span>
            <span className="text-xs font-black text-cobalt-700 font-heading">Faltan 1,500 km</span>
          </div>
          <div className="w-full bg-pearl-200 h-2.5 rounded-full overflow-hidden">
            <div className="bg-cobalt-600 h-full rounded-full" style={{ width: '85%' }} />
          </div>
          <p className="text-[11px] text-graphite-600 mt-2">
            Aceite recomendado: <strong className="text-graphite-900">Full Sintético 5W-30 API SP</strong>. Te avisaremos cuando falten 300 km.
          </p>
        </div>
      </div>

      {/* Registered Vehicles */}
      <div className="bg-white p-5 rounded-3xl border border-pearl-200 shadow-sm space-y-3">
        <h3 className="text-xs font-bold text-graphite-600 uppercase tracking-wider flex items-center gap-1.5">
          <Car className="w-4 h-4 text-cobalt-600" /> Mis Vehículos Guardados
        </h3>

        <div className="p-3.5 bg-pearl-50 rounded-2xl border border-pearl-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white border border-pearl-200 flex items-center justify-center text-cobalt-600 font-bold">
              🚗
            </div>
            <div>
              <span className="text-xs font-extrabold text-graphite-900 block">
                Toyota Corolla 1.8 Dual VVT-i
              </span>
              <span className="text-[11px] font-mono font-bold text-graphite-600">
                Placa: BCV-712 &bull; 2021 &bull; Gris Grafito
              </span>
            </div>
          </div>
          <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
            En Taller
          </span>
        </div>
      </div>

      {/* Direct Contact & Support */}
      <div className="bg-white p-5 rounded-3xl border border-pearl-200 shadow-sm space-y-3">
        <h3 className="text-xs font-bold text-graphite-600 uppercase tracking-wider flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-600" /> Soporte & Taller Central
        </h3>

        <div className="space-y-2 text-xs">
          <a
            href="tel:+51980000123"
            className="flex items-center justify-between p-3 rounded-xl bg-pearl-50 hover:bg-pearl-100 transition-colors"
          >
            <div className="flex items-center gap-2 text-graphite-800">
              <Phone className="w-4 h-4 text-cobalt-600" />
              <span>Llamar al Jefe de Taller</span>
            </div>
            <ChevronRight className="w-4 h-4 text-graphite-600" />
          </a>

          <div className="p-3 rounded-xl bg-pearl-50 flex items-center gap-2 text-graphite-800">
            <MapPin className="w-4 h-4 text-amber-500" />
            <span>Av. Automotriz 1450, Lima (Bahía 02)</span>
          </div>
        </div>
      </div>

    </div>
  );
};
