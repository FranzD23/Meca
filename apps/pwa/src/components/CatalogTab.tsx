import React, { useState } from 'react';
import { ProductItem } from '@mecanica-d/shared';
import { Clock, Plus, Check, ShieldCheck, Sparkles, ShoppingBag, ArrowRight } from 'lucide-react';

interface CatalogTabProps {
  products: ProductItem[];
  onSelectForOrder: (selectedItems: ProductItem[], totalCost: number, estimatedTotalMinutes: number) => void;
}

export const CatalogTab: React.FC<CatalogTabProps> = ({ products, onSelectForOrder }) => {
  const [selectedIds, setSelectedIds] = useState<string[]>(['prod-01']); // preselect Kit 5W-30
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const toggleSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      if (selectedIds.length > 1) {
        setSelectedIds(selectedIds.filter((item) => item !== id));
      }
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const selectedProducts = products.filter((p) => selectedIds.includes(p.id));

  // Parse estimated minutes from strings like "30 min", "45 min", "1h 30 min"
  const parseMinutes = (timeStr: string): number => {
    if (timeStr.includes('h')) {
      const parts = timeStr.split('h');
      const hours = parseInt(parts[0], 10) || 1;
      const mins = parseInt(parts[1], 10) || 0;
      return hours * 60 + mins;
    }
    const mins = parseInt(timeStr, 10);
    return isNaN(mins) ? 30 : mins;
  };

  const totalCost = selectedProducts.reduce((acc, p) => acc + p.price, 0);
  const totalMinutes = selectedProducts.reduce((acc, p) => acc + parseMinutes(p.estimatedTime), 0);

  // Calculate estimated completion time from now
  const now = new Date();
  const deliveryTime = new Date(now.getTime() + totalMinutes * 60000);
  const formattedDelivery = deliveryTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const filteredProducts = filterCategory === 'all'
    ? products
    : products.filter((p) => p.category === filterCategory);

  return (
    <div className="p-4 space-y-5 pb-28">
      
      {/* Simulation & Calculation Card */}
      <div className="bg-gradient-to-br from-graphite-900 via-graphite-950 to-cobalt-950 text-white p-5 rounded-3xl shadow-xl border border-graphite-800 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-cobalt-600/20 rounded-full blur-2xl pointer-events-none" />

        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] font-extrabold uppercase tracking-wider bg-amber-500/20 text-amber-400 border border-amber-500/30 px-2.5 py-0.5 rounded-full flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-400" /> Simulador de Presupuesto & Tiempos
          </span>
          <span className="text-xs text-pearl-300 font-semibold">
            {selectedProducts.length} seleccionados
          </span>
        </div>

        {/* Calculation Summary */}
        <div className="grid grid-cols-2 gap-3 my-4">
          <div className="p-3 bg-white/5 rounded-2xl border border-white/10">
            <span className="text-[11px] text-pearl-300 block font-medium">Coste Total Estimado</span>
            <span className="text-2xl font-black text-white font-heading">
              ${totalCost.toFixed(2)}
            </span>
            <span className="text-[10px] text-emerald-400 block font-medium mt-0.5">
              ✓ Incluye mano de obra e IGV
            </span>
          </div>

          <div className="p-3 bg-white/5 rounded-2xl border border-white/10">
            <span className="text-[11px] text-pearl-300 block font-medium">Tiempo de Entrega</span>
            <span className="text-xl font-black text-amber-400 font-heading flex items-center gap-1">
              <Clock className="w-4 h-4" /> ~{totalMinutes} min
            </span>
            <span className="text-[10px] text-pearl-200 block font-medium mt-0.5">
              Listo aprox: <strong className="text-white">{formattedDelivery}</strong>
            </span>
          </div>
        </div>

        {/* CTA to Schedule / Track */}
        <button
          onClick={() => onSelectForOrder(selectedProducts, totalCost, totalMinutes)}
          className="w-full py-3 bg-cobalt-600 hover:bg-cobalt-500 active:scale-[0.98] text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-lg shadow-cobalt-600/30 flex items-center justify-center gap-2 transition-all"
        >
          <span>Agendar & Rastrear Turno en Vivo</span>
          <ArrowRight className="w-4 h-4 text-amber-400" />
        </button>
      </div>

      {/* Category Filter Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs font-bold">
        {[
          { id: 'all', label: 'Todos' },
          { id: 'kit', label: 'Kits Express' },
          { id: 'oil', label: 'Aceites' },
          { id: 'part', label: 'Repuestos' },
          { id: 'service', label: 'Afinamiento' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilterCategory(tab.id)}
            className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition-all ${
              filterCategory === tab.id
                ? 'bg-cobalt-600 text-white shadow-sm'
                : 'bg-white text-graphite-700 border border-pearl-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Products List for Simulation */}
      <div className="space-y-3">
        {filteredProducts.map((prod) => {
          const isSelected = selectedIds.includes(prod.id);
          return (
            <div
              key={prod.id}
              onClick={() => toggleSelect(prod.id)}
              className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 bg-white ${
                isSelected
                  ? 'border-cobalt-600 shadow-md ring-1 ring-cobalt-600/30'
                  : 'border-pearl-200 hover:border-pearl-300'
              }`}
            >
              <img
                src={prod.image}
                alt={prod.name}
                className="w-16 h-16 object-cover rounded-xl border border-pearl-200 flex-shrink-0"
              />

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200">
                    {prod.badge}
                  </span>
                  <span className="text-[10px] text-graphite-600 flex items-center gap-0.5">
                    <Clock className="w-3 h-3 text-amber-600" /> {prod.estimatedTime}
                  </span>
                </div>

                <h3 className="text-xs font-bold text-graphite-900 truncate">
                  {prod.name}
                </h3>
                
                <p className="text-[11px] text-graphite-600 line-clamp-1 mt-0.5">
                  {prod.shortDescription}
                </p>

                <div className="flex items-center justify-between mt-1.5">
                  <span className="text-sm font-black text-graphite-950 font-heading">
                    ${prod.price.toFixed(2)}
                  </span>
                  <span className="text-[10px] text-emerald-700 font-semibold">
                    {prod.specifications.warranty.split(' ')[0]} {prod.specifications.warranty.split(' ')[1]}
                  </span>
                </div>
              </div>

              {/* Checkbox circle */}
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${
                  isSelected ? 'bg-cobalt-600 text-white' : 'border-2 border-pearl-300 text-transparent'
                }`}
              >
                <Check className="w-3.5 h-3.5 stroke-[3]" />
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
