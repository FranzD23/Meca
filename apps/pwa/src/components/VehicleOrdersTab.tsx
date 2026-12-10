import React, { useState } from 'react';
import { WorkOrder, OrderProgressPhase, saveStoredOrders, getStoredOrders } from '@mecanica-d/shared';
import { 
  Car, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  ShieldCheck, 
  Wrench, 
  User, 
  MapPin, 
  CheckCircle, 
  Sparkles,
  ChevronRight,
  PhoneCall,
  RefreshCw
} from 'lucide-react';

interface VehicleOrdersTabProps {
  order: WorkOrder;
  onUpdateOrder: (updated: WorkOrder) => void;
}

export const VehicleOrdersTab: React.FC<VehicleOrdersTabProps> = ({ order, onUpdateOrder }) => {
  const [activeStepModal, setActiveStepModal] = useState<number | null>(null);

  const steps = [
    {
      percentage: 0,
      title: 'Recepción',
      phase: 'Recepción y triage de ingreso' as OrderProgressPhase,
      desc: 'Ingreso a bahía, protección de timón y asientos, checklist fotográfico.',
      timeEst: '5 min'
    },
    {
      percentage: 25,
      title: 'Diagnóstico & Drenaje',
      phase: 'Diagnóstico computarizado y drenaje' as OrderProgressPhase,
      desc: 'Escáner OBD-II para lectura de códigos y drenaje de aceite viejo en caliente.',
      timeEst: '15 min'
    },
    {
      percentage: 50,
      title: 'Filtros & Lubricante',
      phase: 'Cambio de filtros y lubricante sintético' as OrderProgressPhase,
      desc: 'Instalación de filtro sellado OEM y carga de lubricante sintético API SP.',
      timeEst: '25 min'
    },
    {
      percentage: 85,
      title: 'Control de Calidad',
      phase: 'Control de calidad y torque de seguridad' as OrderProgressPhase,
      desc: 'Torque de tapón a 38 Nm, revisión de niveles y prueba estática de presión.',
      timeEst: '30 min'
    },
    {
      percentage: 100,
      title: 'Listo para Recoger',
      phase: 'Listo para recoger en taller Mecánica D' as OrderProgressPhase,
      desc: '¡Servicio 100% completado! Vehículo listo para entrega en Taller Central.',
      timeEst: 'Completado'
    }
  ];

  const handleSimulateProgress = (newPercent: number) => {
    const matchedStep = steps.find((s) => s.percentage === newPercent) || steps[0];
    const updated: WorkOrder = {
      ...order,
      progressPercentage: newPercent,
      currentPhase: matchedStep.phase,
      isReadyForPickup: newPercent === 100,
      updatedAt: new Date().toISOString()
    };
    onUpdateOrder(updated);

    // Save and sync across monorepo
    const all = getStoredOrders();
    const nextAll = all.map((o) => (o.id === updated.id ? updated : o));
    saveStoredOrders(nextAll);
  };

  const isReady = order.progressPercentage === 100;

  return (
    <div className="p-4 space-y-5 pb-28">
      
      {/* Ready Alert Banner (When 100%) */}
      {isReady ? (
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white p-5 rounded-3xl shadow-xl border border-emerald-500/40 relative overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center flex-shrink-0 shadow-inner">
              <CheckCircle className="w-7 h-7 text-white stroke-[2.5]" />
            </div>
            <div className="flex-1">
              <span className="text-[10px] font-black tracking-widest uppercase bg-white/20 text-white px-2 py-0.5 rounded-full inline-block mb-1">
                AVISO DE RETIRO DE VEHÍCULO
              </span>
              <h2 className="text-base sm:text-lg font-black font-heading leading-tight">
                ¡Tu vehículo está 100% listo para retirar en Taller Mecánica Automotriz D!
              </h2>
              <p className="text-xs text-emerald-100 mt-1 leading-relaxed">
                El control de calidad ha finalizado exitosamente. Puedes acercarte a la ventanilla de entregas con tu código <strong className="text-white underline">{order.orderNumber}</strong>.
              </p>
              <div className="mt-3 flex items-center gap-2">
                <a
                  href="tel:+51980000123"
                  className="px-3 py-1.5 bg-white text-emerald-800 rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5"
                >
                  <PhoneCall className="w-3.5 h-3.5" /> Llamar a Bahía
                </a>
                <span className="text-[11px] text-emerald-100 font-medium">
                  Bahía: {order.bayNumber}
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* In Progress Alert Banner (When < 100%) */
        <div className="bg-gradient-to-r from-graphite-900 via-cobalt-950 to-graphite-900 text-white p-4 rounded-3xl shadow-lg border border-graphite-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center">
              <Wrench className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-amber-400 uppercase tracking-wider">
                  Vehículo en Taller
                </span>
                <span className="text-[11px] text-pearl-300">
                  {order.progressPercentage}% completado
                </span>
              </div>
              <p className="text-xs text-pearl-100 font-semibold truncate max-w-[210px] sm:max-w-xs">
                {order.currentPhase}
              </p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-pearl-400 block font-medium">Entrega aprox:</span>
            <span className="text-xs font-extrabold text-amber-400 font-heading">
              {order.estimatedDeliveryTime.split('(')[0]}
            </span>
          </div>
        </div>
      )}

      {/* Real-Time Progress Tracker Container */}
      <div className="bg-white rounded-3xl p-5 border border-pearl-200 shadow-sm space-y-5">
        
        {/* Tracker Title */}
        <div className="flex items-center justify-between pb-3 border-b border-pearl-100">
          <div>
            <span className="text-[11px] font-bold text-graphite-600 block uppercase">
              Rastreador en Tiempo Real
            </span>
            <h3 className="text-base font-extrabold text-graphite-950 font-heading">
              Avance del Mantenimiento ({order.progressPercentage}%)
            </h3>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-pearl-100 text-graphite-700">
            {order.orderNumber}
          </span>
        </div>

        {/* Visual Progress Bar by Percentage (%) */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs font-bold text-graphite-700">
            <span>Recepción (0%)</span>
            <span className="text-cobalt-600 font-black">{order.progressPercentage}%</span>
            <span>Listo (100%)</span>
          </div>
          
          <div className="w-full bg-pearl-200 h-3.5 rounded-full overflow-hidden p-0.5 border border-pearl-300/60 relative">
            <div
              className={`h-full rounded-full transition-all duration-700 ease-out ${
                isReady
                  ? 'bg-emerald-500'
                  : 'bg-gradient-to-r from-cobalt-600 via-cobalt-500 to-amber-500'
              }`}
              style={{ width: `${order.progressPercentage}%` }}
            />
          </div>
        </div>

        {/* Milestones Flow Steps */}
        <div className="space-y-3 pt-2">
          {steps.map((step, idx) => {
            const isCompleted = order.progressPercentage >= step.percentage;
            const isCurrent =
              order.progressPercentage === step.percentage ||
              (idx < steps.length - 1 &&
                order.progressPercentage >= step.percentage &&
                order.progressPercentage < steps[idx + 1].percentage);

            return (
              <div
                key={step.percentage}
                className={`p-3 rounded-2xl border transition-all flex items-start gap-3 ${
                  isCurrent
                    ? 'bg-cobalt-50/70 border-cobalt-500 ring-1 ring-cobalt-500/20'
                    : isCompleted
                    ? 'bg-white border-pearl-200 opacity-90'
                    : 'bg-pearl-50 border-pearl-100 opacity-60'
                }`}
              >
                {/* Step indicator circle */}
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0 mt-0.5 ${
                    isCompleted
                      ? 'bg-emerald-600 text-white'
                      : isCurrent
                      ? 'bg-cobalt-600 text-white animate-pulse'
                      : 'bg-pearl-200 text-graphite-600'
                  }`}
                >
                  {isCompleted ? '✓' : `${step.percentage}%`}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-extrabold ${
                        isCurrent
                          ? 'text-cobalt-700'
                          : isCompleted
                          ? 'text-graphite-900'
                          : 'text-graphite-600'
                      }`}
                    >
                      {step.percentage}% &bull; {step.title}
                    </span>
                    <span className="text-[10px] text-graphite-600 font-semibold">
                      {step.timeEst}
                    </span>
                  </div>
                  <p className="text-[11px] text-graphite-600 mt-0.5 leading-snug">
                    {step.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Simulator controls for demo and testing */}
        <div className="pt-3 border-t border-pearl-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-graphite-600 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Simular Avance de Taller (Demo):
            </span>
          </div>
          <div className="grid grid-cols-5 gap-1 text-[10px] font-bold">
            {[0, 25, 50, 85, 100].map((pct) => (
              <button
                key={pct}
                onClick={() => handleSimulateProgress(pct)}
                className={`py-1.5 rounded-lg border transition-all ${
                  order.progressPercentage === pct
                    ? 'bg-cobalt-600 text-white border-cobalt-600'
                    : 'bg-pearl-50 hover:bg-pearl-100 text-graphite-700 border-pearl-200'
                }`}
              >
                {pct}%
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* Vehicle & Workshop Metadata Card */}
      <div className="bg-white rounded-3xl p-5 border border-pearl-200 shadow-sm space-y-4">
        <h3 className="text-xs font-bold text-graphite-600 uppercase tracking-wider flex items-center gap-1.5">
          <Car className="w-4 h-4 text-cobalt-600" />
          Ficha del Vehículo en Atención
        </h3>

        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="p-3 bg-pearl-50 rounded-2xl border border-pearl-200">
            <span className="text-[10px] text-graphite-600 block uppercase font-bold">Placa</span>
            <span className="text-sm font-black text-graphite-950 font-mono tracking-wide">
              {order.licensePlate}
            </span>
          </div>

          <div className="p-3 bg-pearl-50 rounded-2xl border border-pearl-200">
            <span className="text-[10px] text-graphite-600 block uppercase font-bold">Vehículo</span>
            <span className="text-xs font-bold text-graphite-900 truncate block">
              {order.vehicleMake} {order.vehicleModel}
            </span>
          </div>

          <div className="p-3 bg-pearl-50 rounded-2xl border border-pearl-200">
            <span className="text-[10px] text-graphite-600 block uppercase font-bold">Mecánico Asignado</span>
            <span className="text-xs font-bold text-graphite-900 truncate block">
              {order.technicianName}
            </span>
          </div>

          <div className="p-3 bg-pearl-50 rounded-2xl border border-pearl-200">
            <span className="text-[10px] text-graphite-600 block uppercase font-bold">Bahía de Trabajo</span>
            <span className="text-xs font-bold text-cobalt-700 truncate block">
              {order.bayNumber}
            </span>
          </div>
        </div>

        {/* Technician Notes */}
        <div className="p-3 bg-pearl-50 rounded-2xl border border-pearl-200 text-xs">
          <span className="text-[10px] text-graphite-600 uppercase font-bold block mb-1">
            Notas del Jefe de Taller:
          </span>
          <p className="text-graphite-700 italic">"{order.notes}"</p>
        </div>

        {/* Checklist */}
        <div>
          <span className="text-[10px] text-graphite-600 uppercase font-bold block mb-2">
            Puntos de Control Verificados
          </span>
          <div className="space-y-1.5">
            {order.checklist.map((chk, i) => (
              <div key={i} className="flex items-center gap-2 text-xs text-graphite-700">
                <CheckCircle2
                  className={`w-4 h-4 flex-shrink-0 ${
                    chk.completed ? 'text-emerald-600' : 'text-pearl-300'
                  }`}
                />
                <span className={chk.completed ? 'text-graphite-900 font-medium' : 'text-graphite-500'}>
                  {chk.item}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Cost Summary */}
        <div className="p-3.5 bg-graphite-950 text-white rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-[10px] text-pearl-300 uppercase block font-bold">Total a Cancelar</span>
            <span className="text-lg font-black font-heading text-white">${order.totalCost.toFixed(2)} USD</span>
          </div>
          <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/20 px-2.5 py-1 rounded-full border border-emerald-500/30">
            Garantía Total 10,000 km
          </span>
        </div>

      </div>

    </div>
  );
};
