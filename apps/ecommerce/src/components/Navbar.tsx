import React, { useState } from 'react';
import { Wrench, PhoneCall, Calendar, ShoppingBag, ShieldCheck, Clock, ExternalLink } from 'lucide-react';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  onOpenBooking: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ cartCount, onOpenCart, onOpenBooking }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-pearl-200 shadow-sm transition-all">
      {/* Top emergency announcement bar */}
      <div className="bg-graphite-900 text-pearl-100 text-xs py-2 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-4 text-xs font-medium">
            <span className="flex items-center gap-1.5 text-amber-500 font-semibold">
              <Clock className="w-3.5 h-3.5" /> Bahía Express Hoy: Atendiendo sin cita previa
            </span>
            <span className="hidden md:inline text-pearl-300">|</span>
            <span className="hidden md:inline text-pearl-200">
              Garantía Total 10,000 km en lubricantes sintéticos y repuestos originales
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <a href="tel:+51980000123" className="flex items-center gap-1.5 text-pearl-100 hover:text-amber-500 transition-colors">
              <PhoneCall className="w-3.5 h-3.5 text-amber-500" />
              <span className="font-semibold">Central de Turnos: (01) 480-9000</span>
            </a>
            <div className="hidden sm:flex items-center gap-2 border-l border-graphite-700 pl-3">
              <a href="http://localhost:3001" target="_blank" rel="noreferrer" className="text-pearl-300 hover:text-white flex items-center gap-1 text-[11px] bg-graphite-800 px-2 py-0.5 rounded border border-graphite-700">
                PWA Móvil <ExternalLink className="w-2.5 h-2.5" />
              </a>
              <a href="http://localhost:3002" target="_blank" rel="noreferrer" className="text-pearl-300 hover:text-white flex items-center gap-1 text-[11px] bg-graphite-800 px-2 py-0.5 rounded border border-graphite-700">
                Admin Panel <ExternalLink className="w-2.5 h-2.5" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo Branding */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cobalt-600 to-cobalt-800 flex items-center justify-center text-white shadow-md shadow-cobalt-600/30">
              <Wrench className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-extrabold tracking-tight text-graphite-900 font-heading">
                  Mecánica Automotriz <span className="text-cobalt-600">D</span>
                </span>
                <span className="bg-amber-500/10 text-amber-700 text-[11px] font-bold px-2 py-0.5 rounded-full border border-amber-500/30">
                  TALLER INTEGRAL
                </span>
              </div>
              <p className="text-xs text-graphite-700 font-medium">
                Repuestos Originales &bull; Lubricantes Sintéticos &bull; Bahía Express 30 min
              </p>
            </div>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-8 text-sm font-semibold text-graphite-800">
            <a href="#catalogo" className="hover:text-cobalt-600 transition-colors">
              Catálogo & Precios
            </a>
            <a href="#express" className="hover:text-cobalt-600 transition-colors flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
              Cambio Express 30 min
            </a>
            <a href="#afinamiento" className="hover:text-cobalt-600 transition-colors">
              Diagnóstico & Afinamiento
            </a>
            <a href="#calculadora" className="hover:text-cobalt-600 transition-colors">
              Calculador por Kilometraje
            </a>
            <a href="#garantia" className="hover:text-cobalt-600 transition-colors flex items-center gap-1 text-cobalt-700">
              <ShieldCheck className="w-4 h-4 text-cobalt-600" />
              Garantía Total
            </a>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={onOpenCart}
              className="relative p-2.5 rounded-xl border border-pearl-200 text-graphite-700 hover:text-cobalt-600 hover:border-cobalt-500/40 hover:bg-cobalt-50/50 transition-all"
              aria-label="Ver cotización de repuestos"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-amber-500 text-white font-bold text-xs w-5 h-5 rounded-full flex items-center justify-center shadow-sm">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              onClick={onOpenBooking}
              className="hidden sm:inline-flex items-center gap-2 bg-cobalt-600 hover:bg-cobalt-700 text-white text-sm font-bold px-4 py-2.5 rounded-xl shadow-md shadow-cobalt-600/25 transition-all transform active:scale-95"
            >
              <Calendar className="w-4 h-4" />
              Agendar Turno Express
            </button>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-graphite-700 hover:bg-pearl-100"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile dropdown */}
        {mobileMenuOpen && (
          <div className="lg:hidden py-4 border-t border-pearl-200 space-y-3">
            <a
              href="#catalogo"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-base font-semibold text-graphite-800 hover:bg-pearl-100"
            >
              Catálogo & Precios
            </a>
            <a
              href="#express"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-base font-semibold text-graphite-800 hover:bg-pearl-100"
            >
              Cambio Express 30 min
            </a>
            <a
              href="#afinamiento"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-base font-semibold text-graphite-800 hover:bg-pearl-100"
            >
              Diagnóstico & Afinamiento
            </a>
            <a
              href="#calculadora"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-base font-semibold text-graphite-800 hover:bg-pearl-100"
            >
              Calculador por Kilometraje
            </a>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenBooking();
              }}
              className="w-full flex items-center justify-center gap-2 bg-cobalt-600 text-white font-bold py-2.5 rounded-xl shadow-md"
            >
              <Calendar className="w-4 h-4" />
              Agendar Turno Express
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
