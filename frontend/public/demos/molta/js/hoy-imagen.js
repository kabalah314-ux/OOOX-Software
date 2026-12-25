/* ============================================================
   HOY HAY, LA IMAGEN · el cartel de hoy para WhatsApp e Instagram. Se dibuja en el móvil del dueño, con las letras y los colores del diseño de su web.
   Dos medidas: 'alta' 1080 × 1920 (Estados e historias: nada importante en los 250 px de arriba ni en los 340 de abajo, que los tapa la aplicación)
   y 'corta' 1080 × 1350 (publicación y chat). La letra baja hasta que cabe; si ni así, dos imágenes, y nunca más de dos.
   En catalán, con el castellano debajo si son seis platos o menos y cabe. Nunca lleva la lista de alérgenos: dice «pregúntanos».
   Con recargo en la terraza, cada precio lleva también el suyo, como en la carta. Nada escrito baja de 4,5 de contraste, sean los colores que sean los del local.
     HoyImagen.dibuja(hoy, {N, l:'ca', forma:'alta', ca:true, hoy:true}) → [canvas]     hoy: como lo ve el cliente (Hoy.publico). hoy:false si es para otro día
     HoyImagen.dice(l, frase, {…}) · fecha(l, '2026-12-25', true) · incluye(l, ['pan'])     las frases, en ese idioma (js/idiomas.js)
   ============================================================ */
