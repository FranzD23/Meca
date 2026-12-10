import React, { useState } from 'react';
import { Tag, Sparkles, Clock, Copy, Check, ShieldCheck, Percent } from 'lucide-react';

export const PromosTab: React.FC = () => {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const promos = [
    {
      id: 'promo-1',
      code: 'EXPRESS20',
      title: '20% OFF en Segundo Cambio de Aceite Sintético',
      description: 'Válido para tu próximo cambio o para un segundo vehículo de la familia con lubricante 5W-30 o 0W-20.',
      expiry: 'Vence en 14 días',
      badge: 'Más Usado',
      accentColor: 'from-blue-600 to-cobalt-700'
    },
    {
      id: 'promo-2',
      code: 'OBDFREE',
      title: 'Escaneo OBD-II Computarizado 100% Gratis',
      description: 'Aplica al adquirir el Pack Frenos Cerámicas o al realizar Afinamiento Mayor en taller.',
      expiry: 'Válido este mes',
      badge: 'Regalo Express',
      accentColor: 'from-amber-500 to-amber-700'
    },
    {
      id: 'promo-3',
      code: 'CABINA-D',
      title: 'Filtro de Aire de Cabina de Cortesía',
      description: 'Respira aire limpio libre de ácaros y polen. Te instalamos filtro nuevo en tu servicio mayor.',
      expiry: 'Stock limitado',
      badge: 'Exclusivo PWA',
      accentColor: 'from-emerald-600 to-teal-700'
    },
    {
      id: 'promo-4',
      code: 'CERAMIC15',
      title: 'Bono $15 USD en Pastillas Cerámicas',
      description: 'Frenado más seguro y aros limpios sin polvillo en autos japoneses, coreanos y europeos.',
      expiry: 'Hasta agotar cupos',
      badge: 'Garantía Total',
      accentColor: 'from-graphite-800 to-graphite-950'
    }
  ];

  const handleCopy = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  return (
    <div className="p-4 space-y-4 pb-28">
      
      {/* Promo banner */}
      <div className="bg-amber-500 text-graphite-950 p-4 rounded-2xl flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-graphite-950 text-amber-400 flex items-center justify-center font-black">
            <Percent className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-black font-heading">Cupones Exclusivos App</h2>
            <p className="text-[11px] font-semibold text-graphite-900">Muestra el código en caja de taller</p>
          </div>
        </div>
        <span className="text-xs bg-graphite-950 text-white font-bold px-2.5 py-1 rounded-lg">
          4 Activos
        </span>
      </div>

      {/* Cards */}
      <div className="space-y-3">
        {promos.map((promo) => (
          <div
            key={promo.id}
            className="bg-white rounded-2xl border border-pearl-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
          >
            <div className={`h-2 bg-gradient-to-r ${promo.accentColor}`} />
            
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-pearl-100 text-graphite-700 border border-pearl-200">
                  {promo.badge}
                </span>
                <span className="text-[11px] text-amber-600 font-semibold flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {promo.expiry}
                </span>
              </div>

              <div>
                <h3 className="text-sm font-bold text-graphite-900 font-heading">
                  {promo.title}
                </h3>
                <p className="text-xs text-graphite-600 mt-1 leading-relaxed">
                  {promo.description}
                </p>
              </div>

              {/* Code coupon copy */}
              <div className="flex items-center justify-between p-2.5 bg-pearl-50 rounded-xl border border-pearl-200 border-dashed">
                <div>
                  <span className="text-[10px] text-graphite-600 block uppercase font-bold">Código Cupón</span>
                  <span className="text-sm font-mono font-black text-cobalt-700 tracking-wider">
                    {promo.code}
                  </span>
                </div>
                <button
                  onClick={() => handleCopy(promo.code)}
                  className="px-3 py-1.5 bg-white hover:bg-pearl-100 border border-pearl-300 rounded-lg text-xs font-bold text-graphite-800 flex items-center gap-1 transition-all shadow-sm"
                >
                  {copiedCode === promo.code ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700 font-bold">¡Copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-graphite-600" />
                      <span>Copiar</span>
                    </>
                  )}
                </button>
              </div>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
};
