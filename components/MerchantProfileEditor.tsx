import React, { useState, useEffect, useMemo, useRef } from 'react';
import { getSupabase } from '../services/supabase';
import { useAppContext } from '../context/AppContext';
export interface MerchantJobItem {
  id: string;
  title: string;
  job_type: 'tiempo_completo' | 'medio_tiempo' | 'temporal' | 'practicas' | 'freelance';
  salary_info?: string;
  schedule_info?: string;
  location_detail?: string;
  description?: string;
  requirements?: string;
  contact_info?: string;
  expires_at?: string;
  is_active: boolean;
}
export interface MerchantPromotionItem {
  id: string;
  title: string;
  promo_type: 'descuento' | '2x1' | 'combo' | 'cortesia' | 'temporada';
  discount_label?: string;
  description?: string;
  terms?: string;
  valid_until?: string;
  flyer_url?: string;
  is_active: boolean;
}
export interface MerchantEventItem {
  id: string;
  title: string;
  event_type: 'festividad' | 'evento' | 'promocion' | 'musica' | 'gastronomia';
  start_date: string;
  end_date?: string;
  start_time?: string;
  description?: string;
  flyer_url?: string;
  is_active: boolean;
}

export interface EditableMerchantBusiness {
  id: string;
  name: string;
  promotions?: MerchantPromotionItem[];
  jobs?: MerchantJobItem[];
  category: string | null;
  city: string | null;
  location: string | null;
  slug: string | null;
  is_sponsored: boolean | null;
  description: string | null;
  cultural_description: string | null;
  phone: string | null;
  whatsapp: string | null;
  whatsapp_number: string | null;
  default_message: string | null;
  website: string | null;
  opening_hours: string | null;
  logo_url: string | null;
  imagen_url: string | null;
  menu_url: string | null;
  catalog_type: string | null;
  gallery_urls: string[] | null;
  experience_title?: string | null;
  experience_description?: string | null;
  reserve_cta_label?: string | null;
  lat?: number | null;
  lng?: number | null;
  google_lat?: number | null;
  google_lng?: number | null;
  events?: MerchantEventItem[];
}

interface MerchantProfileEditorProps {
  business: EditableMerchantBusiness;
  accessPin: string;
  onSaved: (updated: EditableMerchantBusiness) => void;
}

const MAX_GALLERY_PHOTOS = 80;
const MAX_MENU_PAGES = 30;

// Mismos límites geográficos que StaticMap.tsx para calibrar el Mapa Ilustrado
const ILLUSTRATED_MAP_URL = 'https://i.imgur.com/g983bOh.jpeg';
const MAP_BOUNDS = {
  top: -9.4800,
  bottom: -9.5800,
  left: -77.5600,
  right: -77.4800,
};

const cleanUrl = (val?: string | null): string => {
  if (!val) return '';
  const trimmed = String(val).trim();
  if (!trimmed || trimmed.toLowerCase() === 'null' || trimmed.toLowerCase() === 'undefined') {
    return '';
  }
  return trimmed;
};

const parseMenuItems = (rawMenu?: string | null): string[] => {
  const cleaned = cleanUrl(rawMenu);
  if (!cleaned) return [];

  if (cleaned.startsWith('[')) {
    try {
      const parsed = JSON.parse(cleaned);
      if (Array.isArray(parsed)) {
        return Array.from(
          new Set(parsed.map((item) => cleanUrl(String(item ?? ''))).filter(Boolean))
        ).slice(0, MAX_MENU_PAGES);
      }
    } catch {
      // Si no es JSON válido, se trata como URL única
    }
  }

  return [cleaned];
};

const serializeMenuItems = (items: string[]): string | null => {
  const valid = Array.from(new Set(items.map(cleanUrl).filter(Boolean))).slice(0, MAX_MENU_PAGES);
  if (valid.length === 0) return null;
  if (valid.length === 1) return valid[0];
  return JSON.stringify(valid);
};

