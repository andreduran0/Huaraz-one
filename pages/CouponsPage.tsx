import React, { useState, useEffect, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { Link } from 'react-router-dom';
import { getSupabase } from '../services/supabase';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const generateVoucherCode = () => {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    return `HEXP-${randomNum}`;
};

const extractFirstValidUrl = (raw?: unknown): string => {
    if (!raw) return '';
    const str = String(raw).trim();
    if (!str || str.toLowerCase() === 'null' || str.toLowerCase() === 'undefined') {
        return '';
    }
    const candidates = str.split(/\s+/);
    for (const part of candidates) {
        if (/^(https?:\/\/|\/|data:image\/)/i.test(part)) {
            return part;
        }
    }
    return '';
};

interface CombinedCouponItem {
    id: string;
    businessId: string;
    title: string;
    description: string;
    expiryDate?: string;
    promoType?: string;
    discountLabel?: string;
    terms?: string;
    flyerUrl?: string;
    isMerchantPromo?: boolean;
}

const PROMO_TYPE_LABELS: Record<string, { es: string; en: string }> = {
    descuento: { es: 'Descuento', en: 'Discount' },
    '2x1': { es: '2x1', en: '2x1' },
    combo: { es: 'Combo', en: 'Combo' },
    cortesia: { es: 'Cortesía', en: 'Complimentary' },
    temporada: { es: 'Temporada', en: 'Seasonal' },
};

const CouponCard: React.FC<{ coupon: CombinedCouponItem; business: any }> = ({ coupon, business }) => {
    const { language } = useAppContext();
    const t = (es: string, en: string) => (language === 'es' ? es : en);
    const [redeeming, setRedeeming] = useState(false);
    const [imgFailed, setImgFailed] = useState(false);

    const cardImage = useMemo(() => {
        return (
            extractFirstValidUrl(coupon.flyerUrl) ||
            extractFirstValidUrl(business?.photos?.[0]) ||
            extractFirstValidUrl(business?.imagen_url) ||
            extractFirstValidUrl(business?.logo_url) ||
            ''
        );
    }, [coupon.flyerUrl, business]);

    useEffect(() => {
        setImgFailed(false);
    }, [cardImage]);

    const isExpiringSoon = () => {
        if (!coupon.expiryDate) return false;
        const expiry = new Date(coupon.expiryDate);
        if (Number.isNaN(expiry.getTime())) return false;
        const now = new Date();
        const diff = expiry.getTime() - now.getTime();
        const days = diff / (1000 * 3600 * 24);
        return days >= 0 && days < 30;
    };

    const handleRedeemClick = async () => {
        if (redeeming) return;
        setRedeeming(true);

        const voucherCode = generateVoucherCode();
        const fallbackName = (business?.name || 'Negocio').trim();
        const rawBusinessId = business?.supabaseId
            ? String(business.supabaseId).trim()
            : business?.id
            ? String(business.id).trim()
            : '';
        let resolvedBusinessId: string | null =
            rawBusinessId && UUID_REGEX.test(rawBusinessId) ? rawBusinessId : null;
        let resolvedBusinessName = fallbackName;

        const supabase = getSupabase();

        try {
            if (supabase) {
                if (resolvedBusinessId) {
                    const { data: byId } = await supabase
                        .from('businesses')
                        .select('id, name')
                        .eq('id', resolvedBusinessId)
                        .maybeSingle();

                    if (byId?.id) {
                        resolvedBusinessId = byId.id;
                        resolvedBusinessName = byId.name || fallbackName;
                    }
                } else if (fallbackName && fallbackName !== 'Negocio') {
                    const { data: byName } = await supabase
                        .from('businesses')
                        .select('id, name')
                        .ilike('name', fallbackName)
                        .limit(1)
                        .maybeSingle();

                    if (byName?.id) {
                        resolvedBusinessId = byName.id;
                        resolvedBusinessName = byName.name || fallbackName;
                    }
                }

                const { error: clickError } = await supabase.from('clicks_log').insert([
                    {
                        business_id: resolvedBusinessId,
                        business_name: resolvedBusinessName,
                        event_type: 'promotion_click',
                    },
                ]);
                if (clickError) console.error('Error en clicks_log (cupón):', clickError);

                const { error: voucherError } = await supabase.from('vouchers_issued').insert([
                    {
                        business_id: resolvedBusinessId,
                        business_name: resolvedBusinessName,
                        voucher_code: voucherCode,
                        status: 'issued',
                    },
                ]);
                if (voucherError) console.error('Error en vouchers_issued (cupón):', voucherError);
            }
        } catch (err) {
            console.error('Error registrando cupón/voucher:', err);
        } finally {
            setRedeeming(false);
        }

        const numeroWhatsApp = '51944841455';
        const promoTag = coupon.discountLabel ? ` [${coupon.discountLabel}]` : '';
        const mensaje = encodeURIComponent(
            t(
                `Hola Arkaiko, quiero canjear el cupón: ${coupon.title}${promoTag} (${voucherCode}) en ${resolvedBusinessName} - Huaraz Explorer.`,
                `Hi Arkáiko, I want to redeem the coupon: ${coupon.title}${promoTag} (${voucherCode}) at ${resolvedBusinessName} - Huaraz Explorer.`
            )
        );
        window.open(`https://wa.me/${numeroWhatsApp}?text=${mensaje}`, '_blank');
    };

    const promoTypeInfo = coupon.promoType ? PROMO_TYPE_LABELS[coupon.promoType] : null;

    return (
        <div className="relative group animate-fadeIn">
            <div className="absolute -inset-1 bg-[#00D4FF]/10 rounded-[2.6rem] blur opacity-0 group-hover:opacity-100 transition duration-500"></div>

            <div className="relative flex flex-col md:flex-row bg-white rounded-[2.5rem] shadow-[0_15px_50px_rgba(0,0,0,0.05)] overflow-hidden border border-slate-100 transition-all hover:border-[#00D4FF]/50 group-hover:scale-[1.01]">
                <div className="w-full md:w-2/3 p-8 flex flex-col sm:flex-row gap-8 items-center sm:items-start text-center sm:text-left">
                    <div className="relative w-32 h-32 shrink-0 rounded-3xl overflow-hidden border-2 border-slate-100 group-hover:border-[#00D4FF]/40 transition-all duration-500 shadow-inner bg-slate-100">
                        {cardImage && !imgFailed ? (
                            <img
                                src={cardImage}
                                referrerPolicy="no-referrer"
                                onError={() => setImgFailed(true)}
                                className="w-full h-full object-cover transition-all"
                                alt={business?.name || coupon.title}
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-300">
                                <i className="fas fa-tag text-3xl"></i>
                            </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none"></div>
                        {coupon.discountLabel && (
                            <span className="absolute bottom-2 left-2 right-2 bg-[#00D4FF] text-white text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-lg text-center shadow">
                                {coupon.discountLabel}
                            </span>
                        )}
                    </div>

                    <div className="space-y-4 min-w-0">
                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                            {business?.id ? (
                                <Link
                                    to={`/business/${business.id}`}
                                    className="text-[10px] font-black text-[#00D4FF] uppercase tracking-[0.4em] hover:drop-shadow-[0_0_5px_rgba(0,212,255,0.5)] transition-all"
                                >
                                    {business.name}
                                </Link>
                            ) : (
                                <span className="text-[10px] font-black text-[#00D4FF] uppercase tracking-[0.4em]">
                                    {business?.name || 'Socio Huaraz Explorer'}
                                </span>
                            )}

                            {promoTypeInfo && (
                                <span className="bg-[#00D4FF]/10 text-[#00D4FF] text-[9px] px-3 py-1 rounded-full font-black uppercase tracking-widest border border-[#00D4FF]/20">
                                    {t(promoTypeInfo.es, promoTypeInfo.en)}
                                </span>
                            )}

                            {isExpiringSoon() && (
                                <span className="bg-red-500 text-white text-[8px] px-3 py-1 rounded-full font-black animate-pulse uppercase tracking-widest border border-red-400">
                                    {t('Vence pronto', 'Expires soon')}
                                </span>
                            )}
                        </div>

                        <h3 className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter leading-none group-hover:text-[#00D4FF] transition-colors">
                            {coupon.title}
                        </h3>

                        {coupon.description && (
                            <p className="text-slate-500 text-sm font-medium leading-relaxed max-w-md">
                                {coupon.description}
                            </p>
                        )}

                        {(coupon.terms || coupon.expiryDate) && (
                            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1 pt-1 text-[11px] font-bold text-slate-400">
                                {coupon.expiryDate && (
                                    <span>
                                        <i className="far fa-calendar-check mr-1.5 text-[#00D4FF]"></i>
                                        {t('Válido hasta', 'Valid until')}: {coupon.expiryDate}
                                    </span>
                                )}
                                {coupon.terms && (
                                    <span>
                                        <i className="fas fa-circle-info mr-1.5 text-slate-300"></i>
                                        {coupon.terms}
                                    </span>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                <div className="hidden md:flex flex-col items-center justify-between py-6 relative w-px bg-slate-100 mx-2">
                    <div className="w-6 h-6 bg-[#F8FAFC] rounded-full -mt-9 border border-slate-100"></div>
                    <div className="flex-grow border-l-2 border-dashed border-[#00D4FF]/20 my-4"></div>
                    <div className="w-6 h-6 bg-[#F8FAFC] rounded-full -mb-9 border border-slate-100"></div>
                </div>

                <div className="w-full md:w-1/3 bg-slate-50 p-10 flex flex-col items-center justify-center text-center relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-[#00D4FF]/5 blur-[60px] pointer-events-none"></div>

                    <div className="w-full mb-6">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">
                            {coupon.discountLabel
                                ? t('Beneficio Disponible', 'Available Benefit')
                                : t('Beneficio Bloqueado', 'Locked Benefit')}
                        </p>
                        <div className="bg-white border-2 border-dashed border-[#00D4FF]/40 p-5 rounded-2xl text-slate-500 font-bold text-sm shadow-sm relative overflow-hidden">
                            <span className="relative z-10 flex items-center justify-center gap-2">
                                <i className="fas fa-lock text-[#00D4FF]"></i>{' '}
                                {coupon.discountLabel
                                    ? `${coupon.discountLabel} · ${t('Canjea con Arkáiko', 'Redeem with Arkáiko')}`
                                    : t('Desbloquea con Arkáiko', 'Unlock with Arkáiko')}
                            </span>
                            <div className="absolute inset-0 bg-[#00D4FF]/5"></div>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleRedeemClick}
                        disabled={redeeming}
                        className="w-full py-5 rounded-3xl font-black text-xs uppercase tracking-[0.2em] transition-all shadow-xl active:scale-95 flex items-center justify-center gap-3 relative overflow-hidden group/btn bg-[#00D4FF] text-white shadow-[0_10px_30px_rgba(0,212,255,0.3)] hover:scale-105 disabled:opacity-70"
                    >
                        <i className="fab fa-whatsapp text-lg"></i>{' '}
                        {t('Canjear Cupón', 'Redeem Coupon')}
                    </button>

                    <div className="mt-5">
                        <p className="text-[8px] text-slate-400 font-black uppercase tracking-[0.3em]">
                            {t('Promoción Exclusiva', 'Exclusive Promotion')}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

const CouponsPage: React.FC = () => {
    const { coupons, businesses, language } = useAppContext();
    const t = (es: string, en: string) => (language === 'es' ? es : en);

    const [merchantPromotions, setMerchantPromotions] = useState<CombinedCouponItem[]>([]);
    const [dbBusinessesMap, setDbBusinessesMap] = useState<Record<string, any>>({});
    const [loadingPromos, setLoadingPromos] = useState(true);

    useEffect(() => {
        let active = true;

        const loadMerchantPromotions = async () => {
            const supabase = getSupabase();
            if (!supabase) {
                if (active) setLoadingPromos(false);
                return;
            }

            try {
                const { data, error } = await supabase
                    .from('business_promotions')
                    .select('*')
                    .eq('is_active', true)
                    .order('created_at', { ascending: false });

                if (!active) return;

                if (error || !Array.isArray(data)) {
                    setLoadingPromos(false);
                    return;
                }

                const todayStr = new Date().toISOString().slice(0, 10);
                const validRows = data.filter((row: any) => {
                    if (!row.valid_until) return true;
                    return String(row.valid_until).slice(0, 10) >= todayStr;
                });

                const mapped: CombinedCouponItem[] = validRows.map((row: any) => ({
                    id: String(row.id),
                    businessId: String(row.business_id || ''),
                    title: row.title || '',
                    description: row.description || '',
                    expiryDate: row.valid_until || undefined,
                    promoType: row.promo_type || 'descuento',
                    discountLabel: row.discount_label || undefined,
                    terms: row.terms || undefined,
                    flyerUrl: row.flyer_url || undefined,
                    isMerchantPromo: true,
                }));

                setMerchantPromotions(mapped);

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
                        .select('id, name, imagen_url, logo_url, gallery_urls')
                        .in('id', missingUuidIds);

                    if (active && Array.isArray(extraBusinesses)) {
                        const extraMap: Record<string, any> = {};
                        for (const biz of extraBusinesses) {
                            const photos = [
                                extractFirstValidUrl(biz.imagen_url),
                                ...(Array.isArray(biz.gallery_urls)
                                    ? biz.gallery_urls.map(extractFirstValidUrl)
                                    : []),
                                extractFirstValidUrl(biz.logo_url),
                            ].filter(Boolean);
                            extraMap[String(biz.id)] = {
                                id: String(biz.id),
                                supabaseId: String(biz.id),
                                name: biz.name || 'Socio Huaraz Explorer',
                                photos,
                                imagen_url: biz.imagen_url,
                                logo_url: biz.logo_url,
                            };
                        }
                        setDbBusinessesMap(extraMap);
                    }
                }
            } finally {
                if (active) setLoadingPromos(false);
            }
        };

        void loadMerchantPromotions();

        return () => {
            active = false;
        };
    }, [businesses]);

    const allCoupons = useMemo<CombinedCouponItem[]>(() => {
        const staticCoupons: CombinedCouponItem[] = (coupons || []).map((c: any) => ({
            id: String(c.id),
            businessId: String(c.businessId),
            title: c.title,
            description: c.description,
            expiryDate: c.expiryDate,
        }));
        return [...merchantPromotions, ...staticCoupons];
    }, [merchantPromotions, coupons]);

    const resolveBusinessForCoupon = (businessId: string) => {
        const localMatch = businesses.find(
            (b: any) =>
                String(b.id) === businessId || String(b.supabaseId || '') === businessId
        );
        if (localMatch) return localMatch;
        if (dbBusinessesMap[businessId]) return dbBusinessesMap[businessId];
        return null;
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC] pb-40 font-['Plus_Jakarta_Sans']">
            <div className="relative bg-white pt-28 pb-44 rounded-b-[5rem] shadow-[0_20px_60px_rgba(0,0,0,0.03)] overflow-hidden border-b border-slate-100">
                <div className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-[#00D4FF]/5 rounded-full blur-[150px] pointer-events-none"></div>
                <div className="absolute -bottom-40 -right-40 w-[600px] h-[600px] bg-[#00D4FF]/5 rounded-full blur-[150px] pointer-events-none"></div>

                <div className="absolute inset-0 opacity-[0.4] pointer-events-none">
                    <div
                        className="w-full h-full"
                        style={{
                            backgroundImage: 'radial-gradient(#00D4FF 0.5px, transparent 0.5px)',
                            backgroundSize: '40px 40px',
                        }}
                    ></div>
                </div>

                <div className="container mx-auto px-8 text-center relative z-10 space-y-8">
                    <div className="inline-flex items-center gap-3 bg-white border border-slate-200 text-[#00D4FF] px-8 py-3 rounded-full shadow-sm">
                        <span className="w-2 h-2 rounded-full bg-[#00D4FF] animate-pulse"></span>
                        <span className="text-[10px] font-black uppercase tracking-[0.4em]">
                            Huaraz Explorer Rewards
                        </span>
                    </div>
                    <h1 className="text-6xl md:text-8xl font-black text-slate-900 uppercase italic tracking-tighter leading-none">
                        {t('Cuponera', 'Coupon Book')} <br />
                        <span className="text-[#00D4FF] drop-shadow-[0_0_15px_rgba(0,212,255,0.4)]">
                            {t('Exclusiva', 'Exclusive')}
                        </span>
                    </h1>
                    <p className="text-slate-400 text-lg md:text-xl font-bold max-w-2xl mx-auto leading-relaxed uppercase tracking-wide">
                        {t(
                            'Descuentos y beneficios especiales desbloqueados para nuestra comunidad de viajeros.',
                            'Special discounts and benefits unlocked for our traveler community.'
                        )}
                    </p>
                </div>
            </div>

            <div className="container mx-auto px-8 max-w-5xl -mt-24 relative z-20">
                {allCoupons.length > 0 ? (
                    <div className="flex flex-col gap-10">
                        {allCoupons.map((coupon) => {
                            const business = resolveBusinessForCoupon(coupon.businessId);
                            if (!business && !coupon.isMerchantPromo) return null;
                            return (
                                <CouponCard
                                    key={coupon.id}
                                    coupon={coupon}
                                    business={
                                        business || {
                                            id: coupon.businessId,
                                            name: t('Socio Huaraz Explorer', 'Huaraz Explorer Partner'),
                                            photos: coupon.flyerUrl ? [coupon.flyerUrl] : [],
                                        }
                                    }
                                />
                            );
                        })}
                    </div>
                ) : (
                    <div className="py-48 text-center bg-white rounded-[4rem] shadow-xl border-2 border-dashed border-slate-100">
                        <i className="fas fa-ticket-alt text-slate-100 text-8xl mb-8"></i>
                        <p className="text-slate-300 font-black uppercase tracking-[0.4em] text-xs">
                            {loadingPromos
                                ? t('Cargando nuevas ofertas para ti...', 'Loading new offers for you...')
                                : t('Aún no hay promociones activas', 'No active promotions yet')}
                        </p>
                    </div>
                )}

                <div className="mt-32 relative overflow-hidden bg-white rounded-[4rem] p-12 md:p-24 text-center shadow-2xl group border border-slate-100">
                    <div className="absolute -inset-2 bg-gradient-to-br from-[#00D4FF]/10 via-transparent to-slate-100/50 opacity-50 pointer-events-none"></div>
                    <div className="relative z-10 space-y-10">
                        <div className="w-20 h-20 bg-[#00D4FF]/10 rounded-3xl flex items-center justify-center mx-auto border border-[#00D4FF]/20 shadow-inner">
                            <i className="fas fa-rocket text-3xl text-[#00D4FF]"></i>
                        </div>
                        <h3 className="text-4xl md:text-5xl font-black text-slate-900 uppercase tracking-tighter italic leading-none">
                            {t('¿Tienes un ', 'Do you have a ')}
                            <br />
                            <span className="text-[#00D4FF]">
                                {t('negocio local?', 'local business?')}
                            </span>
                        </h3>
                        <p className="text-slate-400 text-lg max-w-xl mx-auto font-medium">
                            {t(
                                'Atrae a más clientes y potencia tu visibilidad integrando tus cupones en la plataforma favorita de Huaraz.',
                                "Attract more customers and boost your visibility by integrating your coupons into Huaraz's favorite platform."
                            )}
                        </p>
                        <Link
                            to="/onboarding"
                            className="inline-flex items-center gap-4 bg-[#00D4FF] hover:scale-105 active:scale-95 text-white px-16 py-7 rounded-[2.5rem] font-black uppercase text-xs tracking-[0.3em] shadow-[0_15px_40px_rgba(0,212,255,0.3)] transition-all"
                        >
                            {t('Publicar Cupón', 'Publish Coupon')} <i className="fas fa-bolt"></i>
                        </Link>
                    </div>
                </div>
            </div>

            <div className="py-24 text-center">
                <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.5em] italic">
                    Huaraz Explorer Network • Blue Edition v5.0
                </p>
            </div>
        </div>
    );
};

export default CouponsPage;
