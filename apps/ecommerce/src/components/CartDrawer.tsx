import React from 'react';
import { ProductItem } from '@mecanica-d/shared';
import { X, Trash2, Clock, ShieldCheck, ArrowRight, ShoppingBag } from 'lucide-react';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: ProductItem[];
  onRemoveItem: (id: string) => void;
  onProceedToBooking: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onRemoveItem,
  onProceedToBooking
}) => {
  if (!isOpen) return null;

  const total = items.reduce((acc, item) => acc + item.price, 0);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-graphite-950/60 backdrop-blur-sm">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col justify-between">
          
          {/* Header */}
          <div className="p-5 border-b border-pearl-200 flex items-center justify-between bg-pearl-50">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-cobalt-600" />
              <h2 className="text-base font-bold text-graphite-900">
                Cotización de Repuestos & Servicios ({items.length})
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-graphite-600 hover:text-graphite-900 hover:bg-pearl-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Items List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {items.length === 0 ? (
              <div className="text-center py-16 space-y-3">
                <ShoppingBag className="w-12 h-12 text-pearl-300 mx-auto" />
                <p className="text-sm font-bold text-graphite-700">Tu cotización está vacía</p>
                <p className="text-xs text-graphite-600">
                  Explora nuestros 10 productos destacados y agrega los repuestos o aceites que tu vehículo necesita.
                </p>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 bg-pearl-50 rounded-2xl border border-pearl-200 flex items-center justify-between gap-3"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-14 h-14 object-cover rounded-xl border border-pearl-200 flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xs font-bold text-graphite-900 truncate">
                      {item.name}
                    </h3>
                    <div className="flex items-center gap-2 text-[11px] text-amber-600 font-semibold mt-0.5">
                      <Clock className="w-3 h-3" />
                      <span>{item.estimatedTime}</span>
                    </div>
                    <span className="text-xs font-black text-graphite-950 font-heading">
                      ${item.price.toFixed(2)}
                    </span>
                  </div>
                  <button
                    onClick={() => onRemoveItem(item.id)}
                    className="p-2 text-graphite-600 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          {items.length > 0 && (
            <div className="p-5 border-t border-pearl-200 bg-pearl-50 space-y-4">
              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-graphite-600">
                  <span>Subtotal repuestos e insumos:</span>
                  <span>${total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-graphite-600">
                  <span>Mano de obra especializada:</span>
                  <span className="text-emerald-600 font-bold">INCLUIDA</span>
                </div>
                <div className="flex justify-between text-sm font-extrabold text-graphite-950 pt-2 border-t border-pearl-200">
                  <span>Total Estimado:</span>
                  <span className="text-lg font-black font-heading">${total.toFixed(2)} USD</span>
                </div>
              </div>

              <button
                onClick={() => {
                  onClose();
                  onProceedToBooking();
                }}
                className="w-full py-3 bg-cobalt-600 hover:bg-cobalt-700 text-white font-bold rounded-xl text-sm shadow-md shadow-cobalt-600/25 flex items-center justify-center gap-2 transition-all"
              >
                <span>Agendar Instalación en Taller</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
