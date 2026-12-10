import React, { useState } from 'react';
import { Car, Search, ShieldCheck, CheckCircle } from 'lucide-react';

interface VehicleFilterBarProps {
  onVehicleSelected: (vehicle: string) => void;
}

export const VehicleFilterBar: React.FC<VehicleFilterBarProps> = ({ onVehicleSelected }) => {
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const [isApplied, setIsApplied] = useState(false);

  const makes = ['Toyota', 'Hyundai', 'Nissan', 'Mazda', 'Kia', 'Chevrolet', 'Ford', 'Honda'];
  const modelsMap: Record<string, string[]> = {
    Toyota: ['Corolla', 'Yaris', 'Hilux', 'RAV4'],
    Hyundai: ['Tucson', 'Elantra', 'Accent', 'Santa Fe'],
    Nissan: ['Versa', 'Sentra', 'Frontier', 'Kicks'],
    Mazda: ['Mazda 3', 'CX-5', 'CX-30'],
    Kia: ['Sportage', 'Rio', 'Cerato', 'Sorento'],
    Chevrolet: ['Sail', 'Tracker', 'Onix', 'D-Max'],
    Ford: ['Ranger', 'EcoSport', 'Explorer'],
    Honda: ['Civic', 'CR-V', 'HR-V']
  };

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (make) {
      setIsApplied(true);
      onVehicleSelected(make);
    }
  };

  const handleReset = () => {
    setMake('');
    setModel('');
    setYear('');
    setIsApplied(false);
    onVehicleSelected('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
      <div className="bg-white rounded-2xl shadow-xl border border-pearl-200 p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <Car className="w-5 h-5 text-cobalt-600" />
            <span className="font-extrabold text-sm sm:text-base text-graphite-900">
              ¿Qué auto manejas? Encuentra repuestos y lubricantes 100% compatibles:
            </span>
          </div>
          {isApplied && (
            <div className="flex items-center gap-2">
              <span className="text-xs bg-emerald-50 text-emerald-700 font-bold px-2.5 py-1 rounded-full border border-emerald-200 flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5" /> Compatibilidad Verificada: {make} {model} {year}
              </span>
              <button
                onClick={handleReset}
                className="text-xs text-graphite-700 hover:text-amber-600 underline font-semibold"
              >
                Limpiar
              </button>
            </div>
          )}
        </div>

        <form onSubmit={handleApply} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-graphite-700 uppercase mb-1">Marca</label>
            <select
              value={make}
              onChange={(e) => {
                setMake(e.target.value);
                setModel('');
              }}
              className="w-full bg-pearl-50 border border-pearl-300 rounded-xl px-3 py-2 text-xs font-semibold text-graphite-900 focus:ring-2 focus:ring-cobalt-600 focus:outline-none"
            >
              <option value="">Selecciona Marca</option>
              {makes.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-graphite-700 uppercase mb-1">Modelo</label>
            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              disabled={!make}
              className="w-full bg-pearl-50 border border-pearl-300 rounded-xl px-3 py-2 text-xs font-semibold text-graphite-900 disabled:opacity-50 focus:ring-2 focus:ring-cobalt-600 focus:outline-none"
            >
              <option value="">{make ? 'Selecciona Modelo' : 'Primero elige marca'}</option>
              {make && modelsMap[make]?.map((mod) => (
                <option key={mod} value={mod}>{mod}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-graphite-700 uppercase mb-1">Año</label>
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-full bg-pearl-50 border border-pearl-300 rounded-xl px-3 py-2 text-xs font-semibold text-graphite-900 focus:ring-2 focus:ring-cobalt-600 focus:outline-none"
            >
              <option value="">Año de Fabricación</option>
              {[2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015, 2014, 2012, 2010].map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={!make}
              className="w-full py-2.5 px-4 bg-cobalt-600 hover:bg-cobalt-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-md shadow-cobalt-600/20 transition-all flex items-center justify-center gap-1.5"
            >
              <Search className="w-3.5 h-3.5" />
              Filtrar Compatibilidad OEM
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
