/** Tipos de `@daybook/design/correo/invitacion` (dist/correo/invitacion.mjs). */

export type InvitationProduct = 'ticket' | 'parte-diario';

export interface ProductCopy {
  /** La palabra dorada bajo DAYBOOK en el sello. */
  lockup: string;
  /** Nombre completo del producto en las frases. */
  name: string;
  /** Para qué sirve, después de «el portal…». */
  purpose: string;
  /** Tres pasos: [título en negrita, explicación]. */
  steps: [string, string][];
  footer: string;
}

export const INVITATION_PRODUCTS: Record<InvitationProduct, ProductCopy>;

export interface InvitationEmailInput {
  product: InvitationProduct;
  /** Nombre completo; solo se usa la primera palabra. Vacío → «Hola:». */
  name?: string | null;
  /** El correo con que se crea la cuenta; se muestra como usuario. */
  email: string;
  /** Enlace personal de activación (un solo uso, vence). Solo http(s), sin credenciales. */
  url: string;
  /** Fecha ISO en que el enlace deja de funcionar. */
  expiresAt: string;
  /** Dirección donde la persona entra después. */
  siteUrl: string;
  /** Quién da el acceso, p. ej. el nombre del espacio. Sin él: «Te dimos acceso a…». */
  organization?: string | null;
  /** Firma. Por defecto «Soporte TI». */
  signature?: string;
  /** false cuando las respuestas a este correo no llegan a una persona (remitente sin buzón). */
  replyable?: boolean;
}

export interface InvitationEmail {
  subject: string;
  preheader: string;
  html: string;
  text: string;
}

/** Content-ID del símbolo: el remitente adjunta DAYBOOK_MARK_PNG_BASE64 con este id, en línea. */
export const DAYBOOK_MARK_CID: 'daybook-mark';
/** El símbolo sobre grafito (#11120f), PNG de 96×96, que se ve a 40 px. */
export const DAYBOOK_MARK_PNG_BASE64: string;

/** «5 de diciembre de 2026 a las 18:30», en hora de Santiago. */
export function invitationExpiryText(expiresAt: string): string;

/** Arma el correo de invitación (HTML + texto). Lanza un error si el enlace, la dirección o la fecha no son válidos. */
export function buildInvitationEmail(input: InvitationEmailInput): InvitationEmail;
