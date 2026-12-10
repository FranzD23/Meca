import React from 'react';
import { Star, ShieldCheck, Quote, CheckCircle } from 'lucide-react';

export const TestimonialsSection: React.FC = () => {
  const reviews = [
    {
      name: 'Carlos Mendoza',
      vehicle: 'Toyota Corolla 2021',
      rating: 5,
      date: 'Hace 3 días',
      comment: 'Excelente atención. El cambio con lubricante 100% sintético 5W-30 tomó exactamente 28 minutos. Me entregaron el reporte de escaneo computarizado y el auto anda sedita.',
      verified: true
    },
    {
      name: 'Dra. Patricia Alarcón',
      vehicle: 'Mazda CX-5 2022',
      rating: 5,
      date: 'Hace 1 semana',
      comment: 'Cambié pastillas cerámicas Brembo con ellos. El frenado es impecable, cero chirridos y no ensucian los aros. La sala de espera con wifi y vista a la bahía de trabajo es de primer nivel.',
      verified: true
    },
    {
      name: 'Ing. Roberto Silva',
      vehicle: 'Nissan Frontier 2.5 Diésel',
      rating: 5,
      date: 'Hace 2 semanas',
      comment: 'Traigo mi camioneta de trabajo siempre a Mecánica Automotriz D. Usan aceites genuinos y filtros originales. Se nota el profesionalismo y el compromiso con los tiempos de entrega.',
      verified: true
    }
  ];

  return (
    <section id="garantia" className="py-16 bg-pearl-50 border-b border-pearl-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-2 border border-emerald-200">
            <ShieldCheck className="w-3.5 h-3.5" />
            Clientes 100% Satisfechos
          </div>
          <h2 className="text-3xl font-extrabold text-graphite-950 font-heading">
            Lo que dicen conductores de Mecánica Automotriz D
          </h2>
          <p className="mt-2 text-sm text-graphite-600">
            Más de 15,000 vehículos atendidos con repuestos originales y lubricantes de máxima categoría.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.map((rev, idx) => (
            <div
              key={idx}
              className="bg-white p-6 rounded-3xl border border-pearl-200 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <span className="text-[11px] text-graphite-600">{rev.date}</span>
                </div>
                <p className="text-xs sm:text-sm text-graphite-700 italic leading-relaxed">
                  "{rev.comment}"
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-pearl-100 flex items-center justify-between">
                <div>
                  <span className="text-xs font-extrabold text-graphite-900 block">{rev.name}</span>
                  <span className="text-[11px] text-cobalt-700 font-semibold">{rev.vehicle}</span>
                </div>
                {rev.verified && (
                  <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    <CheckCircle className="w-3 h-3 text-emerald-600" /> Verificado
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
