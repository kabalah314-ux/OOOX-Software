/* ============================================================
   HOY HAY · las reglas del menú y los platos de hoy. El mismo archivo lo usan la web, la página del mando, el servidor y las pruebas.
   Va con js/mando-nucleo.js: se guarda en E.hoy y se quita solo a las 6 de la mañana, como todo lo del mando.
   Para qué día es (f) lo decide paraCuando(): hoy, si queda rato abierto; si no, el próximo día que se abre. Hay quien escribe el menú la noche antes, y panaderías a las 5.
   Cuándo se ve: el servidor (publico) solo conoce los días sueltos y las vacaciones; la web, que tiene el horario, decide el resto (visible): con el local cerrado ya no sale.

     E.hoy = {f:'2026-12-25', t:1798189200000,                          el día del local para el que es y cuándo se publicó
      menu:{precio:13.5, medio:null, hasta:'16:30', incluye:['pan','bebida','postre_o_cafe'], partes:{primeros:[P], segundos:[P], postres:[P]}},   o null
      platos:[P]}                                                       lo que se vende suelto: «hoy hay tarta de zanahoria»
     P = {i:'a1', o:'es', es:'Lentejas estofadas', ca:'Llenties estofades', en:'Lentil stew', precio:null, sup:null, al:null, c:'', fin:0}
       o    en qué idioma lo escribió el dueño: si falta otro idioma, sale ese        sup  lo que se paga de más dentro del menú
       al   null: nadie lo ha confirmado, y la web dice «pregunta al personal» · ['leche']: lo marcó el dueño · []: el dueño marcó «no lleva ninguno»
       c    si es un plato de la carta y al mismo precio, su id: entonces usa su foto, sus alérgenos y su botón de pedir    fin  1: se ha acabado
   Para publicar hace falta: algún plato, el nombre en catalán, el precio de cada plato suelto y el del menú.
   Cada precio llega con ok:1 solo si el dueño lo ha escrito o lo ha tocado. Sin esa marca no se publica (error «sin-mirar»): lo que lee una máquina, lo mira una persona.
   Quién puede: el dueño, publicar y quitar. El equipo, solo «se ha acabado».
   ============================================================ */