(function(g){
'use strict';
const W=1080,M=96,MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'],COSA={pan:'pan',agua:'agua',bebida:'una bebida',vino:'vino',postre:'postre',cafe:'café',postre_o_cafe:'postre o café'},PARTE={primeros:'Primeros',segundos:'Segundos',postres:'Postres'};
const dice=(l,s,v)=>{const x=l==='es'?s:(g.Idioma.FRASES[s]||[])[l==='ca'?0:1]||s;return v?x.replace(/\{(\w+)\}/g,(m,k)=>v[k]==null?m:v[k]):x};
const dia=(l,f)=>dice(l,g.Horario.DIAS[g.Horario.diaDe(f)]),fecha=(l,f,hoy)=>{const d=dice(l,'{d} {n} {demes}',{d:dia(l,f),n:+f.slice(8),demes:dice(l,'de '+MESES[+f.slice(5,7)-1])});return hoy===false?d:dice(l,'hoy, {d}',{d})};
const incluye=(l,q)=>{const a=q.map(k=>dice(l,COSA[k]));return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' '+dice(l,'y')+' '+a[a.length-1]};
const eur=(l,n)=>l==='en'?'€'+n.toFixed(2):n.toFixed(2).replace('.',',')+' €';

/* ---------- el aspecto: los colores y las letras del diseño de ese local ---------- */
/* fam: letra de leer · tit: la de los titulares · pt: su grosor · may: si los titulares van en minúsculas */
const MODELO={disco:{pt:700,p:500},plato:{pt:800,p:600},rotulo:{pt:800,p:500},mitad:{pt:700,p:500,normal:true}},listos={};
async function tema(N){const m=MODELO[(N.diseno||{}).modelo]?N.diseno.modelo:'disco';const guardado=m+JSON.stringify(N.color||{});if(listos[guardado])return listos[guardado];const cs=getComputedStyle(document.documentElement),t={};['bg','ink','accent','accent-ink','field','field-ink','field-surface','field-muted','font'].forEach(k=>{t[k]=cs.getPropertyValue('--'+k).trim()});
 /* la hoja del modelo no se cuelga de la página, que cambiaría el mando: se lee y se sacan de ella los colores y las letras, que van dentro */
 if(m!=='disco'){const css=await (await fetch('css/modelo-'+m+'.css')).text(),raiz=(css.match(/:root\{([^}]*)\}/)||[])[1]||'';for(const x of raiz.matchAll(/--([\w-]+):\s*([^;]+)/g))t[x[1]]=x[2].trim();const q=/^\.field[^{]*\{([^}]*)\}/m.exec(css);t.acentoCampo=q&&(/--accent:\s*(#\w+)/.exec(q[1])||[])[1];
  for(const c of css.matchAll(/@font-face\{font-family:"([^"]+)";src:(url\(data:[^)]+\))[^}]*font-weight:([\d ]+)/g)){const f=new FontFace(c[1],c[2],{weight:c[3].trim()});await f.load();document.fonts.add(f)}}
 Object.entries(N.color||{}).forEach(([k,v])=>{t[k]=v});const C=MODELO[m],fam=t.font||'sans-serif',tit=t.fd||fam;
 const o={m,fam,tit,...C,fondo:t.field,tinta:t['field-ink'],acento:t.accent,suave:t['field-muted'],otro:t['field-surface']};
 if(m==='plato')Object.assign(o,{banda:t.accent,bandaTinta:t['accent-ink']});if(m==='rotulo')Object.assign(o,{acento:t.acentoCampo||t['field-ink']});if(m==='mitad')Object.assign(o,{fondo:t.bg,tinta:t.ink,acento:t.ink,suave:t.muted||t.ink,otro:t.field});
 /* los colores propios de un local pueden no leerse unos sobre otros: entonces, negro o blanco */
 const bien=(k,f)=>{if(contraste(o[k],f)<4.5)o[k]=contraste('#000000',f)>contraste('#ffffff',f)?'#000000':'#ffffff'};bien('tinta',o.fondo);if(contraste(o.acento,o.fondo)<4.5)o.acento=o.tinta;if(contraste(o.suave,o.fondo)<4.5)o.suave=o.tinta;if(o.banda)bien('bandaTinta',o.banda);if(m==='mitad'){o.bandaTinta='#050f16';bien('bandaTinta',o.otro)}
 if(document.fonts)await Promise.all([`${C.pt} 96px ${tit}`,`${C.p} 60px ${fam}`,`400 40px ${fam}`].map(f=>document.fonts.load(f,'àçñ·€').catch(()=>{})));return listos[guardado]=o}

/* cuánto se distinguen dos colores (#rrggbb), de 1 a 21, como lo miden las normas de accesibilidad */
function contraste(a,b){const l=h=>{h=String(h).trim();if(/^#\w{3}$/.test(h))h='#'+[...h.slice(1)].map(x=>x+x).join('');const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4));return .2126*v[0]+.7152*v[1]+.0722*v[2]},x=l(a),y=l(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)}

/* ---------- medir y partir ---------- */
const letra=(x,peso,cuerpo,fam)=>{x.font=peso+' '+cuerpo+'px '+fam};
/* en dos líneas como mucho; una palabra que no cabe se corta */
function parte(x,s,max,tope){const pal=String(s).split(/\s+/).flatMap(w=>{const o=[];while(x.measureText(w).width>max&&w.length>1){let n=w.length-1;while(n>1&&x.measureText(w.slice(0,n)+'-').width>max)n--;o.push(w.slice(0,n)+'-');w=w.slice(n)}o.push(w);return o}),l=[''];
 pal.forEach(w=>{const u=l[l.length-1],y=u?u+' '+w:w;if(u&&x.measureText(y).width>max)l.push(w);else l[l.length-1]=y});if(tope&&l.length>tope){const r=l.slice(0,tope);let u=r[tope-1]+' '+l.slice(tope).join(' ');while(u.length>1&&x.measureText(u+'…').width>max)u=u.slice(0,-1).trimEnd();r[tope-1]=u+'…';return r}return l}
/* el mayor cuerpo con el que cabe en una línea */
function encaja(x,s,peso,fam,max,cuerpo,min){let c=cuerpo;letra(x,peso,c,fam);while(x.measureText(s).width>max&&c>min){c-=2;letra(x,peso,c,fam)}return c}

/* el precio en la terraza, si allí se cobra más. ter: el recargo en % */
const recargo=N=>parseFloat(/%/.test(((N.carta||{}).aqui||{}).terraza||'')?N.carta.aqui.terraza:0)||0,terraza=(l,ter,q)=>ter?dice(l,'En la terraza, {x}.',{x:q.filter(x=>x!=null).map(n=>eur(l,Math.round(Math.round(n*100)*(100+ter)/100)/100)).join(' / ')}):'';
/* las líneas del cartel: {h: título de parte} o {n, abajo, e: precio, sup} */
function filas(h,l,dos,ter){const o=[],d=(p,x)=>Object.assign({n:g.Hoy.nom(p,l),abajo:dos&&p.es&&g.Hoy.clave(p.es)!==g.Hoy.clave(p.ca)?p.es:'',ter:x.e?terraza(l,ter,[p.precio]):''},x);if(h.menu)g.Hoy.PARTES.forEach(k=>{const q=h.menu.partes[k];if(q.length){o.push({h:dice(l,PARTE[k])});q.forEach(p=>o.push(d(p,{sup:p.sup==null?'':'+'+eur(l,p.sup)})))}});if(h.menu&&h.platos.length)o.push({raya:1});h.platos.forEach(p=>o.push(d(p,{e:eur(l,p.precio)})));return o}
/* pinta las filas desde y con el cuerpo S; con seco solo mide. Devuelve dónde acaba; si algún nombre se quedaría a medias, un número enorme, para que se pruebe con letra más pequeña */
function lista(x,T,F,y,S,seco){const suelto=F.length<=2&&F.every(f=>f.e);let roto=0;F.forEach((f,i)=>{
  /* uno o dos platos: el nombre a todo lo ancho y el precio debajo, grande */
  if(suelto){letra(x,T.p,S,T.fam);const L=parte(x,f.n,W-2*M,3);if(L[L.length-1].endsWith('…'))roto=1;if(i)y+=S*.62;if(!seco){x.textAlign='left';x.fillStyle=T.tinta;L.forEach((t,k)=>x.fillText(t,M,y+S*.86+k*S))}y+=L.length*S;
   if(f.abajo){const c=Math.max(30,S*.36);letra(x,400,c,T.fam);if(!seco){x.fillStyle=T.suave;x.fillText(parte(x,f.abajo,W-2*M,1)[0],M,y+c*1.05)}y+=c*1.5}const c=S*1.12;letra(x,T.pt,c,T.fam);if(!seco){x.fillStyle=T.acento;x.fillText(f.e,M,y+c*.98)}y+=c*1.12;if(f.ter){const k=Math.max(30,S*.36);letra(x,400,k,T.fam);if(!seco){x.fillStyle=T.suave;x.fillText(f.ter,M,y+k*1.05)}y+=k*1.4}return}if(f.raya){y+=S*.34;if(!seco){x.fillStyle=T.tinta;x.globalAlpha=.28;x.fillRect(M,y,W-2*M,4);x.globalAlpha=1}y+=S*.3;return}
  if(f.h){y+=i?S*.42:0;const c=Math.max(30,S*.56);letra(x,400,c,T.fam);if(!seco){x.fillStyle=T.suave;x.textAlign='left';x.fillText(f.h,M,y+c*.86)}y+=c*1.3;return}
  const e=f.e||f.sup||'',ce=f.e?S*1.02:Math.max(28,S*.62);let ancho=0;if(e){letra(x,f.e?T.pt:T.p,ce,T.fam);ancho=x.measureText(e).width+S*.5}const cter=Math.max(20,S*.46);if(f.ter){letra(x,400,cter,T.fam);ancho=Math.max(ancho,x.measureText(f.ter).width+S*.5)}letra(x,T.p,S,T.fam);const L=parte(x,f.n,W-2*M-ancho,2);if(L[1]&&L[1].endsWith('…'))roto=1;
  if(!seco){x.textAlign='left';x.fillStyle=T.tinta;L.forEach((t,k)=>x.fillText(t,M,y+S*.86+k*S*1.06));if(e){letra(x,f.e?T.pt:T.p,ce,T.fam);x.textAlign='right';x.fillStyle=T.acento;x.fillText(e,W-M,y+S*.86);if(f.ter){letra(x,400,cter,T.fam);x.fillStyle=T.suave;x.fillText(f.ter,W-M,y+S*.92+cter*1.12)}x.textAlign='left'}}const bajo=y+(f.ter?S*.98+cter*1.35:0);y+=S*.98+(L.length-1)*S*1.06;
  if(f.abajo){const c=Math.max(28,S*.5);letra(x,400,c,T.fam);const A=parte(x,f.abajo,W-2*M-ancho,1);if(!seco){x.fillStyle=T.suave;x.fillText(A[0],M,y+c*1.02)}y+=c*1.3}y=Math.max(y,bajo)+S*.3});return seco&&roto?1e5:y}

/* el adorno de cada diseño: un disco, el plato con su banda, el rótulo o la mitad */
function fondo(x,T,H,alta,corte){x.fillStyle=T.fondo;x.fillRect(0,0,W,H);const disco=(a,b,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(a,b,r,0,7);x.fill()};
 if(T.m==='disco'){const a=W-70,b=alta?190:60,r=alta?400:330;disco(a,b,r,T.otro);disco(a,b,r*.62,T.acento);disco(a,b,r*.16,T.fondo)}
 if(T.m==='plato'){x.fillStyle=T.banda;x.fillRect(0,0,W,corte);const r=alta?236:190,b=corte-r*.6;x.save();x.beginPath();x.rect(0,0,W,corte);x.clip();disco(W-20,b,r,'#fff');disco(W-20,b,r*.68,T.otro);x.restore()}
 if(T.m==='mitad'){x.fillStyle=T.otro;x.beginPath();const r=48;x.moveTo(0,0);x.lineTo(W,0);x.lineTo(W,corte-r);x.quadraticCurveTo(W,corte,W-r,corte);x.lineTo(0,corte);x.fill()}}

/* una imagen con esas filas. Si la lista no cabe con buena letra, la cabecera se encoge: e es cuánto */
function cartel(h,F,o,T){let mejor=null;for(const e of [1,.82,.66]){const c=pinta(h,F,o,T,e);if(!mejor||c.cabe&&(!mejor.cabe||c.cuerpo>mejor.cuerpo))mejor=c;if(c.cabe&&c.cuerpo>=50)break}return mejor}
function pinta(h,F,o,T,e){const alta=o.forma==='alta',H=alta?1920:1350,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),N=o.N,l=o.l,may=s=>T.normal?s:s.toLowerCase(),arriba=alta?262:92,abajo=alta?H-350:H-84;x.textBaseline='alphabetic';
 const Dn=T.m==='disco'?W-2*M-(alta?300:250):W-2*M,TC=T.bandaTinta?{tinta:T.bandaTinta,acento:T.bandaTinta,suave:T.bandaTinta}:T,ter=recargo(N);
 /* la cabecera: el nombre, la fecha y, debajo, lo que se anuncia */
 const pasa=seco=>{let y=arriba;const di=(s,peso,cu,fam,col,al)=>{letra(x,peso,cu,fam);if(!seco){x.fillStyle=col;x.textAlign=al||'left';x.fillText(s,al==='right'?W-M:M,y)}};
  const cn=encaja(x,may(N.nombre),T.pt,T.tit,T.m==='rotulo'?W-2*M:Dn,T.m==='rotulo'?(e<1?120*e+30:alta?250:200):86,40);y+=cn*.76;di(may(N.nombre),T.pt,cn,T.tit,TC.tinta);y+=Math.max(52,cn*.34);const f=fecha(l,h.f,o.hoy),cf=encaja(x,f,400,T.fam,T.m==='plato'?W-2*M-200:Dn,40,28);di(f,400,cf,T.fam,T.m==='disco'?T.suave:TC.tinta);
  if(h.menu){const p=eur(l,h.menu.precio),t=may(dice(l,'Menú del día'));y+=(alta?64:46)*e;const cp=(alta?196:158)*e;const ct=encaja(x,t,T.pt,T.tit,W-2*M,(alta?92:78)*e,40);y+=ct*.86;di(t,T.pt,ct,T.tit,TC.tinta);y+=cp*.9;di(p,T.pt,cp,T.fam,TC.acento);   // el precio, con la letra de leer: la Bodoni de «mitad» se rompe a este tamaño
   letra(x,400,38,T.fam);[h.menu.incluye.length?dice(l,'Incluye {x}.',{x:incluye(l,h.menu.incluye)}):'',h.menu.medio!=null?dice(l,'Medio menú, {e}.',{e:eur(l,h.menu.medio)}):'',terraza(l,ter,[h.menu.precio,h.menu.medio])].filter(Boolean).flatMap(s=>parte(x,s,T.m==='plato'?W-2*M-150:W-2*M,2)).forEach((s,k)=>{y+=k?46:58;di(s,400,38,T.fam,TC.tinta)})}
  else{const t=may(o.hoy===false?dia(l,h.f):dice(l,'hoy hay'));y+=(alta?64:50)*e;const ct=encaja(x,t,T.pt,T.tit,T.m==='plato'?W-2*M-160:W-2*M,(alta?178:150)*e,60);y+=ct*.8;di(t,T.pt,ct,T.tit,TC.acento)}
  return y};
 const cab=pasa(true),corte=cab+(alta?64:46);fondo(x,T,H,alta,corte);pasa(false);
 /* el pie: alergias, dirección y web, pegado abajo */
 const L=N.lugar||{},web=String(N.web||'').replace(/^https?:\/\//,'').replace(/\/+$/,''),pie=[dice(l,'¿Alergias? Pregúntanos.'),[L.calle,web].filter(Boolean).join(' · ')].filter(Boolean);let py=abajo-(pie.length-1)*48;
 const y0=corte+(alta?58:44),libre=py-44-(alta?30:22)-y0;
 const n=F.filter(f=>f.n).length,min=o.min||40;let S=n<=1?150:n<=2?124:n<=4?96:84;while(S>min&&lista(x,T,F,0,S,true)>libre)S-=S>44?4:2;const alto=lista(x,T,F,0,S,true),cabe=alto<=libre;
 lista(x,T,F,y0+Math.max(0,Math.min((libre-alto)*.18,70)),S,false);x.textAlign='left';pie.forEach((s,k)=>{const cu=encaja(x,s,k?400:T.p,T.fam,W-2*M,36,22);letra(x,k?400:T.p,cu,T.fam);x.fillStyle=k?T.suave:T.tinta;x.fillText(s,M,py+k*48)});c.cabe=cabe;c.cuerpo=S;return c}

async function dibuja(h,o){if(!h)throw new Error('no hay nada que dibujar');const T=await tema(o.N),n=g.Hoy.todos({menu:h.menu,platos:h.platos}).length,dos=o.ca&&o.l==='ca'&&n<=6,ter=recargo(o.N),F=filas(h,o.l,dos,ter);for(const f of dos?[F,filas(h,o.l,false,ter)]:[F]){const una=cartel(h,f,o,T);if(una.cabe)return[una]}   // mejor una imagen sin el castellano que dos
 /* no cabe: el menú en una y lo suelto en otra; si no hay las dos cosas, por donde cambia de parte más cerca de la mitad */
 const P=q=>filas(q,o.l,dos,ter),op={...o,min:24};if(h.menu&&h.platos.length)return[cartel({...h,platos:[]},P({...h,platos:[]}),op,T),cartel({...h,menu:null},P({...h,menu:null}),op,T)];
 let k=Math.ceil(F.length/2);if(h.menu){const t=F.map((f,i)=>f.h&&i?i:0).filter(Boolean);if(t.length)k=t.reduce((a,b)=>Math.abs(b-F.length/2)<Math.abs(a-F.length/2)?b:a)}return[cartel(h,F.slice(0,k),op,T),cartel(h,F.slice(k),op,T)]}
g.HoyImagen={dibuja,tema,contraste,dice,fecha,incluye};
})(typeof globalThis!=='undefined'?globalThis:this);
