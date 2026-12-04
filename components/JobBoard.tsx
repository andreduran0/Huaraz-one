import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { jobsData } from '../data/jobsData';
import { useAppContext } from '../context/AppContext';
import { getSupabase } from '../services/supabase';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface CombinedJobOffer {
  id: string;
  businessId?: string;
  businessName: string;
  businessLogo?: string;
  title: string;
  description: string;
  salary: string;
  whatsappContact: string;
  jobType?: string;
  scheduleInfo?: string;
  locationDetail?: string;
  requirements?: string;
  expiresAt?: string;
  isMerchantJob?: boolean;
}

const JOB_TYPE_LABELS: Record<string, string> = {
  tiempo_completo: 'Tiempo Completo',
  medio_tiempo: 'Medio Tiempo',
  temporal: 'Temporal',
  practicas: 'Prácticas',
  freelance: 'Freelance',
};

const cleanImageUrl = (raw?: unknown): string | undefined => {
  if (!raw) return undefined;
  const str = String(raw).trim();
  if (!str || str.toLowerCase() === 'null' || str.toLowerCase() === 'undefined') {
    return undefined;
  }
  return str;
};

const normalizeWhatsappDigits = (raw?: string): string => {
  if (!raw) return '';
  const digits = raw.replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.length === 9 && digits.startsWith('9')) return `51${digits}`;
  return digits.startsWith('51') ? digits : `51${digits}`;
};

