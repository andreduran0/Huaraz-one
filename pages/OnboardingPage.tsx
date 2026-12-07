import React, { useState } from 'react';
import { useTranslations } from '../hooks/useTranslations';

const WHATSAPP_NUMBER = '51944841455';

type SelectedOffer = {
  name: string;
  priceLabel: string;
  kind: 'plan' | 'kit' | 'octorate';
} | null;

const buildWhatsAppUrl = (text: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

const PlanCard: React.FC<{
  title: string;
  price: string;
  period: string;
  subtitle: string;
  badge?: string;
  features: string[];
  isPremium?: boolean;
  onSelect: () => void;
}> = ({ title, price, period, subtitle, badge, features, isPremium, onSelect }) => {
  const t = useTranslations();
  void t;

  return (
    <div
      className={`border rounded-[2rem] p-8 flex flex-col shadow-sm transition-all duration-300 hover:shadow-xl ${
        isPremium
          ? 'border-[#2A4D69] bg-white md:scale-105 z-10 ring-2 ring-[#F58220]/30'
          : 'border-slate-200 bg-slate-50 hover:bg-white'
      }`}
    >
      {isPremium && (
        <span className="text-center bg-[#F58220] text-white text-[10px] font-black uppercase tracking-[0.2em] px-4 py-1.5 rounded-full -mt-12 mx-auto shadow-md">
          {badge || '⭐ Recomendado'}
        </span>
      )}

      <h3 className="text-2xl font-black text-[#2A4D69] text-center mt-4 uppercase italic">
        {title}
      </h3>
      <p className="text-[#F58220] font-black text-[11px] uppercase tracking-[0.15em] text-center mt-1.5">
        {subtitle}
      </p>

      <div className="text-center my-7">
        <p className="text-5xl font-black text-slate-800 tracking-tighter">
          {price}
        </p>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mt-1">
          {period}
        </p>
      </div>

      <ul className="space-y-3.5 mb-10 flex-grow">
        {features.map((feature, i) => (
          <li
            key={i}
            className="flex items-start text-sm font-bold text-slate-600 leading-relaxed"
          >
            <i className="fas fa-check-circle text-[#F58220] mr-3 mt-1 text-base shrink-0"></i>
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={onSelect}
        className={`w-full py-5 rounded-[2rem] font-black uppercase tracking-[0.2em] text-xs transition-all ${
          isPremium
            ? 'bg-[#2A4D69] text-white hover:bg-[#1a3346] shadow-lg hover:shadow-xl'
            : 'bg-white text-[#2A4D69] border-2 border-[#2A4D69] hover:bg-slate-50'
        }`}
      >
        ELEGIR {title}
      </button>
    </div>
  );
};

const NFC_KITS = [
  {
    name: 'Tarjeta NFC + QR',
    price: 'S/ 45',
    tag: 'Ideal para mostrador o delivery',
    description:
      'Entrega o acerca la tarjeta al cliente al finalizar su atención para que deje su reseña en segundos.',
    icon: 'fa-id-card',
  },
  {
    name: 'Parante con NFC + QR',
    price: 'S/ 99',
    tag: 'Más elegido para caja o recepción',
    description:
      'Exhibidor de mesa resistente: tus clientes tocan con su celular o escanean el QR y llegan directo a reseñar.',
    icon: 'fa-store',
    featured: true,
  },
  {
    name: 'Parante + 3 Stickers NFC + QR',
    price: 'S/ 199',
    tag: 'Cobertura total en mesas y vitrinas',
    description:
      'Combina un parante principal en caja con 3 stickers listos para mesas, habitaciones o puntos clave.',
    icon: 'fa-layer-group',
  },
];

const FAQS = [
  {
    q: '¿Cómo funciona la prueba gratis de 7 días del Plan Mensual?',
    a: 'Activas tu perfil completo sin costo durante 7 días para probar el mapa interactivo, Arkaiko, promociones, eventos y el panel de métricas antes de pagar tu primer mes.',
  },
  {
    q: '¿Cuánto ahorro con el Plan Anual frente al Plan Mensual?',
    a: 'Con el Plan Anual de S/ 500 ahorras S/ 460 frente a pagar 12 meses del Plan Mensual (S/ 960), y además recibes presencia en el mapa físico ilustrado de Huaraz con QR y difusión en nuestras redes sociales.',
  },
  {
    q: '¿Necesito contratar un plan para adquirir un Kit NFC + QR?',
    a: 'No. Esta temporada puedes entrar directamente con cualquiera de nuestros Kits NFC + QR (desde S/ 45) sin requerir plan mensual ni anual.',
  },
  {
    q: '¿Cuándo se aplica la comisión por reserva?',
    a: 'Únicamente cuando te llega un cliente con código de reserva generado desde Huaraz Explorer: 5% en Restaurantes, 10% en Hoteles y 15% en Agencias de turismo.',
  },
];

const OnboardingPage: React.FC = () => {
  const [selectedOffer, setSelectedOffer] = useState<SelectedOffer>(null);
  const [businessName, setBusinessName] = useState('');
  const [category, setCategory] = useState('Restaurante');
  const [contactPhone, setContactPhone] = useState('');
  const [notes, setNotes] = useState('');

  const openOfferModal = (offer: NonNullable<SelectedOffer>) => {
    setSelectedOffer(offer);
  };

  const handleContinueToWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOffer || !businessName.trim()) return;

    const lines = [
      `Hola Huaraz Explorer 👋, quiero solicitar: *${selectedOffer.name}* (${selectedOffer.priceLabel}).`,
      `• Negocio: ${businessName.trim()}`,
      `• Rubro: ${category}`,
      contactPhone.trim() ? `• WhatsApp de contacto: ${contactPhone.trim()}` : '',
      notes.trim() ? `• Detalle adicional: ${notes.trim()}` : '',
    ].filter(Boolean);

    window.open(buildWhatsAppUrl(lines.join('\n')), '_blank', 'noopener,noreferrer');
    setSelectedOffer(null);
  };

  return (
    <div className="bg-white min-h-screen font-['Plus_Jakarta_Sans']">
      <div className="max-w-5xl mx-auto text-center py-20 px-6">
        {/* CABECERA */}
        <div className="mb-16 space-y-4">
          <span className="inline-block bg-slate-100 text-[#2A4D69] text-[10px] font-black uppercase tracking-[0.2em] px-4 py-1.5 rounded-full">
            Planes Huaraz Explorer
          </span>
          <h1 className="text-4xl md:text-5xl font-black text-[#2A4D69] uppercase italic tracking-tighter">
            Haz crecer tu negocio en Huaraz
          </h1>
          <p className="text-slate-500 font-bold uppercase tracking-[0.2em] text-xs md:text-sm max-w-2xl mx-auto">
            Vitrina digital, asistente IA 24/7, mapa físico y kits NFC + QR para multiplicar tus clientes y reseñas
          </p>
        </div>

        {/* TARJETAS DE PLANES */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 mt-12 text-left items-stretch">
          <PlanCard
            title="Plan Mensual"
            price="S/ 80"
            period="al mes"
            subtitle="7 días de prueba gratis"
            features={[
              'Perfil completo: logo, fotos, carta o habitaciones, horarios, WhatsApp y dirección.',
              'Pin en el mapa interactivo de Huaraz Explorer.',
              'Recomendación de la Guía 24/7.',
              'Arkaiko: asistente que presenta tu negocio y recibe reservas 24/7.',
              'Promociones, eventos y bolsa de trabajo.',
              'Panel de métricas en tiempo real.',
              '2 QR personalizados para tu negocio.',
            ]}
            onSelect={() =>
              openOfferModal({
                name: 'Plan Mensual (7 días de prueba gratis)',
                priceLabel: 'S/ 80 al mes',
                kind: 'plan',
              })
            }
          />

          <PlanCard
            title="Plan Anual"
            price="S/ 500"
            period="al año"
            subtitle="Ahorras S/ 460 frente a 12 meses del plan mensual"
            badge="⭐ Recomendado • Ahorra S/ 460"
            features={[
              'Todo lo incluido en el Plan Mensual.',
              'Mapa físico ilustrado de Huaraz con QR, con tu logo, dirección y número.',
              '2 QR personalizados para tu negocio.',
              'Difusión de tu negocio en nuestras redes sociales.',
            ]}
            isPremium
            onSelect={() =>
              openOfferModal({
                name: 'Plan Anual (Recomendado)',
                priceLabel: 'S/ 500 al año — Ahorro de S/ 460',
                kind: 'plan',
              })
            }
          />
        </div>

        {/* COMISIÓN POR RESERVA */}
        <div className="mt-14 mb-20 max-w-4xl mx-auto rounded-[2rem] border border-slate-200 bg-slate-50 p-7 md:p-8 text-center">
          <span className="inline-block bg-[#2A4D69] text-white text-[10px] font-black uppercase tracking-[0.2em] px-3.5 py-1 rounded-full mb-3">
            Comisión transparente
          </span>
          <p className="text-slate-700 text-sm font-bold leading-relaxed">
            Solo se aplica cuando te llega un cliente con{' '}
            <strong className="text-[#2A4D69]">código de reserva</strong>:
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3 md:gap-6">
            <span className="px-4 py-2 rounded-2xl bg-white border border-slate-200 text-xs font-black uppercase tracking-wider text-slate-700">
              Restaurantes <strong className="text-[#F58220] text-sm ml-1">5%</strong>
            </span>
            <span className="px-4 py-2 rounded-2xl bg-white border border-slate-200 text-xs font-black uppercase tracking-wider text-slate-700">
              Hoteles <strong className="text-[#F58220] text-sm ml-1">10%</strong>
            </span>
            <span className="px-4 py-2 rounded-2xl bg-white border border-slate-200 text-xs font-black uppercase tracking-wider text-slate-700">
              Agencias de turismo <strong className="text-[#F58220] text-sm ml-1">15%</strong>
            </span>
          </div>
        </div>

        {/* SECCIÓN KITS NFC + QR */}
        <div className="mb-20 text-left">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
            <span className="inline-block bg-[#F58220]/15 text-[#F58220] text-[10px] font-black uppercase tracking-[0.2em] px-4 py-1.5 rounded-full">
              Para conseguir más reseñas
            </span>
            <h2 className="text-3xl md:text-4xl font-black text-[#2A4D69] uppercase italic tracking-tighter">
              Kits NFC + QR
            </h2>
            <p className="text-slate-600 text-sm font-bold">
              Tus clientes tocan o escanean y llegan directo a dejar su reseña.
            </p>
            <p className="inline-block bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-black px-4 py-2 rounded-2xl">
              ✨ Esta temporada, entrar con un kit no requiere plan mensual ni anual.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {NFC_KITS.map((kit) => (
              <div
                key={kit.name}
                className={`rounded-[2rem] p-7 border flex flex-col justify-between transition-all hover:shadow-lg ${
                  kit.featured
                    ? 'border-[#F58220] bg-white shadow-md'
                    : 'border-slate-200 bg-slate-50 hover:bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="w-11 h-11 rounded-2xl bg-[#2A4D69] text-white flex items-center justify-center">
                      <i className={`fas ${kit.icon} text-base`}></i>
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-[#F58220] bg-[#F58220]/10 px-3 py-1 rounded-full">
                      {kit.tag}
                    </span>
                  </div>

                  <h3 className="text-lg font-black text-[#2A4D69] uppercase italic">
                    {kit.name}
                  </h3>
                  <p className="text-3xl font-black text-slate-800 tracking-tighter my-3">
                    {kit.price}
                  </p>
                  <p className="text-xs font-bold text-slate-500 leading-relaxed mb-6">
                    {kit.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    openOfferModal({
                      name: kit.name,
                      priceLabel: `${kit.price} (Sin plan mensual ni anual)`,
                      kind: 'kit',
                    })
                  }
                  className={`w-full py-4 rounded-2xl font-black uppercase tracking-[0.18em] text-xs transition-all ${
                    kit.featured
                      ? 'bg-[#F58220] text-white hover:bg-[#dc7114] shadow-md'
                      : 'bg-white text-[#2A4D69] border-2 border-[#2A4D69] hover:bg-slate-50'
                  }`}
                >
                  PEDIR KIT
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* MÓDULO SEPARADO: OCTORATE (Exclusivo Hoteles) */}
        <div className="bg-[#2A4D69] rounded-[3rem] p-10 md:p-12 text-left shadow-2xl max-w-4xl mx-auto relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl -mr-20 -mt-20"></div>

          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="md:w-2/3 space-y-4">
              <span className="bg-[#F58220] text-black text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full">
                Servicio Adicional
              </span>
              <h3 className="text-3xl font-black text-white italic tracking-tighter">
                ¿Tienes un Hotel o Alojamiento?
              </h3>
              <p className="text-white/80 leading-relaxed font-medium text-sm">
                Evita el overbooking y el estrés operativo. Además de Huaraz
                Explorer, te ofrecemos la{' '}
                <strong>
                  gestión e integración completa con Octorate (Channel Manager)
                </strong>{' '}
                para que sincronices tus reservas de Airbnb, Booking y Expedia
                en una sola pantalla.
              </p>
            </div>
            <div className="md:w-1/3 w-full text-center md:text-right">
              <button
                type="button"
                onClick={() =>
                  openOfferModal({
                    name: 'Integración Octorate (Channel Manager)',
                    priceLabel: 'Cotización personalizada para hoteles',
                    kind: 'octorate',
                  })
                }
                className="w-full md:w-auto bg-white text-[#2A4D69] font-black uppercase tracking-[0.2em] text-xs px-8 py-5 rounded-[2rem] hover:bg-slate-100 transition-all shadow-lg hover:scale-105"
              >
                COTIZAR INTEGRACIÓN
              </button>
            </div>
          </div>
        </div>

        {/* PREGUNTAS FRECUENTES */}
        <div className="mt-20 max-w-4xl mx-auto text-left space-y-4">
          <h2 className="text-2xl font-black text-[#2A4D69] uppercase italic text-center mb-8">
            Preguntas Frecuentes
          </h2>
          {FAQS.map((item, idx) => (
            <div
              key={idx}
              className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-6"
            >
              <h3 className="text-sm font-black text-[#2A4D69] uppercase">
                {item.q}
              </h3>
              <p className="text-xs font-bold text-slate-600 mt-2 leading-relaxed">
                {item.a}
              </p>
            </div>
          ))}
        </div>

        {/* CTA FINAL WHATSAPP */}
        <div className="mt-16 rounded-[2.5rem] border border-emerald-200 bg-emerald-50/80 p-8 md:p-10 max-w-3xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 text-left">
          <div>
            <p className="text-[11px] font-black uppercase tracking-[0.2em] text-emerald-700">
              Atención directa
            </p>
            <h3 className="text-xl md:text-2xl font-black text-slate-800 mt-1">
              ¿Tienes dudas sobre los planes o kits NFC?
            </h3>
            <p className="text-xs font-bold text-slate-600 mt-1">
              Escríbenos al WhatsApp <strong className="text-slate-900">+51 944 841 455</strong> y te ayudamos a elegir.
            </p>
          </div>
          <a
            href={buildWhatsAppUrl(
              'Hola Huaraz Explorer 👋, tengo una consulta sobre los planes y kits NFC + QR.'
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 inline-flex items-center gap-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-[0.18em] text-xs px-7 py-4 rounded-[2rem] shadow-lg transition-all"
          >
            <i className="fab fa-whatsapp text-lg"></i>
            ESCRIBIR AL WHATSAPP
          </a>
        </div>
      </div>

      {/* MODAL DE SOLICITUD DIRECTA A WHATSAPP */}
      {selectedOffer && (
        <div
          onClick={() => setSelectedOffer(null)}
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-[2.5rem] max-w-lg w-full p-8 shadow-2xl text-left relative"
          >
            <button
              type="button"
              onClick={() => setSelectedOffer(null)}
              aria-label="Cerrar"
              className="absolute top-6 right-6 text-slate-400 hover:text-slate-700 font-black text-lg"
            >
              ✕
            </button>

            <span className="inline-block bg-[#F58220] text-white text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full">
              {selectedOffer.kind === 'kit'
                ? 'Pedido Kit NFC + QR'
                : selectedOffer.kind === 'octorate'
                ? 'Channel Manager'
                : 'Afiliación Huaraz Explorer'}
            </span>
            <h3 className="text-2xl font-black text-[#2A4D69] uppercase italic mt-3">
              {selectedOffer.name}
            </h3>
            <p className="text-xs font-bold text-slate-500 mt-1">
              {selectedOffer.priceLabel}
            </p>

            <form onSubmit={handleContinueToWhatsApp} className="mt-6 space-y-4">
              <div>
                <label className="block text-[11px] font-black uppercase tracking-[0.15em] text-[#2A4D69] mb-1.5">
                  Nombre de tu negocio
                </label>
                <input
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Ej. Restaurante Cordillera / Hostal Huascarán"
                  className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-800 focus:outline-none focus:border-[#2A4D69]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-black uppercase tracking-[0.15em] text-[#2A4D69] mb-1.5">
                    Rubro
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-800 focus:outline-none focus:border-[#2A4D69]"
                  >
                    <option value="Restaurante">Restaurante (5%)</option>
                    <option value="Hotel">Hotel / Alojamiento (10%)</option>
                    <option value="Agencia de turismo">Agencia de turismo (15%)</option>
                    <option value="Comercio / Servicios">Comercio / Servicios</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-black uppercase tracking-[0.15em] text-[#2A4D69] mb-1.5">
                    Tu WhatsApp (opcional)
                  </label>
                  <input
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="Ej. 944 841 455"
                    className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-800 focus:outline-none focus:border-[#2A4D69]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-black uppercase tracking-[0.15em] text-[#2A4D69] mb-1.5">
                  Dirección o consulta adicional (opcional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ej. Jr. José de la Mar, Huaraz / quiero entrega hoy"
                  className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-800 focus:outline-none focus:border-[#2A4D69]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-4 rounded-[2rem] bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-[0.2em] text-xs transition-all shadow-lg mt-2 flex items-center justify-center gap-2"
              >
                <i className="fab fa-whatsapp text-base"></i>
                CONTINUAR POR WHATSAPP
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OnboardingPage;