const isPdfUrl = (url: string): boolean => {
  return /\.pdf(\?|#|$)/i.test(url);
};

const toCoordString = (val?: number | string | null): string => {
  if (val === null || val === undefined || val === '') return '';
  const num = Number(val);
  return Number.isFinite(num) && num !== 0 ? String(num) : '';
};

const parseCoordNumber = (val: string): number | null => {
  const trimmed = val.trim();
  if (!trimmed) return null;
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : null;
};

// Extrae latitud y longitud desde un enlace de Google Maps o un texto "-9.5287, -77.5308"
const extractCoordsFromGoogleInput = (raw: string): { lat: number; lng: number } | null => {
  const text = raw.trim();
  if (!text) return null;

  const atMatch = text.match(/@(-?\d+\.\d+),\s*(-?\d+\.\d+)/);
  if (atMatch) {
    return { lat: Number(atMatch[1]), lng: Number(atMatch[2]) };
  }

  const bangMatch = text.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
  if (bangMatch) {
    return { lat: Number(bangMatch[1]), lng: Number(bangMatch[2]) };
  }

  const queryMatch = text.match(/[?&](?:q|ll|destination)=(-?\d+\.\d+)(?:%2C|,)\s*(-?\d+\.\d+)/i);
  if (queryMatch) {
    return { lat: Number(queryMatch[1]), lng: Number(queryMatch[2]) };
  }

  const pairMatch = text.match(/(-?\d+\.\d+)\s*[,;\s]\s*(-?\d+\.\d+)/);
  if (pairMatch) {
    return { lat: Number(pairMatch[1]), lng: Number(pairMatch[2]) };
  }

  return null;
};

export const MerchantProfileEditor: React.FC<MerchantProfileEditorProps> = ({
  business,
  accessPin,
  onSaved,
}) => {
  const { businesses } = useAppContext();

  const localCatalogMatch = useMemo(() => {
    const targetName = (business.name || '').trim().toLowerCase();
    return (
      businesses.find((b: any) => b.supabaseId === business.id || b.id === business.id) ||
      businesses.find((b) => (b.name || '').trim().toLowerCase() === targetName) ||
      null
    );
  }, [businesses, business.id, business.name]);

  const initialGallery = useMemo(() => {
    const basePhotos = Array.isArray(localCatalogMatch?.photos)
      ? localCatalogMatch.photos.map(cleanUrl).filter(Boolean)
      : [];

    const dbGallery = Array.isArray(business.gallery_urls)
      ? business.gallery_urls.map(cleanUrl).filter(Boolean)
      : [];

    return Array.from(new Set([...basePhotos, ...dbGallery])).slice(0, MAX_GALLERY_PHOTOS);
  }, [business.gallery_urls, localCatalogMatch]);

  const initialMenuPages = useMemo(() => {
    const fromDb = parseMenuItems(business.menu_url);
    if (fromDb.length > 0) return fromDb;

    const fromLocal = Array.isArray((localCatalogMatch as any)?.menuImages)
      ? (localCatalogMatch as any).menuImages.map(cleanUrl).filter(Boolean)
      : [];

    return Array.from(new Set(fromLocal)).slice(0, MAX_MENU_PAGES);
  }, [business.menu_url, localCatalogMatch]);

  const [description, setDescription] = useState(business.description || localCatalogMatch?.description || '');
  const [culturalDescription, setCulturalDescription] = useState(business.cultural_description || '');
  const [experienceTitle, setExperienceTitle] = useState<string>(
    (business as any)?.experience_title || ''
  );
  const [experienceDescription, setExperienceDescription] = useState<string>(
    (business as any)?.experience_description || ''
  );
  const [reserveCtaLabel, setReserveCtaLabel] = useState<string>(
    (business as any)?.reserve_cta_label || ''
  );
  const [location, setLocation] = useState(business.location || localCatalogMatch?.address || '');
  const [phone, setPhone] = useState(business.phone || localCatalogMatch?.phone || '');
  const [whatsappNumber, setWhatsappNumber] = useState(
    business.whatsapp_number || business.whatsapp || localCatalogMatch?.whatsapp || ''
  );
  const [defaultMessage, setDefaultMessage] = useState(business.default_message || '');
  const [website, setWebsite] = useState(business.website || '');
  const [openingHours, setOpeningHours] = useState(business.opening_hours || '');

  // Coordenadas Google Maps (google_lat / google_lng)
  const [googleLat, setGoogleLat] = useState<string>(
    toCoordString(business.google_lat ?? (localCatalogMatch as any)?.googleLat ?? business.lat ?? localCatalogMatch?.lat)
  );
  const [googleLng, setGoogleLng] = useState<string>(
    toCoordString(business.google_lng ?? (localCatalogMatch as any)?.googleLng ?? business.lng ?? localCatalogMatch?.lng)
  );
  const [googlePasteInput, setGooglePasteInput] = useState<string>('');
  const [locatingGps, setLocatingGps] = useState<boolean>(false);

  // Coordenadas Mapa Ilustrado (lat / lng calibradas)
  const [illustratedLat, setIllustratedLat] = useState<string>(
    toCoordString(business.lat ?? localCatalogMatch?.lat)
  );
  const [illustratedLng, setIllustratedLng] = useState<string>(
    toCoordString(business.lng ?? localCatalogMatch?.lng)
  );
  const illustratedPickerRef = useRef<HTMLDivElement | null>(null);
  const illustratedImgRef = useRef<HTMLImageElement | null>(null);
  const [illustratedZoom, setIllustratedZoom] = useState<number>(1);
  const [isDraggingIllustratedPin, setIsDraggingIllustratedPin] = useState<boolean>(false);

  const [events, setEvents] = useState<MerchantEventItem[]>(
    Array.isArray((business as any).events) ? (business as any).events : []
  );
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventType, setNewEventType] = useState<MerchantEventItem['event_type']>('festividad');
  const [newEventDate, setNewEventDate] = useState('');
  const [newEventEndDate, setNewEventEndDate] = useState('');
  const [newEventTime, setNewEventTime] = useState('');
  const [newEventDescription, setNewEventDescription] = useState('');
  const [newEventFlyer, setNewEventFlyer] = useState('');
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [promotions, setPromotions] = useState<MerchantPromotionItem[]>(
    Array.isArray((business as any).promotions) ? (business as any).promotions : []
  );
  const [newPromoTitle, setNewPromoTitle] = useState('');
  const [newPromoType, setNewPromoType] = useState<MerchantPromotionItem['promo_type']>('descuento');
  const [newPromoDiscountLabel, setNewPromoDiscountLabel] = useState('');
  const [newPromoValidUntil, setNewPromoValidUntil] = useState('');
  const [newPromoFlyer, setNewPromoFlyer] = useState('');
  const [newPromoDescription, setNewPromoDescription] = useState('');
  const [newPromoTerms, setNewPromoTerms] = useState('');
  const [editingPromotionId, setEditingPromotionId] = useState<string | null>(null);
  const [jobs, setJobs] = useState<MerchantJobItem[]>(
    Array.isArray((business as any).jobs) ? (business as any).jobs : []
  );
  const [newJobTitle, setNewJobTitle] = useState('');
  const [newJobType, setNewJobType] = useState<MerchantJobItem['job_type']>('tiempo_completo');
  const [newJobSalary, setNewJobSalary] = useState('');
  const [newJobSchedule, setNewJobSchedule] = useState('');
  const [newJobLocation, setNewJobLocation] = useState('');
  const [newJobDescription, setNewJobDescription] = useState('');
  const [newJobRequirements, setNewJobRequirements] = useState('');
  const [newJobContact, setNewJobContact] = useState('');
  const [newJobExpiresAt, setNewJobExpiresAt] = useState('');
  const [editingJobId, setEditingJobId] = useState<string | null>(null);

  const [logoUrl, setLogoUrl] = useState(business.logo_url || '');
  const [coverUrl, setCoverUrl] = useState(
    business.imagen_url || cleanUrl(localCatalogMatch?.photos?.[0]) || ''
  );
  const [menuPages, setMenuPages] = useState<string[]>(initialMenuPages);
  const [catalogType, setCatalogType] = useState(business.catalog_type || 'carta');
  const [galleryUrls, setGalleryUrls] = useState<string[]>(initialGallery);

  const lastBusinessIdRef = useRef<string>(business.id);

  useEffect(() => {
    const changedBusiness = lastBusinessIdRef.current !== business.id;
    if (changedBusiness) {
      lastBusinessIdRef.current = business.id;
      setMenuPages(initialMenuPages);
      setGalleryUrls(initialGallery);
      setCatalogType(business.catalog_type || 'carta');
      setGoogleLat(
        toCoordString(business.google_lat ?? (localCatalogMatch as any)?.googleLat ?? business.lat ?? localCatalogMatch?.lat)
      );
      setGoogleLng(
        toCoordString(business.google_lng ?? (localCatalogMatch as any)?.googleLng ?? business.lng ?? localCatalogMatch?.lng)
      );
      setIllustratedLat(toCoordString(business.lat ?? localCatalogMatch?.lat));
      setIllustratedLng(toCoordString(business.lng ?? localCatalogMatch?.lng));
      return;
    }

    if (menuPages.length === 0 && initialMenuPages.length > 0) {
      setMenuPages(initialMenuPages);
    }
    if (galleryUrls.length === 0 && initialGallery.length > 0) {
      setGalleryUrls(initialGallery);
    }
  }, [
    business.id,
    business.catalog_type,
    business.lat,
    business.lng,
    business.google_lat,
    business.google_lng,
    localCatalogMatch,
    initialMenuPages,
    initialGallery,
    menuPages.length,
    galleryUrls.length,
  ]);

useEffect(() => {
    let cancelled = false;
    const supabase = getSupabase();
    if (!supabase || !business.id) return;

    setEditingJobId(null);
    setNewJobTitle('');
    setNewJobType('tiempo_completo');
    setNewJobSalary('');
    setNewJobSchedule('');
    setNewJobLocation('');
    setNewJobDescription('');
    setNewJobRequirements('');
    setNewJobContact('');
    setNewJobExpiresAt('');

    (async () => {
      const { data, error } = await supabase
        .from('business_jobs')
        .select('*')
        .eq('business_id', business.id)
        .order('created_at', { ascending: false });

      if (!cancelled && !error && Array.isArray(data)) {
        setJobs(
          data.map((row: any) => ({
            id: String(row.id),
            title: row.title || '',
            job_type: row.job_type || 'tiempo_completo',
            salary_info: row.salary_info || undefined,
            schedule_info: row.schedule_info || undefined,
            location_detail: row.location_detail || undefined,
            description: row.description || undefined,
            requirements: row.requirements || undefined,
            contact_info: row.contact_info || undefined,
            expires_at: row.expires_at || undefined,
            is_active: row.is_active ?? true,
          }))
        );
      }
        const { data: eventRows, error: eventError } = await supabase
        .from('business_events')
        .select('*')
        .eq('business_id', business.id)
        .order('start_date', { ascending: true });

      if (!cancelled && !eventError && Array.isArray(eventRows)) {
        setEvents(
          eventRows.map((row: any) => ({
            id: String(row.id),
            title: row.title || '',
            event_type: row.event_type || 'festividad',
            start_date: row.start_date || '',
            end_date: row.end_date || undefined,
            start_time: row.start_time || undefined,
            description: row.description || undefined,
            flyer_url: row.flyer_url || undefined,
            is_active: row.is_active ?? true,
          }))
        );
      }

      const { data: promoRows, error: promoError } = await supabase
        .from('business_promotions')
        .select('*')
        .eq('business_id', business.id)
        .order('created_at', { ascending: false });

      if (!cancelled && !promoError && Array.isArray(promoRows)) {
        setPromotions(
          promoRows.map((row: any) => ({
            id: String(row.id),
            title: row.title || '',
            promo_type: row.promo_type || 'descuento',
            discount_label: row.discount_label || undefined,
            description: row.description || undefined,
            terms: row.terms || undefined,
            valid_until: row.valid_until || undefined,
            flyer_url: row.flyer_url || undefined,
            is_active: row.is_active ?? true,
          }))
        );
      }
    })(); // 👈 El cierre va aquí, al final de ambas consultas

    return () => {
      cancelled = true;
    };
  }, [business.id]);

  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [previewPageIndex, setPreviewPageIndex] = useState<number | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(1);

  const uploadAsset = async (
    file: File,
    folder: 'logo' | 'cover' | 'menu' | 'gallery'
  ): Promise<string | null> => {
    const supabase = getSupabase();
    if (!supabase) {
      setBanner({ type: 'error', text: 'No hay conexión con Supabase Storage.' });
      return null;
    }

    if (file.size > 8 * 1024 * 1024) {
      setBanner({ type: 'error', text: 'El archivo supera el límite de 8 MB.' });
      return null;
    }

    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const filePath = `${business.id}/${folder}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}.${ext}`;

    const { error } = await supabase.storage
      .from('business-assets')
      .upload(filePath, file, { upsert: true });

    if (error) {
      setBanner({ type: 'error', text: `Error al subir archivo: ${error.message}` });
      return null;
    }

    const { data } = supabase.storage.from('business-assets').getPublicUrl(filePath);
    return data.publicUrl;
  };

  const handleSingleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    folder: 'logo' | 'cover'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingField(folder);
    setBanner(null);

    const url = await uploadAsset(file, folder);
    if (url) {
      if (folder === 'logo') setLogoUrl(url);
      if (folder === 'cover') setCoverUrl(url);
      setBanner({
        type: 'success',
        text: 'Archivo subido correctamente. Presiona "Guardar cambios del perfil" al finalizar.',
      });
    }

    setUploadingField(null);
    e.target.value = '';
  };

  const handleMenuUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const hasPdfExisting = menuPages.some(isPdfUrl);
    const firstIsPdf = files.length === 1 && files[0].type === 'application/pdf';

    if (firstIsPdf) {
      setUploadingField('menu');
      setBanner(null);
      const url = await uploadAsset(files[0], 'menu');
      if (url) {
        setMenuPages([url]);
        setBanner({
          type: 'success',
          text: 'PDF cargado. Presiona "Guardar cambios del perfil" para publicar.',
        });
      }
      setUploadingField(null);
      e.target.value = '';
      return;
    }

    if (hasPdfExisting) {
      setBanner({
        type: 'error',
        text: 'Primero quita el PDF actual o sube un nuevo archivo para reemplazarlo.',
      });
      e.target.value = '';
      return;
    }

    const imageFiles = files.filter((f) => f.type !== 'application/pdf');
    const remainingSlots = Math.max(0, MAX_MENU_PAGES - menuPages.length);
    if (remainingSlots === 0) {
      setBanner({
        type: 'error',
        text: `Ya alcanzaste el máximo de ${MAX_MENU_PAGES} páginas en la carta/catálogo.`,
      });
      e.target.value = '';
      return;
    }

    setUploadingField('menu');
    setBanner(null);

    const uploaded: string[] = [];
    for (const file of imageFiles.slice(0, remainingSlots)) {
      const url = await uploadAsset(file, 'menu');
      if (url) uploaded.push(url);
    }

    if (uploaded.length > 0) {
      setMenuPages((prev) => Array.from(new Set([...prev, ...uploaded])).slice(0, MAX_MENU_PAGES));
      setBanner({
        type: 'success',
        text: `${uploaded.length} página(s) agregada(s). Presiona "Guardar cambios del perfil" para publicar.`,
      });
    }

    setUploadingField(null);
    e.target.value = '';
  };

  const handleRemoveMenuPage = (indexToRemove: number) => {
    setMenuPages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
    setBanner({
      type: 'success',
      text: 'Página quitada del borrador. Presiona "Guardar cambios del perfil" para confirmar.',
    });
  };

  const handleClearAllMenu = () => {
    setMenuPages([]);
    setBanner({
      type: 'success',
      text: 'Carta/catálogo quitado del borrador. Presiona "Guardar cambios del perfil" para confirmar.',
    });
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remainingSlots = Math.max(0, MAX_GALLERY_PHOTOS - galleryUrls.length);
    if (remainingSlots === 0) {
      setBanner({
        type: 'error',
        text: `Ya alcanzaste el máximo de ${MAX_GALLERY_PHOTOS} fotos en la galería.`,
      });
      e.target.value = '';
      return;
    }

    setUploadingField('gallery');
    setBanner(null);

    const uploaded: string[] = [];
    for (const file of files.slice(0, remainingSlots)) {
      const url = await uploadAsset(file, 'gallery');
      if (url) uploaded.push(url);
    }

    if (uploaded.length > 0) {
      setGalleryUrls((prev) => Array.from(new Set([...prev, ...uploaded])).slice(0, MAX_GALLERY_PHOTOS));
      setBanner({
        type: 'success',
        text: `${uploaded.length} foto(s) agregada(s). Presiona "Guardar cambios del perfil" para publicar.`,
      });
    }

    setUploadingField(null);
    e.target.value = '';
  };

  const handleUseAsCover = (url: string) => {
    setCoverUrl(url);
    setBanner({
      type: 'success',
      text: 'Foto marcada como portada en el borrador. Presiona "Guardar cambios del perfil" para confirmar.',
    });
  };

  const handleRemoveGalleryPhoto = (indexToRemove: number) => {
    setGalleryUrls((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  // Handlers para coordenadas de Google Maps
  const handleApplyGooglePaste = () => {
    const parsed = extractCoordsFromGoogleInput(googlePasteInput);
    if (!parsed) {
      setBanner({
        type: 'error',
        text: 'No se reconocieron coordenadas en el texto pegado. Pega un enlace de Google Maps o un par como -9.5287, -77.5308.',
      });
      return;
    }
    setGoogleLat(String(parsed.lat));
    setGoogleLng(String(parsed.lng));
    setGooglePasteInput('');
    setBanner({
      type: 'success',
      text: 'Coordenadas de Google Maps extraídas. Presiona "Guardar cambios del perfil" para publicar.',
    });
  };

  const handleUseCurrentGps = () => {
    if (!navigator.geolocation) {
      setBanner({ type: 'error', text: 'Tu navegador no soporta geolocalización GPS.' });
      return;
    }
    setLocatingGps(true);
    setBanner(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocatingGps(false);
        setGoogleLat(pos.coords.latitude.toFixed(7));
        setGoogleLng(pos.coords.longitude.toFixed(7));
        setBanner({
          type: 'success',
          text: 'Ubicación GPS capturada para Google Maps. Ajusta el pin en el Mapa Ilustrado y guarda los cambios.',
        });
      },
      () => {
        setLocatingGps(false);
        setBanner({
          type: 'error',
          text: 'No se pudo obtener tu ubicación GPS. Verifica los permisos de ubicación o pega las coordenadas manualmente.',
        });
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

// Conversión clic/arrastre en el selector visual del Mapa Ilustrado
  const updateIllustratedFromPointer = (clientX: number, clientY: number) => {
    const el = illustratedImgRef.current || illustratedPickerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const ratioX = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
    const ratioY = Math.min(Math.max((clientY - rect.top) / rect.height, 0), 1);

    const lng = ratioX * (MAP_BOUNDS.right - MAP_BOUNDS.left) + MAP_BOUNDS.left;
    const lat = ratioY * (MAP_BOUNDS.bottom - MAP_BOUNDS.top) + MAP_BOUNDS.top;

    setIllustratedLat(lat.toFixed(6));
    setIllustratedLng(lng.toFixed(6));
  };

  const resetEventForm = () => {
    setEditingEventId(null);
    setNewEventTitle('');
    setNewEventType('festividad');
    setNewEventDate('');
    setNewEventEndDate('');
    setNewEventTime('');
    setNewEventDescription('');
    setNewEventFlyer('');
  };

  const handleSaveEventDraft = () => {
    if (!newEventTitle.trim() || !newEventDate.trim()) return;

    if (editingEventId) {
      setEvents((prev) =>
        prev.map((ev) =>
          ev.id === editingEventId
            ? {
                ...ev,
                title: newEventTitle.trim(),
                event_type: newEventType,
                start_date: newEventDate,
                end_date: newEventEndDate || undefined,
                start_time: newEventTime || undefined,
                description: newEventDescription.trim() || undefined,
                flyer_url: newEventFlyer.trim() || undefined,
              }
            : ev
        )
      );
      resetEventForm();
      return;
    }

    const created: MerchantEventItem = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      title: newEventTitle.trim(),
      event_type: newEventType,
      start_date: newEventDate,
      end_date: newEventEndDate || undefined,
      start_time: newEventTime || undefined,
      description: newEventDescription.trim() || undefined,
      flyer_url: newEventFlyer.trim() || undefined,
      is_active: true,
    };

    setEvents((prev) => [created, ...prev]);
    resetEventForm();
  };

  const handleEditEvent = (ev: MerchantEventItem) => {
    setEditingEventId(ev.id);
    setNewEventTitle(ev.title);
    setNewEventType(ev.event_type);
    setNewEventDate(ev.start_date);
    setNewEventEndDate(ev.end_date || '');
    setNewEventTime(ev.start_time || '');
    setNewEventDescription(ev.description || '');
    setNewEventFlyer(ev.flyer_url || '');
  };

  const handleToggleEventActive = (id: string) => {
    setEvents((prev) =>
      prev.map((ev) => (ev.id === id ? { ...ev, is_active: !ev.is_active } : ev))
    );
  };

const handleDeleteEvent = async (id: string) => {
  setEvents((prev) => prev.filter((ev) => ev.id !== id));
  if (editingEventId === id) {
    resetEventForm();
  }

  const supabase = getSupabase();
  if (!supabase || !id) return;

  const { error } = await supabase
    .from('business_events')
    .delete()
    .eq('id', id)
    .eq('business_id', business.id);

  if (error) {
    setBanner({
      type: 'error',
      text: `No se pudo eliminar el evento en base de datos: ${error.message}`,
    });
  }
};
  const resetPromotionForm = () => {
    setEditingPromotionId(null);
    setNewPromoTitle('');
    setNewPromoType('descuento');
    setNewPromoDiscountLabel('');
    setNewPromoValidUntil('');
    setNewPromoFlyer('');
    setNewPromoDescription('');
    setNewPromoTerms('');
  };

  const handleSavePromotionDraft = () => {
    if (!newPromoTitle.trim()) return;

    if (editingPromotionId) {
      setPromotions((prev) =>
        prev.map((promo) =>
          promo.id === editingPromotionId
            ? {
                ...promo,
                title: newPromoTitle.trim(),
                promo_type: newPromoType,
                discount_label: newPromoDiscountLabel.trim() || undefined,
                valid_until: newPromoValidUntil || undefined,
                flyer_url: newPromoFlyer.trim() || undefined,
                description: newPromoDescription.trim() || undefined,
                terms: newPromoTerms.trim() || undefined,
              }
            : promo
        )
      );
      resetPromotionForm();
      return;
    }

    const created: MerchantPromotionItem = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      title: newPromoTitle.trim(),
      promo_type: newPromoType,
      discount_label: newPromoDiscountLabel.trim() || undefined,
      valid_until: newPromoValidUntil || undefined,
      flyer_url: newPromoFlyer.trim() || undefined,
      description: newPromoDescription.trim() || undefined,
      terms: newPromoTerms.trim() || undefined,
      is_active: true,
    };

    setPromotions((prev) => [created, ...prev]);
    resetPromotionForm();
  };

  const handleEditPromotion = (promo: MerchantPromotionItem) => {
    setEditingPromotionId(promo.id);
    setNewPromoTitle(promo.title);
    setNewPromoType(promo.promo_type);
    setNewPromoDiscountLabel(promo.discount_label || '');
    setNewPromoValidUntil(promo.valid_until || '');
    setNewPromoFlyer(promo.flyer_url || '');
    setNewPromoDescription(promo.description || '');
    setNewPromoTerms(promo.terms || '');
  };

  const handleTogglePromotionActive = (id: string) => {
    setPromotions((prev) =>
      prev.map((promo) => (promo.id === id ? { ...promo, is_active: !promo.is_active } : promo))
    );
  };

const handleDeletePromotion = async (id: string) => {
  setPromotions((prev) => prev.filter((promo) => promo.id !== id));
  if (editingPromotionId === id) {
    resetPromotionForm();
  }

  const supabase = getSupabase();
  if (!supabase || !id) return;

  const { error } = await supabase
    .from('business_promotions')
    .delete()
    .eq('id', id)
    .eq('business_id', business.id);

  if (error) {
    setBanner({
      type: 'error',
      text: `No se pudo eliminar la promoción en base de datos: ${error.message}`,
    });
  }
};
  const resetJobForm = () => {
    setEditingJobId(null);
    setNewJobTitle('');
    setNewJobType('tiempo_completo');
    setNewJobSalary('');
    setNewJobSchedule('');
    setNewJobLocation('');
    setNewJobDescription('');
    setNewJobRequirements('');
    setNewJobContact('');
    setNewJobExpiresAt('');
  };

  const handleSaveJobDraft = () => {
    if (!newJobTitle.trim()) return;

    if (editingJobId) {
      setJobs((prev) =>
        prev.map((job) =>
          job.id === editingJobId
            ? {
                ...job,
                title: newJobTitle.trim(),
                job_type: newJobType,
                salary_info: newJobSalary.trim() || undefined,
                schedule_info: newJobSchedule.trim() || undefined,
                location_detail: newJobLocation.trim() || undefined,
                description: newJobDescription.trim() || undefined,
                requirements: newJobRequirements.trim() || undefined,
                contact_info: newJobContact.trim() || undefined,
                expires_at: newJobExpiresAt || undefined,
              }
            : job
        )
      );
      resetJobForm();
      return;
    }

    const created: MerchantJobItem = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      title: newJobTitle.trim(),
      job_type: newJobType,
      salary_info: newJobSalary.trim() || undefined,
      schedule_info: newJobSchedule.trim() || undefined,
      location_detail: newJobLocation.trim() || undefined,
      description: newJobDescription.trim() || undefined,
      requirements: newJobRequirements.trim() || undefined,
      contact_info: newJobContact.trim() || undefined,
      expires_at: newJobExpiresAt || undefined,
      is_active: true,
    };

    setJobs((prev) => [created, ...prev]);
    resetJobForm();
  };

  const handleEditJob = (job: MerchantJobItem) => {
    setEditingJobId(job.id);
    setNewJobTitle(job.title);
    setNewJobType(job.job_type);
    setNewJobSalary(job.salary_info || '');
    setNewJobSchedule(job.schedule_info || '');
    setNewJobLocation(job.location_detail || '');
    setNewJobDescription(job.description || '');
    setNewJobRequirements(job.requirements || '');
    setNewJobContact(job.contact_info || '');
    setNewJobExpiresAt(job.expires_at || '');
  };

  const handleToggleJobActive = (id: string) => {
    setJobs((prev) =>
      prev.map((job) => (job.id === id ? { ...job, is_active: !job.is_active } : job))
    );
  };

  const handleDeleteJob = (id: string) => {
    setJobs((prev) => prev.filter((job) => job.id !== id));
    if (editingJobId === id) {
      resetJobForm();
    }
  };

  const illustratedMarkerPercent = useMemo(() => {
    const latNum = parseCoordNumber(illustratedLat);
    const lngNum = parseCoordNumber(illustratedLng);
    if (latNum === null || lngNum === null) return null;

    const xPct = ((lngNum - MAP_BOUNDS.left) / (MAP_BOUNDS.right - MAP_BOUNDS.left)) * 100;
    const yPct = ((latNum - MAP_BOUNDS.top) / (MAP_BOUNDS.bottom - MAP_BOUNDS.top)) * 100;

    return {
      left: Math.min(Math.max(xPct, 0), 100),
      top: Math.min(Math.max(yPct, 0), 100),
    };
  }, [illustratedLat, illustratedLng]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = getSupabase();
    if (!supabase) return;

    const parsedGoogleLat = parseCoordNumber(googleLat);
    const parsedGoogleLng = parseCoordNumber(googleLng);
    const parsedIllusLat = parseCoordNumber(illustratedLat);
    const parsedIllusLng = parseCoordNumber(illustratedLng);

    if ((googleLat.trim() && parsedGoogleLat === null) || (googleLng.trim() && parsedGoogleLng === null)) {
      setBanner({ type: 'error', text: 'Las coordenadas de Google Maps deben ser números válidos (ej. -9.5287).' });
      return;
    }

    if ((illustratedLat.trim() && parsedIllusLat === null) || (illustratedLng.trim() && parsedIllusLng === null)) {
      setBanner({ type: 'error', text: 'Las coordenadas del Mapa Ilustrado deben ser números válidos.' });
      return;
    }

    setSaving(true);
    setBanner(null);

    const cleanWhatsapp = whatsappNumber.replace(/[^0-9]/g, '');
    const sanitizedGallery = Array.from(
      new Set(galleryUrls.map(cleanUrl).filter(Boolean))
    ).slice(0, MAX_GALLERY_PHOTOS);
    const serializedMenu = serializeMenuItems(menuPages);

    try {
      const { data, error } = await supabase.rpc('update_business_profile', {
        p_business_id: business.id,
        p_access_pin: accessPin.trim(),
        p_description: description.trim() || null,
        p_cultural_description: culturalDescription.trim() || null,
        p_location: location.trim() || null,
        p_phone: phone.trim() || null,
        p_whatsapp: cleanWhatsapp || null,
        p_whatsapp_number: cleanWhatsapp || null,
        p_default_message: defaultMessage.trim() || null,
        p_website: website.trim() || null,
        p_opening_hours: openingHours.trim() || null,
        p_logo_url: logoUrl.trim() || null,
        p_imagen_url: coverUrl.trim() || null,
        p_experience_title: experienceTitle.trim() || null,
        p_experience_description: experienceDescription.trim() || null,
        p_reserve_cta_label: reserveCtaLabel.trim() || null,
        p_gallery_urls: sanitizedGallery,
        p_menu_url: serializedMenu,
        p_catalog_type: catalogType || 'carta',
        p_lat: parsedIllusLat,
        p_lng: parsedIllusLng,
        p_google_lat: parsedGoogleLat,
        p_google_lng: parsedGoogleLng,
      });

      if (error) {
        setBanner({ type: 'error', text: `No se pudo guardar: ${error.message}` });
      } else if (!data || data.length === 0) {
        setBanner({
          type: 'error',
          text: 'No se pudo validar el PIN de acceso para guardar los cambios.',
        });
      } else {
        const updatedRow = data[0] as EditableMerchantBusiness;

        const currentIds = events.map((ev) => ev.id).filter(Boolean);
        const { data: existingRows, error: fetchExistingError } = await supabase
          .from('business_events')
          .select('id')
          .eq('business_id', business.id);

        if (fetchExistingError) throw fetchExistingError;

        const existingIds = (existingRows || []).map((row: any) => String(row.id));
        const idsToDelete = existingIds.filter((id) => !currentIds.includes(id));

        if (idsToDelete.length > 0) {
          const { error: deleteError } = await supabase
            .from('business_events')
            .delete()
            .in('id', idsToDelete);

          if (deleteError) throw deleteError;
        }

        const normalizedEvents = events
          .filter((ev) => ev.title.trim() && ev.start_date.trim())
          .map((ev) => ({
            id: ev.id,
            business_id: business.id,
            title: ev.title.trim(),
            event_type: ev.event_type,
            start_date: ev.start_date,
            end_date: ev.end_date || null,
            start_time: ev.start_time || null,
            description: ev.description?.trim() || null,
            flyer_url: ev.flyer_url?.trim() || null,
            is_active: ev.is_active,
            updated_at: new Date().toISOString(),
          }));

        if (normalizedEvents.length > 0) {
          const { error: upsertError } = await supabase
            .from('business_events')
            .upsert(normalizedEvents, { onConflict: 'id' });

          if (upsertError) throw upsertError;
        }
        const currentPromoIds = promotions.map((pr) => pr.id).filter(Boolean);
        const { data: existingPromoRows, error: fetchExistingPromoError } = await supabase
          .from('business_promotions')
          .select('id')
          .eq('business_id', business.id);

        if (fetchExistingPromoError) throw fetchExistingPromoError;

        const existingPromoIds = (existingPromoRows || []).map((row: any) => String(row.id));
        const promoIdsToDelete = existingPromoIds.filter((id) => !currentPromoIds.includes(id));

        if (promoIdsToDelete.length > 0) {
          const { error: deletePromoError } = await supabase
            .from('business_promotions')
            .delete()
            .in('id', promoIdsToDelete);

          if (deletePromoError) throw deletePromoError;
        }

        const normalizedPromotions = promotions
          .filter((pr) => pr.title.trim())
          .map((pr) => ({
            id: pr.id,
            business_id: business.id,
            title: pr.title.trim(),
            promo_type: pr.promo_type,
            discount_label: pr.discount_label?.trim() || null,
            description: pr.description?.trim() || null,
            terms: pr.terms?.trim() || null,
            valid_until: pr.valid_until || null,
            flyer_url: pr.flyer_url?.trim() || null,
            is_active: pr.is_active,
            updated_at: new Date().toISOString(),
          }));

        if (normalizedPromotions.length > 0) {
          const { error: upsertPromoError } = await supabase
            .from('business_promotions')
            .upsert(normalizedPromotions, { onConflict: 'id' });

          if (upsertPromoError) throw upsertPromoError;
        }
        const currentJobIds = jobs.map((jb) => jb.id).filter(Boolean);
        const { data: existingJobRows, error: fetchExistingJobError } = await supabase
          .from('business_jobs')
          .select('id')
          .eq('business_id', business.id);

        if (fetchExistingJobError) throw fetchExistingJobError;

        const existingJobIds = (existingJobRows || []).map((row: any) => String(row.id));
        const jobIdsToDelete = existingJobIds.filter((id) => !currentJobIds.includes(id));

        if (jobIdsToDelete.length > 0) {
          const { error: deleteJobError } = await supabase
            .from('business_jobs')
            .delete()
            .in('id', jobIdsToDelete);

          if (deleteJobError) throw deleteJobError;
        }

        const normalizedJobs = jobs
          .filter((jb) => jb.title.trim())
          .map((jb) => ({
            id: jb.id,
            business_id: business.id,
            title: jb.title.trim(),
            job_type: jb.job_type,
            salary_info: jb.salary_info?.trim() || null,
            schedule_info: jb.schedule_info?.trim() || null,
            location_detail: jb.location_detail?.trim() || null,
            description: jb.description?.trim() || null,
            requirements: jb.requirements?.trim() || null,
            contact_info: jb.contact_info?.trim() || null,
            expires_at: jb.expires_at || null,
            is_active: jb.is_active,
            updated_at: new Date().toISOString(),
          }));

        if (normalizedJobs.length > 0) {
          const { error: upsertJobError } = await supabase
            .from('business_jobs')
            .upsert(normalizedJobs, { onConflict: 'id' });

          if (upsertJobError) throw upsertJobError;
        }

        const savedDbGallery = Array.isArray(updatedRow.gallery_urls)
          ? updatedRow.gallery_urls.map(cleanUrl).filter(Boolean)
          : sanitizedGallery;
        const savedMenuPages = parseMenuItems(updatedRow.menu_url ?? serializedMenu);

        setGalleryUrls(savedDbGallery);
        setMenuPages(savedMenuPages);
        onSaved({
          ...updatedRow,
          gallery_urls: savedDbGallery,
          menu_url: serializeMenuItems(savedMenuPages),
          lat: updatedRow.lat ?? parsedIllusLat,
          lng: updatedRow.lng ?? parsedIllusLng,
          google_lat: updatedRow.google_lat ?? parsedGoogleLat,
          google_lng: updatedRow.google_lng ?? parsedGoogleLng,
          events,
        });
        setBanner({
          type: 'success',
          text: `¡Perfil y ubicación actualizados! Se guardaron ${savedDbGallery.length} foto(s) en galería, ${savedMenuPages.length} página(s) en carta/catálogo y tus pines en ambos mapas.`,
        });
      }
 } catch (err: any) {
      setBanner({
        type: 'error',
        text: err?.message ? `Error al guardar: ${err.message}` : 'Error de red al guardar el perfil.',
      });
    } finally {
      setSaving(false);
    }
  };

  const activeIsPdf = menuPages.length === 1 && isPdfUrl(menuPages[0]);

  return (
    <form onSubmit={handleSaveProfile} className="space-y-6">
      {banner && (
        <div
          role="alert"
          className={`rounded-2xl px-4 py-3.5 text-xs sm:text-sm font-semibold flex items-center justify-between gap-3 border ${
            banner.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <i
              className={`fas ${
                banner.type === 'success' ? 'fa-circle-check text-emerald-600' : 'fa-circle-exclamation'
              }`}
            ></i>
            <span>{banner.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="opacity-70 hover:opacity-100 p-1"
          >
            <i className="fas fa-xmark"></i>
          </button>
        </div>
      )}

      {/* TARJETA 1: IDENTIDAD VISUAL Y CARTA / CATÁLOGO */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-6">
        <div>
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
            1. Imagen de Marca y Carta / Catálogo
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Sube tu logo, foto principal de portada y tu carta o catálogo (varias imágenes o un PDF).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Logo */}
          <div className="border border-slate-200 rounded-xl p-4 space-y-3 bg-slate-50/50">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">Logo del negocio</span>
              {uploadingField === 'logo' && (
                <span className="text-[11px] font-semibold text-emerald-700">
                  <i className="fas fa-spinner fa-spin mr-1"></i>Subiendo...
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt="Logo"
                  className="w-16 h-16 rounded-xl object-cover border border-slate-200 bg-white"
                />
              ) : (
                <div className="w-16 h-16 rounded-xl border border-dashed border-slate-300 bg-white flex items-center justify-center text-slate-400">
                  <i className="fas fa-store text-lg"></i>
                </div>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <label className="cursor-pointer bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 text-xs font-bold px-3.5 py-2 rounded-lg transition-colors">
                  <span>{logoUrl ? 'Cambiar logo' : 'Subir logo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleSingleFileUpload(e, 'logo')}
                    disabled={uploadingField !== null}
                    className="hidden"
                  />
                </label>
                {logoUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setLogoUrl('');
                      setBanner({
                        type: 'success',
                        text: 'Logo quitado del borrador. Presiona "Guardar cambios del perfil" para confirmar.',
                      });
                    }}
                    disabled={uploadingField !== null || saving}
                    className="text-xs font-bold text-red-700 hover:bg-red-100 bg-red-50 border border-red-200 px-3 py-2 rounded-lg transition-colors disabled:opacity-50"
                  >
                    Quitar
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Foto de portada */}
          <div className="border border-slate-200 rounded-xl p-4 space-y-3 bg-slate-50/50">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">Foto principal (Portada)</span>
              {uploadingField === 'cover' && (
                <span className="text-[11px] font-semibold text-emerald-700">
                  <i className="fas fa-spinner fa-spin mr-1"></i>Subiendo...
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {coverUrl ? (
                <img
                  src={coverUrl}
                  alt="Portada"
                  className="w-24 h-16 rounded-xl object-cover border border-slate-200 bg-white"
                />
              ) : (
                <div className="w-24 h-16 rounded-xl border border-dashed border-slate-300 bg-white flex items-center justify-center text-slate-400">
                  <i className="fas fa-image text-lg"></i>
                </div>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <label className="cursor-pointer bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 text-xs font-bold px-3.5 py-2 rounded-lg transition-colors">
                  <span>{coverUrl ? 'Cambiar portada' : 'Subir portada'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleSingleFileUpload(e, 'cover')}
                    disabled={uploadingField !== null}
                    className="hidden"
                  />
                </label>
                {coverUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setCoverUrl('');
                      setBanner({
                        type: 'success',
                        text: 'Portada quitada del borrador. Presiona "Guardar cambios del perfil" para confirmar.',
                      });
                    }}
                    disabled={uploadingField !== null || saving}
                    className="text-xs font-bold text-red-700 hover:bg-red-100 bg-red-50 border border-red-200 px-3 py-2 rounded-lg transition-colors disabled:opacity-50"
                  >
                    Quitar
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Carta / Catálogo */}
        <div className="border border-slate-200 rounded-xl p-4 space-y-3 bg-slate-50/50">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold text-slate-800 block">
                Carta, Catálogo o Tarifario ({menuPages.length}/{MAX_MENU_PAGES} pág. · Imágenes o PDF)
              </span>
              <span className="text-[11px] text-slate-500">
                Puedes subir varias páginas en imagen (ej. 10 hojas) o un solo archivo PDF.
              </span>
            </div>
            <select
              value={catalogType}
              onChange={(e) => setCatalogType(e.target.value)}
              className="bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-800"
            >
              <option value="carta">Tipo: Carta / Menú</option>
              <option value="catalogo">Tipo: Catálogo de Productos</option>
              <option value="tarifario">Tipo: Tarifario / Tours</option>
              <option value="habitaciones">Tipo: Habitaciones / Tarifas (Hotel)</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="cursor-pointer bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2.5 rounded-lg transition-colors inline-flex items-center gap-2">
              <i className="fas fa-file-arrow-up"></i>
              <span>
                {uploadingField === 'menu'
                  ? 'Subiendo archivo(s)...'
                  : menuPages.length > 0
                  ? '+ Agregar más páginas / Reemplazar'
                  : 'Subir Páginas (Fotos) o PDF'}
              </span>
              <input
                type="file"
                accept=".pdf,image/*"
                multiple
                onChange={handleMenuUpload}
                disabled={uploadingField !== null}
                className="hidden"
              />
            </label>

            {activeIsPdf && (
              <a
                href={menuPages[0]}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-emerald-700 hover:underline inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-lg"
              >
                <i className="fas fa-arrow-up-right-from-square"></i>
                <span>Ver PDF actual</span>
              </a>
            )}

            {menuPages.length > 0 && (
              <button
                type="button"
                onClick={handleClearAllMenu}
                disabled={uploadingField !== null || saving}
                className="text-xs font-bold text-red-700 hover:bg-red-100 inline-flex items-center gap-1.5 bg-red-50 border border-red-200 px-3 py-2 rounded-lg transition-colors disabled:opacity-50"
              >
                <i className="fas fa-trash-can"></i>
                <span>Quitar todo</span>
              </button>
            )}
          </div>

          {menuPages.length > 0 && !activeIsPdf && (
            <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2.5 pt-1">
              {menuPages.map((url, idx) => (
                <div
                  key={`${url}-${idx}`}
                  className="relative group aspect-[3/4] rounded-xl overflow-hidden border border-slate-200 bg-white"
                >
                  <img
                    src={url}
                    alt={`Página ${idx + 1}`}
                    onClick={() => {
                      setPreviewPageIndex(idx);
                      setZoomLevel(1);
                    }}
                    className="w-full h-full object-cover cursor-zoom-in"
                  />
                  <span className="absolute bottom-1.5 left-1.5 bg-slate-900/80 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                    Pág. {idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveMenuPage(idx)}
                    title={`Quitar página ${idx + 1}`}
                    className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-red-600 text-white text-xs flex items-center justify-center opacity-90 hover:opacity-100"
                  >
                    <i className="fas fa-xmark"></i>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Galería de fotos */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800">
              Galería del local / platos / habitaciones ({galleryUrls.length}/{MAX_GALLERY_PHOTOS})
            </span>
            <label
              className={`border text-xs font-bold px-3 py-1.5 rounded-lg transition-colors ${
                galleryUrls.length >= MAX_GALLERY_PHOTOS
                  ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                  : 'cursor-pointer bg-white hover:bg-slate-100 border-slate-300 text-slate-800'
              }`}
            >
              <span>{uploadingField === 'gallery' ? 'Subiendo fotos...' : '+ Agregar fotos'}</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleGalleryUpload}
                disabled={uploadingField !== null || galleryUrls.length >= MAX_GALLERY_PHOTOS}
                className="hidden"
              />
            </label>
          </div>

          {galleryUrls.length > 0 ? (
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
              {galleryUrls.map((url, idx) => {
                const isCurrentCover = cleanUrl(coverUrl) === cleanUrl(url);
                return (
                  <div
                    key={`${url}-${idx}`}
                    className={`relative group aspect-square rounded-xl overflow-hidden border ${
                      isCurrentCover ? 'border-amber-500 ring-2 ring-amber-400/50' : 'border-slate-200'
                    }`}
                  >
                    <img src={url} alt={`Galería ${idx + 1}`} className="w-full h-full object-cover" />

                    <button
                      type="button"
                      onClick={() => handleUseAsCover(url)}
                      disabled={uploadingField !== null || saving}
                      title="Usar esta foto como portada"
                      className={`absolute bottom-1.5 left-1.5 text-[10px] font-bold px-2 py-0.5 rounded-md inline-flex items-center gap-1 transition-colors disabled:opacity-50 ${
                        isCurrentCover
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-slate-900/80 hover:bg-slate-950 text-white'
                      }`}
                    >
                      <i className="fas fa-star text-[9px]"></i>
                      <span>{isCurrentCover ? 'Portada' : 'Usar portada'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemoveGalleryPhoto(idx)}
                      title="Eliminar foto"
                      className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-red-600 text-white text-xs flex items-center justify-center opacity-90 hover:opacity-100"
                    >
                      <i className="fas fa-xmark"></i>
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-slate-400 bg-slate-50 border border-dashed border-slate-200 rounded-xl p-4 text-center">
              Aún no has subido fotos adicionales a tu galería.
            </p>
          )}
        </div>
      </div>

      {/* TARJETA 2: CONTACTO, DIRECCIÓN Y HORARIOS */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
            2. Contacto, Ubicación y Horarios
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Mantén actualizados tus canales directos para recibir reservas sin intermediarios.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-700">
              WhatsApp de reservas (con código 51)
            </label>
            <input
              type="text"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="Ej. 51943123456"
              className="w-full bg-slate-50 border border-slate-300 focus:border-slate-900 focus:bg-white rounded-xl px-3.5 py-2.5 text-sm text-slate-900 outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-700">
              Teléfono fijo o adicional
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Ej. (043) 421234"
              className="w-full bg-slate-50 border border-slate-300 focus:border-slate-900 focus:bg-white rounded-xl px-3.5 py-2.5 text-sm text-slate-900 outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-700">Dirección exacta</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Ej. Av. Luzuriaga 450, Huaraz"
              className="w-full bg-slate-50 border border-slate-300 focus:border-slate-900 focus:bg-white rounded-xl px-3.5 py-2.5 text-sm text-slate-900 outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-700">Horario de atención</label>
            <input
              type="text"
              value={openingHours}
              onChange={(e) => setOpeningHours(e.target.value)}
              placeholder="Ej. Lun - Dom: 12:00 pm a 10:30 pm"
              className="w-full bg-slate-50 border border-slate-300 focus:border-slate-900 focus:bg-white rounded-xl px-3.5 py-2.5 text-sm text-slate-900 outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-700">
              Sitio web o red social principal
            </label>
            <input
              type="text"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="Ej. https://instagram.com/tunegocio"
              className="w-full bg-slate-50 border border-slate-300 focus:border-slate-900 focus:bg-white rounded-xl px-3.5 py-2.5 text-sm text-slate-900 outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-700">
              Mensaje predeterminado de WhatsApp
            </label>
            <input
              type="text"
              value={defaultMessage}
              onChange={(e) => setDefaultMessage(e.target.value)}
              placeholder="Ej. Hola, los vi en Huaraz Explorer y quiero reservar..."
              className="w-full bg-slate-50 border border-slate-300 focus:border-slate-900 focus:bg-white rounded-xl px-3.5 py-2.5 text-sm text-slate-900 outline-none"
            />
          </div>
        </div>
      </div>

      {/* TARJETA 3: DESCRIPCIÓN COMERCIAL Y RELATO CULTURAL */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
            3. Presentación y Relato Cultural
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Ayuda a los viajeros y a nuestra Guía IA Arkáiko a recomendar lo mejor de tu propuesta.
          </p>
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-bold text-slate-700">
            Descripción comercial corta (qué ofrecen y especialidad)
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ej. Especialistas en pollos a la brasa al carbón, parrillas familiares y platos criollos en el corazón de Huaraz."
            className="w-full bg-slate-50 border border-slate-300 focus:border-slate-900 focus:bg-white rounded-xl px-3.5 py-2.5 text-sm text-slate-900 outline-none"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-bold text-slate-700">
            Historia y esencia cultural (opcional · aparece en tu ficha y en Arkáiko)
          </label>
          <textarea
            rows={3}
            value={culturalDescription}
            onChange={(e) => setCulturalDescription(e.target.value)}
            placeholder="Cuéntanos el origen de tu negocio, tradición familiar, insumos locales de Áncash o qué hace única la experiencia en tu local..."
            className="w-full bg-slate-50 border border-slate-300 focus:border-slate-900 focus:bg-white rounded-xl px-3.5 py-2.5 text-sm text-slate-900 outline-none"
          />
        </div>
      </div>

 {/* TARJETA 5: PINES EN EL MAPA (GOOGLE MAPS + MAPA ILUSTRADO) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
        <div>
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
            5. Pines de Ubicación en el Mapa
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Configura tu pin tanto en el mapa GPS de Google como en nuestro Mapa Ilustrado de Huaraz.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Bloque A: Google Maps */}
          <div className="border border-slate-200 rounded-xl p-4 space-y-3 bg-slate-50/50">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                <i className="fas fa-map-location-dot text-[#2A4D69]"></i>
                <span>Mapa Google (GPS Real)</span>
              </span>
              <button
                type="button"
                onClick={handleUseCurrentGps}
                disabled={locatingGps}
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg transition-colors inline-flex items-center gap-1.5"
              >
                <i className={`fas ${locatingGps ? 'fa-spinner fa-spin' : 'fa-location-crosshairs'}`}></i>
                <span>{locatingGps ? 'Detectando...' : 'Usar mi GPS actual'}</span>
              </button>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-600">
                Pegar enlace de Google Maps o coordenadas
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={googlePasteInput}
                  onChange={(e) => setGooglePasteInput(e.target.value)}
                  placeholder="Ej. https://maps.google.com/... o -9.5287, -77.5308"
                  className="flex-1 bg-white border border-slate-300 focus:border-slate-900 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none"
                />
                <button
                  type="button"
                  onClick={handleApplyGooglePaste}
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-3 py-2 rounded-lg transition-colors shrink-0"
                >
                  Extraer
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-slate-700">Latitud Google</label>
                <input
                  type="text"
                  value={googleLat}
                  onChange={(e) => setGoogleLat(e.target.value)}
                  placeholder="-9.528732"
                  className="w-full bg-white border border-slate-300 focus:border-slate-900 rounded-lg px-3 py-2 text-xs font-mono text-slate-900 outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-slate-700">Longitud Google</label>
                <input
                  type="text"
                  value={googleLng}
                  onChange={(e) => setGoogleLng(e.target.value)}
                  placeholder="-77.530802"
                  className="w-full bg-white border border-slate-300 focus:border-slate-900 rounded-lg px-3 py-2 text-xs font-mono text-slate-900 outline-none"
                />
              </div>
            </div>

            {parseCoordNumber(googleLat) !== null && parseCoordNumber(googleLng) !== null && (
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${parseCoordNumber(googleLat)},${parseCoordNumber(googleLng)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] font-bold text-[#2A4D69] hover:underline inline-flex items-center gap-1.5"
              >
                <i className="fas fa-arrow-up-right-from-square"></i>
                <span>Verificar este pin en Google Maps</span>
              </a>
            )}
          </div>

          {/* Bloque B: Mapa Ilustrado */}
          <div className="border border-slate-200 rounded-xl p-4 space-y-3 bg-slate-50/50">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                <i className="fas fa-image text-[#F58220]"></i>
                <span>Mapa Ilustrado de Huaraz</span>
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIllustratedZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
                  disabled={illustratedZoom <= 1}
                  title="Alejar mapa"
                  className="px-2 py-1 rounded-md bg-white hover:bg-slate-100 disabled:opacity-40 border border-slate-300 text-[11px] font-bold text-slate-800"
                >
                  -
                </button>
                <button
                  type="button"
                  onClick={() => setIllustratedZoom(1)}
                  title="Restablecer zoom"
                  className="px-2 py-1 rounded-md bg-white hover:bg-slate-100 border border-slate-300 text-[11px] font-bold text-slate-800"
                >
                  {Math.round(illustratedZoom * 100)}%
                </button>
                <button
                  type="button"
                  onClick={() => setIllustratedZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
                  disabled={illustratedZoom >= 3}
                  title="Acercar mapa"
                  className="px-2 py-1 rounded-md bg-white hover:bg-slate-100 disabled:opacity-40 border border-slate-300 text-[11px] font-bold text-slate-800"
                >
                  +
                </button>
              </div>
            </div>

            <div
              ref={illustratedPickerRef}
              className="relative w-full max-h-80 overflow-auto rounded-xl border border-slate-300 bg-slate-900 select-none"
            >
              <div
                onMouseDown={(e) => {
                  setIsDraggingIllustratedPin(true);
                  updateIllustratedFromPointer(e.clientX, e.clientY);
                }}
                onMouseMove={(e) => {
                  if (isDraggingIllustratedPin) {
                    updateIllustratedFromPointer(e.clientX, e.clientY);
                  }
                }}
                onMouseUp={() => setIsDraggingIllustratedPin(false)}
                onMouseLeave={() => setIsDraggingIllustratedPin(false)}
                onTouchStart={(e) => {
                  if (e.touches[0]) {
                    setIsDraggingIllustratedPin(true);
                    updateIllustratedFromPointer(e.touches[0].clientX, e.touches[0].clientY);
                  }
                }}
                onTouchMove={(e) => {
                  if (e.touches[0]) {
                    updateIllustratedFromPointer(e.touches[0].clientX, e.touches[0].clientY);
                  }
                }}
                onTouchEnd={() => setIsDraggingIllustratedPin(false)}
                style={{
                  width: `${illustratedZoom * 100}%`,
                  transformOrigin: 'top left',
                }}
                className="relative cursor-crosshair select-none"
              >
                <img
                  ref={illustratedImgRef}
                  src={ILLUSTRATED_MAP_URL}
                  alt="Mapa Ilustrado Huaraz"
                  draggable={false}
                  className="w-full h-auto block pointer-events-none select-none"
                />
                {illustratedMarkerPercent && (
                  <div
                    style={{
                      left: `${illustratedMarkerPercent.left}%`,
                      top: `${illustratedMarkerPercent.top}%`,
                      transform: 'translate(-50%, -100%)',
                    }}
                    className="absolute z-10 pointer-events-none flex flex-col items-center"
                  >
                    <div className="w-7 h-7 rounded-full bg-[#F58220] border-2 border-white text-white shadow-lg flex items-center justify-center">
                      <i className="fas fa-location-dot text-[11px]"></i>
                    </div>
                    <div className="w-2 h-2 rotate-45 bg-[#F58220] border-r border-b border-white -mt-1"></div>
                  </div>
                )}
              </div>
            </div>

            <p className="text-[10px] text-slate-500">
              Haz clic o arrastra tu pin sobre el plano. Usa <span className="font-bold">+</span> / <span className="font-bold">-</span> y el desplazamiento para ubicarlo con mayor precisión.
            </p>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-slate-700">Latitud Ilustrado</label>
                <input
                  type="text"
                  value={illustratedLat}
                  onChange={(e) => setIllustratedLat(e.target.value)}
                  placeholder="-9.547000"
                  className="w-full bg-white border border-slate-300 focus:border-slate-900 rounded-lg px-3 py-2 text-xs font-mono text-slate-900 outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-slate-700">Longitud Ilustrado</label>
                <input
                  type="text"
                  value={illustratedLng}
                  onChange={(e) => setIllustratedLng(e.target.value)}
                  placeholder="-77.500800"
                  className="w-full bg-white border border-slate-300 focus:border-slate-900 rounded-lg px-3 py-2 text-xs font-mono text-slate-900 outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* TARJETA 6: EVENTOS Y FESTIVIDADES */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
              6. Eventos y Festividades del Negocio
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Publica celebraciones, música en vivo, festividades locales o promociones especiales para los visitantes.
            </p>
          </div>
          <span className="text-[11px] font-bold text-[#2A4D69] bg-[#2A4D69]/10 px-3 py-1 rounded-full">
            {events.length} {events.length === 1 ? 'evento' : 'eventos'}
          </span>
        </div>

        <div className="border border-slate-200 rounded-xl p-4 space-y-4 bg-slate-50/50">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div className="space-y-1 sm:col-span-2 lg:col-span-1">
              <label className="block text-[11px] font-bold text-slate-700">
                Título del evento o festividad *
              </label>
              <input
                type="text"
                value={newEventTitle}
                onChange={(e) => setNewEventTitle(e.target.value)}
                placeholder="Ej. Noche de Música Andina o Festival del Café"
                className="w-full bg-white border border-slate-300 focus:border-slate-900 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-700">Tipo</label>
              <select
                value={newEventType}
                onChange={(e) => setNewEventType(e.target.value as MerchantEventItem['event_type'])}
                className="w-full bg-white border border-slate-300 focus:border-slate-900 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none"
              >
                <option value="festividad">Festividad</option>
                <option value="evento">Evento especial</option>
                <option value="musica">Música / Cultura</option>
                <option value="gastronomia">Gastronomía / Cata</option>
                <option value="promocion">Promoción de temporada</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-700">Fecha de inicio *</label>
              <input
                type="date"
                value={newEventDate}
                onChange={(e) => setNewEventDate(e.target.value)}
                className="w-full bg-white border border-slate-300 focus:border-slate-900 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-700">Fecha de fin (opcional)</label>
              <input
                type="date"
                value={newEventEndDate}
                onChange={(e) => setNewEventEndDate(e.target.value)}
                className="w-full bg-white border border-slate-300 focus:border-slate-900 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-700">Hora (opcional)</label>
              <input
                type="time"
                value={newEventTime}
                onChange={(e) => setNewEventTime(e.target.value)}
                className="w-full bg-white border border-slate-300 focus:border-slate-900 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-700">URL de imagen / flyer (opcional)</label>
              <input
                type="text"
                value={newEventFlyer}
                onChange={(e) => setNewEventFlyer(e.target.value)}
                placeholder="https://..."
                className="w-full bg-white border border-slate-300 focus:border-slate-900 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-bold text-slate-700">Descripción breve</label>
            <textarea
              rows={2}
              value={newEventDescription}
              onChange={(e) => setNewEventDescription(e.target.value)}
              placeholder="Cuéntales a los visitantes qué incluye, ingreso libre o reserva..."
              className="w-full bg-white border border-slate-300 focus:border-slate-900 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            {editingEventId && (
              <button
                type="button"
                onClick={resetEventForm}
                className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-700"
              >
                Cancelar edición
              </button>
            )}
            <button
              type="button"
              onClick={handleSaveEventDraft}
              disabled={!newEventTitle.trim() || !newEventDate.trim()}
              className="bg-[#2A4D69] hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-bold px-4 py-2 rounded-lg transition-colors inline-flex items-center gap-1.5"
            >
              <i className={`fas ${editingEventId ? 'fa-check' : 'fa-calendar-plus'}`}></i>
              <span>{editingEventId ? 'Actualizar evento' : 'Agregar evento'}</span>
            </button>
          </div>
        </div>

        {events.length === 0 ? (
          <div className="text-center py-6 border border-dashed border-slate-200 rounded-xl text-xs text-slate-400">
            Aún no has agregado eventos o festividades para este negocio.
          </div>
        ) : (
          <div className="space-y-2.5">
            {events.map((ev) => (
              <div
                key={ev.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 bg-white"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-extrabold text-slate-900">{ev.title}</span>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-orange-50 text-[#F58220] border border-orange-200">
                      {ev.event_type}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        ev.is_active
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-500 border border-slate-200'
                      }`}
                    >
                      {ev.is_active ? 'Visible' : 'Oculto'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    <i className="fas fa-calendar-day mr-1 text-[#2A4D69]"></i>
                    {ev.start_date}
                    {ev.end_date ? ` al ${ev.end_date}` : ''}
                    {ev.start_time ? ` · ${ev.start_time}` : ''}
                  </p>
                  {ev.description && (
                    <p className="text-xs text-slate-600 line-clamp-2">{ev.description}</p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleEventActive(ev.id)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-[11px] font-bold text-slate-700"
                  >
                    {ev.is_active ? 'Ocultar' : 'Activar'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleEditEvent(ev)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-[11px] font-bold text-[#2A4D69]"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteEvent(ev.id)}
                    className="px-2.5 py-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-[11px] font-bold text-red-600"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {/* TARJETA 7: PROMOCIONES DEL NEGOCIO */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
              7. Promociones y Ofertas del Negocio
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Crea ofertas especiales, 2x1, descuentos o combos para atraer visitantes a tu local.
            </p>
          </div>
          <span className="text-[11px] font-bold text-[#F58220] bg-orange-50 border border-orange-200 px-3 py-1 rounded-full">
            {promotions.length} {promotions.length === 1 ? 'promoción' : 'promociones'}
          </span>
        </div>

        <div className="border border-slate-200 rounded-xl p-4 space-y-4 bg-slate-50/50">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div className="space-y-1 sm:col-span-2 lg:col-span-1">
              <label className="block text-[11px] font-bold text-slate-700">
                Título de la promoción *
              </label>
              <input
                type="text"
                value={newPromoTitle}
                onChange={(e) => setNewPromoTitle(e.target.value)}
                placeholder="Ej. 2x1 en Pisco Sour o 15% en Tours"
                className="w-full bg-white border border-slate-300 focus:border-slate-900 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-700">Tipo de promo</label>
              <select
                value={newPromoType}
                onChange={(e) => setNewPromoType(e.target.value as MerchantPromotionItem['promo_type'])}
                className="w-full bg-white border border-slate-300 focus:border-slate-900 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none"
              >
                <option value="descuento">Descuento (% o S/)</option>
                <option value="2x1">2x1</option>
                <option value="combo">Combo / Paquete</option>
                <option value="cortesia">Cortesía / Regalo</option>
                <option value="temporada">Temporada especial</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-700">
                Etiqueta destacada (opcional)
              </label>
              <input
                type="text"
                value={newPromoDiscountLabel}
                onChange={(e) => setNewPromoDiscountLabel(e.target.value)}
                placeholder="Ej. -20%, 2x1, S/ 25"
                className="w-full bg-white border border-slate-300 focus:border-slate-900 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-700">
                Válido hasta (opcional)
              </label>
              <input
                type="date"
                value={newPromoValidUntil}
                onChange={(e) => setNewPromoValidUntil(e.target.value)}
                className="w-full bg-white border border-slate-300 focus:border-slate-900 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="block text-[11px] font-bold text-slate-700">
                URL de imagen promocional / flyer (opcional)
              </label>
              <input
                type="text"
                value={newPromoFlyer}
                onChange={(e) => setNewPromoFlyer(e.target.value)}
                placeholder="https://..."
                className="w-full bg-white border border-slate-300 focus:border-slate-900 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-700">
                Detalle de la promoción
              </label>
              <textarea
                rows={2}
                value={newPromoDescription}
                onChange={(e) => setNewPromoDescription(e.target.value)}
                placeholder="Explica en qué consiste la oferta y qué incluye..."
                className="w-full bg-white border border-slate-300 focus:border-slate-900 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-700">
                Condiciones o restricciones (opcional)
              </label>
              <textarea
                rows={2}
                value={newPromoTerms}
                onChange={(e) => setNewPromoTerms(e.target.value)}
                placeholder="Ej. Mencionar Huaraz Explorer, sujeto a disponibilidad..."
                className="w-full bg-white border border-slate-300 focus:border-slate-900 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            {editingPromotionId && (
              <button
                type="button"
                onClick={resetPromotionForm}
                className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-700"
              >
                Cancelar edición
              </button>
            )}
            <button
              type="button"
              onClick={handleSavePromotionDraft}
              disabled={!newPromoTitle.trim()}
              className="bg-[#2A4D69] hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-bold px-4 py-2 rounded-lg transition-colors inline-flex items-center gap-1.5"
            >
              <i className={`fas ${editingPromotionId ? 'fa-check' : 'fa-tag'}`}></i>
              <span>{editingPromotionId ? 'Actualizar promoción' : 'Agregar promoción'}</span>
            </button>
          </div>
        </div>

        {promotions.length === 0 ? (
          <div className="text-center py-6 border border-dashed border-slate-200 rounded-xl text-xs text-slate-400">
            Aún no has agregado promociones para este negocio.
          </div>
        ) : (
          <div className="space-y-2.5">
            {promotions.map((promo) => (
              <div
                key={promo.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 bg-white"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-extrabold text-slate-900">{promo.title}</span>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-orange-50 text-[#F58220] border border-orange-200">
                      {promo.promo_type}
                    </span>
                    {promo.discount_label && (
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-[#2A4D69]/10 text-[#2A4D69] border border-[#2A4D69]/20">
                        {promo.discount_label}
                      </span>
                    )}
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        promo.is_active
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-500 border border-slate-200'
                      }`}
                    >
                      {promo.is_active ? 'Visible' : 'Oculta'}
                    </span>
                  </div>
                  {promo.valid_until && (
                    <p className="text-[11px] text-slate-500">
                      <i className="fas fa-clock mr-1 text-[#2A4D69]"></i>
                      Válido hasta: {promo.valid_until}
                    </p>
                  )}
                  {promo.description && (
                    <p className="text-xs text-slate-600 line-clamp-2">{promo.description}</p>
                  )}
                  {promo.terms && (
                    <p className="text-[11px] text-slate-400 line-clamp-1">
                      Condiciones: {promo.terms}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleTogglePromotionActive(promo.id)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-[11px] font-bold text-slate-700"
                  >
                    {promo.is_active ? 'Ocultar' : 'Activar'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleEditPromotion(promo)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-[11px] font-bold text-[#2A4D69]"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeletePromotion(promo.id)}
                    className="px-2.5 py-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-[11px] font-bold text-red-600"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {/* TARJETA 8: BOLSA DE TRABAJO DEL NEGOCIO */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
              8. Bolsa de Trabajo y Vacantes
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Publica puestos disponibles en tu negocio (mozo, recepcionista, guía, cocinero, prácticas, etc.).
            </p>
          </div>
          <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
            {jobs.length} {jobs.length === 1 ? 'vacante' : 'vacantes'}
          </span>
        </div>

        <div className="border border-slate-200 rounded-xl p-4 space-y-4 bg-slate-50/50">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div className="space-y-1 sm:col-span-2 lg:col-span-1">
              <label className="block text-[11px] font-bold text-slate-700">
                Puesto o cargo *
              </label>
              <input
                type="text"
                value={newJobTitle}
                onChange={(e) => setNewJobTitle(e.target.value)}
                placeholder="Ej. Barista / Recepcionista Bilingüe"
                className="w-full bg-white border border-slate-300 focus:border-slate-900 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-700">Modalidad / Jornada</label>
              <select
                value={newJobType}
                onChange={(e) => setNewJobType(e.target.value as MerchantJobItem['job_type'])}
                className="w-full bg-white border border-slate-300 focus:border-slate-900 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none"
              >
                <option value="tiempo_completo">Tiempo completo</option>
                <option value="medio_tiempo">Medio tiempo (Part-time)</option>
                <option value="temporal">Temporal / Temporada alta</option>
                <option value="practicas">Prácticas / Pasantía</option>
                <option value="freelance">Por servicios / Freelance</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-700">
                Remuneración / Pago (opcional)
              </label>
              <input
                type="text"
                value={newJobSalary}
                onChange={(e) => setNewJobSalary(e.target.value)}
                placeholder="Ej. S/ 1,300 + propinas, A tratar"
                className="w-full bg-white border border-slate-300 focus:border-slate-900 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-700">
                Horario / Turno (opcional)
              </label>
              <input
                type="text"
                value={newJobSchedule}
                onChange={(e) => setNewJobSchedule(e.target.value)}
                placeholder="Ej. Lun a Sáb 8:00 am - 4:00 pm"
                className="w-full bg-white border border-slate-300 focus:border-slate-900 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-700">
                Zona / Sede (opcional)
              </label>
              <input
                type="text"
                value={newJobLocation}
                onChange={(e) => setNewJobLocation(e.target.value)}
                placeholder="Ej. Centro de Huaraz / Av. Luzuriaga"
                className="w-full bg-white border border-slate-300 focus:border-slate-900 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-700">
                WhatsApp o correo de postulación (opcional)
              </label>
              <input
                type="text"
                value={newJobContact}
                onChange={(e) => setNewJobContact(e.target.value)}
                placeholder="Ej. 944841455 o rrhh@minegocio.com"
                className="w-full bg-white border border-slate-300 focus:border-slate-900 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-700">
                Postulaciones hasta (opcional)
              </label>
              <input
                type="date"
                value={newJobExpiresAt}
                onChange={(e) => setNewJobExpiresAt(e.target.value)}
                className="w-full bg-white border border-slate-300 focus:border-slate-900 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-700">
                Funciones y descripción del puesto
              </label>
              <textarea
                rows={2}
                value={newJobDescription}
                onChange={(e) => setNewJobDescription(e.target.value)}
                placeholder="Describe las tareas principales, ambiente laboral y beneficios..."
                className="w-full bg-white border border-slate-300 focus:border-slate-900 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-700">
                Requisitos (opcional)
              </label>
              <textarea
                rows={2}
                value={newJobRequirements}
                onChange={(e) => setNewJobRequirements(e.target.value)}
                placeholder="Ej. Experiencia mínima 6 meses, inglés básico, disponibilidad inmediata..."
                className="w-full bg-white border border-slate-300 focus:border-slate-900 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            {editingJobId && (
              <button
                type="button"
                onClick={resetJobForm}
                className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-700"
              >
                Cancelar edición
              </button>
            )}
            <button
              type="button"
              onClick={handleSaveJobDraft}
              disabled={!newJobTitle.trim()}
              className="bg-[#2A4D69] hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-bold px-4 py-2 rounded-lg transition-colors inline-flex items-center gap-1.5"
            >
              <i className={`fas ${editingJobId ? 'fa-check' : 'fa-briefcase'}`}></i>
              <span>{editingJobId ? 'Actualizar vacante' : 'Agregar vacante'}</span>
            </button>
          </div>
        </div>

        {jobs.length === 0 ? (
          <div className="text-center py-6 border border-dashed border-slate-200 rounded-xl text-xs text-slate-400">
            Aún no has publicado vacantes laborales para este negocio.
          </div>
        ) : (
          <div className="space-y-2.5">
            {jobs.map((job) => (
              <div
                key={job.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 bg-white"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-extrabold text-slate-900">{job.title}</span>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-blue-50 text-[#2A4D69] border border-blue-200">
                      {job.job_type.replace('_', ' ')}
                    </span>
                    {job.salary_info && (
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {job.salary_info}
                      </span>
                    )}
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        job.is_active
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-500 border border-slate-200'
                      }`}
                    >
                      {job.is_active ? 'Activa' : 'Pausada'}
                    </span>
                  </div>
                  {(job.schedule_info || job.location_detail || job.expires_at) && (
                    <p className="text-[11px] text-slate-500">
                      {job.schedule_info && <span><i className="far fa-clock mr-1 text-[#2A4D69]"></i>{job.schedule_info}</span>}
                      {job.location_detail && <span className="ml-2.5"><i className="fas fa-location-dot mr-1 text-[#2A4D69]"></i>{job.location_detail}</span>}
                      {job.expires_at && <span className="ml-2.5">· Hasta: {job.expires_at}</span>}
                    </p>
                  )}
                  {job.description && (
                    <p className="text-xs text-slate-600 line-clamp-2">{job.description}</p>
                  )}
                  {job.requirements && (
                    <p className="text-[11px] text-slate-400 line-clamp-1">
                      Requisitos: {job.requirements}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleJobActive(job.id)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-[11px] font-bold text-slate-700"
                  >
                    {job.is_active ? 'Pausar' : 'Activar'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleEditJob(job)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-[11px] font-bold text-[#2A4D69]"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteJob(job.id)}
                    className="px-2.5 py-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-[11px] font-bold text-red-600"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving || uploadingField !== null}
          className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold text-sm px-6 py-3.5 rounded-xl transition-colors inline-flex items-center gap-2 shadow-sm"
        >
          {saving ? (
            <>
              <i className="fas fa-spinner fa-spin"></i>
              <span>Guardando cambios...</span>
            </>
          ) : (
            <>
              <i className="fas fa-floppy-disk"></i>
              <span>Guardar cambios del perfil</span>
            </>
          )}
        </button>
      </div>

      {previewPageIndex !== null && menuPages[previewPageIndex] && (
        <div
          onClick={() => setPreviewPageIndex(null)}
          className="fixed inset-0 z-50 bg-slate-950/90 flex flex-col items-center justify-between p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl flex flex-wrap items-center justify-between gap-2 bg-slate-900/90 border border-slate-700 text-white px-4 py-2.5 rounded-2xl"
          >
            <span className="text-xs sm:text-sm font-bold">
              Página {previewPageIndex + 1} de {menuPages.length}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold"
              >
                -
              </button>
              <button
                type="button"
                onClick={() => setZoomLevel(1)}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold"
              >
                {Math.round(zoomLevel * 100)}%
              </button>
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold"
              >
                +
              </button>
              <button
                type="button"
                onClick={() => setPreviewPageIndex(null)}
                className="ml-1 px-3 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-xs font-bold"
              >
                Cerrar
              </button>
            </div>
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="flex-1 w-full max-w-4xl overflow-auto flex items-center justify-center my-3"
          >
            <img
              src={menuPages[previewPageIndex]}
              alt={`Vista ampliada página ${previewPageIndex + 1}`}
              style={{
                transform: `scale(${zoomLevel})`,
                transformOrigin: 'center center',
              }}
              className="max-h-full max-w-full object-contain transition-transform duration-150 rounded-lg"
            />
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-3"
          >
            <button
              type="button"
              disabled={previewPageIndex <= 0}
              onClick={() => {
                setPreviewPageIndex((i) => (i !== null && i > 0 ? i - 1 : i));
                setZoomLevel(1);
              }}
              className="px-4 py-2 rounded-xl bg-white text-slate-900 disabled:opacity-40 text-xs font-bold"
            >
              ← Anterior
            </button>
            <button
              type="button"
              disabled={previewPageIndex >= menuPages.length - 1}
              onClick={() => {
                setPreviewPageIndex((i) => (i !== null && i < menuPages.length - 1 ? i + 1 : i));
                setZoomLevel(1);
              }}
              className="px-4 py-2 rounded-xl bg-white text-slate-900 disabled:opacity-40 text-xs font-bold"
            >
              Siguiente →
            </button>
          </div>
        </div>
      )}
    </form>
  );
};
