/**
 * Configuración de marca (white-label).
 *
 * REBRAND = editar este archivo + reemplazar /public/brand/logo.svg y og.png.
 * Nada de datos de marca está hardcodeado en componentes ni páginas.
 * El build falla por tipos si falta un campo obligatorio.
 */

export interface BrandContact {
  phone: string;
  phoneHref: string;
  /** Vacío = ocultar el botón de WhatsApp (se prepara el canal, no se publica). */
  whatsapp: string;
  email: string;
  address: string;
  mapsUrl: string;
}

export interface BrandFeatures {
  whatsapp: boolean;
  gruaPropia: boolean;
  puertaAPuerta: boolean;
  emergencias24x7: boolean;
  academy: boolean;
  /** Cuenta corriente ofrecida (días). 0 = no se publica. */
  cuentaCorrienteDias: number;
  /** Garantía post-venta en km. 0 = no se publica. */
  garantiaPostVentaKm: number;
  /** Checklist de inspección publicado (cantidad de ítems). */
  checklistItems: number;
}

export interface BrandConfig {
  name: string;
  legalName: string;
  tagline: string;
  description: string;
  contact: BrandContact;
  seo: {
    site: string;
    locale: string;
    ogImage: string;
  };
  theme: {
    logo: string;
    favicon: string;
  };
  features: BrandFeatures;
  /** Destino de notificaciones de leads/turnos (demo: casilla propia del desarrollador). */
  notifyEmail: string;
  /** Cuenta administradora del panel /admin (la contraseña vive en el secret ADMIN_PASSWORD). */
  adminUser: string;
}

export const brand: BrandConfig = {
  name: 'HRG Ingeniería',
  legalName: 'HRG Ingeniería',
  tagline: 'Gestión y mantenimiento integral de flotas vehiculares',
  description:
    'Planes de mantenimiento preventivo, correctivo y predictivo bajo metodología TPM y Lean Service. Reducimos paradas no planificadas y maximizamos la disponibilidad de tu flota.',
  contact: {
    phone: '(011) 4054-3922',
    phoneHref: '+541140543922',
    whatsapp: '',
    email: 'ventas@hrg.com.ar',
    address: 'Uruguay 459, Pilar Centro',
    mapsUrl: 'https://maps.google.com/?q=Uruguay+459,+Pilar+Centro,+Buenos+Aires',
  },
  seo: {
    site: 'https://cars-services.pages.dev',
    locale: 'es_AR',
    ogImage: '/images/og.svg',
  },
  theme: {
    logo: '/brand/logo.svg',
    favicon: '/favicon.svg',
  },
  features: {
    whatsapp: false,
    gruaPropia: true,
    puertaAPuerta: true,
    emergencias24x7: true,
    academy: true,
    cuentaCorrienteDias: 60,
    garantiaPostVentaKm: 10000,
    checklistItems: 46,
  },
  notifyEmail: '',
  adminUser: 'admin',
};

/** Helpers de formato para la UI. */
export const brandShort = brand.name;
