/**
 * The Daybook family invitation email: one mould for Daybook Ticket and Parte Diario.
 *
 * Pure and dependency-free (no Node APIs, no imports): it runs on the server of any app,
 * in a route handler or a script. Types: src/correo/invitacion.d.ts. Built for Gmail and Outlook:
 * tables, inline styles, a bulletproof button, the symbol as an inline (cid) image and a
 * plain-text twin with the same content.
 */

export const INVITATION_PRODUCTS = {
  ticket: {
    lockup: 'TICKET',
    name: 'Daybook Ticket',
    purpose: 'donde se piden y se siguen las solicitudes a soporte TI: fallas, accesos, equipos y permisos',
    steps: [
      ['Activa tu cuenta.', 'Toca «Activar mi cuenta» y elige una contraseña.'],
      [
        'Confirma tus datos.',
        'La primera vez, Daybook te pedirá tu celular y el número de serie de tu equipo. La serie está en la etiqueta del fabricante, debajo o detrás del equipo.',
      ],
      ['Pide ayuda.', 'Toca «Nuevo ticket». Cada solicitud queda con un número y ves en qué va.'],
    ],
    footer: 'Daybook Ticket · portal de soporte TI',
  },
  'parte-diario': {
    lockup: 'PARTE DIARIO',
    name: 'Daybook Parte Diario',
    purpose: 'donde se registra el parte diario de cada obra: trabajos, personal y avance del día',
    steps: [
      ['Activa tu cuenta.', 'Toca «Activar mi cuenta» y elige una contraseña.'],
      ['Confirma tus datos.', 'La primera vez que entres, revisa tu nombre, tu cargo y tu obra.'],
      ['Registra tu parte.', 'Desde el celular o el computador, completa el parte del día de tu obra.'],
    ],
    footer: 'Daybook Parte Diario · registro diario de obra',
  },
};

/** Content-ID of the symbol; the sender attaches DAYBOOK_MARK_PNG_BASE64 under this id. */
export const DAYBOOK_MARK_CID = 'daybook-mark';
/** The Daybook symbol on graphite (#11120f), 96×96 PNG, shown at 40 px. */
export const DAYBOOK_MARK_PNG_BASE64 = '__MARCA_CORREO_PNG__';

export function invitationExpiryText(expiresAt) {
  return new Intl.DateTimeFormat('es-CL', {
    timeZone: 'America/Santiago',
    dateStyle: 'long',
    timeStyle: 'short',
    hourCycle: 'h23',
  }).format(new Date(expiresAt));
}

function escapeHtml(value) {
  return value.replace(
    /[&<>"']/g,
    character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character],
  );
}

