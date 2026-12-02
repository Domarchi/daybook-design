import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import {
  buildInvitationEmail,
  DAYBOOK_MARK_CID,
  DAYBOOK_MARK_PNG_BASE64,
  INVITATION_PRODUCTS,
  invitationExpiryText,
} from "../dist/correo/invitacion.mjs";

const raiz = join(import.meta.dirname, "..");
const base = {
  product: "ticket",
  name: "Ana Pérez Soto",
  email: "ana.perez@gmail.com",
  url: "https://daybook.example/login?invite=abc",
  expiresAt: "2026-12-05T21:30:00.000Z",
  siteUrl: "https://daybook.example",
};

test("el export apunta al molde generado y a sus tipos", () => {
  const paquete = JSON.parse(readFileSync(join(raiz, "package.json"), "utf8"));
  assert.deepEqual(paquete.exports["./correo/invitacion"], {
    types: "./src/correo/invitacion.d.ts",
    default: "./dist/correo/invitacion.mjs",
  });
  const tipos = readFileSync(join(raiz, "src/correo/invitacion.d.ts"), "utf8");
  for (const nombre of ["buildInvitationEmail", "invitationExpiryText", "INVITATION_PRODUCTS", "DAYBOOK_MARK_CID", "DAYBOOK_MARK_PNG_BASE64"])
    assert.match(tipos, new RegExp(`export (const|function) ${nombre}\\b`));
});

test("un molde para la familia: Ticket y Parte Diario cambian solo sus palabras", () => {
  const ticket = buildInvitationEmail(base);
  const parte = buildInvitationEmail({ ...base, product: "parte-diario" });
  assert.equal(ticket.subject, "Activa tu cuenta de Daybook Ticket");
  assert.equal(parte.subject, "Activa tu cuenta de Daybook Parte Diario");
  assert.match(ticket.html, />TICKET</);
  assert.match(parte.html, />PARTE DIARIO</);
  for (const correo of [ticket, parte]) {
    assert.match(correo.html, /^<!doctype html>/);
    assert.match(correo.html, /cid:daybook-mark/);
    assert.match(correo.html, /Activar mi cuenta/);
    assert.match(correo.html, /href="https:\/\/daybook\.example\/login\?invite=abc"/);
    assert.match(correo.html, /v:roundrect/, "botón a prueba de Outlook");
    assert.match(correo.html, /@media only screen and \(max-width:480px\)/);
    assert.doesNotMatch(correo.html, /<script|https?:[^"\s]+\.(?:png|jpg|gif|svg)|fonts\.google/i);
    assert.match(correo.text, /^Hola Ana:\n/);
    assert.match(correo.text, /Tu usuario: ana\.perez@gmail\.com/);
    assert.match(correo.text, /Vence: 5 de diciembre de 2026\D+18:30/);
  }
  for (const producto of Object.values(INVITATION_PRODUCTS)) assert.equal(producto.steps.length, 3);
});

test("el símbolo va dentro del módulo, como PNG de 96×96 igual al de src/marca", () => {
  const png = Buffer.from(DAYBOOK_MARK_PNG_BASE64, "base64");
  assert.deepEqual(png, readFileSync(join(raiz, "src/marca/daybook-mark-correo.png")));
  assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  assert.equal(png.readUInt32BE(16), 96);
  assert.equal(png.readUInt32BE(20), 96);
  assert.equal(DAYBOOK_MARK_CID, "daybook-mark");
});

test("nombres, organización y enlaces se escapan; solo se aceptan enlaces web", () => {
  const correo = buildInvitationEmail({
    ...base,
    name: "<img src=x onerror=alert(1)>",
    organization: 'Obras "Sur" & <Norte>',
    url: 'https://daybook.example/login?invite=a&b="c"',
  });
  assert.doesNotMatch(correo.html, /<img src=x/);
  assert.match(correo.html, /Obras &quot;Sur&quot; &amp; &lt;Norte&gt; te dio acceso/);
  assert.match(correo.html, /invite=a&amp;b=%22c%22/);
  assert.throws(() => buildInvitationEmail({ ...base, url: "javascript:alert(1)" }));
  assert.throws(() => buildInvitationEmail({ ...base, url: "https://user:pass@daybook.example/" }));
  assert.throws(() => buildInvitationEmail({ ...base, expiresAt: "mañana" }));
  assert.throws(() => buildInvitationEmail({ ...base, product: "travel" }));
});

test("sin nombre saluda sin nombre, y un remitente sin buzón no pide responder", () => {
  const correo = buildInvitationEmail({ ...base, name: "  ", replyable: false });
  assert.match(correo.text, /^Hola:\n/);
  assert.match(correo.text, /Pide uno nuevo a quien te invitó/);
  assert.doesNotMatch(correo.text, /Responde este correo/);
  assert.match(buildInvitationEmail(base).text, /Responde este correo y te enviamos uno nuevo/);
  assert.match(invitationExpiryText(base.expiresAt), /^5 de diciembre de 2026\D+18:30$/);
});
