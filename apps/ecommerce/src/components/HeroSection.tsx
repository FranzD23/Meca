import React from 'react';
import { ShieldCheck, Clock, CheckCircle2, Award, ArrowRight, Gauge, Sparkles } from 'lucide-react';

interface HeroSectionProps {
  onExploreCatalog: () => void;
  onOpenBooking: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onExploreCatalog, onOpenBooking }) => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-white via-pearl-50 to-pearl-100 pt-8 pb-16 lg:pt-14 lg:pb-24 border-b border-pearl-200">
      {/* Decorative technical ambient grid */}
      <div className="absolute inset-0 bg-[radial-gradient(#2563EB_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.03] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Value Proposition & Keywords */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Tagline Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cobalt-50 border border-cobalt-200 text-cobalt-700 text-xs sm:text-sm font-bold shadow-sm">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Taller Certificado Especialista Automotriz</span>
              <span className="text-pearl-300">•</span>
              <span className="text-amber-600 font-extrabold flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Express 30 min
              </span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-graphite-950 font-heading leading-[1.12]">
              Tu auto en manos de expertos:{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cobalt-600 via-cobalt-700 to-graphite-900">
                Lubricantes Sintéticos
              </span>{' '}
              y Repuestos Originales.
            </h1>

            {/* Subtitle with Strategic Keywords integrated naturally */}
            <p className="text-base sm:text-lg text-graphite-700 leading-relaxed max-w-2xl">
              En <strong className="text-graphite-900 font-bold">Mecánica Automotriz D</strong> garantizamos tu tranquilidad con nuestro 
              <span className="text-cobalt-700 font-semibold"> cambio de aceite expreso en 30 minutos</span>, 
              <span className="text-cobalt-700 font-semibold"> diagnóstico automotriz computarizado OBD-II</span>, 
              <span className="text-cobalt-700 font-semibold"> afinamiento electrónico integral</span> y 
              <span className="text-amber-600 font-bold"> garantía total</span> certificada por escrito.
            </p>

            {/* Primary CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
              <button
                onClick={onExploreCatalog}
                className="inline-flex items-center justify-center gap-3 bg-cobalt-600 hover:bg-cobalt-700 text-white font-bold text-base px-6 py-4 rounded-xl shadow-lg shadow-cobalt-600/30 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <span>Ver Catálogo de 10 Productos & Precios</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              <button
                onClick={onOpenBooking}
                className="inline-flex items-center justify-center gap-2 bg-white hover:bg-pearl-50 text-graphite-900 font-bold text-base px-6 py-4 rounded-xl border-2 border-pearl-300 shadow-sm transition-all hover:border-cobalt-500/50"
              >
                <Clock className="w-5 h-5 text-amber-500" />
                <span>Agendar Bahía Express</span>
              </button>
            </div>

            {/* Trust Badges Bar */}
            <div className="pt-4 border-t border-pearl-200/80 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs font-semibold text-graphite-700">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-cobalt-600 flex-shrink-0" />
                <span>100% Repuestos Originales</span>
              </div>
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-500 flex-shrink-0" />
                <span>Técnicos Certificados ASE</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-cobalt-600 flex-shrink-0" />
                <span>Garantía Total 10,000 km</span>
              </div>
            </div>

          </div>

          {/* Right Column: Visual Interactive Feature Card */}
          <div className="lg:col-span-5">
            <div className="relative">
              {/* Decorative Glow */}
              <div className="absolute -inset-1.5 bg-gradient-to-r from-cobalt-500 to-amber-500 rounded-2xl blur-lg opacity-20 transition duration-1000"></div>

              {/* Card Container */}
              <div className="relative bg-white rounded-2xl shadow-xl border border-pearl-200 overflow-hidden">
                {/* Header of the hero card */}
                <div className="bg-graphite-900 p-5 text-white flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-cobalt-600/30 border border-cobalt-400/40 flex items-center justify-center">
                      <Gauge className="w-5 h-5 text-amber-400" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">Bahía Express en Directo</h3>
                      <p className="text-xs text-pearl-300">Taller Central Mecánica Automotriz D</p>
                    </div>
                  </div>
                  <span className="flex items-center gap-1.5 text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2.5 py-1 rounded-full">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                    Bahía Libre (Sin Espera)
                  </span>
                </div>

                {/* Hero Showcase Image */}
                <div className="relative h-48 sm:h-56 overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=900&q=80"
                    alt="Taller Mecánica Automotriz D - Especialistas en lubricantes y mantenimiento"
                    className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-graphite-950/80 via-transparent to-transparent flex items-end p-4">
                    <div className="text-white">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider bg-amber-500 text-graphite-950 px-2 py-0.5 rounded">
                        Promoción Express
                      </span>
                      <p className="text-sm sm:text-base font-bold mt-1">
                        Kit Cambio de Aceite Full Sintético 5W-30 + Filtro OEM
                      </p>
                    </div>
                  </div>
                </div>

                {/* Service Specs summary inside Hero */}
                <div className="p-5 space-y-4 bg-pearl-50/50">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2.5 bg-white rounded-xl border border-pearl-200">
                      <span className="text-[11px] text-graphite-700 block font-medium">Instalación</span>
                      <span className="text-sm font-extrabold text-amber-600">30 min</span>
                    </div>
                    <div className="p-2.5 bg-white rounded-xl border border-pearl-200">
                      <span className="text-[11px] text-graphite-700 block font-medium">Aceite Base</span>
                      <span className="text-sm font-extrabold text-cobalt-700">100% Sintético</span>
                    </div>
                    <div className="p-2.5 bg-white rounded-xl border border-pearl-200">
                      <span className="text-[11px] text-graphite-700 block font-medium">Precio Promo</span>
                      <span className="text-sm font-extrabold text-graphite-900">$54.90</span>
                    </div>
                  </div>

                  {/* Micro checklist */}
                  <div className="space-y-1.5 text-xs text-graphite-700 font-medium">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                      <span>Incluye 4.5L lubricante sintético API SP / Dexos1 Gen3</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                      <span>Filtro original y escaneo de reseteo de servicio</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                      <span>Inspección de seguridad de 15 puntos sin costo adicional</span>
                    </div>
                  </div>

                  <button
                    onClick={onOpenBooking}
                    className="w-full py-3 bg-cobalt-600 hover:bg-cobalt-700 text-white font-bold text-sm rounded-xl shadow-md transition-colors flex items-center justify-center gap-2"
                  >
                    <Clock className="w-4 h-4 text-amber-400" />
                    Reservar este Kit en Bahía Express
                  </button>
                </div>

              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
