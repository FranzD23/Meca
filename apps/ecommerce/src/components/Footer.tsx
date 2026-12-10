import React from 'react';
import { Wrench, MapPin, Phone, Mail, Clock, ExternalLink, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-graphite-950 text-pearl-200 pt-16 pb-12 border-t border-graphite-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-graphite-800">
          
          {/* Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-cobalt-600 flex items-center justify-center text-white">
                <Wrench className="w-5 h-5" />
              </div>
              <span className="text-xl font-black text-white font-heading">
                Mecánica Automotriz <span className="text-cobalt-500">D</span>
              </span>
            </div>
            <p className="text-xs text-graphite-400 leading-relaxed">
              Taller integral automotriz líder en repuestos originales, lubricantes sintéticos certificados, diagnóstico computarizado y cambio de aceite expreso en 30 minutos con garantía total por escrito.
            </p>
            <div className="flex items-center gap-2 text-xs text-amber-400 font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>Certificación de Calidad ISO 9001:2015</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              Servicios Destacados
            </h3>
            <ul className="space-y-2 text-xs text-graphite-400">
              <li><a href="#catalogo" className="hover:text-white transition-colors">Kit Cambio de Aceite Full Sintético 5W-30</a></li>
              <li><a href="#catalogo" className="hover:text-white transition-colors">Lubricante Premium Alto Kilometraje 20W-50</a></li>
              <li><a href="#catalogo" className="hover:text-white transition-colors">Pack Frenos y Pastillas Cerámicas</a></li>
              <li><a href="#catalogo" className="hover:text-white transition-colors">Filtros Originales Mann / Bosch OEM</a></li>
              <li><a href="#catalogo" className="hover:text-white transition-colors">Afinamiento Electrónico y Escáner OBD-II</a></li>
            </ul>
          </div>

          {/* Ecosystem Links */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              Ecosistema Mecánica D
            </h3>
            <div className="space-y-2">
              <a
                href="http://localhost:3001"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between p-2.5 rounded-xl bg-graphite-900 border border-graphite-800 hover:border-cobalt-500 text-xs text-pearl-100 hover:text-white transition-all"
              >
                <div>
                  <span className="font-bold block">PWA Clientes Móvil</span>
                  <span className="text-[11px] text-graphite-400">Rastreador de vehículo en taller</span>
                </div>
                <ExternalLink className="w-4 h-4 text-cobalt-400" />
              </a>

              <a
                href="http://localhost:3002"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between p-2.5 rounded-xl bg-graphite-900 border border-graphite-800 hover:border-cobalt-500 text-xs text-pearl-100 hover:text-white transition-all"
              >
                <div>
                  <span className="font-bold block">Panel de Administración</span>
                  <span className="text-[11px] text-graphite-400">Inventario y control de órdenes %</span>
                </div>
                <ExternalLink className="w-4 h-4 text-amber-400" />
              </a>
            </div>
          </div>

          {/* Contact & Hours */}
          <div className="space-y-3 text-xs text-graphite-400">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              Taller Central & Contacto
            </h3>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-cobalt-400 flex-shrink-0 mt-0.5" />
              <span>Av. Automotriz 1450, Distrito Tecnológico, Lima</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-cobalt-400 flex-shrink-0" />
              <a href="tel:+51980000123" className="hover:text-white">(01) 480-9000 / +51 980 000 123</a>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-cobalt-400 flex-shrink-0" />
              <span>contacto@mecanica-d.com</span>
            </div>
            <div className="flex items-start gap-2.5 pt-2 border-t border-graphite-800">
              <Clock className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <span className="text-white font-bold block">Lunes a Sábado:</span>
                <span>08:00 AM - 07:00 PM (Bahía Express continua)</span>
              </div>
            </div>
          </div>

        </div>

        {/* Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-graphite-500 gap-4">
          <p>&copy; {new Date().getFullYear()} Mecánica Automotriz D. Todos los derechos reservados. Repuestos originales y lubricantes certificados.</p>
          <div className="flex items-center gap-4">
            <a href="#privacidad" className="hover:text-graphite-300">Términos del Servicio</a>
            <span>•</span>
            <a href="#garantia" className="hover:text-graphite-300">Póliza de Garantía Total</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