const JobBoard: React.FC = () => {
  const { businesses } = useAppContext();
  const [merchantJobs, setMerchantJobs] = useState<CombinedJobOffer[]>([]);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [applyingId, setApplyingId] = useState<string | null>(null);
  const [selectedJobModal, setSelectedJobModal] = useState<CombinedJobOffer | null>(null);

  useEffect(() => {
    let active = true;

    const loadMerchantJobs = async () => {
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
 // Consultar siempre whatsapp_number y name de public.businesses para los negocios con vacantes activas
        const jobBusinessIds = Array.from(
          new Set(
            validRows
              .map((r: any) => String(r.business_id || '').trim())
              .filter((id) => Boolean(id))
          )
        );

        const dbBizById: Record<string, any> = {};
        if (jobBusinessIds.length > 0) {
          const uuidIds = jobBusinessIds.filter((id) => UUID_REGEX.test(id));
          if (uuidIds.length > 0) {
            const { data: dbBusinesses } = await supabase
              .from('businesses')
              .select('id, name, whatsapp_number, location, logo_url, imagen_url')
              .in('id', uuidIds);

            if (Array.isArray(dbBusinesses)) {
              for (const biz of dbBusinesses) {
                dbBizById[String(biz.id)] = biz;
              }
            }
          }
        }

        if (!active) return;

        const mapped: CombinedJobOffer[] = validRows.map((row: any) => {
          const bizId = String(row.business_id || '').trim();
          const dbBiz = dbBizById[bizId];
          const localBiz = businesses.find(
            (b: any) => String(b.id) === bizId || String(b.supabaseId || '') === bizId
          );

          const bizName = dbBiz?.name || localBiz?.name || 'Socio Huaraz Explorer';
          const bizLogo =
            cleanImageUrl(dbBiz?.logo_url) ||
            cleanImageUrl(localBiz?.logo_url) ||
            cleanImageUrl(localBiz?.photos?.[0]) ||
            cleanImageUrl(dbBiz?.imagen_url) ||
            cleanImageUrl(localBiz?.imagen_url);

          const businessWhatsapp =
            (dbBiz?.whatsapp_number || '').trim() ||
            (localBiz?.whatsapp_number || '').trim() ||
            (localBiz?.whatsapp || '').trim() ||
            '';

          const finalContact =
            (row.contact_info || '').trim() ||
            businessWhatsapp ||
            '51944841455';

          return {
            id: String(row.id),
            businessId: dbBiz?.id
              ? String(dbBiz.id)
              : localBiz?.id
              ? String(localBiz.id)
              : bizId || undefined,
            businessName: bizName,
            businessLogo: bizLogo,
            title: row.title || '',
            description: row.description || 'Oportunidad laboral en Huaraz Explorer.',
            salary: row.salary_info || 'A tratar',
            whatsappContact: finalContact,
            jobType: row.job_type || 'tiempo_completo',
            scheduleInfo: row.schedule_info || undefined,
            locationDetail:
              row.location_detail ||
              dbBiz?.location ||
              localBiz?.location ||
              localBiz?.address ||
              undefined,
            requirements: row.requirements || undefined,
            expiresAt: row.expires_at || undefined,
            isMerchantJob: true,
          };
        });

        setMerchantJobs(mapped);

        const missingUuidIds = Array.from(
          new Set(
            validRows
              .map((r: any) => String(r.business_id || ''))
              .filter(
                (id) =>
                  UUID_REGEX.test(id) &&
                  !businesses.some(
                    (b: any) => String(b.id) === id || String(b.supabaseId || '') === id
                  )
              )
          )
        );

        const extraBizMap: Record<string, any> = {};
        if (missingUuidIds.length > 0) {
          const { data: extraBusinesses } = await supabase
            .from('businesses')
            .select('id, name, whatsapp, whatsapp_number, phone, location, logo_url, imagen_url')
            .in('id', missingUuidIds);

          if (Array.isArray(extraBusinesses)) {
            for (const biz of extraBusinesses) {
              extraBizMap[String(biz.id)] = biz;
            }
          }
        }

        if (!active) return;

        const mapped: CombinedJobOffer[] = validRows.map((row: any) => {
          const bizId = String(row.business_id || '');
          const localBiz = businesses.find(
            (b: any) => String(b.id) === bizId || String(b.supabaseId || '') === bizId
          );
          const dbBiz = extraBizMap[bizId];
          const resolvedBiz = localBiz || dbBiz;

          const bizName = resolvedBiz?.name || 'Socio Huaraz Explorer';
          const bizLogo =
            cleanImageUrl(resolvedBiz?.logo_url) ||
            cleanImageUrl(resolvedBiz?.photos?.[0]) ||
            cleanImageUrl(resolvedBiz?.imagen_url);

          const fallbackContact =
            resolvedBiz?.whatsapp_number ||
            resolvedBiz?.whatsapp ||
            resolvedBiz?.phone ||
            '51944841455';

          return {
            id: String(row.id),
            businessId: resolvedBiz?.id ? String(resolvedBiz.id) : bizId || undefined,
            businessName: bizName,
            businessLogo: bizLogo,
            title: row.title || '',
            description: row.description || 'Oportunidad laboral en Huaraz Explorer.',
            salary: row.salary_info || 'A tratar',
            whatsappContact: (row.contact_info || '').trim() || String(fallbackContact),
            jobType: row.job_type || 'tiempo_completo',
            scheduleInfo: row.schedule_info || undefined,
            locationDetail:
              row.location_detail || resolvedBiz?.location || resolvedBiz?.address || undefined,
            requirements: row.requirements || undefined,
            expiresAt: row.expires_at || undefined,
            isMerchantJob: true,
          };
        });

        setMerchantJobs(mapped);
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadMerchantJobs();

    return () => {
      active = false;
    };
  }, [businesses]);

  const allJobs = useMemo<CombinedJobOffer[]>(() => {
    const staticJobs: CombinedJobOffer[] = (jobsData || []).map((j) => ({
      id: String(j.id),
      businessName: j.businessName,
      title: j.title,
      description: j.description,
      salary: j.salary,
      whatsappContact: j.whatsappContact,
      jobType: 'tiempo_completo',
    }));
    return [...merchantJobs, ...staticJobs];
  }, [merchantJobs]);

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allJobs.filter((job) => {
      if (selectedType !== 'all' && (job.jobType || 'tiempo_completo') !== selectedType) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        job.title,
        job.businessName,
        job.description,
        job.requirements,
        job.locationDetail,
        job.scheduleInfo,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [allJobs, selectedType, searchQuery]);

  const handleApply = async (job: CombinedJobOffer) => {
    if (applyingId === job.id) return;
    setApplyingId(job.id);

    const supabase = getSupabase();
    const rawBizId = job.businessId ? String(job.businessId).trim() : '';
    const validBizId = rawBizId && UUID_REGEX.test(rawBizId) ? rawBizId : null;

    if (supabase && validBizId) {
      try {
        await supabase.from('clicks_log').insert([
          {
            business_id: validBizId,
            business_name: job.businessName,
            event_type: 'job_apply_click',
          },
        ]);
      } catch {
        // No bloquea la postulación si falla el log
      }
    }

    const message = encodeURIComponent(
      `Hola, vi su oferta de ${job.title} en ${job.businessName} a través de Huaraz Explorer y me gustaría postular.`
    );
    const rawContact = (job.whatsappContact || '').trim();

    setTimeout(() => setApplyingId(null), 600);

    if (rawContact.includes('@')) {
      const subject = encodeURIComponent(`Postulación: ${job.title} - ${job.businessName}`);
      window.open(`mailto:${rawContact}?subject=${subject}&body=${message}`, '_blank');
      return;
    }

    const contact = normalizeWhatsappDigits(rawContact) || '51944841455';
    const whatsappUrl = `https://wa.me/${contact}?text=${message}`;
    window.open(whatsappUrl, '_blank');
  };

  const resetFilters = () => {
    setSelectedType('all');
    setSearchQuery('');
  };

  return (
    <div className="bg-[#F8FAFC] min-h-screen pb-28 font-['Plus_Jakarta_Sans']">
      {/* Cabecera editorial */}
      <div className="bg-white border-b border-slate-200/80 pt-24 pb-14 px-6">
        <div className="max-w-7xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-1.5 rounded-full">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[10px] font-black uppercase tracking-[0.25em]">
              Talento Local · Áncash
            </span>
          </div>

          <h2 className="text-4xl sm:text-6xl font-black text-slate-900 uppercase italic tracking-tighter leading-none">
            Bolsa de <span className="text-emerald-600">Trabajo</span>
          </h2>

          <p className="text-slate-500 font-semibold text-sm sm:text-base max-w-xl mx-auto">
            Conecta directamente con hoteles, restaurantes, agencias y comercios activos en Huaraz.
          </p>

          {/* Buscador rápido */}
          <div className="max-w-xl mx-auto pt-3">
            <div className="relative">
              <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por puesto, negocio, zona o requisito..."
                className="w-full pl-11 pr-10 py-3.5 rounded-2xl bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:bg-white text-sm font-medium text-slate-900 outline-none transition-all shadow-sm"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                >
                  <i className="fas fa-xmark"></i>
                </button>
              )}
            </div>
          </div>

          {/* Filtros por modalidad */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-3">
            {[
              { id: 'all', label: 'Todas las vacantes' },
              { id: 'tiempo_completo', label: 'Tiempo Completo' },
              { id: 'medio_tiempo', label: 'Medio Tiempo' },
              { id: 'temporal', label: 'Temporal' },
              { id: 'practicas', label: 'Prácticas' },
              { id: 'freelance', label: 'Freelance' },
            ].map((tab) => {
              const active = selectedType === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedType(tab.id)}
                  className={`px-4 py-2 rounded-full text-[11px] font-extrabold uppercase tracking-wider transition-all border ${
                    active
                      ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Grilla de vacantes */}
      <div className="max-w-7xl mx-auto px-6 pt-10">
        {!loading && (
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6 text-xs font-bold text-slate-500">
            <span>
              {filteredJobs.length}{' '}
              {filteredJobs.length === 1 ? 'vacante disponible' : 'vacantes disponibles'}
            </span>
            {(selectedType !== 'all' || searchQuery.trim() !== '') && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-emerald-700 hover:underline font-extrabold"
              >
                Restablecer filtros
              </button>
            )}
          </div>
        )}

        {loading && merchantJobs.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-white rounded-[2rem] p-7 border border-slate-200/80 animate-pulse space-y-4 h-72"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-200"></div>
                  <div className="h-3.5 w-32 rounded bg-slate-200"></div>
                </div>
                <div className="h-6 w-3/4 rounded bg-slate-200"></div>
                <div className="h-16 w-full rounded bg-slate-100"></div>
                <div className="h-11 w-full rounded-2xl bg-slate-200 mt-auto"></div>
              </div>
            ))}
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-3xl p-14 text-center max-w-xl mx-auto space-y-4">
            <i className="fas fa-briefcase text-slate-300 text-4xl"></i>
            <div>
              <p className="text-slate-700 font-bold text-sm">
                No encontramos vacantes con ese filtro por ahora.
              </p>
              <p className="text-slate-400 text-xs mt-1">
                Prueba seleccionando otra modalidad o limpiando el buscador.
              </p>
            </div>
            <button
              type="button"
              onClick={resetFilters}
              className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold uppercase tracking-wider px-5 py-2.5 rounded-xl transition-colors"
            >
              Ver todas las vacantes
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredJobs.map((job) => (
              <div
                key={job.id}
                className="bg-white rounded-[2rem] p-7 border border-slate-200/90 hover:border-emerald-500/60 transition-all duration-300 group flex flex-col h-full shadow-[0_10px_30px_rgba(15,23,42,0.04)] hover:shadow-[0_18px_40px_rgba(15,23,42,0.08)]"
              >
                <div className="flex flex-col h-full">
                  {/* Cabecera de negocio y modalidad */}
                  <div className="mb-5 flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {job.businessLogo ? (
                        <img
                          src={job.businessLogo}
                          alt={job.businessName}
                          className="w-9 h-9 rounded-xl object-cover border border-slate-200 shrink-0"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                          <i className="fas fa-store text-xs"></i>
                        </div>
                      )}

                      {job.businessId ? (
                        <Link
                          to={`/business/${job.businessId}`}
                          className="text-xs font-extrabold text-slate-800 hover:text-emerald-700 truncate transition-colors"
                        >
                          {job.businessName}
                        </Link>
                      ) : (
                        <span className="text-xs font-extrabold text-slate-800 truncate">
                          {job.businessName}
                        </span>
                      )}
                    </div>

                    {job.jobType && JOB_TYPE_LABELS[job.jobType] && (
                      <span className="bg-slate-100 text-slate-700 text-[10px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full border border-slate-200">
                        {JOB_TYPE_LABELS[job.jobType]}
                      </span>
                    )}
                  </div>

                  {/* Título del puesto */}
                  <h3
                    onClick={() => setSelectedJobModal(job)}
                    className="text-2xl font-black text-slate-900 uppercase italic tracking-tight mb-3 group-hover:text-emerald-700 transition-colors leading-tight cursor-pointer"
                  >
                    {job.title}
                  </h3>

                  {/* Horario / Ubicación */}
                  {(job.scheduleInfo || job.locationDetail) && (
                    <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-semibold text-slate-500 mb-4">
                      {job.scheduleInfo && (
                        <span>
                          <i className="far fa-clock mr-1.5 text-emerald-600"></i>
                          {job.scheduleInfo}
                        </span>
                      )}
                      {job.locationDetail && (
                        <span>
                          <i className="fas fa-location-dot mr-1.5 text-emerald-600"></i>
                          {job.locationDetail}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Descripción */}
                  <p className="text-slate-600 text-sm leading-relaxed mb-5 flex-grow line-clamp-3">
                    {job.description}
                  </p>

                  {/* Requisitos */}
                  {job.requirements && (
                    <div className="text-slate-600 text-xs leading-relaxed mb-5 bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 line-clamp-2">
                      <span className="text-slate-900 font-extrabold uppercase tracking-wider text-[10px] mr-1.5">
                        Requisitos:
                      </span>
                      {job.requirements}
                    </div>
                  )}

                  {/* Vigencia si existe */}
                  {job.expiresAt && (
                    <p className="text-[11px] font-bold text-slate-400 mb-4">
                      <i className="far fa-calendar-check mr-1.5 text-emerald-600"></i>
                      Postulaciones hasta: {job.expiresAt}
                    </p>
                  )}

                  {/* Pie con salario y acciones */}
                  <div className="flex items-center justify-between mt-auto pt-5 border-t border-slate-100 gap-2">
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-slate-400 text-[9px] font-extrabold uppercase tracking-widest">
                        Compensación
                      </p>
                      <p className="text-slate-900 font-black text-base sm:text-lg truncate">
                        {job.salary}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSelectedJobModal(job)}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3.5 py-3.5 rounded-2xl font-extrabold text-[11px] transition-colors"
                        title="Ver detalle completo"
                      >
                        Detalle
                      </button>

                      <button
                        type="button"
                        onClick={() => handleApply(job)}
                        disabled={applyingId === job.id}
                        className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-70 text-white px-4 py-3.5 rounded-2xl font-extrabold uppercase text-[11px] tracking-wider transition-all active:scale-95 shadow-sm flex items-center gap-2"
                      >
                        <span>{applyingId === job.id ? 'Abriendo...' : 'Postular'}</span>
                        <i
                          className={
                            job.whatsappContact.includes('@')
                              ? 'fas fa-envelope text-sm'
                              : 'fab fa-whatsapp text-base'
                          }
                        ></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Banner para dueños de negocios */}
        <div className="mt-16 bg-slate-900 rounded-[2.5rem] p-8 sm:p-12 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 max-w-xl">
            <span className="text-emerald-400 text-[10px] font-black uppercase tracking-[0.25em]">
              Para negocios afiliados
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-white uppercase italic tracking-tight">
              ¿Buscas personal para tu equipo?
            </h3>
            <p className="text-slate-300 text-sm">
              Publica tus vacantes gratis desde tu Panel de Socios y recibe postulaciones directo a tu WhatsApp.
            </p>
          </div>
          <Link
            to="/socios"
            className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-7 py-4 rounded-2xl font-black uppercase text-xs tracking-widest transition-all shrink-0 inline-flex items-center gap-2"
          >
            <span>Publicar Vacante</span>
            <i className="fas fa-arrow-right"></i>
          </Link>
        </div>
      </div>

      {/* Modal de detalle de vacante */}
      {selectedJobModal && (
        <div
          onClick={() => setSelectedJobModal(null)}
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-[2rem] max-w-xl w-full p-7 sm:p-8 shadow-2xl border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold text-emerald-700">
                    {selectedJobModal.businessName}
                  </span>
                  {selectedJobModal.jobType && JOB_TYPE_LABELS[selectedJobModal.jobType] && (
                    <span className="bg-slate-100 text-slate-700 text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full">
                      {JOB_TYPE_LABELS[selectedJobModal.jobType]}
                    </span>
                  )}
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 uppercase italic tracking-tight">
                  {selectedJobModal.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedJobModal(null)}
                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center shrink-0"
              >
                <i className="fas fa-xmark"></i>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 rounded-2xl p-4 border border-slate-200/70 text-xs">
              <div>
                <span className="text-slate-400 font-bold block uppercase text-[10px]">
                  Compensación
                </span>
                <span className="text-slate-900 font-black text-sm">
                  {selectedJobModal.salary}
                </span>
              </div>
              {selectedJobModal.scheduleInfo && (
                <div>
                  <span className="text-slate-400 font-bold block uppercase text-[10px]">
                    Horario
                  </span>
                  <span className="text-slate-800 font-bold">
                    {selectedJobModal.scheduleInfo}
                  </span>
                </div>
              )}
              {selectedJobModal.locationDetail && (
                <div>
                  <span className="text-slate-400 font-bold block uppercase text-[10px]">
                    Zona / Sede
                  </span>
                  <span className="text-slate-800 font-bold">
                    {selectedJobModal.locationDetail}
                  </span>
                </div>
              )}
              {selectedJobModal.expiresAt && (
                <div>
                  <span className="text-slate-400 font-bold block uppercase text-[10px]">
                    Vigente hasta
                  </span>
                  <span className="text-slate-800 font-bold">
                    {selectedJobModal.expiresAt}
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-800">
                Descripción del puesto
              </h4>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {selectedJobModal.description}
              </p>
            </div>

            {selectedJobModal.requirements && (
              <div className="space-y-2 bg-emerald-50/60 border border-emerald-200/70 rounded-2xl p-4">
                <h4 className="text-xs font-black uppercase tracking-wider text-emerald-900">
                  Requisitos
                </h4>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {selectedJobModal.requirements}
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-slate-100">
              {selectedJobModal.businessId && (
                <Link
                  to={`/business/${selectedJobModal.businessId}`}
                  onClick={() => setSelectedJobModal(null)}
                  className="px-4 py-3 rounded-2xl border border-slate-200 hover:bg-slate-50 text-xs font-extrabold text-slate-700"
                >
                  Ver negocio
                </Link>
              )}
              <button
                type="button"
                onClick={() => handleApply(selectedJobModal)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3.5 rounded-2xl font-extrabold uppercase text-xs tracking-wider inline-flex items-center gap-2 shadow-sm"
              >
                <span>Postular ahora</span>
                <i
                  className={
                    selectedJobModal.whatsappContact.includes('@')
                      ? 'fas fa-envelope'
                      : 'fab fa-whatsapp text-base'
                  }
                ></i>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobBoard;
