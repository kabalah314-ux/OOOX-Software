// La web en un iPhone simulado, con el Safari de Apple y el dedo con el que Apple prueba sus apps (XCUITest): toca la pantalla desde el sistema, como una persona.
// El robot de Safari (safaridriver) no vale para esto: tras un arrastre, a la página no le llega que el dedo se ha levantado (visto el 24-12-2026).
// Solo corre en un Mac con Xcode y el simulador encendido; en GitHub, con una máquina macos (.github/workflows/iphone-molta.yml del repositorio público, que no gasta minutos).
//   node iphone.mjs <carpeta de la web> --aparato <id del simulador> [--salida carpeta] [--modelo plato]
//   con --temblor solo mira si los botones contestan cuando el dedo se mueve un poco al tocar, como el de una persona, y lo compara con una página lisa
import { spawn, execFileSync } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ar = n => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : '' }, SITIO = path.resolve(process.argv[2]), APARATO = ar('aparato') || 'booted', SALIDA = path.resolve(ar('salida') || 'iphone'); fs.mkdirSync(SALIDA, { recursive: true });
const espera = ms => new Promise(r => setTimeout(r, ms)), XC = path.join(path.dirname(fileURLToPath(import.meta.url)), 'iphone'), WEB = 'http://localhost:8099/';