function oneLine(value, max) {
  return (value || '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

function firstName(name) {
  return oneLine(name, 120).split(' ')[0] || '';
}

/** «daybook-ticket.vercel.app» from «https://daybook-ticket.vercel.app/». */
function displayHost(siteUrl) {
  try {
    const url = new URL(siteUrl);
    return url.host + (url.pathname === '/' ? '' : url.pathname.replace(/\/+$/, ''));
  } catch {
    return siteUrl;
  }
}

function safeHttpUrl(value) {
  const url = new URL(value);
  if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error('El enlace de invitación no es web.');
  if (url.username || url.password) throw new Error('El enlace de invitación no puede llevar credenciales.');
  return url.toString();
}

const COLORS = {
  page: '#f3f1ec',
  graphite: '#11120f',
  cream: '#f3efe4',
  gold: '#edc879',
  goldRule: '#d99b27',
  brand: '#805a0e',
  text: '#11120f',
  soft: '#45463f',
  muted: '#69675f',
  border: '#e4e1d8',
  subtle: '#f8f7f3',
  warningBg: '#f7efd6',
  warningBorder: '#8a6608',
  warningText: '#5c4405',
};

const FONT = 'Arial,Helvetica,sans-serif';

export function buildInvitationEmail(input) {
  const product = INVITATION_PRODUCTS[input.product];
  if (!product) throw new Error('Producto de invitación desconocido.');
  const url = safeHttpUrl(input.url);
  const site = safeHttpUrl(input.siteUrl);
  if (!Number.isFinite(Date.parse(input.expiresAt))) throw new Error('La fecha de vencimiento no es válida.');
  const expires = invitationExpiryText(input.expiresAt);
  const first = firstName(input.name);
  const email = oneLine(input.email, 254);
  const organization = oneLine(input.organization, 120);
  const signature = oneLine(input.signature, 80) || 'Soporte TI';
  const host = displayHost(site);
  const renew =
    input.replyable === false
      ? '¿El enlace venció? Pide uno nuevo a quien te invitó.'
      : '¿El enlace venció? Responde este correo y te enviamos uno nuevo.';

  const greeting = first ? `Hola ${first}:` : 'Hola:';
  const who = organization ? `${organization} te dio acceso a` : 'Te dimos acceso a';
  const intro = `${who} ${product.name}, el portal ${product.purpose}.`;
  const subject = `Activa tu cuenta de ${product.name}`;
  const preheader = `Tu enlace personal para entrar a ${product.name}. Vence el ${expires}.`;

  const e = escapeHtml;
  const C = COLORS;
  const stepRows = product.steps
    .map(([title, body], index) => {
      const last = index === product.steps.length - 1;
      const pad = last ? 0 : 16;
      return `<tr><td width="42" valign="top" style="padding:0 0 ${pad}px 0;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="28" height="28" align="center" valign="middle" bgcolor="${C.gold}" style="width:28px;height:28px;background-color:${C.gold};border-radius:14px;font-family:${FONT};font-size:14px;line-height:28px;font-weight:bold;color:${C.graphite};">${index + 1}</td></tr></table></td><td valign="top" style="padding:3px 0 ${pad}px 0;font-family:${FONT};font-size:15px;line-height:23px;color:${C.text};"><b>${e(title)}</b> ${e(body)}</td></tr>`;
    })
    .join('');
  const detail = (label, value, href) =>
    `<tr><td class="db-label" valign="top" style="padding:5px 12px 5px 0;font-family:${FONT};font-size:13px;line-height:20px;color:${C.muted};white-space:nowrap;">${e(label)}</td><td class="db-value" valign="top" style="padding:5px 0;font-family:${FONT};font-size:14px;line-height:20px;color:${C.text};font-weight:bold;word-break:break-word;">${href ? `<a href="${e(href)}" style="color:${C.text};text-decoration:none;">${e(value)}</a>` : e(value)}</td></tr>`;

  const html = `<!doctype html>
<html lang="es" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${e(subject)}</title>
<style>
@media only screen and (max-width:480px){
.db-px{padding-left:20px!important;padding-right:20px!important}
.db-h1{font-size:23px!important;line-height:29px!important}
.db-label,.db-value{display:block!important;width:auto!important;padding:0!important}
.db-value{padding-bottom:10px!important}
.db-button-wrap{width:100%!important}
.db-button a{display:block!important}
}
</style>
</head>
<body style="margin:0;padding:0;background-color:${C.page};-webkit-text-size-adjust:100%;">
<div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;mso-hide:all;font-size:1px;line-height:1px;color:${C.page};">${e(preheader)}&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.page}" style="background-color:${C.page};">
<tr><td align="center" style="padding:28px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;">

<tr><td class="db-px" bgcolor="${C.graphite}" style="background-color:${C.graphite};padding:22px 32px;border-radius:12px 12px 0 0;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td valign="middle" style="padding-right:12px;"><img src="cid:${DAYBOOK_MARK_CID}" width="40" height="40" alt="Daybook" style="display:block;border:0;outline:none;width:40px;height:40px;"></td>
<td valign="middle" style="font-family:${FONT};">
<div style="font-size:13px;line-height:16px;letter-spacing:4px;font-weight:bold;color:${C.cream};">DAYBOOK</div>
<div style="font-size:11px;line-height:14px;letter-spacing:3px;font-weight:bold;color:${C.gold};padding-top:3px;">${e(product.lockup)}</div>
</td>
</tr></table>
</td></tr>
<tr><td bgcolor="${C.goldRule}" height="4" style="background-color:${C.goldRule};height:4px;line-height:4px;font-size:4px;">&nbsp;</td></tr>

<tr><td class="db-px" bgcolor="#ffffff" style="background-color:#ffffff;padding:36px 32px 8px 32px;font-family:${FONT};">
<div style="font-size:12px;line-height:16px;letter-spacing:2px;font-weight:bold;color:${C.brand};padding-bottom:10px;">INVITACIÓN PERSONAL</div>
<h1 class="db-h1" style="margin:0 0 18px 0;font-family:${FONT};font-size:26px;line-height:32px;font-weight:bold;color:${C.text};">Tu cuenta de ${e(product.name)} está lista</h1>
<p style="margin:0 0 12px 0;font-size:16px;line-height:25px;color:${C.text};">${e(greeting)}</p>
<p style="margin:0 0 26px 0;font-size:16px;line-height:25px;color:${C.soft};">${e(intro)}</p>
<table class="db-button-wrap" role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td class="db-button" align="center" bgcolor="${C.graphite}" style="background-color:${C.graphite};border-radius:8px;">
<!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" href="${e(url)}" style="height:48px;v-text-anchor:middle;width:240px;" arcsize="17%" fillcolor="${C.graphite}" stroke="f"><center style="color:${C.cream};font-family:Arial,sans-serif;font-size:16px;font-weight:bold;">Activar mi cuenta</center></v:roundrect><![endif]-->
<!--[if !mso]><!--><a href="${e(url)}" target="_blank" style="display:inline-block;padding:14px 32px;font-family:${FONT};font-size:16px;line-height:20px;font-weight:bold;color:${C.cream};text-decoration:none;border-radius:8px;background-color:${C.graphite};">Activar mi cuenta&nbsp;&rarr;</a><!--<![endif]-->
</td>
</tr></table>
</td></tr>

<tr><td class="db-px" bgcolor="#ffffff" style="background-color:#ffffff;padding:24px 32px 8px 32px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.subtle}" style="background-color:${C.subtle};border:1px solid ${C.border};border-radius:10px;">
<tr><td style="padding:14px 18px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0">
${detail('Tu usuario', email)}
${detail('Vence', expires)}
${detail('Después entra en', host, site)}
</table>
</td></tr>
</table>
</td></tr>

<tr><td class="db-px" bgcolor="#ffffff" style="background-color:#ffffff;padding:28px 32px 8px 32px;">
<div style="font-family:${FONT};font-size:12px;line-height:16px;letter-spacing:2px;font-weight:bold;color:${C.brand};padding-bottom:14px;">CÓMO EMPEZAR</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${stepRows}</table>
</td></tr>

<tr><td class="db-px" bgcolor="#ffffff" style="background-color:#ffffff;padding:24px 32px 8px 32px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td bgcolor="${C.warningBg}" style="background-color:${C.warningBg};border-left:4px solid ${C.warningBorder};padding:12px 16px;font-family:${FONT};font-size:14px;line-height:21px;color:${C.warningText};"><b>Este enlace es solo para ti.</b> No lo reenvíes: quien lo abra puede crear tu cuenta. Daybook nunca te pedirá tu contraseña por correo, chat ni teléfono.</td>
</tr></table>
</td></tr>

<tr><td class="db-px" bgcolor="#ffffff" style="background-color:#ffffff;padding:22px 32px 0 32px;font-family:${FONT};font-size:13px;line-height:20px;color:${C.muted};">
¿El botón no funciona? Copia este enlace en tu navegador:<br>
<a href="${e(url)}" style="color:${C.brand};word-break:break-all;">${e(url)}</a>
</td></tr>

<tr><td class="db-px" bgcolor="#ffffff" style="background-color:#ffffff;padding:24px 32px 32px 32px;font-family:${FONT};font-size:15px;line-height:23px;color:${C.text};border-radius:0 0 12px 12px;">
<p style="margin:0 0 14px 0;">${e(renew)}</p>
<p style="margin:0;">Saludos,<br><b>${e(signature)}</b></p>
</td></tr>

<tr><td class="db-px" align="center" style="padding:18px 32px 0 32px;font-family:${FONT};font-size:12px;line-height:18px;color:${C.muted};">${e(product.footer)}<br>Si no esperabas esta invitación, ignora este correo: sin el enlace no se crea ninguna cuenta.</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

  const text = [
    greeting,
    '',
    intro,
    '',
    'Activa tu cuenta con tu enlace personal:',
    url,
    '',
    `Tu usuario: ${email}`,
    `Vence: ${expires}`,
    `Después entra en: ${site}`,
    '',
    'Cómo empezar',
    ...product.steps.map(([title, body], index) => `${index + 1}. ${title} ${body}`),
    '',
    'Este enlace es solo para ti. No lo reenvíes: quien lo abra puede crear tu cuenta. Daybook nunca te pedirá tu contraseña por correo, chat ni teléfono.',
    '',
    renew,
    '',
    'Saludos,',
    signature,
    '',
    '--',
    product.footer,
    'Si no esperabas esta invitación, ignora este correo: sin el enlace no se crea ninguna cuenta.',
  ].join('\n');

  return { subject, preheader, html, text };
}