(function(g){
'use strict';
const K=()=>g.MandoNucleo,H=()=>g.Horario;
const PARTES=['primeros','segundos','postres'],INCLUYE=['pan','agua','bebida','vino','postre','cafe','postre_o_cafe'],IDI=['es','ca','en'];
const ALERGENOS=['gluten','crustáceos','huevo','pescado','cacahuetes','soja','leche','frutos de cáscara','apio','mostaza','sésamo','sulfitos','altramuces','moluscos'];
const TOPE={platos:24,letras:60,precio:[.1,200],sup:[.1,50],menu:[5,100],medio:[3,100],dias:30,saber:300},HASTA='16:30';
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{},lista=x=>Array.isArray(x)?x:[],nombre=s=>K().linea(typeof s==='string'?s:'').slice(0,TOPE.letras).trim();
/* un precio con dos decimales como mucho; null si no hay */
const cifra=x=>{if(x==null||x==='')return null;const n=Math.round(+x*100)/100;return Number.isFinite(n)?n:null},dentro=(x,[a,b])=>x>=a&&x<=b;
/* para comparar nombres: sin acentos, mayúsculas ni signos */
const clave=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/l·l/g,'ll').replace(/[^a-z0-9]+/g,' ').trim();
const nom=(p,l)=>p[l]||p[p.o]||p.es||p.ca||p.en||'';
const todos=h=>h?[...(h.menu?PARTES.flatMap(k=>h.menu.partes[k]):[]),...h.platos]:[];

/* deja lo que llega con la forma de arriba y nada más. Las marcas ok se quedan: las mira falta() y las quita entra() */
function ordena(h){h=obj(h);const vistos=new Set();let n=0;
 const plato=(x,suelto)=>{x=obj(x);let i=typeof x.i==='string'&&/^[a-z0-9]{1,8}$/.test(x.i)&&!vistos.has(x.i)?x.i:'';while(!i||vistos.has(i))i='p'+(++n);vistos.add(i);
  const al=Array.isArray(x.al)?ALERGENOS.filter(a=>x.al.includes(a)):null;
  return{i,o:IDI.includes(x.o)?x.o:'es',es:nombre(x.es),ca:nombre(x.ca),en:nombre(x.en),precio:suelto?cifra(x.precio):null,sup:suelto?null:cifra(x.sup),al,c:typeof x.c==='string'&&/^[a-z0-9][a-z0-9-]{0,59}$/.test(x.c)?x.c:'',fin:x.fin?1:0,ok:x.ok?1:0}};
 let menu=null;if(h.menu&&typeof h.menu==='object'){const m=obj(h.menu),p=obj(m.partes);let inc=INCLUYE.filter(k=>lista(m.incluye).includes(k));if(inc.includes('postre_o_cafe'))inc=inc.filter(k=>k!=='postre'&&k!=='cafe');
  menu={precio:cifra(m.precio),medio:cifra(m.medio),hasta:H().min(m.hasta)!=null?m.hasta.trim():HASTA,incluye:inc,partes:Object.fromEntries(PARTES.map(k=>[k,lista(p[k]).slice(0,99).map(x=>plato(x,false))])),ok:m.ok?1:0,okm:m.okm?1:0}}
 return{menu,platos:lista(h.platos).slice(0,99).map(x=>plato(x,true))}}

/* lo que falta para poder publicarlo, por orden: [{q, i, n}]. i: el plato («menu» si es del menú); n: su nombre. sinca: la web no está en catalán */
function falta(h,sinca){const L=[],di=(q,p)=>L.push({q,i:p?p.i:'menu',n:p?nom(p,p.o):''}),T=todos(h),malo=(x,ok,tope,p)=>{if(!dentro(x,tope))di('cifra',p);else if(!ok)di('sin-mirar',p)};
 if(h.menu){const m=h.menu;if(m.precio==null)di('precio');else malo(m.precio,m.ok,TOPE.menu);if(m.medio!=null)malo(m.medio,m.okm,TOPE.medio);if(!PARTES.some(k=>m.partes[k].length))di('sin-platos')}
 T.forEach(p=>{if(!p[p.o]){di('nombre',p);return}if(IDI.some(l=>p[l]&&K().mala(p[l])))di('enlace',p);if(!sinca&&!p.ca)di('catalan',p);
  if(p.sup!=null)malo(p.sup,p.ok,TOPE.sup,p);if(h.platos.includes(p)){if(p.precio==null)di('precio',p);else malo(p.precio,p.ok,TOPE.precio,p)}});
 if(!T.length&&!h.menu)L.push({q:'vacio',i:'',n:''});if(T.length>TOPE.platos)L.unshift({q:'muchos',i:'',n:''});return L}

/* lo que se guarda. o: {f, sinca, antes: lo que había puesto}. Lo que el equipo ya había marcado como acabado sigue acabado aunque el dueño corrija el nombre o lo escriba otra vez */
function entra(x,o){const h=ordena(x),no=falta(h,o.sinca)[0];if(no)return{error:no.q,i:no.i};const ya=o.antes&&o.antes.f===o.f?todos(o.antes):[];
 todos(h).forEach(p=>{delete p.ok;const v=ya.find(y=>y.i===p.i)||ya.find(y=>clave(nom(y,y.o))===clave(nom(p,p.o)));if(v)p.fin=v.fin});if(h.menu){delete h.menu.ok;delete h.menu.okm}return{hoy:Object.assign({f:o.f,t:0},h)}}
/* ¿es lo mismo que ya está puesto? La página repite el envío si se corta la red */
const igual=(a,b)=>{const s=h=>JSON.stringify([h.f,h.menu,h.platos],(k,v)=>k==='fin'?undefined:v);return s(a)===s(b)};
/* «se ha acabado». Devuelve el nombre, o '' si ese plato ya no está */
function acaba(h,i,on){const p=todos(h).find(x=>x.i===i);if(!p)return'';p.fin=on?1:0;return nom(p,p.o)}

/* para qué día se está escribiendo: hoy si aún queda rato abierto; si no, el próximo día que se abre, y '' si no se abre en una semana. N: con lo del mando puesto. En la muestra, siempre hoy */
function paraCuando(N,t){if(N.demo===true||!Object.values(N.horario||{}).some(r=>r&&r.length))return K().hoyLocal(t);const x=K().turno(N,t);
 if(H().tramos(N,x.f).some(([,b])=>b>x.min))return x.f;for(let k=1;k<=7;k++){const f=H().suma(x.f,k);if(H().tramos(N,f).length)return f}return''}
/* los minutos que lleva ese día del local, que acaba a las 6: la 1:00 son 1500 */
const minuto=(f,t)=>{const e=H().ahora(t);return e.min+(e.fecha>f?1440:0)},hora=s=>{const m=H().min(s);return m<360?m+1440:m};
/* lo que vale ahora, sin mirar el horario: nada si es de otro día, y el menú solo hasta su hora */
function vigente(h,t){if(!h||h.f!==K().dia(t)&&h.f!==K().hoyLocal(t))return null;const menu=h.menu&&minuto(h.f,t)<hora(h.menu.hasta)?h.menu:null;return menu||h.platos.length?{f:h.f,menu,platos:h.platos}:null}
/* lo que ve cualquiera: sin lo acabado ni lo que está agotado en la carta. fuera: los agotados */
function publico(h,t,fuera){const v=vigente(h,t);if(!v)return null;const hay=p=>!p.fin&&!(p.c&&(fuera||[]).includes(p.c)),
  da=p=>{const o={o:p.o};IDI.forEach(l=>{if(p[l])o[l]=p[l]});if(p.precio!=null)o.precio=p.precio;if(p.sup!=null)o.sup=p.sup;if(p.al)o.al=p.al;if(p.c)o.c=p.c;return o},l=x=>x.filter(hay).map(da);
 let m=null;if(v.menu){const partes=Object.fromEntries(PARTES.map(k=>[k,l(v.menu.partes[k])]));if(PARTES.some(k=>partes[k].length)){m={precio:v.menu.precio,hasta:v.menu.hasta,incluye:v.menu.incluye,partes};if(v.menu.medio!=null)m.medio=v.menu.medio}}
 const platos=l(v.platos);return m||platos.length?{f:v.f,menu:m,platos}:null}
/* lo que enseña la web: lo de arriba, si ese día todavía queda rato abierto. N: con lo del mando puesto. En la muestra no se mira el horario: se enseña a cualquier hora */
function visible(N,h,t){const v=vigente(h,t);if(!v||N.demo===true||!Object.values(N.horario||{}).some(r=>r&&r.length))return v;const x=K().turno(N,t),T=H().tramos(N,x.f);if(x.f!==v.f||!T.some(([,b])=>b>x.min))return null;
 /* si ese día se cierra antes (o el turno acaba antes), el menú es hasta entonces: «Hasta las 16:30» con el local cerrado a las 15:00, no */
 if(v.menu){const h=hora(v.menu.hasta),a=T.some(([a,b])=>a<h&&h<=b)?null:T.filter(([,b])=>b<=h).pop();if(a){const menu=x.min<a[1]?Object.assign({},v.menu,{hasta:H().hora(a[1])}):null;return menu||v.platos.length?Object.assign({},v,{menu}):null}}return v}

/* ---------- cómo se dice. tr: la traducción (js/idiomas.js); l: el idioma; eur: cómo se escribe un precio ---------- */
const minus=s=>/^\p{Lu}(\p{Ll}|\s|’|')/u.test(s)?s.charAt(0).toLowerCase()+s.slice(1):s,corta=(s,n)=>s.length<=n?s:s.slice(0,n-1).replace(/\s+\S*$/,'')+'…';
const cosas=(h,tr,l,eur)=>[...(h.menu?[tr('menú a {e}',{e:eur(h.menu.precio)})]:[]),...h.platos.map(p=>minus(nom(p,l)))];
/* «menú a 13,50 €, tarta de zanahoria y 2 más»: lo que quepa en esas letras y en ese número de cosas */
function resumen(h,tr,l,eur,letras,max){const C=cosas(h,tr,l,eur);for(let k=Math.min(C.length,max||3);k>0;k--){const x=C.slice(0,k),n=C.length-k,
  s=n?x.join(', ')+' '+tr('y {n} más',{n}):k===1?x[0]:x.slice(0,-1).join(', ')+' '+tr(/^(i|hi(?!e))/i.test(x[k-1])?'e':'y')+' '+x[k-1];if(s.length<=letras)return s}
 return C.length?corta(C[0],letras):''}

/* ---------- lo que se recuerda para otro día (solo lo ve quien entra en el mando): los últimos días publicados y los nombres ya confirmados, con su traducción ---------- */
const memoria=()=>({antes:[],platos:[]});
function aprende(m,h){const limpio=JSON.parse(JSON.stringify(h));todos(limpio).forEach(p=>{p.fin=0});const P=new Map((m.platos||[]).map(x=>[clave(nom(x,x.o)),x])),nuevos=[];
 todos(limpio).forEach(p=>{const k=clave(nom(p,p.o)),v=P.get(k)||{},x={o:p.o,es:p.es,ca:p.ca,en:p.en||v.en||'',f:h.f};P.delete(k);const e=p.precio!=null?[p.precio,h.f]:v.precio!=null?[v.precio,v.fp]:null,a=p.al?[p.al,h.f]:v.al?[v.al,v.fa]:null;if(e)[x.precio,x.fp]=e;if(a)[x.al,x.fa]=a;nuevos.push(x)});
 return{antes:[limpio,...(m.antes||[]).filter(x=>x.f!==h.f)].slice(0,TOPE.dias),platos:[...nuevos,...P.values()].slice(0,TOPE.saber)}}

g.Hoy={PARTES,INCLUYE,IDI,ALERGENOS,TOPE,HASTA,nombre,cifra,clave,nom,todos,ordena,falta,entra,igual,acaba,paraCuando,vigente,visible,publico,minus,resumen,memoria,aprende};
})(typeof globalThis!=='undefined'?globalThis:this);
