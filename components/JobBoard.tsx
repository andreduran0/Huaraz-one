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
  title: string;
  description: string;
  salary: string;
  whatsappContact: string;
  jobType?: string;
  scheduleInfo?: string;
  locationDetail?: string;
  requirements?: string;
  expiresAt?: string;
}

const JOB_TYPE_LABELS: Record<string, string> = {
  tiempo_completo: 'Tiempo Completo',
  medio_tiempo: 'Medio Tiempo',
  temporal: 'Temporal',
  practicas: 'Prácticas',
  freelance: 'Freelance',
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

  useEffect(() => {
    let active = true;

    const loadMerchantJobs = async () => {
      const supabase = getSupabase();
      if (!supabase) return;

      const { data, error } = await supabase
        .from('business_jobs')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (!active || error || !Array.isArray(data)) return;

      const todayStr = new Date().toISOString().slice(0, 10);
      const validRows = data.filter((row: any) => {
        if (!row.expires_at) return true;
        return String(row.expires_at).slice(0, 10) >= todayStr;
      });

      // Buscar negocios faltantes en public.businesses para obtener nombre y WhatsApp oficial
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
          .select('id, name, whatsapp, whatsapp_number, phone, location')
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
        const fallbackContact =
          resolvedBiz?.whatsapp_number ||
          resolvedBiz?.whatsapp ||
          resolvedBiz?.phone ||
          '51944841455';

        return {
          id: String(row.id),
          businessId: resolvedBiz?.id ? String(resolvedBiz.id) : bizId || undefined,
          businessName: bizName,
          title: row.title || '',
          description: row.description || 'Oportunidad laboral en Huaraz Explorer.',
          salary: row.salary_info || 'A tratar',
          whatsappContact: (row.contact_info || '').trim() || String(fallbackContact),
          jobType: row.job_type || 'tiempo_completo',
          scheduleInfo: row.schedule_info || undefined,
          locationDetail: row.location_detail || resolvedBiz?.location || resolvedBiz?.address || undefined,
          requirements: row.requirements || undefined,
          expiresAt: row.expires_at || undefined,
        };
      });

      setMerchantJobs(mapped);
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
    }));
    return [...merchantJobs, ...staticJobs];
  }, [merchantJobs]);

  const filteredJobs = useMemo(() => {
    if (selectedType === 'all') return allJobs;
    return allJobs.filter((j) => (j.jobType || 'tiempo_completo') === selectedType);
  }, [allJobs, selectedType]);

  const handleApply = (job: CombinedJobOffer) => {
    const message = encodeURIComponent(
      `Hola, vi su oferta de ${job.title} en Huaraz Explorer y me gustaría postular.`
    );
    const rawContact = (job.whatsappContact || '').trim();

    if (rawContact.includes('@')) {
      const subject = encodeURIComponent(`Postulación: ${job.title} - Huaraz Explorer`);
      window.open(`mailto:${rawContact}?subject=${subject}&body=${message}`, '_blank');
      return;
    }

    const contact = normalizeWhatsappDigits(rawContact) || '51944841455';
    const whatsappUrl = `https://wa.me/${contact}?text=${message}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="py-20 px-6 max-w-7xl mx-auto font-['Plus_Jakarta_Sans'] bg-black min-h-screen">
      <div className="mb-12 text-center">
        <h2 className="text-5xl md:text-7xl font-black text-white uppercase italic tracking-tighter mb-4">
          Bolsa de <span className="text-green-600">Trabajo</span>
        </h2>
        <p className="text-slate-600 font-black uppercase tracking-[0.4em] text-[10px]">
          Oportunidades exclusivas en los mejores negocios de Huaraz
        </p>
      </div>

      {/* Filtros por modalidad */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 mb-12">
        {[
          { id: 'all', label: 'Todas' },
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
              className={`px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] transition-all border ${
                active
                  ? 'bg-green-600 text-black border-green-500 shadow-[0_8px_25px_rgba(22,163,74,0.35)]'
                  : 'bg-gray-900/50 text-slate-400 border-green-900/30 hover:border-green-600/50 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {filteredJobs.map((job) => (
          <div
            key={job.id}
            className="bg-gray-900/40 backdrop-blur-sm rounded-[3rem] p-10 border border-green-900/30 hover:border-green-600/50 transition-all duration-700 group flex flex-col h-full shadow-2xl"
          >
            <div className="flex flex-col h-full relative z-10">
              <div className="mb-8 flex flex-wrap items-center gap-2">
                {job.businessId ? (
                  <Link
                    to={`/business/${job.businessId}`}
                    className="bg-green-900/20 text-green-500 hover:bg-green-900/40 text-[9px] font-black uppercase tracking-[0.3em] px-5 py-2.5 rounded-full border border-green-900/40 transition-colors"
                  >
                    {job.businessName}
                  </Link>
                ) : (
                  <span className="bg-green-900/20 text-green-500 text-[9px] font-black uppercase tracking-[0.3em] px-5 py-2.5 rounded-full border border-green-900/40">
                    {job.businessName}
                  </span>
                )}

                {job.jobType && JOB_TYPE_LABELS[job.jobType] && (
                  <span className="bg-white/5 text-slate-300 text-[9px] font-black uppercase tracking-widest px-3.5 py-2 rounded-full border border-white/10">
                    {JOB_TYPE_LABELS[job.jobType]}
                  </span>
                )}
              </div>

              <h3 className="text-3xl font-black text-white uppercase italic tracking-tighter mb-4 group-hover:text-green-500 transition-colors leading-none">
                {job.title}
              </h3>

              {(job.scheduleInfo || job.locationDetail) && (
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-bold text-slate-500 mb-4">
                  {job.scheduleInfo && (
                    <span>
                      <i className="far fa-clock mr-1.5 text-green-500"></i>
                      {job.scheduleInfo}
                    </span>
                  )}
                  {job.locationDetail && (
                    <span>
                      <i className="fas fa-location-dot mr-1.5 text-green-500"></i>
                      {job.locationDetail}
                    </span>
                  )}
                </div>
              )}

              <p className="text-slate-400 text-sm leading-relaxed mb-6 flex-grow font-medium">
                {job.description}
              </p>

              {job.requirements && (
                <p className="text-slate-500 text-xs leading-relaxed mb-6 bg-black/40 border border-white/5 rounded-2xl p-3.5">
                  <span className="text-green-500 font-black uppercase tracking-wider text-[10px] mr-1.5">
                    Requisitos:
                  </span>
                  {job.requirements}
                </p>
              )}

              <div className="flex items-center justify-between mt-auto pt-8 border-t border-white/5 gap-3">
                <div className="space-y-1">
                  <p className="text-slate-700 text-[8px] font-black uppercase tracking-widest">
                    Compensación
                  </p>
                  <p className="text-white font-black italic text-lg">{job.salary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleApply(job)}
                  className="bg-green-700 text-black px-7 py-4 rounded-[1.5rem] font-black uppercase text-[10px] tracking-widest hover:bg-green-500 transition-all active:scale-95 shadow-[0_10px_30px_rgba(22,163,74,0.3)] flex items-center gap-3 shrink-0"
                >
                  Postular{' '}
                  <i
                    className={
                      job.whatsappContact.includes('@')
                        ? 'fas fa-envelope text-base'
                        : 'fab fa-whatsapp text-lg'
                    }
                  ></i>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default JobBoard;
