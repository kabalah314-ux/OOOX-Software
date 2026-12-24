// La prisa no se cobra (25-12-2026): la ley de consumo de Catalunya (Ley 22/2010, art. 251-7) no deja cobrar por la urgencia.
// Esta prueba lee todo lo que se publica (la web, la app y cada copia) y lo que se manda a los negocios, y falla si queda algún
// cobro por urgencia escrito, en castellano, catalán o inglés, o alguna de las piezas que lo calculaban. «Urgente» como tipo de
// aviso («Pedir cita urgente», «fontaneros de urgencia») sí vale: eso no es un precio.
//   node pruebas-reglas/sin-cobrar-prisa.mjs <carpeta o archivo>…        (lo que no exista, se salta)
import fs from 'node:fs';
import path from 'node:path';
const sitios = process.argv.slice(2);
if (!sitios.length) { console.error('uso: node sin-cobrar-prisa.mjs <carpeta o archivo>…'); process.exit(2) }
const TEXTO = /\.(html|js|mjs|cjs|css|json|webmanifest|svg|txt|xml|py|jsx|tsx?)$/i;
const NO = [
  ['suplemento (es)', /suplementos?\s+(?:de|por)\s+(?:la\s+)?(?:urgencias?|prisa|salir)/i],
  ['tarifa (es)', /tarifas?\s+(?:(?:de|por)\s+(?:la\s+)?)?urgen(?:cia|te)s?/i],
  ['recargo (es)', /recargos?\s+(?:(?:de|por)\s+(?:la\s+)?)?urgen(?:cia|te)s?|%\s+de\s+urgencia/i],
  ['suplement (ca)', /suplements?\s+(?:d['’]\s?|per\s+(?:la\s+)?)(?:urg[èe]nci(?:a|es)|sortir)/i],
  ['tarifa (ca)', /tarif(?:a|es)\s+(?:d['’]\s?|per\s+(?:la\s+)?)?urg[èe]n(?:cia|t)/i],
  ['recàrrec (ca)', /rec[àa]rrecs?\s+(?:d['’]\s?|per\s+(?:la\s+)?)urg[èe]ncia|%\s+d['’]urg[èe]ncia/i],
  ['inglés', /(?:emergency|urgent|urgency|rush|priority)\s+(?:call-?out\s+)?(?:supplement|surcharge|rate|fee|charge|premium)s?\b/i],
  ['inglés, al revés', /(?:supplement|surcharge|extra charge|fee)\s+for\s+(?:the\s+)?(?:emergenc|urgen|coming|leaving)/i],
  ['pagar por salir ya', /(?:por|per)\s+(?:salir|sortir)\s+(?:en\s+el|al)\s+moment/i],
  ['pieza de las reglas', /tarifa\.urgente|\burgente\s*:\s*['"]urge|COMISION_URG|urgenciasMes|\bcfg\.urge\b|\bURGE\b|\burge\s*:\s*\{/],
];
let ok = 0, mal = 0; const es = (c, t) => { if (c) ok++; else { mal++; console.log('  MAL ', t) } };
// la propia prueba: lo que tiene que cazar y lo que tiene que dejar pasar
const caza = s => NO.some(([, r]) => r.test(s));
for (const s of ['suplemento de urgencia de 30 €', 'el suplemento por salir en el momento', 'Tarifa de urgencia', 'tarifa urgente', 'recargo de urgencia', 'con el 40 % de urgencia', 'suplement d’urgència', "suplement d'urgència de 30 €", 'tarifa d’urgència', 'amb el 40 % d’urgència', 'recàrrec d’urgència',
  'emergency rate', 'Emergency supplement', '{s} emergency supplement', 'with the 40% emergency surcharge', 'the urgent call-out surcharge', 'a surcharge for coming straight away', 'tarifa:{recargo:.4,urgente:\'urge\'}', 'K.urgenciasMes(S,cfg,mes)', 'per sortir al moment']) es(caza(s), 'autoprueba: tendría que cazar «' + s + '»');
for (const s of ['Pedir cita urgente', 'Fontaneros de urgencia en Barcelona', 'Contrata el servicio urgente', 'Emergency call-out', 'For emergencies, no call-out charge.', 'En las urgencias, sin desplazamiento.', 'Demanar cita urgent', 'recargo de noche o festivo', 'recàrrec de nit', 'night surcharge', 'Urgent plumbing', 'tarifa normal, urgente o con cita'])
  es(!caza(s), 'autoprueba: tendría que dejar pasar «' + s + '»');
let n = 0; const mira = f => { n++; const t = fs.readFileSync(f, 'utf8');
  t.split('\n').forEach((l, i) => NO.forEach(([que, r]) => { const m = l.match(r); if (m) es(false, path.relative(process.cwd(), f) + ':' + (i + 1) + ' · ' + que + ': «…' + l.slice(Math.max(0, m.index - 40), m.index + m[0].length + 40).trim() + '…»') })) };
const anda = p => { const s = fs.statSync(p); if (s.isFile()) return mira(p); for (const f of fs.readdirSync(p)) { const q = path.join(p, f), x = fs.statSync(q); if (x.isDirectory()) anda(q); else if (TEXTO.test(f)) mira(q) } };
for (const s of sitios) if (fs.existsSync(s)) anda(s);
es(n >= 20, 'se han leído pocos archivos (' + n + '): ¿están bien las carpetas?');
console.log((mal ? 'MAL' : 'BIEN') + ': ' + ok + ' comprobaciones pasan' + (mal ? ', ' + mal + ' fallan' : '') + ' · ' + n + ' archivos leídos, ninguno cobra por la prisa'.replace(mal ? /, .*/ : /$^/, ''));
process.exit(mal ? 1 : 0);
