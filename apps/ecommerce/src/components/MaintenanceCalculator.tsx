import React, { useState } from 'react';
import { Gauge, CheckCircle2, AlertTriangle, ArrowRight, ShieldCheck, Clock } from 'lucide-react';

export const MaintenanceCalculator: React.FC<{ onBookService: (serviceName: string) => void }> = ({
  onBookService
}) => {
  const [selectedMileage, setSelectedMileage] = useState<number>(10000);

  const mileageTiers = [
    {
      km: 5000,
      label: '5,000 km',
      title: 'Mantenimiento Preventivo Básico',
      frequency: 'Cada 3 a 6 meses',
      items: [
        'Drenaje de lubricante y filtro de aceite sellado OEM',
        'Inspección y limpieza de filtro de aire',
        'Revisión visual de fugas en carter y caja',
        'Calibración de presión en las 5 ruedas'
      ],
      recommendedService: 'Kit Cambio de Aceite Full Sintético 5W-30',
      estimatedTime: '30 min'
    },
    {
      km: 10000,
      label: '10,000 km',
      title: 'Servicio Intermedio & Lubricación Premium',
      frequency: 'Recomendado por fabricantes modernos',
      items: [
        'Reemplazo de lubricante 100% sintético API SP / ILSAC GF-6',
        'Cambio de filtro de aceite y filtro de aire de motor',
        'Inspección de espesor de pastillas de freno en las 4 ruedas',
        'Diagnóstico computarizado escaneo OBD-II para lectura DTC',
        'Rotación y balanceo preventivo de neumáticos'
      ],
      recommendedService: 'Kit Cambio de Aceite Full Sintético 5W-30',
      estimatedTime: '45 min'
    },
    {
      km: 25000,
      label: '25,000 km',
      title: 'Mantenimiento Mayor de Seguridad',
      frequency: 'Inspección de sistemas de frenos & suspensión',
      items: [
        'Reemplazo de pastillas de freno cerámicas delanteras',
        'Purga y renovación de fluido hidráulico DOT 4',
        'Lubricación de pasadores de cáliper con grasa de cobre',
        'Limpieza de mariposa de aceleración y reaprendizaje',
        'Inspección de terminales de dirección y amortiguadores'
      ],
      recommendedService: 'Pack Frenos y Pastillas Cerámicas',
      estimatedTime: '1h 15 min'
    },
    {
      km: 50000,
      label: '50,000 km',
      title: 'Afinamiento Electrónico Integral',
      frequency: 'Optimización de combustión & potencia',
      items: [
        'Limpieza y calibración de inyectores por ultrasonido',
        'Reemplazo de bujías de Iridium / Platino calibradas',
        'Cambio de filtro de combustible y filtro de cabina',
        'Descarbonización de sensores de oxígeno y caudalímetro MAF',
        'Prueba de balance estequiométrico en carretera'
      ],
      recommendedService: 'Afinamiento Electrónico Completo',
      estimatedTime: '1h 45 min'
    },
    {
      km: 80000,
      label: '80,000 km+',
      title: 'Mantenimiento Crítico de Distribución',
      frequency: 'Prevención de rotura de motor',
      items: [
        'Cambio de kit de distribución faja dentada HNBR',
        'Reemplazo de poleas tensoras y rodamientos sellados',
        'Cambio de bomba de agua y refrigerante orgánico Long-Life',
        'Reemplazo de fluido de transmisión y lubricante diferencial',
        'Prueba de compresión estática por cilindro'
      ],
      recommendedService: 'Kit Distribución & Faja de Tiempo Original',
      estimatedTime: '2h 30 min'
    }
  ];

  const activePlan = mileageTiers.find((t) => t.km === selectedMileage) || mileageTiers[1];

  return (
    <section id="calculadora" className="py-16 bg-white border-b border-pearl-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cobalt-50 text-cobalt-700 text-xs font-bold uppercase tracking-wider mb-2 border border-cobalt-200">
            <Gauge className="w-3.5 h-3.5 text-amber-500" />
            Asistente de Kilometraje
          </div>
          <h2 className="text-3xl font-extrabold text-graphite-950 font-heading">
            ¿Qué mantenimiento le toca a tu auto según su kilometraje?
          </h2>
          <p className="mt-2 text-sm text-graphite-600">
            Selecciona el odómetro actual de tu auto para conocer las revisiones recomendadas por ingenieros automotrices.
          </p>
        </div>

        {/* Mileage Selector Pills */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-10">
          {mileageTiers.map((tier) => (
            <button
              key={tier.km}
              onClick={() => setSelectedMileage(tier.km)}
              className={`px-5 py-3 rounded-2xl text-sm font-extrabold transition-all border ${
                selectedMileage === tier.km
                  ? 'bg-cobalt-600 text-white border-cobalt-600 shadow-lg shadow-cobalt-600/25 scale-105'
                  : 'bg-pearl-50 text-graphite-700 border-pearl-200 hover:bg-pearl-100'
              }`}
            >
              {tier.label}
            </button>
          ))}
        </div>

        {/* Plan Details Card */}
        <div className="max-w-4xl mx-auto bg-pearl-50 rounded-3xl border border-pearl-200 p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-pearl-200">
            <div>
              <span className="text-xs font-extrabold text-amber-600 uppercase tracking-wider">
                {activePlan.frequency}
              </span>
              <h3 className="text-2xl font-black text-graphite-950 font-heading mt-0.5">
                {activePlan.title}
              </h3>
            </div>
            <div className="flex items-center gap-2 bg-white px-3.5 py-1.5 rounded-xl border border-pearl-200 text-xs font-bold text-graphite-700">
              <Clock className="w-4 h-4 text-amber-500" />
              <span>Tiempo Estimado: <strong className="text-cobalt-600">{activePlan.estimatedTime}</strong></span>
            </div>
          </div>

          <div className="py-6 grid grid-cols-1 md:grid-cols-2 gap-3">
            {activePlan.items.map((item, idx) => (
              <div key={idx} className="flex items-start gap-3 bg-white p-3.5 rounded-xl border border-pearl-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span className="text-xs sm:text-sm font-semibold text-graphite-800">{item}</span>
              </div>
            ))}
          </div>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-pearl-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-cobalt-50 border border-cobalt-200 flex items-center justify-center text-cobalt-600">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] text-graphite-600 block font-medium">Paquete Sugerido:</span>
                <span className="text-xs sm:text-sm font-extrabold text-graphite-900">{activePlan.recommendedService}</span>
              </div>
            </div>

            <button
              onClick={() => onBookService(activePlan.recommendedService)}
              className="w-full sm:w-auto px-6 py-2.5 bg-cobalt-600 hover:bg-cobalt-700 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md shadow-cobalt-600/25 transition-all flex items-center justify-center gap-2"
            >
              <span>Agendar este Mantenimiento</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </section>
  );
};
