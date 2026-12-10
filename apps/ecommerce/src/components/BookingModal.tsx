import React, { useState } from 'react';
import { X, Calendar, Clock, CheckCircle, Car, User, Phone } from 'lucide-react';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedService?: string;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  preselectedService
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [plate, setPlate] = useState('');
  const [service, setService] = useState(preselectedService || 'Kit Cambio de Aceite Full Sintético 5W-30');
  const [date, setDate] = useState('2026-11-20');
  const [time, setTime] = useState('10:00 AM');
  const [confirmed, setConfirmed] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setConfirmed(true);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-graphite-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-pearl-200 overflow-hidden animate-in fade-in duration-200">
        
        {/* Header */}
        <div className="bg-graphite-900 p-6 text-white flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cobalt-600 flex items-center justify-center text-white">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black font-heading">Agendar Turno Express</h2>
              <p className="text-xs text-pearl-300">Taller Mecánica Automotriz D</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {confirmed ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
              <CheckCircle className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-black text-graphite-900 font-heading">
              ¡Turno Express Confirmado!
            </h3>
            <p className="text-xs sm:text-sm text-graphite-600">
              Estimado(a) <strong>{name}</strong>, tu cita ha sido reservada para el vehículo con placa <strong>{plate.toUpperCase()}</strong> el día <strong>{date}</strong> a las <strong>{time}</strong>.
            </p>
            <div className="p-4 bg-pearl-50 rounded-2xl border border-pearl-200 text-left text-xs space-y-1">
              <p><strong className="text-graphite-900">Servicio:</strong> {service}</p>
              <p><strong className="text-graphite-900">Bahía Asignada:</strong> Bahía Express 02 (30 min)</p>
              <p><strong className="text-graphite-900">Garantía:</strong> Por escrito al retirar el vehículo</p>
            </div>
            <p className="text-[11px] text-amber-600 font-bold">
              Te enviamos confirmación y recordatorio vía WhatsApp al {phone}.
            </p>
            <button
              onClick={() => {
                setConfirmed(false);
                onClose();
              }}
              className="w-full py-3 bg-cobalt-600 hover:bg-cobalt-700 text-white font-bold rounded-xl text-sm shadow-md"
            >
              Finalizar y Volver al Sitio
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-bold text-graphite-700 uppercase mb-1">Nombre Completo</label>
              <div className="relative">
                <User className="w-4 h-4 text-graphite-600 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  placeholder="Ej. Juan Pérez"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-pearl-50 border border-pearl-300 rounded-xl pl-9 pr-3 py-2 text-xs text-graphite-900 focus:ring-2 focus:ring-cobalt-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-graphite-700 uppercase mb-1">Teléfono / WhatsApp</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-graphite-600 absolute left-3 top-3" />
                  <input
                    type="tel"
                    required
                    placeholder="+51 987..."
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-pearl-50 border border-pearl-300 rounded-xl pl-9 pr-3 py-2 text-xs text-graphite-900 focus:ring-2 focus:ring-cobalt-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-graphite-700 uppercase mb-1">Placa de Auto</label>
                <div className="relative">
                  <Car className="w-4 h-4 text-graphite-600 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="Ej. ABC-123"
                    value={plate}
                    onChange={(e) => setPlate(e.target.value)}
                    className="w-full bg-pearl-50 border border-pearl-300 rounded-xl pl-9 pr-3 py-2 text-xs text-graphite-900 uppercase focus:ring-2 focus:ring-cobalt-600 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-graphite-700 uppercase mb-1">Servicio Solicitado</label>
              <select
                value={service}
                onChange={(e) => setService(e.target.value)}
                className="w-full bg-pearl-50 border border-pearl-300 rounded-xl px-3 py-2 text-xs text-graphite-900 focus:ring-2 focus:ring-cobalt-600 focus:outline-none font-medium"
              >
                <option value="Kit Cambio de Aceite Full Sintético 5W-30">Kit Cambio de Aceite Full Sintético 5W-30 (Express 30 min) - $54.90</option>
                <option value="Lubricante Premium Alto Kilometraje 20W-50">Lubricante Premium Alto Kilometraje 20W-50 (25 min) - $42.50</option>
                <option value="Pack Frenos y Pastillas Cerámicas">Pack Frenos y Pastillas Cerámicas (45 min) - $89.00</option>
                <option value="Filtro de Aceite + Aire Original OEM">Filtro de Aceite + Aire Original OEM (20 min) - $34.00</option>
                <option value="Afinamiento Electrónico Completo">Afinamiento Electrónico Completo (1h 30 min) - $115.00</option>
                <option value="Aceite Sintético Rendimiento Extremo 0W-20 API SP">Aceite Sintético Rendimiento Extremo 0W-20 API SP - $62.00</option>
                <option value="Kit Distribución & Faja de Tiempo Original">Kit Distribución & Faja de Tiempo Original - $145.00</option>
                <option value="Limpieza de Inyectores por Ultrasonido">Limpieza de Inyectores por Ultrasonido - $48.00</option>
                <option value="Batería Sellada Alto Rendimiento AGM 12V">Batería Sellada Alto Rendimiento AGM 12V - $129.00</option>
                <option value="Servicio Express Purga de Frenos DOT 4">Servicio Express Purga de Frenos DOT 4 - $38.00</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-graphite-700 uppercase mb-1">Fecha</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-pearl-50 border border-pearl-300 rounded-xl px-3 py-2 text-xs text-graphite-900 focus:ring-2 focus:ring-cobalt-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-graphite-700 uppercase mb-1">Hora Estimada</label>
                <select
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full bg-pearl-50 border border-pearl-300 rounded-xl px-3 py-2 text-xs text-graphite-900 focus:ring-2 focus:ring-cobalt-600 focus:outline-none"
                >
                  <option value="08:30 AM">08:30 AM</option>
                  <option value="09:30 AM">09:30 AM</option>
                  <option value="10:30 AM">10:30 AM</option>
                  <option value="11:30 AM">11:30 AM</option>
                  <option value="02:30 PM">02:30 PM</option>
                  <option value="03:30 PM">03:30 PM</option>
                  <option value="04:30 PM">04:30 PM</option>
                </select>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-3 bg-cobalt-600 hover:bg-cobalt-700 text-white font-bold rounded-xl text-sm shadow-md shadow-cobalt-600/25 transition-all flex items-center justify-center gap-2"
              >
                <Clock className="w-4 h-4 text-amber-400" />
                Confirmar Turno en Bahía Express
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};
