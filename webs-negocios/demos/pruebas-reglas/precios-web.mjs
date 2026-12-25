// La web y la cita dicen el mismo precio (auditoría UX-01, 16-11-2026). La web lleva su tabla de precios (con el desglose
// en tres idiomas) y unas cifras sueltas (desplazamiento, mano de obra y recargo de noche o festivo); la cita, la app y
// los papeles salen del archivo de datos del negocio. Esta prueba compara las dos cosas: si alguien cambia un precio en un
// sitio y no en el otro, falla y dice cuál.
//   node pruebas-reglas/precios-web.mjs <carpeta del sitio>
import fs from 'node:fs';
import path from 'node:path';
import { leeNucleo, leeNegocio } from './valida-negocio.mjs';
const SITIO = process.argv[2];
if (!SITIO) { console.error('uso: node precios-web.mjs <carpeta del sitio>'); process.exit(2) }
const K = leeNucleo(SITIO), { N } = leeNegocio(path.join(SITIO, 'js/oficio-datos.js')), cfg = K.cfgDe(N);
const h = fs.readFileSync(path.join(SITIO, 'index.html'), 'utf8');
let ok = 0, mal = 0; const es = (c, t) => { if (c) ok++; else { mal++; console.log('  MAL ', t) } };
const i = h.indexOf('const AV=['), j = h.indexOf('const mas=', i);
const AV = new Function(h.slice(i, j) + ';return AV')();
const cif = k => { const m = h.match(new RegExp('[,\\s]' + k + '=([\\d.]+)')); return m ? Number(m[1]) : NaN };
const SUR = cif('SUR'), DESP = cif('DESP'), MO = cif('MO');
const mas = x => x + Math.floor(x * SUR * 100 + 1e-6) / 100, fila = (r, u) => u && r.u ? { a: mas(r.a), b: mas(r.b) } : { a: r.a, b: r.b };
const total = (p, u) => { let a = 0, b = 0; p.rows.forEach(r => { const f = fila(r, u); a += f.a; b += f.b }); return { a: Math.round(a * 100) / 100, b: Math.round(b * 100) / 100 } };
const c = x => Math.round(x * 100);   // el catálogo, en céntimos
// las cifras sueltas del parte de la web
es(c(DESP) === cfg.cat.desp.p10, `desplazamiento: web ${DESP} €, catálogo ${cfg.cat.desp.p10 / 100} €`);
es(c(MO) === cfg.cat.mo.p10, `mano de obra: web ${MO} €/h, catálogo ${cfg.cat.mo.p10 / 100} €/h`);
es(SUR === cfg.recargo, `recargo de noche y festivos: web ${SUR}, datos ${cfg.recargo}`);
es(!/\bURGE\b|data-urg/.test(h) && /const recLlegada=\(\)=>recargo\(madrid\(new Date\(Date\.now\(\)\+etaMin\(\)\*60000\)\)\);/.test(h), 'la web no lleva ninguna cifra ni precio aparte por la prisa, y el recargo que avisa es el de la hora a la que se llegaría');
// y las reglas de la web y las de la app dicen lo mismo en cada momento: el recargo empieza y acaba a la misma hora
{ const i0 = h.indexOf("const HOL=["), i1 = h.indexOf('function madrid(', i0), j0 = h.indexOf('const recargo=n=>'), j1 = h.indexOf('\n', j0), W = new Function(h.slice(i0, i1) + h.slice(j0, j1) + ';return{HOL,recargo}')();
  es(JSON.stringify(W.HOL) === JSON.stringify(N.festivos), 'los festivos de la web son los de los datos');
  let mal0 = ''; for (let x = Date.parse('2026-12-04T00:00:00Z'), k = 0; k < 24 * 4 * 30; k++, x += 900000) if (W.recargo(K.madrid(x)) !== K.franjaRec(cfg, x)) mal0 = mal0 || new Date(x).toISOString();
  es(!mal0, 'cada cuarto de hora de un mes con fiestas, la web y la app dicen el mismo recargo' + (mal0 && ': no el ' + mal0));
  // la frase que lo cuenta, en los tres idiomas y con las horas de verdad
  const I = JSON.parse(h.match(/id="i18n">([\s\S]*?)<\/script>/)[1]), H = { es: /22 a 6 h/, ca: /22 a 6 h/, en: /10 pm to 6 am/ };
  for (const l of ['es', 'ca', 'en']) for (const k of ['sv.noc', 'd.noc']) es(typeof I[l][k] === 'string' && H[l].test(I[l][k]) && I[l][k].includes('{r}') && !/40/.test(I[l][k]), `«${k}» en ${l}: dice las horas, y la cifra sale de la del negocio`);
  es(h.includes(`${Math.round(cfg.recargo * 100)} % más en `) || h.includes(`llevan un ${Math.round(cfg.recargo * 100)} % más.`), 'la frase escrita en la página, con el recargo de los datos'); }
// cada servicio: el mismo «de cuánto a cuánto» a tarifa normal y de noche o festivo
es(AV.length === N.averias.length && N.averias.every(a => AV.some(w => w.id === a.id)), `las mismas averías en la web y en los datos (${AV.map(a => a.id)} / ${N.averias.map(a => a.id)})`);
for (const p of AV) {
  const w = total(p, false), r = K.rango(cfg, p.id, false), wu = total(p, true), ru = K.rango(cfg, p.id, 'noche');
  if (!r) { es(false, `${p.id}: no está en los datos`); continue }
  es(c(w.a) === r.a && (p.desde ? r.b == null : c(w.b) === r.b), `${p.id}, a tarifa normal: web ${w.a}–${w.b} €${p.desde ? ' (desde)' : ''}, datos ${r.a / 100}–${r.b == null ? '…' : r.b / 100} €`);
  es(c(wu.a) === ru.a && (p.desde ? ru.b == null : c(wu.b) === ru.b), `${p.id}, de noche: web ${wu.a}–${wu.b} €, datos ${ru.a / 100}–${ru.b == null ? '…' : ru.b / 100} €`);
  const nombre = (h.match(new RegExp('data-t="av\\.' + p.id + '">([^<]+)<')) || [])[1];
  es(nombre === cfg.av[p.id].n, `${p.id}: el nombre de la tarjeta («${nombre}») es el de los datos («${cfg.av[p.id].n}»)`);
}
// la cita lleva el servicio de la tarjeta: cada «Reservar» apunta a su avería
for (const p of AV) es(h.includes(`href="cita.html?servicio=${p.id}" data-reserva="${p.id}"`), `${p.id}: su tarjeta reserva con cita.html?servicio=${p.id}`);
console.log(`${mal ? 'MAL' : 'BIEN'}: ${ok} comprobaciones pasan${mal ? ', ' + mal + ' fallan' : ''} · los precios de la web son los del catálogo`);
process.exit(mal ? 1 : 0);
