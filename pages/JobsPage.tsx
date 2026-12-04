import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { getSupabase } from '../services/supabase';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface PublicJobItem {
  id: string;
  businessId: string;
  title: string;
  jobType: string;
  salaryInfo?: string;
  scheduleInfo?: string;
  locationDetail?: string;
  description?: string;
  requirements?: string;
  contactInfo?: string;
  expiresAt?: string;
  createdAt?: string;
}

const JOB_TYPE_LABELS: Record<string, { es: string; en: string }> = {
  tiempo_completo: { es: 'Tiempo Completo', en: 'Full-Time' },
  medio_tiempo: { es: 'Medio Tiempo', en: 'Part-Time' },
  temporal: { es: 'Temporal', en: 'Seasonal' },
  practicas: { es: 'Prácticas', en: 'Internship' },
  freelance: { es: 'Freelance', en: 'Freelance' },
};

const normalizeWhatsappDigits = (raw?: string): string => {
  if (!raw) return '';
  const digits = raw.replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.length === 9 && digits.startsWith('9')) return `51${digits}`;
  return digits;
};

const JobsPage: React.FC = () => {
  const { language, businesses } = useAppContext();
  const t = (es: string, en: string) => (language === 'es' ? es : en);

  const [jobs, setJobs] = useState<PublicJobItem[]>([]);
  const [dbBusinessesMap, setDbBusinessesMap] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    let active = true;

    const loadJobs = async () => {
      const supabase = getSupabase();
      if (!supabase) {
        if (active) setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('business_jobs')
          .select('*')
          .eq('is_active', true)
          .order('created_at', { ascending: false });

        if (!active) return;

        if (error || !Array.isArray(data)) {
          setLoading(false);
          return;
        }

        const todayStr = new Date().toISOString().slice(0, 10);
        const validRows = data.filter((row: any) => {
          if (!row.expires_at) return true;
          return String(row.expires_at).slice(0, 10) >= todayStr;
        });

        const mapped: PublicJobItem[] = validRows.map((row: any) => ({
          id: String(row.id),
          businessId: String(row.business_id || ''),
          title: row.title || '',
          jobType: row.job_type || 'tiempo_completo',
          salaryInfo: row.salary_info || undefined,
          scheduleInfo: row.schedule_info || undefined,
          locationDetail: row.location_detail || undefined,
          description: row.description || undefined,
          requirements: row.requirements || undefined,
          contactInfo: row.contact_info || undefined,
          expiresAt: row.expires_at || undefined,
          createdAt: row.created_at || undefined,
        }));

        setJobs(mapped);

        const missingUuidIds = Array.from(
          new Set(
            mapped
              .map((m) => m.businessId)
              .filter(
                (id) =>
                  UUID_REGEX.test(id) &&
                  !businesses.some(
                    (b: any) =>
                      String(b.id) === id || String(b.supabaseId || '') === id
                  )
              )
          )
        );

        if (missingUuidIds.length > 0) {
          const { data: extraBusinesses } = await supabase
            .from('businesses')
            .select('id, name, location, whatsapp, whatsapp_number, phone, imagen_url, logo_url, gallery_urls')
            .in('id', missingUuidIds);

          if (active && Array.isArray(extraBusinesses)) {
            const extraMap: Record<string, any> = {};
            for (const biz of extraBusinesses) {
              const photos = [
                biz.imagen_url,
                ...(Array.isArray(biz.gallery_urls) ? biz.gallery_urls : []),
                biz.logo_url,
              ].filter(Boolean);
              extraMap[String(biz.id)] = {
                id: String(biz.id),
                supabaseId: String(biz.id),
                name: biz.name || 'Socio Huaraz Explorer',
                address: biz.location || '',
                whatsapp: biz.whatsapp_number || biz.whatsapp || biz.phone || '',
                photos,
                logo_url: biz.logo_url,
                imagen_url: biz.imagen_url,
              };
            }
            setDbBusinessesMap(extraMap);
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadJobs();

    return () => {
      active = false;
    };
  }, [businesses]);

  const resolveBusiness = (businessId: string) => {
    const localMatch = businesses.find(
      (b: any) =>
        String(b.id) === businessId || String(b.supabaseId || '') === businessId
    );
    if (localMatch) return localMatch;
    if (dbBusinessesMap[businessId]) return dbBusinessesMap[businessId];
    return null;
  };

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return jobs.filter((job) => {
      if (selectedType !== 'all' && job.jobType !== selectedType) return false;
      if (!q) return true;
      const biz = resolveBusiness(job.businessId);
      const haystack = [
        job.title,
        job.description,
        job.requirements,
        job.locationDetail,
        biz?.name,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [jobs, selectedType, searchQuery, businesses, dbBusinessesMap]);

  const handleApplyClick = (job: PublicJobItem, biz: any) => {
    const bizName = biz?.name || t('el negocio', 'the business');
    const subject = encodeURIComponent(
      t(
        `Postulación: ${job.title} - ${bizName} (Huaraz Explorer)`,
        `Application: ${job.title} - ${bizName} (Huaraz Explorer)`
      )
    );
    const bodyText = encodeURIComponent(
      t(
        `Hola ${bizName}, vi la oferta laboral "${job.title}" en Huaraz Explorer y me gustaría postular.`,
        `Hi ${bizName}, I saw the job opening "${job.title}" on Huaraz Explorer and would like to apply.`
      )
    );

    const rawContact = (job.contactInfo || '').trim();
    if (rawContact.includes('@')) {
      window.open(`mailto:${rawContact}?subject=${subject}&body=${bodyText}`, '_blank');
      return;
    }

    const customPhone = normalizeWhatsappDigits(rawContact);
    const bizPhone = normalizeWhatsappDigits(
      biz?.whatsapp_number || biz?.whatsapp || biz?.phone || ''
    );
    const targetPhone = customPhone || bizPhone || '51944841455';

    window.open(`https://wa.me/${targetPhone}?text=${bodyText}`, '_blank');
  };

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
              {t('Talento Local Ancash', 'Local Talent Ancash')}
            </span>
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-black uppercase italic tracking-tighter leading-none">
            {t('Bolsa de', 'Job')} <br />
            <span className="text-[#39FF14] drop-shadow-[0_2px_10px_rgba(57,255,20,0.3)]">
              {t('Trabajo', 'Board')}
            </span>
          </h1>
          <p className="text-slate-400 max-w-md mx-auto text-sm font-bold tracking-wide uppercase">
            {t(
              'Conecta con hoteles, restaurantes, agencias y comercios activos en Huaraz.',
              'Connect with active hotels, restaurants, agencies, and businesses in Huaraz.'
            )}
          </p>
        </div>
      </section>

      <div className="container mx-auto px-4 sm:px-6 -mt-20 max-w-5xl relative z-20 space-y-10">
        {/* 2. FILTROS Y BUSCADOR */}
        <div className="bg-white rounded-[2.5rem] p-6 sm:p-8 shadow-[0_25px_70px_rgba(0,0,0,0.06)] border border-slate-100 space-y-5">
          <div className="relative">
            <i className="fas fa-search absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t(
                'Buscar por puesto, negocio, zona o requisito...',
                'Search by role, business, area, or requirement...'
              )}
              className="w-full pl-12 pr-5 py-4 rounded-2xl bg-slate-50 border border-slate-200 focus:border-black text-sm font-semibold text-slate-900 outline-none transition-all"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', es: 'Todas las vacantes', en: 'All openings' },
              { id: 'tiempo_completo', es: 'Tiempo Completo', en: 'Full-Time' },
              { id: 'medio_tiempo', es: 'Medio Tiempo', en: 'Part-Time' },
              { id: 'temporal', es: 'Temporal', en: 'Seasonal' },
              { id: 'practicas', es: 'Prácticas', en: 'Internship' },
              { id: 'freelance', es: 'Freelance', en: 'Freelance' },
            ].map((tab) => {
              const active = selectedType === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedType(tab.id)}
                  className={`px-4 py-2 rounded-full text-[11px] font-black uppercase tracking-wider transition-all ${
                    active
                      ? 'bg-[#39FF14] text-black shadow-[0_8px_20px_rgba(57,255,20,0.3)]'
                      : 'bg-slate-50 text-slate-500 hover:bg-slate-100 border border-slate-100'
                  }`}
                >
                  {t(tab.es, tab.en)}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. LISTA DE VACANTES */}
        {filteredJobs.length > 0 ? (
          <div className="grid grid-cols-1 gap-6">
            {filteredJobs.map((job) => {
              const biz = resolveBusiness(job.businessId);
              const typeLabel = JOB_TYPE_LABELS[job.jobType];
              const bizLogo = biz?.logo_url || biz?.photos?.[0] || biz?.imagen_url || '';

              return (
                <div
                  key={job.id}
                  className="group bg-white p-6 sm:p-9 rounded-[2.5rem] shadow-[0_12px_40px_rgba(0,0,0,0.04)] border border-slate-100 hover:border-[#39FF14] transition-all duration-300 relative overflow-hidden flex flex-col md:flex-row gap-6 sm:gap-8 items-start justify-between"
                >
                  <div className="absolute top-0 left-0 w-2 h-full bg-[#39FF14]"></div>

                  <div className="flex flex-col sm:flex-row gap-5 items-start min-w-0 flex-grow">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-slate-50 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                      {bizLogo ? (
                        <img
                          src={bizLogo}
                          alt={biz?.name || job.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <i className="fas fa-briefcase text-2xl text-slate-300"></i>
                      )}
                    </div>

                    <div className="space-y-3 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {biz?.id ? (
                          <Link
                            to={`/business/${biz.id}`}
                            className="text-[11px] font-black uppercase tracking-[0.2em] text-black hover:text-[#39FF14] transition-colors"
                          >
                            {biz.name}
                          </Link>
                        ) : (
                          <span className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500">
                            {t('Socio Huaraz Explorer', 'Huaraz Explorer Partner')}
                          </span>
                        )}

                        {typeLabel && (
                          <span className="bg-black text-[#39FF14] px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest">
                            {t(typeLabel.es, typeLabel.en)}
                          </span>
                        )}

                        {job.salaryInfo && (
                          <span className="bg-[#39FF14]/20 text-black px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border border-[#39FF14]/40">
                            {job.salaryInfo}
                          </span>
                        )}
                      </div>

                      <h2 className="text-2xl sm:text-3xl font-black text-black uppercase italic tracking-tighter leading-tight">
                        {job.title}
                      </h2>

                      {(job.scheduleInfo || job.locationDetail || biz?.address || job.expiresAt) && (
                        <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs font-bold text-slate-500">
                          {job.scheduleInfo && (
                            <span>
                              <i className="far fa-clock mr-1.5 text-[#39FF14]"></i>
                              {job.scheduleInfo}
                            </span>
                          )}
                          {(job.locationDetail || biz?.address) && (
                            <span>
                              <i className="fas fa-location-dot mr-1.5 text-[#39FF14]"></i>
                              {job.locationDetail || biz?.address}
                            </span>
                          )}
                          {job.expiresAt && (
                            <span>
                              <i className="far fa-calendar-check mr-1.5 text-slate-400"></i>
                              {t('Postula hasta', 'Apply until')}: {job.expiresAt}
                            </span>
                          )}
                        </div>
                      )}

                      {job.description && (
                        <p className="text-slate-600 text-sm leading-relaxed font-medium">
                          {job.description}
                        </p>
                      )}

                      {job.requirements && (
                        <div className="bg-slate-50 border border-slate-100 rounded-2xl px-4 py-3 text-xs text-slate-600">
                          <span className="font-black uppercase tracking-wider text-slate-800 mr-1.5">
                            {t('Requisitos:', 'Requirements:')}
                          </span>
                          {job.requirements}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="w-full md:w-auto flex flex-col gap-2.5 shrink-0 md:self-center">
                    <button
                      type="button"
                      onClick={() => handleApplyClick(job, biz)}
                      className="w-full md:w-auto bg-black hover:bg-[#39FF14] text-white hover:text-black px-7 py-4 rounded-2xl font-black uppercase text-xs tracking-[0.2em] transition-all shadow-lg active:scale-95 inline-flex items-center justify-center gap-2.5"
                    >
                      <i
                        className={
                          job.contactInfo?.includes('@')
                            ? 'fas fa-envelope text-base'
                            : 'fab fa-whatsapp text-base text-[#39FF14] group-hover:text-black'
                        }
                      ></i>
                      <span>{t('Postular Ahora', 'Apply Now')}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-28 text-center bg-slate-50 rounded-[3.5rem] border-2 border-dashed border-slate-200 px-6">
            <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm">
              <i className="fas fa-briefcase text-slate-300 text-4xl"></i>
            </div>
            <p className="text-slate-400 font-black uppercase tracking-[0.3em] text-xs">
              {loading
                ? t('Cargando vacantes disponibles...', 'Loading available jobs...')
                : t('No hay vacantes publicadas con ese filtro', 'No job openings found for this filter')}
            </p>
          </div>
        )}

        {/* 4. CTA PARA DUEÑOS DE NEGOCIOS */}
        <div className="mt-20 bg-[#39FF14] rounded-[3rem] sm:rounded-[4rem] p-10 sm:p-16 text-center relative overflow-hidden shadow-[0_30px_60px_rgba(57,255,20,0.3)]">
          <div className="absolute top-0 right-0 w-80 h-80 bg-white/20 blur-[100px] pointer-events-none"></div>
          <h3 className="text-3xl sm:text-4xl font-black text-black uppercase italic tracking-tighter mb-4">
            {t('¿Buscas personal para tu negocio?', 'Looking for staff for your business?')}
          </h3>
          <p className="text-black/70 text-base sm:text-lg font-bold mb-10 max-w-lg mx-auto leading-relaxed">
            {t(
              'Publica tus vacantes gratis desde tu Panel de Socios y llega directamente a trabajadores en Huaraz.',
              'Post your job openings for free from your Partner Panel and reach local workers in Huaraz.'
            )}
          </p>
          <Link
            to="/onboarding"
            className="inline-flex items-center gap-3 bg-black text-white px-10 sm:px-14 py-5 sm:py-6 rounded-[2rem] font-black uppercase text-xs tracking-[0.25em] shadow-2xl hover:scale-105 active:scale-95 transition-all"
          >
            <span>{t('Publicar Vacante', 'Post a Job')}</span>
            <i className="fas fa-bolt text-[#39FF14]"></i>
          </Link>
        </div>
      </div>

      <div className="py-24 text-center opacity-40">
        <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.6em] italic">
          Huaraz Explorer Network • Careers v5.0
        </p>
      </div>
    </div>
  );
};

export default JobsPage;
