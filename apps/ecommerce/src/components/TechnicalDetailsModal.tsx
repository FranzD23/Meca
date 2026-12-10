import React from 'react';
import { ProductItem } from '@mecanica-d/shared';
import { X, Clock, ShieldCheck, CheckCircle2, Wrench, Sparkles, Award } from 'lucide-react';

interface TechnicalDetailsModalProps {
  product: ProductItem | null;
  onClose: () => void;
  onBookItem: (product: ProductItem) => void;
}

export const TechnicalDetailsModal: React.FC<TechnicalDetailsModalProps> = ({
  product,
  onClose,
  onBookItem
}) => {
  if (!product) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-graphite-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-pearl-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="relative h-44 bg-graphite-900 overflow-hidden">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-graphite-950 via-graphite-900/60 to-transparent" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-6 right-6">
            <div className="flex items-center gap-2 mb-1">
              <span className="bg-amber-500 text-graphite-950 text-[11px] font-black uppercase px-2.5 py-0.5 rounded-full">
                {product.badge}
              </span>
              <span className="text-xs text-pearl-300 font-semibold">
                SKU: {product.sku}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white font-heading">
              {product.name}
            </h2>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          
          {/* Key metrics bar */}
          <div className="grid grid-cols-3 gap-3 p-3.5 bg-pearl-50 rounded-2xl border border-pearl-200 text-center">
            <div>
              <span className="text-[11px] font-bold text-graphite-700 block">Tiempo de Bahía</span>
              <span className="text-sm font-extrabold text-amber-600 flex items-center justify-center gap-1 mt-0.5">
                <Clock className="w-4 h-4" /> {product.estimatedTime}
              </span>
            </div>
            <div className="border-x border-pearl-200">
              <span className="text-[11px] font-bold text-graphite-700 block">Garantía Mecánica D</span>
              <span className="text-sm font-extrabold text-emerald-600 flex items-center justify-center gap-1 mt-0.5">
                <ShieldCheck className="w-4 h-4" /> Certificada
              </span>
            </div>
            <div>
              <span className="text-[11px] font-bold text-graphite-700 block">Precio Total</span>
              <span className="text-base font-black text-graphite-950 mt-0.5">
                ${product.price.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-sm font-extrabold text-graphite-900 uppercase tracking-wider mb-2 flex items-center gap-2">
              <Wrench className="w-4 h-4 text-cobalt-600" />
              Descripción Técnica y Procedimiento
            </h3>
            <p className="text-xs sm:text-sm text-graphite-700 leading-relaxed bg-white p-3 rounded-xl border border-pearl-200">
              {product.description}
            </p>
          </div>

          {/* Technical Specifications Grid */}
          <div>
            <h3 className="text-sm font-extrabold text-graphite-900 uppercase tracking-wider mb-2 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-500" />
              Ficha Técnica Homologada OEM
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 bg-pearl-50 rounded-xl border border-pearl-200">
                <span className="text-graphite-700 block text-[11px] font-medium">Marca Certificada</span>
                <span className="font-bold text-graphite-900">{product.specifications.brand}</span>
              </div>
              {product.specifications.viscosity && (
                <div className="p-2.5 bg-pearl-50 rounded-xl border border-pearl-200">
                  <span className="text-graphite-700 block text-[11px] font-medium">Grado de Viscosidad</span>
                  <span className="font-bold text-cobalt-700">{product.specifications.viscosity}</span>
                </div>
              )}
              {product.specifications.oemStandard && (
                <div className="p-2.5 bg-pearl-50 rounded-xl border border-pearl-200">
                  <span className="text-graphite-700 block text-[11px] font-medium">Norma / Estándar OEM</span>
                  <span className="font-bold text-graphite-900">{product.specifications.oemStandard}</span>
                </div>
              )}
              <div className="p-2.5 bg-pearl-50 rounded-xl border border-pearl-200">
                <span className="text-graphite-700 block text-[11px] font-medium">Cobertura de Garantía</span>
                <span className="font-bold text-emerald-700">{product.specifications.warranty}</span>
              </div>
            </div>
          </div>

          {/* Included in Workshop */}
          {product.specifications.includedItems && (
            <div>
              <h3 className="text-sm font-extrabold text-graphite-900 uppercase tracking-wider mb-2 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Qué incluye este servicio en taller
              </h3>
              <ul className="space-y-1.5 text-xs text-graphite-700 bg-emerald-50/50 p-3.5 rounded-2xl border border-emerald-200/60">
                {product.specifications.includedItems.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Key Advantages */}
          <div>
            <h3 className="text-sm font-extrabold text-graphite-900 uppercase tracking-wider mb-2 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Beneficios para el motor
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {product.features.map((feat, idx) => (
                <div key={idx} className="flex items-start gap-2 p-2 bg-pearl-50 rounded-lg">
                  <CheckCircle2 className="w-3.5 h-3.5 text-cobalt-600 mt-0.5 flex-shrink-0" />
                  <span className="text-graphite-700">{feat}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-5 bg-pearl-50 border-t border-pearl-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            <span className="text-xs text-graphite-700">Precio cerrado (Repuestos + Mano de Obra)</span>
            <div className="text-2xl font-black text-graphite-950 font-heading">
              ${product.price.toFixed(2)} USD
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={onClose}
              className="w-1/2 sm:w-auto px-4 py-2.5 rounded-xl border border-pearl-300 text-graphite-700 text-xs font-bold hover:bg-white transition-all"
            >
              Cerrar
            </button>
            <button
              onClick={() => {
                onBookItem(product);
                onClose();
              }}
              className="w-1/2 sm:w-auto px-6 py-2.5 rounded-xl bg-cobalt-600 hover:bg-cobalt-700 text-white text-xs font-bold shadow-md shadow-cobalt-600/25 transition-all flex items-center justify-center gap-1.5"
            >
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              Agendar en Bahía Express
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
