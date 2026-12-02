import React, { useState, useMemo, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { events, Event } from '../data/events';
import { getSupabase } from '../services/supabase';

interface CombinedCalendarEvent extends Event {
  id?: string;
  businessId?: string;
  businessName?: string;
  flyerUrl?: string;
  isMerchantEvent?: boolean;
}

const mapMerchantEventType = (rawType?: string | null): Event['type'] => {
  switch ((rawType || '').toLowerCase()) {
    case 'festividad':
      return 'cultural';
    case 'musica':
    case 'gastronomia':
    case 'evento':
    case 'promocion':
      return 'entertainment';
    default:
      return 'cultural';
  }
};

const CalendarPage: React.FC = () => {
  const { language, businesses } = useAppContext();
  const [currentDate, setCurrentDate] = useState(new Date(2026, 1, 1));
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [merchantEvents, setMerchantEvents] = useState<CombinedCalendarEvent[]>([]);

  const t = (es: string, en: string) => (language === 'es' ? es : en);

  const daysOfWeek = t(
    ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
    ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  );

  const months = t(
    ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
    ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  );

  const businessNameMap = useMemo(() => {
    const map = new Map<string, { name: string; location?: string }>();
    for (const b of businesses as any[]) {
      const bizName = b.name || '';
      const bizLoc = b.address || b.location || '';
      if (b.id) map.set(String(b.id), { name: bizName, location: bizLoc });
      if (b.supabaseId) map.set(String(b.supabaseId), { name: bizName, location: bizLoc });
    }
    return map;
  }, [businesses]);

  useEffect(() => {
    let active = true;
    const loadActiveMerchantEvents = async () => {
      const supabase = getSupabase();
      if (!supabase) return;

      const { data, error } = await supabase
        .from('business_events')
        .select('*')
        .eq('is_active', true)
        .order('start_date', { ascending: true });

      if (!active || error || !Array.isArray(data)) return;

      const mapped: CombinedCalendarEvent[] = data
        .filter((row: any) => typeof row.start_date === 'string' && /^\d{4}-\d{2}-\d{2}/.test(row.start_date))
        .map((row: any) => {
          const dateOnly = row.start_date.slice(0, 10);
          const bizInfo = businessNameMap.get(String(row.business_id || ''));
          return {
            id: String(row.id),
            date: dateOnly,
            title: row.title || '',
            description: row.description || '',
            type: mapMerchantEventType(row.event_type),
            time: row.start_time || undefined,
            location: bizInfo?.name
              ? bizInfo?.location
                ? `${bizInfo.name} · ${bizInfo.location}`
                : bizInfo.name
              : undefined,
            businessId: row.business_id ? String(row.business_id) : undefined,
            businessName: bizInfo?.name || undefined,
            flyerUrl: row.flyer_url || undefined,
            isMerchantEvent: true,
          };
        });

      setMerchantEvents(mapped);
    };

    void loadActiveMerchantEvents();
    return () => {
      active = false;
    };
  }, [businessNameMap]);

  const allEvents = useMemo<CombinedCalendarEvent[]>(() => {
    return [...events, ...merchantEvents];
  }, [merchantEvents]);

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  const blanks = Array.from({ length: firstDay }, (_, i) => i);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const handlePrevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const handleNextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

  const monthEvents = useMemo(() => {
    const monthPrefix = `${currentDate.getFullYear()}-${(currentDate.getMonth() + 1).toString().padStart(2, '0')}`;
    return allEvents
      .filter((e) => typeof e.date === 'string' && e.date.startsWith(monthPrefix))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [allEvents, currentDate]);

  const selectedEvents = useMemo(() => {
    if (!selectedDate) return [];
    return allEvents.filter((e) => e.date === selectedDate);
  }, [allEvents, selectedDate]);

  return (
    <div className="bg-white min-h-screen pb-32 font-['Plus_Jakarta_Sans'] overflow-x-hidden">
      {/* 1. HERO SECTION */}
      <section className="relative bg-white pt-24 pb-40 rounded-b-[4rem] px-6 text-center border-b border-slate-100 shadow-[0_20px_50px_rgba(0,0,0,0.02)] overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-[#39FF14]/5 rounded-full blur-[120px]"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#39FF14]/10 rounded-full blur-[100px]"></div>

        <div className="relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 bg-black text-white px-5 py-2 rounded-full mb-2">
            <span className="w-2 h-2 rounded-full bg-[#39FF14] animate-pulse"></span>
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">
              {t('Tradiciones Huaracinas', 'Huaraz Traditions')}
            </span>
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-black uppercase italic tracking-tighter leading-none">
            {t('Calendario', 'Calendar')} <br />{' '}
            <span className="text-[#39FF14] drop-shadow-[0_2px_10px_rgba(57,255,20,0.3)]">
              {t('Festivo', 'Festive')}
            </span>
          </h1>
          <p className="text-slate-400 max-w-md mx-auto text-sm font-bold tracking-wide uppercase">
            {t('Vive la cultura de Ancash en máxima fidelidad.', 'Experience the culture of Ancash in maximum fidelity.')}
          </p>
        </div>
      </section>

      <div className="container mx-auto px-4 sm:px-6 -mt-24 max-w-4xl relative z-20">
        {/* 2. CALENDAR CARD */}
        <div className="bg-white rounded-[2.5rem] sm:rounded-[3.5rem] shadow-[0_30px_100px_rgba(0,0,0,0.08)] overflow-hidden border border-slate-100">
          <div className="p-5 sm:p-10 flex items-center justify-between gap-3 border-b border-slate-50 bg-[#39FF14]/5">
            <div className="min-w-0">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] sm:tracking-[0.4em] mb-1">
                {t('Filtro de Tiempo', 'Time Filter')}
              </p>
              <h2 className="text-2xl sm:text-4xl font-black text-black uppercase italic tracking-tighter truncate">
                {months[currentDate.getMonth()]} <span className="text-[#39FF14]">{currentDate.getFullYear()}</span>
              </h2>
            </div>
            <div className="flex gap-2 sm:gap-4 shrink-0">
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label={t('Mes anterior', 'Previous month')}
                className="w-11 h-11 sm:w-14 sm:h-14 rounded-2xl bg-white border border-slate-200 text-black hover:bg-[#39FF14] hover:border-[#39FF14] transition-all flex items-center justify-center shadow-sm active:scale-90 shrink-0"
              >
                <i className="fas fa-chevron-left"></i>
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                aria-label={t('Mes siguiente', 'Next month')}
                className="w-11 h-11 sm:w-14 sm:h-14 rounded-2xl bg-white border border-slate-200 text-black hover:bg-[#39FF14] hover:border-[#39FF14] transition-all flex items-center justify-center shadow-sm active:scale-90 shrink-0"
              >
                <i className="fas fa-chevron-right"></i>
              </button>
            </div>
          </div>

          <div className="p-4 sm:p-10">
            <div className="grid grid-cols-7 mb-4 sm:mb-8 text-center">
              {daysOfWeek.map((d) => (
                <div key={d} className="text-[10px] sm:text-[11px] font-black text-slate-300 uppercase tracking-wider sm:tracking-widest">
                  {d}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1.5 sm:gap-4">
              {blanks.map((b) => (
                <div key={`b-${b}`} className="aspect-square"></div>
              ))}
              {days.map((day) => {
                const dateKey = `${currentDate.getFullYear()}-${(currentDate.getMonth() + 1)
                  .toString()
                  .padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
                const hasEvent = allEvents.some((e) => e.date === dateKey);
                const isSelected = selectedDate === dateKey;

                return (
                  <button
                    type="button"
                    key={day}
                    onClick={() => setSelectedDate(dateKey)}
                    className={`aspect-square rounded-xl sm:rounded-2xl flex flex-col items-center justify-center font-black text-sm sm:text-lg relative transition-all group ${
                      isSelected
                        ? 'bg-[#39FF14] text-black shadow-[0_15px_35px_rgba(57,255,20,0.4)] scale-105 sm:scale-110 z-10'
                        : 'bg-slate-50 text-slate-400 hover:bg-[#39FF14]/10 hover:text-black border border-slate-100'
                    }`}
                  >
                    {day}
                    {hasEvent && !isSelected && (
                      <span className="absolute bottom-2 sm:bottom-4 w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#39FF14] shadow-[0_0_10px_rgba(57,255,20,1)] animate-pulse"></span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 3. EVENT LIST SECTION */}
        <div className="mt-24 space-y-10">
          <div className="flex items-center justify-between gap-4 px-2 sm:px-4">
            <h3 className="text-2xl sm:text-4xl font-black text-black uppercase tracking-tighter italic">
              {selectedDate ? (
                <>
                  {t('Foco en', 'Focus on')} <span className="text-[#39FF14]">{t('el Día', 'the Day')}</span>
                </>
              ) : (
                <>
                  {t('Eventos de', 'Events')} <span className="text-[#39FF14]">{t('este Mes', 'this Month')}</span>
                </>
              )}
            </h3>
            {selectedDate && (
              <button
                type="button"
                onClick={() => setSelectedDate(null)}
                className="bg-black text-white px-5 sm:px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-[#39FF14] hover:text-black transition-all shrink-0"
              >
                {t('Reiniciar', 'Reset')} <i className="fas fa-redo-alt ml-2"></i>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-8">
            {(selectedDate ? selectedEvents : monthEvents).map((event, idx) => {
              const dateParts = typeof event.date === 'string' ? event.date.split('-') : [];
              const parsedMonthIndex = dateParts.length >= 2 ? parseInt(dateParts[1], 10) - 1 : 0;
              const safeMonthIndex =
                parsedMonthIndex >= 0 && parsedMonthIndex < months.length ? parsedMonthIndex : 0;
              const dayText = dateParts[2] || '--';

              return (
                <div
                  key={event.id || `${event.date}-${idx}`}
                  className="group bg-white p-6 sm:p-10 rounded-[2.5rem] sm:rounded-[3rem] shadow-[0_10px_40px_rgba(0,0,0,0.03)] border border-slate-100 flex flex-col md:flex-row gap-6 sm:gap-10 items-start hover:border-[#39FF14] transition-all duration-500 relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 w-2 h-full bg-[#39FF14]"></div>

                  <div className="flex-shrink-0 w-24 h-24 sm:w-28 sm:h-28 bg-slate-50 rounded-[1.75rem] sm:rounded-[2rem] flex flex-col items-center justify-center border border-slate-100 shadow-inner group-hover:bg-[#39FF14] transition-all duration-500">
                    <span className="text-4xl sm:text-5xl font-black text-black italic leading-none">
                      {dayText}
                    </span>
                    <span className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mt-2 group-hover:text-black">
                      {months[safeMonthIndex].substring(0, 3)}
                    </span>
                  </div>

                  <div className="flex-grow space-y-5">
                    <div className="flex flex-wrap gap-3">
                      <span className="bg-black text-[#39FF14] px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest">
                        {event.type}
                      </span>
                      {event.isMerchantEvent && (
                        <span className="bg-[#39FF14]/20 text-black px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border border-[#39FF14]/40">
                          {t('Socio Huaraz Explorer', 'Partner Event')}
                        </span>
                      )}
                      {event.time && (
                        <span className="bg-slate-50 text-slate-500 px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border border-slate-100">
                          <i className="far fa-clock mr-2 text-[#39FF14]"></i> {event.time}
                        </span>
                      )}
                    </div>

                    <h4 className="text-2xl sm:text-3xl font-black text-black uppercase italic tracking-tighter leading-tight">
                      {event.title}
                    </h4>

                    {event.description && (
                      <p className="text-slate-500 text-sm sm:text-base leading-relaxed font-medium">
                        {event.description}
                      </p>
                    )}

                    {event.flyerUrl && (
                      <div className="pt-1">
                        <a
                          href={event.flyerUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-black hover:underline"
                        >
                          <i className="fas fa-image text-[#39FF14]"></i>
                          <span>{t('Ver afiche del evento', 'View event flyer')}</span>
                        </a>
                      </div>
                    )}

                    {event.location && (
                      <div className="flex items-center gap-4 pt-2">
                        <div className="w-10 h-10 rounded-2xl bg-[#39FF14]/10 flex items-center justify-center text-[#39FF14] text-sm shrink-0">
                          <i className="fas fa-location-dot"></i>
                        </div>
                        <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">
                          {event.location}
                        </span>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    aria-label={t('Compartir evento', 'Share event')}
                    className="md:self-center w-14 h-14 sm:w-16 sm:h-16 rounded-[1.5rem] sm:rounded-[1.8rem] bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 hover:text-black hover:bg-[#39FF14] transition-all active:scale-90 shrink-0"
                  >
                    <i className="fas fa-share-alt text-lg"></i>
                  </button>
                </div>
              );
            })}

            {(selectedDate ? selectedEvents : monthEvents).length === 0 && (
              <div className="py-32 text-center bg-slate-50 rounded-[4rem] border-2 border-dashed border-slate-200">
                <div className="w-24 h-24 bg-white rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-sm">
                  <i className="fas fa-calendar-day text-slate-200 text-5xl"></i>
                </div>
                <p className="text-slate-300 font-black uppercase tracking-[0.4em] text-sm italic">
                  {t('Sin eventos registrados para hoy', 'No events registered for today')}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* 4. PROMO BOX */}
        <div className="mt-24 bg-[#39FF14] rounded-[3rem] sm:rounded-[4rem] p-10 sm:p-16 text-center relative overflow-hidden shadow-[0_30px_60px_rgba(57,255,20,0.3)]">
          <div className="absolute top-0 right-0 w-80 h-80 bg-white/20 blur-[100px] pointer-events-none"></div>
          <h3 className="text-3xl sm:text-4xl font-black text-black uppercase italic tracking-tighter mb-5">
            {language === 'es' ? (
              <>
                ¡Vive la fiesta <br /> en primera fila!
              </>
            ) : (
              <>
                Experience the party <br /> in the front row!
              </>
            )}
          </h3>
          <p className="text-black/60 text-base sm:text-lg font-bold mb-12 max-w-md mx-auto leading-relaxed">
            {t(
              'Suscríbete para recibir alertas de las próximas fiestas patronales en tu email.',
              'Subscribe to receive alerts for upcoming local festivals in your email.'
            )}
          </p>
          <button
            type="button"
            className="bg-black text-white px-10 sm:px-16 py-6 sm:py-7 rounded-[2rem] font-black uppercase text-xs tracking-[0.3em] shadow-2xl hover:scale-105 active:scale-95 transition-all"
          >
            {t('Unirse a la Red', 'Join the Network')} <i className="fas fa-bolt ml-3 text-[#39FF14]"></i>
          </button>
        </div>
      </div>

      <div className="py-32 text-center opacity-40">
        <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.6em] italic">
          Huaraz Explorer Network • White & Neon v5.0
        </p>
      </div>
    </div>
  );
};

export default CalendarPage;
