import React from 'react';
import { ShieldCheck, Droplets, Zap, Cpu, Award, Sparkles } from 'lucide-react';

export const StrategicKeywordsBanner: React.FC = () => {
  const pillars = [
    {
      icon: Droplets,
      title: 'Lubricantes Sintéticos',
      subtitle: 'Fórmulas API SP & Dexos1',
      description: 'Aceites 100% sintéticos para máxima protección térmica, arranque en frío y ahorro de combustible.',
      highlight: 'Castrol, Mobil 1, Motul'
    },
    {
      icon: Zap,
      title: 'Cambio de Aceite Expreso',
      subtitle: 'Bahía rápida garantizada en 30 min',
      description: 'Drenaje en caliente, cambio de filtro sellado OEM y arandela de carter sin perder tiempo en filas.',
      highlight: 'Express 30 min'
    },
    {
      icon: ShieldCheck,
      title: 'Repuestos Originales',
      subtitle: 'Certificación OEM garantizada',
      description: 'Pastillas cerámicas, filtros Mann, bujías Iridium y kits de distribución 100% homologados por fabricante.',
      highlight: 'Calidad de Fábrica'
    },
    {
      icon: Cpu,
      title: 'Diagnóstico Automotriz',
      subtitle: 'Escaneo computarizado OBD-II',
      description: 'Lectura de códigos DTC, análisis de sensores en vivo y reseteo de testigos de advertencia.',
      highlight: 'Tecnología Launch / Bosch'
    },
    {
      icon: Award,
      title: 'Afinamiento y Garantía Total',
      subtitle: 'Respaldo escrito de taller',
      description: 'Mantenimiento preventivo integral que optimiza el consumo, la suavidad del motor y la vida útil del vehículo.',
      highlight: 'Garantía 10,000 km'
    }
  ];

  return (
    <section className="py-12 bg-white border-b border-pearl-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cobalt-50 text-cobalt-700 text-xs font-bold uppercase tracking-wider mb-2 border border-cobalt-200">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            Nuestros Pilares Estratégicos
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-graphite-950 font-heading">
            Especialistas en Repuestos Originales, Lubricantes Sintéticos & Mantenimiento Integral
          </h2>
          <p className="mt-2 text-sm sm:text-base text-graphite-600">
            En <strong>Mecánica Automotriz D</strong> combinamos tecnología de precisión y componentes genuinos para cuidar la vida de tu motor.
          </p>
        </div>

        {/* 5 Strategic Columns */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {pillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <div
                key={idx}
                className="group relative bg-pearl-50 hover:bg-white p-5 rounded-2xl border border-pearl-200 hover:border-cobalt-500/40 hover:shadow-lg hover:shadow-cobalt-500/5 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-xl bg-white group-hover:bg-cobalt-600 border border-pearl-200 group-hover:border-cobalt-600 flex items-center justify-center text-cobalt-600 group-hover:text-white transition-colors shadow-sm mb-4">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-graphite-900 group-hover:text-cobalt-600 transition-colors">
                    {pillar.title}
                  </h3>
                  <span className="text-xs font-semibold text-amber-600 block mt-0.5">
                    {pillar.subtitle}
                  </span>
                  <p className="text-xs text-graphite-600 mt-2 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-pearl-200/60 flex items-center justify-between text-[11px] font-bold text-graphite-500">
                  <span className="bg-white px-2 py-0.5 rounded border border-pearl-200 text-cobalt-700">
                    {pillar.highlight}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
