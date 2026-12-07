import React, { useEffect, useState } from 'react';

const WHATSAPP_NUMBER = '51944841455';
const BUSINESS_COUNT = 33; // Actualiza este número cuando afilies más negocios.

type OfferKind = 'plan' | 'kit' | 'octorate';

type SelectedOffer = {
  name: string;
  priceLabel: string;
  kind: OfferKind;
} | null;

export type Lead = {
  offer: string;
  priceLabel: string;
  kind: OfferKind;
  businessName: string;
  category: string;
  city: string;
  contactPhone: string;
  mapsLink: string;
  address: string;
  notes: string;
  createdAt: string;
};

type OnboardingPageProps = {
  // Se llama ANTES de abrir WhatsApp. Úsalo para guardar el lead
  // (base de datos, Google Sheets, etc.). Es opcional.
  onLeadSubmit?: (lead: Lead) => Promise<void> | void;
};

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
}> = ({ title, price, period, subtitle, badge, features, isPremium, onSelect }) => (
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
      <p className="text-5xl font-black text-slate-800 tracking-tighter">{price}</p>
      <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mt-1">
        {period}
      </p>
    </div>

    <ul className="space-y-3.5 mb-10 flex-grow">
      {features.map((feature, i) => (
        <li
          key={i}
          className="flex items-start text-sm font-semibold text-slate-600 leading-relaxed"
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

const NFC_KITS = [
  {
    name: 'Tarjeta NFC + QR',
    price: 'S/ 45',
    tag: 'Ideal para mostrador o delivery',
    description:
      'Entrega o acerca la tarjeta al cliente al finalizar su atención para que pueda dejar su reseña en segundos.',
    icon: 'fa-id-card',
  },
  {
    name: 'Parante con NFC + QR',
    price: 'S/ 99',
    tag: 'Recomendado para caja o recepción',
    description:
      'Exhibidor de mesa resistente: tus clientes tocan con su celular o escanean el QR y llegan directo a reseñar.',
    icon: 'fa-store',
    featured: true,
  },
  {
    name: 'Parante + 3 Stickers NFC + QR',
    price: 'S/ 199',
    tag: 'Cobertura en mesas y vitrinas',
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
    q: '¿Pago comisión si compro solo el kit?',
    a: 'La comisión se aplica únicamente cuando te llega un cliente con código de reserva generado desde Huaraz Explorer, sin importar si entraste con un plan o con un kit. Si no te llegan clientes con código, no hay comisión.',
  },
  {
    q: '¿Cuándo se aplica la comisión por reserva?',
    a: 'Únicamente cuando te llega un cliente con código de reserva generado desde Huaraz Explorer: 5% en Restaurantes, 10% en Hoteles y 15% en Agencias de turismo.',
  },
  {
    q: '¿Qué necesito para recibir mi kit?',
    a: 'El enlace de tu negocio en Google Maps (para dejarlo programado en la tarjeta), tu ciudad y la dirección de entrega. Te confirmamos plazo y forma de pago (Yape o Plin) por WhatsApp.',
  },
  {
    q: '¿La integración con Octorate es parte del plan?',
    a: 'No, es un servicio complementario para hoteles y alojamientos que se cotiza aparte según tu caso. Puedes contratarlo junto con tu plan o por separado.',
  },
];

const EMPTY_FORM = {
  businessName: '',
  category: 'Restaurante',
  city: '',
  contactPhone: '',
  mapsLink: '',
  address: '',
  notes: '',
};

const inputClass =
  'w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-800 focus:outline-none focus:border-[#2A4D69]';
const labelClass =
  'block text-[11px] font-black uppercase tracking-[0.15em] text-[#2A4D69] mb-1.5';

const OnboardingPage: React.FC<OnboardingPageProps> = ({ onLeadSubmit }) => {
  const [selectedOffer, setSelectedOffer] = useState<SelectedOffer>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [sending, setSending] = useState(false);

  const setField = (field: keyof typeof EMPTY_FORM, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const closeModal = () => {
    setSelectedOffer(null);
    setForm(EMPTY_FORM);
  };

  const openOfferModal = (offer: NonNullable<SelectedOffer>) => {
    setForm({
      ...EMPTY_FORM,
      category: offer.kind === 'octorate' ? 'Hotel' : EMPTY_FORM.category,
    });
    setSelectedOffer(offer);
  };

  // Cerrar el modal con la tecla Escape
  useEffect(() => {
    if (!selectedOffer) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedOffer]);

  const handleContinueToWhatsApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOffer || !form.businessName.trim() || sending) return;

    const isKit = selectedOffer.kind === 'kit';
    const isOctorate = selectedOffer.kind === 'octorate';

    const lead: Lead = {
      offer: selectedOffer.name,
      priceLabel: selectedOffer.priceLabel,
      kind: selectedOffer.kind,
      businessName: form.businessName.trim(),
      category: form.category,
      city: form.city.trim(),
      contactPhone: form.contactPhone.trim(),
      mapsLink: form.mapsLink.trim(),
      address: form.address.trim(),
      notes: form.notes.trim(),
      createdAt: new Date().toISOString(),
    };

    // Guarda el lead primero; si falla, igual seguimos a WhatsApp.
    setSending(true);
    try {
      await onLeadSubmit?.(lead);
    } catch (err) {
      console.error('No se pudo guardar el lead', err);
    } finally {
      setSending(false);
    }

    const lines = [
      `Hola Huaraz Explorer 👋, quiero solicitar: *${lead.offer}* (${lead.priceLabel}).`,
      `• Negocio: ${lead.businessName}`,
      `• Rubro: ${lead.category}`,
      lead.city ? `• Ciudad: ${lead.city}` : '',
      lead.contactPhone ? `• WhatsApp de contacto: ${lead.contactPhone}` : '',
      isKit && lead.mapsLink ? `• Enlace de Google Maps: ${lead.mapsLink}` : '',
      isKit && lead.address ? `• Dirección de entrega: ${lead.address}` : '',
      !isKit && lead.address ? `• Dirección: ${lead.address}` : '',
      lead.notes
        ? `• ${isOctorate ? 'Plataformas que usa hoy' : 'Detalle adicional'}: ${lead.notes}`
        : '',
    ].filter(Boolean);

    window.open(buildWhatsAppUrl(lines.join('\n')), '_blank', 'noopener,noreferrer');
    closeModal();
  };

  const isKitModal = selectedOffer?.kind === 'kit';
  const isOctorateModal = selectedOffer?.kind === 'octorate';
  const showCommission = selectedOffer?.kind === 'plan';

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
            Vitrina digital, asistente IA 24/7, mapa físico y kits NFC + QR para que más
            clientes te encuentren y te reseñen
          </p>
          <p className="inline-block bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold px-4 py-2 rounded-2xl">
            Ya somos {BUSINESS_COUNT} negocios en Huaraz Explorer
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
              'Panel de métricas.',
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
            period="al año (≈ S/ 42 al mes)"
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
          <p className="text-slate-700 text-sm font-semibold leading-relaxed">
            Solo se aplica cuando te llega un cliente con{' '}
            <strong className="text-[#2A4D69]">código de reserva</strong>, con cualquier
            plan o kit:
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
            <p className="text-slate-600 text-sm font-semibold">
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
                  <p className="text-xs font-semibold text-slate-500 leading-relaxed mb-6">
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

          <p className="text-center text-xs font-semibold text-slate-500 mt-6">
            Al pedir tu kit te confirmamos plazo de entrega y forma de pago (Yape o Plin)
            por WhatsApp.
          </p>
        </div>

        {/* SERVICIO COMPLEMENTARIO: OCTORATE (estilos en línea para que siempre se vea) */}
        <section
          id="servicio-complementario"
          style={{
            backgroundColor: '#2A4D69',
            color: '#FFFFFF',
            borderRadius: '32px',
            padding: '40px 32px',
            maxWidth: '896px',
            margin: '0 auto',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '24px',
            textAlign: 'left',
            boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
          }}
        >
          <div style={{ flex: '1 1 380px' }}>
            <span
              style={{
                display: 'inline-block',
                backgroundColor: '#F58220',
                color: '#000000',
                fontSize: '11px',
                fontWeight: 900,
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                padding: '4px 12px',
                borderRadius: '999px',
              }}
            >
              Servicio complementario
            </span>

            <h3 style={{ fontSize: '28px', fontWeight: 900, margin: '14px 0 10px' }}>
              ¿Tienes un hotel o alojamiento?
            </h3>

            <p
              style={{
                fontSize: '15px',
                lineHeight: 1.6,
                color: 'rgba(255,255,255,0.85)',
                margin: 0,
              }}
            >
              Además de tu perfil en Huaraz Explorer, te ayudamos a configurar e integrar{' '}
              <strong>Octorate (Channel Manager)</strong> para que sincronices tus reservas
              de Airbnb, Booking y Expedia en una sola pantalla y evites el overbooking.
            </p>

            <p
              style={{
                fontSize: '13px',
                color: 'rgba(255,255,255,0.65)',
                margin: '10px 0 0',
              }}
            >
              Se cotiza aparte según tu alojamiento. Puedes contratarlo junto con tu plan o
              por separado.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              openOfferModal({
                name: 'Integración Octorate (Channel Manager)',
                priceLabel: 'Cotización personalizada para hoteles',
                kind: 'octorate',
              })
            }
            style={{
              flex: '0 0 auto',
              backgroundColor: '#FFFFFF',
              color: '#2A4D69',
              fontSize: '13px',
              fontWeight: 900,
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              padding: '18px 28px',
              borderRadius: '32px',
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 8px 16px rgba(0,0,0,0.2)',
            }}
          >
            Cotizar integración
          </button>
        </section>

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
              <h3 className="text-sm font-black text-[#2A4D69] uppercase">{item.q}</h3>
              <p className="text-xs font-semibold text-slate-600 mt-2 leading-relaxed">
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
            <p className="text-xs font-semibold text-slate-600 mt-1">
              Escríbenos al WhatsApp{' '}
              <strong className="text-slate-900">+51 944 841 455</strong> y te ayudamos a
              elegir.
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
          onClick={closeModal}
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="offer-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-[2.5rem] max-w-lg w-full p-8 shadow-2xl text-left relative my-auto"
          >
            <button
              type="button"
              onClick={closeModal}
              aria-label="Cerrar"
              className="absolute top-6 right-6 text-slate-400 hover:text-slate-700 font-black text-lg"
            >
              ✕
            </button>

            <span className="inline-block bg-[#F58220] text-white text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full">
              {isKitModal
                ? 'Pedido Kit NFC + QR'
                : isOctorateModal
                ? 'Servicio complementario'
                : 'Afiliación Huaraz Explorer'}
            </span>
            <h3
              id="offer-modal-title"
              className="text-2xl font-black text-[#2A4D69] uppercase italic mt-3"
            >
              {selectedOffer.name}
            </h3>
            <p className="text-xs font-bold text-slate-500 mt-1">
              {selectedOffer.priceLabel}
            </p>

            <form onSubmit={handleContinueToWhatsApp} className="mt-6 space-y-4">
              <div>
                <label htmlFor="businessName" className={labelClass}>
                  Nombre de tu negocio
                </label>
                <input
                  id="businessName"
                  type="text"
                  required
                  value={form.businessName}
                  onChange={(e) => setField('businessName', e.target.value)}
                  placeholder="Ej. Restaurante Cordillera / Hostal Huascarán"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="category" className={labelClass}>
                    Rubro
                  </label>
                  <select
                    id="category"
                    value={form.category}
                    onChange={(e) => setField('category', e.target.value)}
                    className={inputClass}
                  >
                    <option value="Restaurante">
                      Restaurante{showCommission ? ' (5%)' : ''}
                    </option>
                    <option value="Hotel">
                      Hotel / Alojamiento{showCommission ? ' (10%)' : ''}
                    </option>
                    <option value="Agencia de turismo">
                      Agencia de turismo{showCommission ? ' (15%)' : ''}
                    </option>
                    <option value="Comercio / Servicios">Comercio / Servicios</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="contactPhone" className={labelClass}>
                    Tu WhatsApp (opcional)
                  </label>
                  <input
                    id="contactPhone"
                    type="tel"
                    value={form.contactPhone}
                    onChange={(e) => setField('contactPhone', e.target.value)}
                    placeholder="Ej. 944 841 455"
                    className={inputClass}
                  />
                </div>
              </div>

              {(isKitModal || isOctorateModal) && (
                <div>
                  <label htmlFor="city" className={labelClass}>
                    Ciudad
                  </label>
                  <input
                    id="city"
                    type="text"
                    required={isKitModal}
                    value={form.city}
                    onChange={(e) => setField('city', e.target.value)}
                    placeholder="Ej. Huaraz, Cusco, Arequipa"
                    className={inputClass}
                  />
                </div>
              )}

              {isKitModal && (
                <>
                  <div>
                    <label htmlFor="mapsLink" className={labelClass}>
                      Enlace de tu negocio en Google Maps
                    </label>
                    <input
                      id="mapsLink"
                      type="url"
                      required
                      value={form.mapsLink}
                      onChange={(e) => setField('mapsLink', e.target.value)}
                      placeholder="Pega aquí el enlace de tu ficha de Google"
                      className={inputClass}
                    />
                    <p className="text-[11px] font-semibold text-slate-500 mt-1.5">
                      Lo usamos para dejar tu tarjeta programada y que tus clientes lleguen
                      directo a reseñarte.
                    </p>
                  </div>
                  <div>
                    <label htmlFor="address" className={labelClass}>
                      Dirección de entrega
                    </label>
                    <input
                      id="address"
                      type="text"
                      required
                      value={form.address}
                      onChange={(e) => setField('address', e.target.value)}
                      placeholder="Ej. Jr. José de la Mar 123, Huaraz"
                      className={inputClass}
                    />
                  </div>
                </>
              )}

              <div>
                <label htmlFor="notes" className={labelClass}>
                  {isOctorateModal
                    ? '¿En qué plataformas vendes hoy? (opcional)'
                    : 'Consulta adicional (opcional)'}
                </label>
                <input
                  id="notes"
                  type="text"
                  value={form.notes}
                  onChange={(e) => setField('notes', e.target.value)}
                  placeholder={
                    isOctorateModal
                      ? 'Ej. Booking y Airbnb, 12 habitaciones'
                      : 'Ej. quiero que me contacten en la tarde'
                  }
                  className={inputClass}
                />
              </div>

              <button
                type="submit"
                disabled={sending}
                className="w-full py-4 rounded-[2rem] bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-black uppercase tracking-[0.2em] text-xs transition-all shadow-lg mt-2 flex items-center justify-center gap-2"
              >
                <i className="fab fa-whatsapp text-base"></i>
                {sending ? 'ENVIANDO...' : 'CONTINUAR POR WHATSAPP'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OnboardingPage;