/* ---------- el servidor: la web, los recados para la página (__js) y las órdenes para el dedo (__orden) ---------- */
const TIPOS = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', woff2: 'font/woff2' };
const OIDO = "<script>top===self&&(async()=>{const H={};{let u=performance.now();window.__parada=0;const f=t=>{if(!document.hidden)__parada=Math.max(__parada,t-u);u=t;requestAnimationFrame(f)};requestAnimationFrame(f)}for(;;)try{const r=await fetch('/__js');if(r.status!==200)continue;const{id,c,a}=await r.json();let o=H[id];if(!o)try{o={v:await(0,eval)('('+c+')')(...a)}}catch(e){o={e:String(e)}}H[id]=o;await fetch('/__js?id='+id,{method:'POST',body:JSON.stringify(o)})}catch(e){await new Promise(r=>setTimeout(r,300))}})()</script>";
/* una cola: lo que se mete espera a que alguien lo pida, y quien pide espera a que haya algo (20 s como mucho) */
const cola = () => {
  const C = [], E = [], quita = r => { const i = E.indexOf(r); if (i >= 0) E.splice(i, 1) };
  const da = () => { while (C.length && E.length) { const r = E.shift(); if (r.destroyed || r.writableEnded) continue; r.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); r.end(JSON.stringify(C.shift())) } };
  return { mete: x => { C.push(x); da() }, pide: r => { E.push(r); setTimeout(() => { if (r.destroyed || r.writableEnded) return; quita(r); r.writeHead(204); r.end() }, 20000); r.on('close', () => quita(r)); da() } };
};
const recados = cola(), ordenes = cola(), espJS = new Map(); let nJ = 0, hecho = null;
http.createServer((q, r) => {
  const u = new URL(q.url, WEB);
  if (u.pathname === '/__js') { if (q.method !== 'POST') return recados.pide(r); let b = ''; q.on('data', d => b += d); q.on('end', () => { const f = espJS.get(+u.searchParams.get('id')); r.end('{}'); if (f) f(JSON.parse(b)) }); return }
  if (u.pathname === '/__lisa') { r.setHeader('content-type', TIPOS.html); return r.end('<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><head>' + OIDO + '</head><body style="height:100vh;margin:0"><button id=b style="position:fixed;left:60px;top:300px;width:220px;height:56px">Toca</button>') }
  if (u.pathname === '/__orden') return ordenes.pide(r);
  if (u.pathname === '/__hecho') { r.setHeader('content-type', 'application/json'); r.end('{}'); const f = hecho; hecho = null; if (f) f(Object.fromEntries(u.searchParams)); return }
  let f = path.join(SITIO, decodeURIComponent(u.pathname)); if (u.pathname.endsWith('/')) f = path.join(f, 'index.html'); else if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';
  if (!f.startsWith(SITIO) || !fs.existsSync(f)) { r.writeHead(404); return r.end() }
  let c = fs.readFileSync(f); if (f.endsWith('.html')) c = c.toString().replace('</head>', () => OIDO + '</head>'); r.writeHead(200, { 'content-type': TIPOS[f.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(c);
}).listen(8099);
const conTope = (p, ms, que) => { let t; return Promise.race([p, new Promise((_, n) => { t = setTimeout(() => n(new Error(que)), ms) })]).finally(() => clearTimeout(t)) };
/* si en 9 s no hay respuesta (una conexión que Safari cerró a medias se traga el recado) se repite; la página no lo hace dos veces */
const js = async (f, ...a) => { const id = ++nJ, m = { id, c: f, a }; let vez; const r = await conTope(new Promise(s => { espJS.set(id, s); recados.mete(m); vez = setInterval(() => recados.mete(m), 9000) }), 40000, 'la página no contesta').finally(() => clearInterval(vez)); espJS.delete(id); if (r.e) throw new Error(r.e); return r.v };
const manda = (o, ms = 60000) => conTope(new Promise(s => { hecho = s; ordenes.mete(o) }), ms, 'el dedo no contesta');

/* ---------- las manos ---------- */
let ARRIBA = 0;   // lo que ocupan la hora y la barra de Safari por encima de la página: se mide con un toque
const foto = n => { try { execFileSync('xcrun', ['simctl', 'io', APARATO, 'screenshot', '--type=jpeg', path.join(SALIDA, n + '.jpg')], { stdio: 'ignore' }) } catch (e) { } };
const dedo = (x0, y0, x1, y1, ms = 160) => manda({ t: 'arrastra', x0, y0: y0 + ARRIBA, x1, y1: y1 + ARRIBA, v: Math.round(Math.hypot(x1 - x0, y1 - y0) / ms * 1000) });
/* dónde está algo en la pantalla: [x, y, alto visible, su borde de abajo]. En iOS 26, con el teclado, Safari cuenta lo que ha subido la página dos veces.
   Un selector, o [1, selector] para lo que está dentro de la carta */
const donde = s => js("(m,q)=>{const C=document.querySelector('#cartaF'),e=(m?C.contentDocument:document).querySelector(q),r=e.getBoundingClientRect(),f=m?C.getBoundingClientRect():{left:0,top:0},V=visualViewport,s=scrollY&&Math.abs(V.offsetTop-scrollY)<3?0:V.offsetTop;return[f.left+r.left+r.width/2-V.offsetLeft,f.top+r.top+r.height/2-s,V.height,f.top+r.bottom-s]}", ...(Array.isArray(s) ? s : [0, s]));
const toque = async (s, tiembla) => {   // tiembla: el dedo se mueve 4 px mientras toca, como el de cualquiera (con el dedo quieto se escapó un fallo hasta el 25-12-2026)
  let b; for (let i = 0; i < 12; i++) { b = await donde(s); if (b[1] > 0 && b[1] < b[2]) break; await espera(400) }   // al cerrarse el teclado, la pantalla tarda un poco en volver
  if (b[1] < 0 || b[1] > b[2]) throw new Error(s + ' no está a la vista (y ' + Math.round(b[1]) + ' de ' + Math.round(b[2]) + ')'); await manda(tiembla ? { t: 'arrastra', x0: b[0], y0: b[1] + ARRIBA, x1: b[0] + 2, y1: b[1] + ARRIBA + 4, v: 120 } : { t: 'toca', x0: b[0], y0: b[1] + ARRIBA });
};
const suelta = () => js("()=>{const a=document.activeElement;if(a&&a.tagName==='IFRAME')a.contentDocument.activeElement.blur();a.blur()}");
/* escribe con el teclado de la pantalla y comprueba que el campo se ve mientras tanto */
const escribe = async (s, texto, n) => { const h = await manda({ t: 'escribe', texto }); if (h.mal) { foto(n); throw new Error(h.mal) } foto(n); const b = await donde(s); if (b[1] < 0 || b[3] > b[2] + 1) await suelta(), await espera(900); if (b[1] < 0 || b[3] > b[2] + 1) throw new Error('el teclado tapa ' + s + ': acaba en ' + Math.round(b[3]) + ' y solo se ven ' + Math.round(b[2])) };
const est = () => js("async()=>{let e;for(let i=0;i<120;i++){await new Promise(r=>setTimeout(r,50));e=M.estado();if(e.modo==='quieto')return[e.panel,e.fase]}return['atascada en '+e.modo+' '+e.pos.toFixed(2),0]}");
const lista = () => js("async()=>{for(let i=0;i<200;i++){if(typeof M!=='undefined'&&M&&document.querySelector('#carta.lista'))return 1;await new Promise(r=>setTimeout(r,100))}throw new Error('la página no arranca')}");
const ve = async u => { await js("u=>{setTimeout(()=>location.href=u,60);return 1}", u); await espera(1500); await lista(); await espera(1500) };
const va = async (k, ms) => { await js("k=>{M.ir(k,{sinAnimar:true})}", k); await espera(ms) };
/* la pausa más larga de la página y en qué paso ha sido */
let peor = [0, '']; const mide = async n => { const t = await js("()=>Math.round(window.__parada||0)").catch(() => 0); if (t > peor[0]) peor = [t, n] };
let bien = 0; const mal = [], C = async (n, f) => { let r; try { r = await f() } catch (e) { r = e.message } await mide(n); if (r === true) { bien++; console.log('  bien  ' + n) } else { mal.push(n + ' → ' + (typeof r === 'string' ? r : JSON.stringify(r))); console.log('  MAL   ' + mal[mal.length - 1]); foto('MAL-' + n.replace(/[^\wáéíóúñ]+/gi, '-').slice(0, 60)) } };
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b) || JSON.stringify(a) + ' y tenía que ser ' + JSON.stringify(b);

/* ---------- empezar ---------- */
const xc = spawn('xcodebuild', ['test-without-building', '-project', path.join(XC, 'Dedo.xcodeproj'), '-scheme', 'Dedo', '-destination', 'id=' + APARATO, '-derivedDataPath', path.join(XC, 'build')], { stdio: ['ignore', 'pipe', 'pipe'] }); let regX = ''; for (const s of [xc.stdout, xc.stderr]) s.on('data', d => { regX += d }); xc.on('exit', c => console.log('el dedo ha terminado con ' + c));
const acaba = c => { fs.writeFileSync(path.join(SALIDA, 'dedo.log'), regX); xc.kill(); process.exit(c) };
const DONDE = "()=>new Promise(r=>addEventListener('touchstart',e=>{e.stopImmediatePropagation();e.preventDefault();const t=e.changedTouches[0];r([t.clientX,t.clientY])},{capture:true,once:true,passive:false}))";
try {
  /* recién encendido, Safari puede tardar un minuto en abrir la primera página: se insiste */
  for (let i = 1; ; i++) try { execFileSync('xcrun', ['simctl', 'openurl', APARATO, WEB]); await espera(3000); await lista(); break } catch (e) { if (i > 5) throw e; console.log('  Safari todavía no abre la página (' + i + ')') }
  await manda({ t: 'nada' }, 300000);   // Xcode tarda en instalar la prueba: se espera a que el dedo pida su primera orden
  const p = js(DONDE); await espera(500); await manda({ t: 'toca', x0: 200, y0: 400 }); const a = await p;
  ARRIBA = 400 - a[1]; console.log('  el dedo toca donde debe: x ' + a[0] + ', y ' + a[1] + '. La página empieza a ' + ARRIBA + ' px');
} catch (e) { console.log('no se puede empezar: ' + e.message + '\n' + regX.slice(-3000)); foto('sin-empezar'); acaba(2) }

/* ---------- el dedo que tiembla: nadie toca sin moverse nada ---------- */
if (process.argv.includes('--temblor')) {
  const VECES = 5, TIEMBLA = [[0, 0], [0, 2], [0, 4], [0, -4], [4, 0], [3, 3], [0, 8], [8, 0]], tabla = {}; let flojos = 0;
  const cuenta = async (n, s) => {
    await js("(m,q)=>{const d=m?document.querySelector('#cartaF').contentDocument:document;window.__n=0;d.querySelector(q).addEventListener('click',e=>{window.__n++;e.preventDefault();e.stopImmediatePropagation()},{capture:true})}", ...(Array.isArray(s) ? s : [0, s]));
    const b = await donde(s), f = tabla[n] = {}; for (const [dx, dy] of TIEMBLA) { await js("()=>{window.__n=0}"); for (let i = 0; i < VECES; i++) { if (dx || dy) await manda({ t: 'arrastra', x0: b[0], y0: b[1] + ARRIBA, x1: b[0] + dx, y1: b[1] + ARRIBA + dy, v: 120 }); else await manda({ t: 'toca', x0: b[0], y0: b[1] + ARRIBA }); await espera(450) } await espera(500); f[dx + ',' + dy] = await js("()=>window.__n") }
    console.log('  ' + n.padEnd(26) + Object.entries(f).map(([k, v]) => k + ': ' + v + '/' + VECES).join('   ')) };
  await js("()=>{setTimeout(()=>location.href='/__lisa',60);return 1}"); await espera(2500); await cuenta('página lisa', '#b');
  for (const m of ['disco', 'plato']) { await ve(WEB + '?lang=es&modelo=' + m); await va(1, 2500); await cuenta(m + ' · añadir al pedido', [1, '#addBtn']); await cuenta(m + ' · abrir el menú', '#navOpen'); await va(2, 1500); await cuenta(m + ' · hacerse la tarjeta', '#joinOpen') }
  const L = tabla['página lisa']; for (const n in tabla) for (const k in L) if (tabla[n][k] !== L[k]) { flojos++; console.log('  MAL   ' + n + ': con el dedo moviéndose ' + k + ' contesta ' + tabla[n][k] + ' veces de ' + VECES + '; una página lisa, ' + L[k]) }
  fs.writeFileSync(path.join(SALIDA, 'RESULTADO-temblor.json'), JSON.stringify(tabla, null, 1)); console.log('temblor: ' + (flojos ? flojos + ' casos en que el botón no contesta' : 'todos los botones contestan')); await manda({ t: 'fin' }).catch(() => { }); acaba(flojos ? 1 : 0);
}

for (const m of ar('modelo') ? [ar('modelo')] : ['disco', 'plato', 'rotulo', 'mitad']) {
  await ve(WEB + '?lang=es&modelo=' + m); if (bien + mal.length === 0) { await manda({ t: 'arrastra', x0: 200, y0: 560, x1: 200, y1: 300, v: 900 }); await espera(2500); await js("()=>{M.ir(0,{sinAnimar:true})}"); await espera(400);   // el consejo que Safari enseña la primera vez se come el primer gesto
    /* un iPhone recién encendido tarda en sacar el teclado la primera vez, sea la web que sea: se le hace sacar antes, con un campo vacío, y se apunta cuánto */
    await js("()=>{const i=document.createElement('input');i.id='__cal';i.style.cssText='position:fixed;left:20px;top:80px;width:200px;height:60px;z-index:99999;font-size:20px';document.body.append(i);__parada=0}"); await toque('#__cal'); await espera(6000); await js("()=>{const i=document.querySelector('#__cal');i.blur();i.remove()}"); await espera(1500);
    console.log('  el primer teclado del simulador, en un campo vacío, para la página ' + await js("()=>{const t=Math.round(__parada);__parada=0;return t}") + ' ms') } peor = [0, ''];
  const { w, h, dir, agente } = await js("()=>{window.__e=[];addEventListener('error',e=>__e.push(e.message));return{w:innerWidth,h:innerHeight,dir:!!LOCAL.cfg.directa,agente:navigator.userAgent}}"), n = m + ' · ', x = w / 2, sube = ms => dedo(x, h * .72, x, h * .28, ms), baja = ms => dedo(x, h * .3, x, h * .74, ms); if (bien + mal.length === 0) console.log('  pantalla útil ' + w + '×' + h + ' · ' + agente);
  foto(m + '-1-portada');
  await C(n + 'con el dedo, de arriba abajo y vuelta', async () => { const v = []; let uno = ''; if (!dir) { await sube(); uno = (await est()).join(' fase '); await espera(300); foto(m + '-2-bienvenida') } for (let k = 1; k <= 4; k++) { await sube(); v.push((await est())[0]); await espera(700); foto(m + '-' + (k + 2)) } for (let k = 0; k < 4; k++) { await baja(); v.push((await est())[0]); await espera(250) } const r = igual(v, [1, 2, 3, 4, 3, 2, 1, 0]); return r === true || (uno && 'tras el primer gesto, panel ' + uno + '; después, ') + r });
  await C(n + 'despacio y corto vuelve a su sitio', async () => { await va(2, 400); await dedo(x, h * .55, x, h * .49, 700); return igual((await est())[0], 2) });
  await C(n + 'tres tirones cortos y rápidos, uno por sección', async () => { await va(1, 400); for (let k = 0; k < 3; k++) await dedo(x, h * .6, x, h * .42, 70); return igual((await est())[0], 4) });
  await C(n + 'de lado sobre la carta cambia de plato y no de sección', async () => { await va(1, 1500); const d = () => js("()=>document.querySelector('#cartaF').contentDocument.querySelector('#dName').textContent"), a = await d(); await dedo(w * .8, h * .3, w * .2, h * .3, 180); await espera(1500); const b = await d(); return a !== b && (await est())[0] === 1 || a + ' → ' + b });
  await C(n + 'la página no se mueve por detrás ni deja huecos', async () => igual(await js("()=>[scrollX,scrollY,document.querySelector('main').scrollTop,Math.round(document.querySelector('main').getBoundingClientRect().height-innerHeight)]"), [0, 0, 0, 0]));
  await C(n + 'menú: abrir y elegir visita', async () => { await toque('#navOpen', 1); await espera(700); await toque('#navsheet a[data-go="visita"]'); return igual((await est())[0], 3) });
  await C(n + 'añadir un plato, escribir el nombre con el teclado y ver el pedido', async () => {
    await va(1, 1200); await toque([1, '#addBtn'], 1); await espera(1500); await toque('#cartPill'); await espera(1000); await toque([1, '#nameIn']); await espera(1200); await escribe([1, '#nameIn'], 'Prueba', m + '-teclado');
    const s = await js("()=>{const i=document.querySelector('#cartaF').contentDocument.querySelector('#nameIn'),r=[i.value,+visualViewport.scale.toFixed(2)];i.blur();return r}"); await espera(900); if (s[0] !== 'Prueba' || s[1] !== 1) return 'el teclado deja «' + s[0] + '» y la página ampliada a ' + s[1];
    await toque([1, '#send']); await espera(1200); foto(m + '-pedido'); const t = await js("()=>document.querySelector('#cartaF').contentDocument.querySelector('#thanks').innerText"); await toque([1, '#back']); await espera(600); return /Soy Prueba/.test(t) && /Total/.test(t) || 'el pedido dice: ' + t.slice(0, 120) });
  await C(n + 'después del teclado, todo vuelve a su sitio y se sigue navegando', async () => { const p = await js("()=>[scrollY,Math.round(document.querySelector('main').getBoundingClientRect().top)]"); await sube(); return igual([p, (await est())[0]], [[0, 0], 2]) });
  await C(n + 'la tarjeta: alta con el teclado', async () => {
    await va(2, 900); await toque('#joinOpen', 1); await espera(1200); for (const [q, t] of [['#nm', 'Prueba'], ['#tel', '612345678']]) { if (q !== '#nm') { await toque(q); await espera(1200) } await escribe(q, t, m + '-tarjeta-teclado-' + q.slice(1)); await js("()=>{document.activeElement.blur()}"); await espera(900) }
    await toque('#ok'); await espera(300); await toque('#getCode'); await espera(2800); foto(m + '-tarjeta'); return igual(await js("()=>{const r=[document.querySelector('#mName').textContent,user&&user.count,scrollY];localStorage.clear();return r}"), ['Prueba', 1, 0]) });
  await C(n + 'la página no se queda parada nunca', async () => { console.log('        la pausa más larga: ' + peor[0] + ' ms, en «' + peor[1].slice(n.length) + '»'); return peor[0] < 3000 || 'ha estado parada ' + peor[0] + ' ms en «' + peor[1].slice(n.length) + '»' });
  await C(n + 'sin errores ni permisos raros', async () => { const a = await manda({ t: 'aviso' }); return a.aviso ? 'el iPhone pregunta: ' + a.aviso : igual((await js("()=>window.__e||[]")).filter(x => !/ResizeObserver loop/.test(x)), []) });
}
const fin = `iPhone: ${bien} bien, ${mal.length} mal`; console.log('\n' + fin); fs.writeFileSync(path.join(SALIDA, 'RESULTADO-iphone.md'), '# ' + fin + '\n\n' + (mal.length ? mal.map(x => '- ' + x).join('\n') : 'Sin fallos.') + '\n');
await manda({ t: 'fin' }).catch(() => { }); acaba(mal.length ? 1 : 0);
