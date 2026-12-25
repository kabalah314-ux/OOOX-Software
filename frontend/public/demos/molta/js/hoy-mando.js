/* ============================================================
   HOY HAY, EN EL MANDO · las pantallas con las que el dueño publica el menú o los platos de hoy desde su móvil. Se carga en mando.html antes de su
   programa, que coge de aquí las pantallas (V), los botones (X) y los avisos (FALLOS). Las reglas: js/hoy-nucleo.js y js/hoy-lector.js.

   Los tres caminos (escribir o pegar, repetir otro día y la foto de la pizarra) llegan a la misma pantalla, «Míralo antes de publicar»:
     - lo que escribe el dueño ya vale; cada precio leído de una foto hay que tocarlo, uno a uno: no hay «aceptar todos»
     - el catalán está siempre a la vista. Sale de la carta, de lo que se puso otro día o de js/platos.js; lo que no está, lo propone la IA
     - los alérgenos los marca el dueño, y salen todos sin marcar
   Si la IA falla por lo que sea, se escribe a mano con la foto delante. La foto se encoge en el móvil (así pierde también la ubicación) y no se guarda.
   LA FOTO ESTÁ APAGADA hasta que apruebe el examen con pizarras de verdad (pruebas/pizarras.mjs). Se enciende local a local, con pizarra:true en data/negocio.js.
   Para qué día es: hoy, si queda rato abierto; si no, el próximo día que se abre (Hoy.paraCuando). Se dice siempre arriba.
   Lo que está a medias se guarda en el móvil hasta el día siguiente, sin la foto: una llamada, o la propia cámara, pueden cerrar la página.
   ============================================================ */
(function(){
'use strict';
const H=window.Hoy,L=window.HoyLector,PART={primeros:'Primeros',segundos:'Segundos',postres:'Postres'},INC={pan:'Pan',agua:'Agua',bebida:'Bebida',vino:'Vino',postre:'Postre',cafe:'Café',postre_o_cafe:'Postre o café'};
/* B: lo que se está preparando, con la forma de E.hoy y unas marcas de pantalla · MEM: los días y los platos de antes · LI: las traducciones que ya se conocen */
let B=null,MEM=H.memoria(),MP=null,LI=null,texto='',foto='',turno=0,recien=false,IM=null,leido=false;
const es=(s,v)=>s.replace(/\{(\w+)\}/g,(m,k)=>v[k]),eur=n=>n.toFixed(2).replace('.',',')+' €',cifra=n=>n==null?'':n.toFixed(2).replace('.',','),KB=()=>'ooox_borrador_'+N.slug,KM=()=>'ooox_hoy_'+N.slug;
/* lo que hay publicado, de hoy o del próximo día que se abre */
const hayHoy=()=>E.hoy&&E.hoy.f>=K.dia(ahora())?E.hoy:null,resumen=h=>H.resumen(h,es,'es',eur,60,2),cuandoFue=f=>{const d=Math.round((Date.parse(K.dia(ahora()))-Date.parse(f))/864e5);return d<7?'el '+DIAS[Horario.diaDe(f)]:'el '+(+f.slice(8))+' de '+MES[+f.slice(5,7)-1]};
const sigue=f=>{for(let k=1;k<=7;k++){const g=Horario.suma(f,k);if(Horario.tramos(con(),g).length)return g}return''};
const paraDia=()=>B&&B.para&&B.para>K.turno(con(),ahora()).f?B.para:B&&B.via==='cambia'&&hayHoy()&&hayHoy().f===B.f?B.f:H.paraCuando(con(),ahora()),esHoy=f=>f===K.hoyLocal(ahora())||f===K.turno(con(),ahora()).f,cual=f=>(esHoy(f)?'hoy, ':f===Horario.suma(K.hoyLocal(ahora()),1)?'mañana, ':'el ')+DIAS[Horario.diaDe(f)]+' '+(+f.slice(8));
/* el borrador. Al tocar algo sin repintar, se le dice al mando que lo que se ve ya no es lo último que pintó */
const guarda=()=>{puesto='';ls.set(KB(),B||texto.trim()?JSON.stringify({d:K.dia(ahora()),B,texto}):'')},recupera=()=>{if(leido)return;leido=true;try{const b=JSON.parse(ls.get(KB())||'null');if(b&&b.d===K.dia(ahora())){if(b.B&&Array.isArray(b.B.platos))B=b.B;texto=String(b.texto||'')}}catch(e){}};
const id=()=>{const u=B?H.todos(B).map(p=>p.i):[];let i;do{i='h'+Math.random().toString(36).slice(2,8)}while(u.includes(i)||i.length<4);return i};
/* dentro de «hoy hay» se va de una pantalla a otra sin llenar el botón Atrás del móvil: Atrás vuelve siempre al principio, y lo que estaba a medias sigue ahí */
function a(v){mal='';if(vista==='ini'){va(v);return}vista=v;dato={};desde=performance.now()+350;pinta();scrollTo(0,0);titulo()}
const de=k=>H.todos(B).find(p=>p.i===k),deMenu=p=>B.menu&&H.PARTES.find(k=>B.menu.partes[k].includes(p));

/* ---------- el menú del día, solo si el local lo da ---------- */
const da=()=>K.daMenu(E,N),quita=h=>da()?h:Object.assign({},h,{menu:null});
/* lo leído que está esperando a que el dueño diga si da menú: {l, via} */
let espero=null;

/* ---------- lo que ya se sabe ---------- */
const memoria=()=>MP||(MP=(async()=>{if(U){const d=await pregunta({k:llave,ver:'hoy'},1);if(d.hoy)MEM=d.hoy;else MP=null}else{try{MEM=Object.assign(H.memoria(),JSON.parse(ls.get(KM())))}catch(e){}}if(vista==='hoy')pinta()})()),unRato=()=>Promise.race([memoria(),espera(2500)]);
const conoce=()=>{LI=L.listas(N,[...(B?H.todos(B).filter(p=>p.ca):[]),...MEM.platos])};
/* de una línea leída a un plato. ok: el precio lo ha escrito el dueño */
function plato(x,ok,idi){const s=L.busca(x.n,LI),o=s?s.o:L.idioma(x.n)||idi||'es',p={i:id(),o,es:'',ca:'',en:'',precio:x.p==null?null:x.p,sup:x.sup==null?null:x.sup,al:null,c:'',ok:ok?1:0,dud:x.dud?1:0,raro:x.raro?1:0,mira:x.mira?1:0};p[o]=x.n;if(s)sabido(p,s);return p}
function sabido(p,s){H.IDI.forEach(l=>{if(s[l])p[l]=s[l]});p.c=s.c||'';const f=K.dia(ahora());if(s.precio!=null&&s.fp<f){if(p.precio!=null&&p.precio!==s.precio)p.ant=[s.precio,s.fp];p.antes=s.precio}if(s.al&&s.fa<f)p.alAnt=[s.al,s.fa]}
/* a un plato suelto sin precio se le propone el de la carta o el del otro día. Hay que tocarlo, como los de la foto */
function propon(l){l.forEach(p=>{if(p.precio!=null)return;const d=p.c&&N.carta.productos.find(x=>x.id===p.c);p.precio=d?d.price[0]:p.antes==null?null:p.antes;p.ok=0})}
/* l: lo que devuelve el lector. via: 'texto' o 'foto' */
function prepara(l,via){if(l.menu&&!da()){espero={l,via};if(/^hoy(foto|txt)$/.test(vista))a('hoymenu');return}conoce();const ok=via==='texto',f=x=>plato(x,ok,l.idioma);B={via,f:'',era:hayHoy()?hayHoy().t:0,av:l.avisos||[],menu:null,platos:[]};
 if(l.menu)B.menu={precio:l.menu.precio,ok:ok?1:0,raro:l.menu.raro?1:0,medio:l.menu.medio==null?null:l.menu.medio,okm:ok||l.menu.medio==null?1:0,hasta:horaMenu(),incluye:l.menu.incluye,partes:{primeros:[],segundos:[],postres:[]}};if(l.menu)H.PARTES.forEach(k=>l.menu[k].forEach(x=>B.menu.partes[k].push(f(x))));l.platos.forEach(x=>B.platos.push(f(x)));
 propon(B.platos);guarda();if(/^hoy(foto|txt)$/.test(vista))a('hoyver');traduce(H.todos(B))}   // si entre medias ha vuelto al principio, le espera en «seguir con lo que estabas poniendo»
/* hasta qué hora sale el menú: las 16:30; si ya es tarde, hasta que se cierra */
function horaMenu(f){const x=K.turno(con(),ahora());f=f||H.paraCuando(con(),ahora());const a=f?Horario.tramos(con(),f):[];if(a.length&&a[0][0]>=990)return Horario.hora(a[a.length-1][1]);if(x.min<930||!esHoy(f)){const p=a.some(([d,b])=>d<990&&b>=990)?null:a.filter(([,b])=>b<=990).pop();return p?Horario.hora(p[1]):H.HASTA}const r=Horario.tramos(con(),x.f),fin=r.length?r[r.length-1][1]:0;return fin>x.min?Horario.hora(fin):'23:30'}
/* lo que no se sabe en catalán se le pregunta a la IA. Lo que tarde o falle, lo escribe el dueño */
async function traduce(l){if(!CA)return;const q=l.filter(p=>!p.ca&&p[p.o]);if(!q.length||!U)return;q.forEach(p=>{p.tr=1});q.forEach(refresca);pie();const b=B,r=await pizarra({nombres:q.map(p=>({o:p.o,t:p[p.o]}))});if(B!==b)return;
 q.forEach((p,k)=>{p.tr=0;const x=(r.nombres||[]).find(y=>y.n===k+1);if(!x||p.ca)return;H.IDI.forEach(i=>{if(i!==p.o&&!p[i]&&x[i])p[i]=x[i]});p.ia=1;if(x.rev)p.rev=1});if(r.error)B.sinia=1;guarda();q.forEach(refresca);pie()}

/* ---------- la foto ---------- */
/* su propia llamada, sin reintentos: con pregunta() (12 segundos y dos veces más) la misma foto se pagaría hasta tres veces */
async function pizarra(b){const c=new AbortController(),t=setTimeout(()=>c.abort(),50000);try{const r=await fetch(U+'/'+N.slug+'/pizarra',{method:'POST',headers:{'x-llave':llave},body:JSON.stringify(b),signal:c.signal});return await r.json()}catch(e){return{error:'red'}}finally{clearTimeout(t)}}
const abreFoto=f=>new Promise((si,no)=>{const r=new FileReader();r.onerror=no;r.onload=()=>{const i=new Image();i.onerror=no;i.onload=()=>si(i);i.src=r.result};r.readAsDataURL(f)});
function encoge(i){let lado=1600,q=.82,s='';for(let n=0;n<3;n++){const w=i.naturalWidth||i.width,h=i.naturalHeight||i.height,k=Math.min(1,lado/Math.max(w,h)),c=document.createElement('canvas'),x=c.getContext('2d');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);s=c.toDataURL('image/jpeg',q);if(s.length<=800000)break;lado=n?1000:1280;q=.7}return s}
const DICE={cupo:'Hoy ya has leído seis fotos. Escríbelo aquí.',nada:'No veo una pizarra en la foto. Hazla más cerca y de frente, o escríbelo.',abre:'No puedo abrir esa foto. Hazla con la cámara, o escríbelo.',ia:'Ahora no puedo leer la foto. Escríbelo aquí: con dos líneas basta.'};
async function lee(f){const yo=++turno,no=q=>{if(yo!==turno||vista!=='hoyfoto')return;a('hoytxt');mal=DICE[q]||DICE.ia;pinta()};foto='';a('hoyfoto');let d;try{d=encoge(await abreFoto(f))}catch(e){no('abre');return}if(yo!==turno)return;foto=d;pinta();
 const [r]=await Promise.all([pizarra({foto:d}),unRato()]);if(yo!==turno)return;if(!r.ok){no(r.error);return}if(!r.lectura||!r.lectura.pizarra){no('nada');return}prepara(r.lectura,'foto')}
/* en la muestra no hay servidor: se enseña con una pizarra dibujada, y su lectura es la que haría la IA */
const EJEMPLO={pizarra:true,idioma:'es',avisos:[],menu:{precio:13.5,incluye:['pan','bebida','postre_o_cafe'],primeros:[{n:'Lentejas estofadas'},{n:'Ensalada de tomate y burrata'}],segundos:[{n:'Merluza a la plancha'},{n:'Secreto ibérico a la brasa',sup:2}],postres:[]},platos:[{n:'Tarta de zanahoria',p:4.5},{n:'Croquetas de jamón',p:null}]};
function pizarraEjemplo(){const c=document.createElement('canvas'),x=c.getContext('2d'),W=c.width=900,Hh=c.height=1100,F='"Segoe Print","Bradley Hand","Chalkboard SE","Marker Felt","Comic Sans MS",cursive',L1=[['hoy hay',W/2,130,76,'#ffd97a','center'],['Menú del día   13’50',90,250,52,'#fff'],['1º   Lentejas estofadas',90,340,42,'#fff'],['Ensalada de tomate y burrata',172,404,42,'#fff'],['2º   Merluza a la plancha',90,492,42,'#fff'],['Secreto ibérico a la brasa  +2',172,556,42,'#fff'],['pan, bebida y postre o café',90,640,38,'#bfe3c4'],['Tarta de zanahoria',90,792,48,'#fff'],['4’50',W-90,792,48,'#ffd97a','right'],['Croquetas de jamón',90,876,48,'#fff'],['6',W-90,876,48,'#ffd97a','right']];
 x.fillStyle='#8a5a34';x.fillRect(0,0,W,Hh);x.fillStyle='#23302b';x.fillRect(34,34,W-68,Hh-68);for(let i=0;i<26;i++){x.fillStyle='rgba(255,255,255,'+(.012+i%4*.006)+')';x.beginPath();x.ellipse(80+(i*137)%740,90+(i*211)%900,90+i%5*26,18+i%3*9,i,0,7);x.fill()}
 L1.forEach(([t,u,v,s,k,al],i)=>{x.save();x.translate(u,v);x.rotate(((i*7)%5-2)*.004);x.font='400 '+s+'px '+F;x.textAlign=al||'left';x.fillStyle=k;x.globalAlpha=.93;const m=x.measureText(t).width,tope=al?400:W-180-(u-90);if(m>tope)x.scale(tope/m,1);x.fillText(t,0,0);x.restore()});
 x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=4;x.beginPath();x.moveTo(96,700);x.quadraticCurveTo(450,688,804,704);x.stroke();const g=x.createLinearGradient(560,800,860,930);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.ellipse(772,866,92,46,-.5,0,7);x.fill();return c.toDataURL('image/jpeg',.85)}

/* ---------- las piezas de la pantalla ---------- */
const casilla=(p,l,et,mas)=>`<label${mas?'':' class="lg"'}>${et?`<span>${et}</span>`:''}<textarea rows="1" id="h${l}-${p.i}"${l==='ca'?' lang="ca"':''} data-h="${l}" data-k="${p.i}" maxlength="60" autocomplete="off" autocapitalize="sentences" enterkeyhint="done"${mas||''}>${esc(p[l])}</textarea></label>`;
/* los nombres se ven enteros: la casilla crece con lo que lleva */
const crece=()=>document.querySelectorAll('.pz textarea').forEach(e=>{e.style.height='auto';e.style.height=e.scrollHeight+4+'px'});{const m=document.querySelector('#m');if(m)new MutationObserver(crece).observe(m,{childList:true,subtree:true});addEventListener('resize',crece);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(crece)}
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('.pz textarea')){e.preventDefault();e.target.blur()}});
/* un precio: si lo ha leído la máquina, con borde discontinuo y entre interrogaciones hasta que el dueño lo toca */
const precio=(k,v,ok,et)=>v!=null&&!ok?`<div class="duda"><button type="button" data-x="hoy-ok" data-k="${k}" aria-label="${esc(et)}: ¿${eur(v)}? Toca si está bien">¿${eur(v)}?</button><button type="button" data-x="hoy-otro" data-k="${k}">No es ese</button></div><p class="nota">Toca el precio si está bien.</p>`
 :`<label class="eur"><span>${et}</span><input id="hp-${k}" data-h="cifra" data-k="${k}" inputmode="decimal" autocomplete="off" maxlength="6" placeholder="0,00" value="${cifra(v)}"><b>€</b></label>`;
const nota=(t,c)=>t?`<p class="${c||'nota'}">${t}</p>`:'';
/* con recargo en la terraza, la web pone sola el otro precio: el dueño tiene que verlo antes de publicar */
const TER=(z=>/%/.test(z)&&parseFloat(z)||0)(((window.NEGOCIO.carta||{}).aqui||{}).terraza||''),ter=n=>eur(Math.round(Math.round(n*100)*(100+TER)/100)/100),terr=(k,v)=>TER?`<p class="nota" id="ht-${k}">${v?'En la terraza saldrá a '+ter(v)+'.':''}</p>`:'';
/* un plato de la carta a otro precio ya no es el de la carta: el cliente vería un precio y pediría a otro */
const atado=p=>{if(!p.c)return false;const d=N.carta.productos.find(x=>x.id===p.c);return!!d&&(!!deMenu(p)||p.precio===d.price[0])};
function alergenos(p){if(atado(p))return nota('Alérgenos: los que ya tiene en la carta.');if(!p.pon)return`<p class="nota">Alérgenos: ${p.al?(p.al.length?'lleva '+esc(p.al.join(', ')):'no lleva ninguno')+'.':'la web dice «Pregunta al personal».'}</p>`+(!p.al&&p.alAnt?boton('hoy-alant',esc(cuandoFue(p.alAnt[1]).replace(/^e/,'E')+' marcaste '+(p.alAnt[0].join(', ')||'que no lleva ninguno')+'. ¿Igual?'),'',` data-k="${p.i}"`):'')+boton('hoy-alpon',p.al?'Cambiarlos':'Ponerlos','',` data-k="${p.i}"`);
 return`<p><b>¿Qué lleva?</b> Marca solo lo que sepas seguro.</p><div class="alg">${H.ALERGENOS.map(x=>`<button type="button" class="elige" data-x="hoy-al" data-k="${p.i}" data-a="${esc(x)}" aria-pressed="${!!(p.al&&p.al.includes(x))}">${esc(x)}</button>`).join('')}</div>`+boton('hoy-al','No lleva ninguno','elige',` data-k="${p.i}" data-a="" aria-pressed="${!!(p.al&&!p.al.length)}"`)+boton('hoy-allisto','Listo','n',` data-k="${p.i}"`)}
function tarjeta(p){const m=deMenu(p),falta=CA&&p.o!=='ca'&&!p.ca,k=` data-k="${p.i}"`;return`<div class="pz" id="hz-${p.i}">`+casilla(p,p.o,'',` class="gr" aria-label="El plato${p.o==='ca'?', en català':''}" placeholder="El plato"`)+(p.dud?nota('No se leía bien en la foto: míralo.','ojo'):'')+
 (CA&&p.o!=='ca'?casilla(p,'ca',p.tr?'Català <i>(traduciendo…)</i>':'Català'+(falta?' <i class="ojo">(falta)</i>':''))+(p.rev&&p.ca?nota('Revisa el catalán: la máquina no está segura.','ojo'):'')+(falta&&!p.tr&&p[p.o]?boton('hoy-igual','En catalán se escribe igual','',k):''):'')+
 (m?(p.sup!=null?precio(p.i,p.sup,p.ok,'Suplemento'):''):precio(p.i,p.precio,p.ok,'Precio')+terr(p.i,p.precio)+(p.raro&&!p.ok?nota('Es un precio raro: míralo bien.','ojo'):p.mira&&p.precio==null?nota('Hay varios números y no sé cuál es el precio. ¿Cuánto cuesta?','ojo'):'')+(p.ant?nota(esc(cuandoFue(p.ant[1]).replace(/^e/,'E'))+' lo pusiste a '+eur(p.ant[0])+'.'):''))+
 (p.mas?`<div class="mas">`+(EN?casilla(p,'en','Inglés'):'')+(p.o==='ca'?casilla(p,'es','Castellano'):'')+alergenos(p)+(m?(p.sup==null?boton('hoy-sup','Lleva suplemento','',k):'')+`<p class="nota">Está en ${PART[m].toLowerCase()}. Pasarlo a:</p><div class="par">${H.PARTES.filter(x=>x!==m).map(x=>boton('hoy-pasa',PART[x],'',k+` data-p="${x}"`)).join('')}</div>`:'')+boton('hoy-quitap','Quitar este plato','rojo',k)+boton('hoy-mas','Cerrar','lin',k)+`</div>`
  :(p.al?nota('Alérgenos: '+(p.al.length?esc(p.al.join(', ')):'no lleva ninguno')+'.'):'')+boton('hoy-mas','Más: alérgenos'+(EN?', inglés':'')+' y quitar','fino',k))+'</div>'}
function menu(){const m=B.menu;return`<section class="bl"><h2>Menú del día</h2><div class="pz" id="hz-menu">`+precio('menu',m.precio,m.ok,'Precio del menú')+terr('menu',m.precio)+(m.raro&&!m.ok?nota('Es un precio raro para un menú: míralo bien.','ojo'):'')+
 `<p class="nota">¿Qué incluye?</p><div class="alg">${H.INCLUYE.map(k=>`<button type="button" class="elige" data-x="hoy-inc" data-p="${k}" aria-pressed="${m.incluye.includes(k)}">${INC[k]}</button>`).join('')}</div><label>Sale en la web hasta las<input type="time" id="hhasta" data-h="hasta" value="${m.hasta.padStart(5,'0')}"></label>`+(m.medio!=null||m.pmedio?precio('medio',m.medio,m.okm,'Medio menú')+terr('medio',m.medio):boton('hoy-medio','Hay medio menú','fino'))+boton('hoy-nomenu','Quitar el menú','fino')+`</div>`+
 H.PARTES.map(k=>`<h3>${PART[k]}</h3>${m.partes[k].map(tarjeta).join('')}${boton('hoy-nuevo','Añadir '+(k==='postres'?'un postre':'uno'),'fino',` data-p="${k}"`)}`).join('')+'</section>'}
const QUE={fecha:x=>`La pizarra dice «${esc(x)}» y hoy es ${DIAS[Horario.diaDe(K.dia(ahora()))]} ${+K.dia(ahora()).slice(8)}. ¿Es la foto de hoy?`,dieta:x=>`«Sin gluten» o «vegano» no se ponen solos (${esc(x)}): si es verdad, escríbelo tú en el nombre.`,muchos:()=>'Hay más de 24 platos: he puesto los 24 primeros.'};
/* lo primero que falta para publicar, en una frase; se toca y lleva allí */
const FALTA={vacio:()=>'Pon algún plato.',muchos:()=>'Son más de 24 platos: quita alguno.',nombre:()=>'Hay un plato sin nombre.',enlace:n=>`«${n}»: sin teléfonos, correos ni direcciones.`,catalan:n=>`Falta en catalán: ${n}.`,precio:n=>n?`Falta el precio: ${n}.`:'Falta el precio del menú.',cifra:n=>n?`El precio de «${n}» no puede ser ese.`:'El precio del menú no puede ser ese.','sin-mirar':n=>n?`Toca el precio para darlo por bueno: ${n}.`:'Toca el precio del menú para darlo por bueno.','sin-platos':()=>'El menú no tiene platos: ponlos o quita el menú.'};
const pendiente=()=>H.falta(H.ordena(B),!CA);
function piehtml(){const l=pendiente(),t=B&&CA?H.todos(B).filter(p=>!p.ca&&!p.tr&&p[p.o]):[],q=l[0];return(q?boton('hoy-ve',esc(FALTA[q.q](q.n))+(l.length>1?` <small>Y ${l.length-1} ${l.length===2?'cosa':'cosas'} más.</small>`:''),'falta',` data-k="${esc(q.i)}"`):boton('hoy-publica','Publicar','g am'))+
 (t.length?nota(U?(B.sinia?'Ahora no puedo traducir. Escríbelo tú, o pídenoslo:':''):'En la web de verdad, lo que no está en la lista lo traduce la IA. Aquí, escríbelo tú.')+(U?`<a class="b lin" href="${esc(wa('Hola, soy de '+N.nombre+'. ¿Me pasáis esto al catalán para la web de hoy? '+t.map(p=>p[p.o]).join(' · ')))}" target="_blank" rel="noopener">Pedírselo a OOOX</a>`:''):'')}
function pie(){const e=$('#hpie');if(e&&vista==='hoyver')e.innerHTML=piehtml()}
/* repinta un solo plato, y si se está escribiendo en él, solo lo que ha llegado: el teclado no se cierra */
function refresca(p){const e=$('#hz-'+p.i);if(!e||vista!=='hoyver')return;const f=document.activeElement;if(e.contains(f)&&f.matches('input,textarea')){const c=$('#hca-'+p.i);if(c&&c!==f){c.value=p.ca;crece()}p.luego=1;return}p.luego=0;e.outerHTML=tarjeta(p)}
document.addEventListener('focusout',e=>{const k=e.target.dataset&&e.target.dataset.k;if(B&&k&&e.target.dataset.h)setTimeout(()=>{const p=B&&de(k);if(p&&p.luego)refresca(p)},0)});
const verFoto=()=>foto?`<div class="piz" id="hfoto"><img src="${foto}" alt="Tu foto de la pizarra"></div>${boton('hoy-lupa','Ver la foto más grande','fino')}`:'';
/* dos campos distintos: con capture, el móvil abre la cámara; sin él, las fotos que ya tiene */
const botonesFoto=()=>N.pizarra!==true?'':U?`<label class="b foto">Hacer la foto de la pizarra<input type="file" accept="image/*" capture="environment" data-h="foto" aria-label="Hacer la foto de la pizarra"></label><label class="b foto">Elegir una foto que ya tengo<input type="file" accept="image/*" data-h="foto" aria-label="Elegir una foto que ya tengo"></label><p class="nota">La foto no se guarda: se lee y se borra. Que no salga nadie.</p>`
 :boton('hoy-ejemplo','Leer la foto de una pizarra')+'<p class="nota">Esto es una muestra: aquí se lee una pizarra de ejemplo, dibujada, y su lectura ya está escrita. En la web de verdad, haces la foto tú.</p>';
const acabado=p=>p.c?p.c in E.agotado:!!p.fin,filaFin=p=>`<button type="button" class="pl" data-x="hoy-fin" data-k="${p.i}" aria-pressed="${acabado(p)}"><span>${esc(H.nom(p,p.o))}</span><i>${acabado(p)?'se ha acabado':'hay'}</i></button>`;

/* ---------- las pantallas ---------- */
const V={
 hoy(){recupera();const h=hayHoy(),t=ahora(),f=H.paraCuando(con(),t),seguir=B||texto.trim()?boton(B?'hoy-sigue':'hoy-texto','Seguir con lo que estabas poniendo','n'):'';
  if(!f&&!h)return cabeza('hoy hay')+`<h1>No abrís en una semana</h1><p>Con el horario que tenéis puesto, no saldría en la web. Si abrís, ponlo antes en «Un día con otro horario».</p>`+boton('ini','Volver','lin');
  if(!h||dato.nuevo)return cabeza('hoy hay')+`<h1>¿Qué hay ${f?esc(cual(f)):'hoy'}?</h1><div class="bl">${seguir}${boton('hoy-texto','Escribirlo',seguir?'':'g n')}${botonesFoto()}${MEM.antes.some(x=>x.f<f&&(da()||x.platos.length))?boton('hoy-dias','Repetir otro día'):''}</div>`+boton(h?'hoy-inicio':'ini','Volver','lin');
  const hoyMismo=esHoy(h.f),cierra=K.cerrado(E,h.f,t),v=hoyMismo?K.publico(E,t).hoy:h,ve=hoyMismo&&v&&H.visible(con(),v,t),m=h.menu;
  return cabeza('hoy hay')+(recien?`<div class="hecho" role="status"><p><b>Publicado.</b> ${hoyMismo?'Ya está en vuestra web y en la carta del QR. Se quita solo al cerrar.':'Saldrá solo en vuestra web '+esc(cual(h.f))+', al empezar el día.'}</p></div>`:'')+`<h1>${hoyMismo?'Hoy hay':'Para '+esc(cual(h.f))}</h1>`+
  nota(cierra?'Ese día habéis dicho que cerráis: la web no lo enseña.':!hoyMismo?(recien?'':'Saldrá solo en la web al empezar ese día.'):!v?'Se ha acabado todo: la web ya no lo enseña.':!ve?'Ya habéis cerrado: la web ya no lo enseña.':'',cierra?'ojo':'')+seguir+
  (f&&f!==h.f?boton('hoy-otrodia','Poner lo de '+esc(cual(f).replace(/^(mañana|hoy), /,'$1, ')),'n'):'')+
  (hoyMismo?`<p class="nota">Toca lo que se acabe y desaparece de la web.</p>`:'')+(m?`<div><h2>Menú del día, ${eur(m.precio)}</h2>${nota(!hoyMismo||v&&v.menu?'Sale hasta las '+(ve&&ve.menu||m).hasta+'.':cierra?'':'Ya no sale: era hasta las '+m.hasta+'.')}${H.PARTES.flatMap(k=>m.partes[k]).map(filaFin).join('')}</div>`:'')+(h.platos.length?`<div>${m?'<h2>Aparte</h2>':''}${h.platos.map(filaFin).join('')}</div>`:'')+
  `<div class="bl">${paraCompartir()?boton('hoy-imagen','Compartir la imagen','g am')+boton('hoy-copia','Copiar el texto'):''}${boton('hoy-cambia','Cambiarlo')}${ve?`<a class="b" href="carta.html?sincontar${CA?'&lang=ca':''}#hoy" target="_blank" rel="noopener">Ver cómo queda</a>`:''}${boton('hoy-quita','Quitarlo')}</div>`+boton('ini','Volver','lin')},

 hoytxt(){return cabeza('hoy hay')+`<h1>Escríbelo</h1>`+verFoto()+`<label>Un plato en cada línea, con su precio<textarea id="htxt" data-h="texto" rows="7" maxlength="3000" placeholder="Tarta de zanahoria 4,50&#10;Croquetas de jamón 6">${esc(texto)}</textarea></label><p class="nota">También puedes pegarlo, o dictarlo con el micrófono del teclado.</p>`+
  (texto.trim()||!da()?'':boton('hoy-esquema','Es un menú: ponme los huecos'))+boton('hoy-lee','Seguir','g n')+(foto?botonesFoto():'')+boton('hoy-inicio','Volver','lin')},

 hoyfoto(){return cabeza('hoy hay')+`<h1>Leyendo la pizarra…</h1><p>Tarda unos veinte segundos. Después lo miras tú, antes de publicar nada.</p>`+(foto?`<div class="piz lee"><img src="${foto}" alt="Tu foto de la pizarra"></div>`:'')+boton('hoy-deja','No esperar: lo escribo')},

 /* ha escrito un menú y lo tiene apagado: se le pregunta, sin perder lo escrito */
 hoymenu(){return cabeza('hoy hay')+`<h1>¿Dais menú del día?</h1><p>Lo que has puesto parece un menú, y aquí está apagado. Si lo encendéis, saldrá en la web con sus primeros y segundos.</p>`+boton('hoy-damenu','Sí, damos menú','g n')+boton('hoy-texto','No: pongo solo los platos')+boton('hoy-inicio','Volver','lin')},

 /* el interruptor, desde «Más cosas» */
 menudia(){const on=da(),h=hayHoy();return cabeza('menú del día')+`<h1>Menú del día: ${on?'encendido':'apagado'}</h1><p>${on?'En «Hoy hay» podéis poner el menú, con su precio, sus primeros y sus segundos.':'«Hoy hay» queda para lo especial del día: una tarta, un bocadillo. Si dais menú, encendedlo.'}</p>`+(on&&h&&h.menu?nota('Ahora hay un menú puesto. Si lo apagáis, se quita de la web.','ojo'):'')+boton('menu-cambia',on?'Apagarlo':'Encenderlo','g n')+boton('ini','Volver','lin')},

 hoydias(){const l=MEM.antes.filter(x=>x.f<H.paraCuando(con(),ahora())&&(da()||x.platos.length)).map(quita);return cabeza('hoy hay')+`<h1>¿Qué día repetimos?</h1><div class="bl">${l.map(h=>`<button type="button" class="dia" data-x="hoy-repite" data-f="${esc(h.f)}"><b>${esc(may(dl(h.f)))}</b><span>${esc(H.todos(h).map(p=>H.nom(p,p.o)).join(', '))}</span></button>`).join('')}</div>`+boton('hoy-inicio','Volver','lin')},

 hoyver(){const f=paraDia(),sin=B.via==='dia'&&H.falta(H.ordena(B),true).some(x=>x.q==='sin-mirar');const x=K.turno(con(),ahora()),otro=N.demo===true||!f?'':B.para?H.paraCuando(con(),ahora()):esHoy(f)&&x.min>=960?sigue(x.f):'';return cabeza('hoy hay')+`<h1>Míralo antes de publicar</h1>${f?`<p class="nota">Para <b>${esc(cual(f))}</b>.</p>`:''}${otro&&otro!==f?boton('hoy-para','No: es para '+esc(cual(otro)),'',` data-f="${otro}"`):''}`+nota(f&&!esHoy(f)&&hayHoy()&&esHoy(hayHoy().f)?'Lo que hay puesto hoy dejará de salir en cuanto publiques esto.':'','ojo')+(B.via==='foto'?verFoto():'')+(B.via==='foto'?'<p>Lo ha leído una máquina y puede equivocarse. <b>Toca cada precio</b> para darlo por bueno.</p>':'')+
  B.av.map(x=>nota(QUE[x.q]?QUE[x.q](x.x):'','ojo')).join('')+(sin?boton('hoy-mismos','Los precios son los mismos','g am'):'')+(B.menu?menu():'')+`<section class="bl">${B.menu?'<h2>Aparte del menú</h2>':''}${B.platos.map(tarjeta).join('')}${boton('hoy-nuevo','Añadir un plato','fino',' data-p=""')}</section>`+
  `<p class="nota">Si no pones los alérgenos, la web dice «Pregunta al personal por los alérgenos». Tenedlos por escrito en el local.</p><div class="bl" id="hpie">${piehtml()}</div><div class="bl">${boton('hoy-reescribe','Escribirlo de otra manera')}${boton('hoy-tira','Dejarlo sin publicar','lin')}</div>`},

 hoyimg(){const i=IM,b=(x,k,v,t)=>`<button type="button" class="elige" data-x="${x}" data-p="${v}" aria-pressed="${i[k]===v}">${t}</button>`;return cabeza('hoy hay')+`<h1>La imagen</h1><div class="par">${b('hoy-forma','forma','alta','Estados e historias')}${b('hoy-forma','forma','corta','Publicación o chat')}</div>`+(CA?`<div class="par">${b('hoy-habla','l','ca','En catalán')}${b('hoy-habla','l','es','En castellano')}</div>`:'')+
  (i.pag?`<div class="ims">${i.pag.map((p,k)=>`<img src="${p.url}" width="${p.w}" height="${p.h}" alt="La imagen con lo de hoy${i.pag.length>1?', '+(k+1)+' de '+i.pag.length:''}">`).join('')}</div>`:nota(i.mal?'No he podido dibujarla. Copia el texto.':'Dibujándola…'))+
  boton('hoy-comparte','Compartir','g am',i.pag?'':' disabled')+boton('hoy-guarda','Guardarla en el móvil','',i.pag?'':' disabled')+boton('hoy-copia','Copiar el texto')+boton('hoy-inicio','Volver','lin')}
};

/* ---------- lo que hace cada botón ---------- */
const deK=b=>de(b.dataset.k),toca=(p,f)=>{f(p);guarda();const e=$('#hz-'+p.i);if(e)e.outerHTML=tarjeta(p);pie()},ve=q=>{const e=$(q);if(e){e.scrollIntoView({block:'center'});const i=e.matches('input,textarea')?e:null;if(i)i.focus({preventScroll:true})}};
const conOk=h=>{const c=JSON.parse(JSON.stringify(h));H.todos(c).forEach(p=>{p.ok=1});if(c.menu)c.menu.ok=c.menu.okm=1;return c};
/* lo que se está preparando, otra vez como texto. Los sueltos van delante, para que no caigan debajo de «Postres» */
const aTexto=b=>[...b.platos.map(p=>p[p.o]+(p.precio!=null?' '+cifra(p.precio):'')),...(b.menu?['Menú '+cifra(b.menu.precio),...(b.menu.medio!=null?['Medio menú '+cifra(b.menu.medio)]:[]),...(b.menu.incluye.length?['Incluye '+b.menu.incluye.map(k=>INC[k].toLowerCase()).join(', ')]:[]),...H.PARTES.flatMap(k=>b.menu.partes[k].length?[PART[k],...b.menu.partes[k].map(p=>p[p.o]+(p.sup!=null?' +'+cifra(p.sup):''))]:[])]:[])].join('\n');
/* lo que va en la imagen y en el texto: lo que ve el cliente, o lo del próximo día si se comparte la noche antes */
function paraCompartir(){const h=hayHoy(),t=ahora();if(!h||K.cerrado(E,h.f,t))return null;if(esHoy(h.f))return K.publico(E,t).hoy||null;
 const v=H.publico(Object.assign({},h,{f:K.dia(t),menu:h.menu&&Object.assign({},h.menu,{hasta:'5:59'})}),t,[]);if(v){v.f=h.f;if(v.menu)v.menu.hasta=h.menu.hasta}return v}
/* el texto para pegar en WhatsApp, en catalán si la web lo tiene */
function paraPegar(){const h=paraCompartir(),l=CA?'ca':'es',T=(s,v)=>window.HoyImagen.dice(l,s,v),web=String(N.web||'').replace(/^https?:\/\//,'').replace(/\/+$/,''),s=[];if(!h)return'';s.push('*'+N.nombre+'* · '+window.HoyImagen.fecha(l,h.f,esHoy(h.f)));
 if(h.menu){const m=h.menu;s.push('','*'+T('Menú del día')+', '+eur(m.precio)+'*');if(m.incluye.length)s.push(T('Incluye {x}.',{x:window.HoyImagen.incluye(l,m.incluye)}));if(m.medio!=null)s.push(T('Medio menú, {e}.',{e:eur(m.medio)}));if(TER)s.push(T('En la terraza, {x}.',{x:[m.precio,m.medio].filter(x=>x!=null).map(ter).join(' / ')}));H.PARTES.forEach(k=>{if(m.partes[k].length)s.push('',T(PART[k])+':',...m.partes[k].map(p=>'· '+H.nom(p,l)+(p.sup!=null?' (+'+eur(p.sup)+')':'')))})}
 if(h.platos.length)s.push('',...h.platos.map(p=>'· '+H.nom(p,l)+', '+eur(p.precio)+(TER?' ('+T('En la terraza, {x}.',{x:ter(p.precio)}).replace(/^./,c=>c.toLowerCase()).replace(/\.$/,'')+')':'')));s.push('',T('¿Alergias? Pregúntanos.'));if(web)s.push(web+'/carta');return s.join('\n')}
async function dibuja(){const yo=++turno;IM.pag=null;IM.mal=false;pinta();try{const h=paraCompartir(),c=await window.HoyImagen.dibuja(h,{N,l:IM.l,forma:IM.forma,ca:CA,hoy:!!h&&esHoy(h.f)}),pag=[];for(const x of c){const bl=await new Promise(r=>x.toBlob(r,'image/jpeg',.92)),n='hoy-'+N.slug+'-'+h.f+(c.length>1?'-'+(pag.length+1):'')+'.jpg';pag.push({url:x.toDataURL('image/jpeg',.92),w:x.width,h:x.height,n,file:bl&&window.File?new File([bl],n,{type:'image/jpeg'}):null})}if(yo!==turno)return;IM.pag=pag}catch(e){if(yo!==turno)return;IM.mal=true;console.warn(e)}if(vista==='hoyimg')pinta()}
const baja=()=>IM.pag.forEach((p,k)=>setTimeout(()=>{const x=document.createElement('a');x.href=p.url;x.download=p.n;document.body.appendChild(x);x.click();x.remove()},k*400));
/* otra persona lo ha tocado entre medias: se dice quién y qué hay ahora, y solo se pisa si se vuelve a tocar «Publicar» */
function cambiado(sigo){if(fallo!=='cambiado')return;const x=hist.find(y=>/^(Puesto hoy|Fuera lo de hoy)/.test(y.txt)),h=hayHoy();if(sigo&&B){B.era=h?h.t:0;guarda()}mal=(x?x.n:'Otra persona')+' lo ha cambiado hace un momento'+(h?' y ha puesto: '+resumen(h):'')+'. Míralo antes de seguir'+(sigo?': si publicas, se queda lo tuyo.':'.');pinta();scrollTo(0,0)}
const X={
 've-menu':()=>va('menudia'),async 'menu-cambia'(){const on=!da(),h=hayHoy(),tenia=!on&&h&&h.menu;if(!on&&B&&B.menu){B.menu=null;if(!B.platos.length)B=null;guarda()}await haz({tipo:'menudia',on},on?'Menú del día encendido. Se pone en «Hoy hay».':'Menú del día apagado.'+(tenia?' El de hoy ya no sale en la web.':''),{atras:tenia?null:{tipo:'menudia',on:!on}})},
 async 'hoy-damenu'(){const e=espero;if(!e){a('hoy');return}if(await manda({tipo:'menudia',on:true})){espero=null;vista='hoytxt';prepara(e.l,e.via)}},
 've-hoy'(){recien=false;va('hoy');memoria()},'hoy-inicio'(){turno++;recien=false;a('hoy')},'hoy-texto':()=>{a('hoytxt');const t=$('#htxt');if(t)t.focus({preventScroll:true})},'hoy-sigue':()=>a('hoyver'),'hoy-dias':()=>a('hoydias'),'hoy-otrodia'(){recien=false;dato={nuevo:1};pinta();scrollTo(0,0)},
 'hoy-esquema'(){texto='Menú\nPrimeros\n\n\nSegundos\n\n\nPostre o café, pan y bebida';guarda();pinta();const t=$('#htxt'),n=4;t.focus();t.setSelectionRange(n,n)},
 async 'hoy-lee'(b){texto=$('#htxt').value;guarda();const l=L.lee(texto);if(!l.menu&&!l.platos.length){mal='Escribe algún plato.';pinta();return}b.disabled=true;b.textContent='Un momento…';await unRato();b.disabled=false;b.textContent='Seguir';prepara(L.lee(texto),'texto')},
 async 'hoy-ejemplo'(){const yo=++turno;foto=pizarraEjemplo();a('hoyfoto');await unRato();await espera(1500);if(yo===turno)prepara(JSON.parse(JSON.stringify(EJEMPLO)),'foto')},
 'hoy-deja'(){turno++;a('hoytxt')},'hoy-para'(b){B.para=B.para?'':b.dataset.f;if(B.menu)B.menu.hasta=horaMenu(paraDia());guarda();pinta()},'hoy-lupa'(b){const e=$('#hfoto'),g=e.classList.toggle('gr');b.textContent=g?'Ver la foto entera':'Ver la foto más grande'},
 'hoy-repite'(b){const h=MEM.antes.find(x=>x.f===b.dataset.f);if(!h)return;B=Object.assign(JSON.parse(JSON.stringify(quita(h))),{via:'dia',era:hayHoy()?hayHoy().t:0,av:[]});H.todos(B).forEach(p=>{p.ok=0});if(B.menu){B.menu.ok=0;B.menu.okm=B.menu.medio==null?1:0}guarda();a('hoyver')},
 'hoy-mismos'(){H.todos(B).forEach(p=>{if(p.precio!=null||p.sup!=null)p.ok=1});if(B.menu)B.menu.ok=B.menu.okm=1;guarda();pinta()},
 'hoy-ok'(b){const k=b.dataset.k;if(k==='menu'||k==='medio'){B.menu[k==='menu'?'ok':'okm']=1;guarda();const y=scrollY;pinta();scrollTo(0,y)}else toca(de(k),p=>{p.ok=1})},
 'hoy-otro'(b){const k=b.dataset.k;if(k==='menu'||k==='medio'){if(k==='menu')B.menu.precio=null;else{B.menu.medio=null;B.menu.pmedio=1}guarda();const y=scrollY;pinta();scrollTo(0,y)}else toca(de(k),p=>{if(p.sup!=null)p.sup=0;else p.precio=null;p.ok=1});const i=$('#hp-'+k);if(i){if(i.value==='0,00')i.value='';i.focus({preventScroll:true})}},
 'hoy-igual':b=>toca(deK(b),p=>{p.ca=p[p.o];p.camano=1;p.rev=0}),'hoy-mas':b=>toca(deK(b),p=>{p.mas=!p.mas;p.pon=0}),'hoy-alpon':b=>toca(deK(b),p=>{p.pon=1}),'hoy-allisto':b=>toca(deK(b),p=>{p.pon=0}),'hoy-alant':b=>toca(deK(b),p=>{p.al=p.alAnt[0].slice()}),
 'hoy-al':b=>toca(deK(b),p=>{const x=b.dataset.a;if(!x){p.al=p.al&&!p.al.length?null:[];return}const l=p.al||[];p.al=l.includes(x)?l.filter(y=>y!==x):[...l,x];if(!p.al.length)p.al=null}),
 'hoy-sup':b=>{toca(deK(b),p=>{p.sup=0;p.ok=1});const i=$('#hp-'+b.dataset.k);i.value='';i.focus()},'hoy-pasa'(b){const p=deK(b),m=deMenu(p);B.menu.partes[m]=B.menu.partes[m].filter(x=>x!==p);p.mas=false;B.menu.partes[b.dataset.p].push(p);guarda();pinta();ve('#hz-'+p.i)},
 'hoy-quitap'(b){const p=deK(b),m=deMenu(p);if(m)B.menu.partes[m]=B.menu.partes[m].filter(x=>x!==p);else B.platos=B.platos.filter(x=>x!==p);guarda();$('#hz-'+p.i).remove();pie()},
 'hoy-nuevo'(b){const k=b.dataset.p,p=plato({n:''},true,CA&&H.todos(B).length&&H.todos(B).every(x=>x.o==='ca')?'ca':'es');(k?B.menu.partes[k]:B.platos).push(p);b.insertAdjacentHTML('beforebegin',tarjeta(p));guarda();pie();$('#h'+p.o+'-'+p.i).focus()},
 'hoy-inc'(b){const k=b.dataset.p,l=B.menu.incluye;B.menu.incluye=l.includes(k)?l.filter(x=>x!==k):[...l.filter(x=>k==='postre_o_cafe'?x!=='postre'&&x!=='cafe':k==='postre'||k==='cafe'?x!=='postre_o_cafe':true),k];guarda();document.querySelectorAll('[data-x="hoy-inc"]').forEach(x=>x.setAttribute('aria-pressed',B.menu.incluye.includes(x.dataset.p)))},
 'hoy-medio'(){B.menu.pmedio=1;const y=scrollY;pinta();scrollTo(0,y);$('#hp-medio').focus({preventScroll:true})},'hoy-nomenu'(){B.menu=null;guarda();pinta();scrollTo(0,0)},
 'hoy-ve'(b){const q=pendiente()[0];if(!q)return;const p=de(q.i),c=q.q==='catalan'?'#hca-'+q.i:q.q==='precio'?'#hp-'+q.i:q.q==='nombre'&&p?'#h'+p.o+'-'+q.i:'';ve(c&&$(c)?c:'#hz-'+(q.i||'menu'))},
 async 'hoy-publica'(b){if(pendiente().length){pie();return}const f=paraDia();if(!f){mal='No abrís en una semana: no saldría en la web.';pinta();scrollTo(0,0);return}b.disabled=true;H.todos(B).forEach(p=>{if(!atado(p))p.c='';if(B.f!==f)p.fin=0});
  if(await manda({tipo:'hoy',hoy:Object.assign({f},H.ordena(B)),era:B.era,sinca:!CA})){const h=hayHoy();if(h){MEM=H.aprende(MEM,h);if(!U)ls.set(KM(),JSON.stringify(MEM))}B=null;texto='';foto='';guarda();recien=true;a('hoy');return}puesto='';pinta();cambiado(true)},   // con el mismo aviso que antes no se repintaba, y el botón se quedaba apagado
 'hoy-reescribe'(){texto=aTexto(B);guarda();a('hoytxt')},'hoy-tira'(b){if(b.dataset.seguro&&performance.now()-b.dataset.seguro<700)return;if(!b.dataset.seguro){b.dataset.seguro=performance.now();b.textContent='¿Seguro? Se pierde lo que has puesto. Toca otra vez';b.classList.add('n');return}B=null;texto='';foto='';guarda();a('hoy')},
 async 'hoy-fin'(b){const p=H.todos(E.hoy).find(x=>x.i===b.dataset.k);if(!p)return;recien=false;await marca(b,p.i,on=>manda(p.c?{tipo:'agotado',p:p.c,on}:{tipo:'hoyfin',i:p.i,on}))},
 'hoy-cambia'(){B=Object.assign(conOk(E.hoy),{via:'cambia',f:E.hoy.f,era:E.hoy.t,av:[]});recien=false;guarda();a('hoyver')},async 'hoy-quita'(){const h=E.hoy;recien=false;fallo='';await haz({tipo:'hoy',hoy:null,era:h.t},'Fuera lo de hoy.',{atras:{tipo:'hoy',hoy:conOk(h),sinca:!CA}});cambiado()},
 'hoy-imagen'(){IM={forma:'alta',l:CA?'ca':'es',pag:null};a('hoyimg');dibuja()},'hoy-forma'(b){IM.forma=b.dataset.p;dibuja()},'hoy-habla'(b){IM.l=b.dataset.p;dibuja()},'hoy-guarda':()=>baja(),
 async 'hoy-comparte'(){const f=IM.pag.map(p=>p.file).filter(Boolean);if(f.length&&navigator.canShare&&navigator.canShare({files:f}))try{await navigator.share({files:f});return}catch(e){if(e.name==='AbortError')return}baja()},
 async 'hoy-copia'(b){const t=paraPegar();try{await navigator.clipboard.writeText(t);b.textContent='Copiado'}catch(e){prompt('Copia el texto:',t)}}
};
/* lo que se escribe: se apunta letra a letra, sin repintar */
document.addEventListener('input',e=>{const h=e.target.dataset&&e.target.dataset.h;if(!h)return;if(h==='texto'){texto=e.target.value;guarda();return}if(e.target.matches('.pz textarea'))crece();if(!B)return;const k=e.target.dataset.k,v=e.target.value;
 if(h==='cifra'){const m=/^\s*(\d{1,3})(?:[.,](\d{0,2}))?\s*$/.exec(v),n=m?+(m[1]+'.'+(m[2]||'0')):null;if(k==='menu'){B.menu.precio=n;B.menu.ok=1}else if(k==='medio'){B.menu.medio=n;B.menu.okm=1}else{const p=de(k);if(deMenu(p))p.sup=n;else p.precio=n;p.ok=1;p.raro=0}const t=$('#ht-'+k);if(t)t.textContent=n?'En la terraza saldrá a '+ter(n)+'.':''}
 else if(h==='hasta'){if(v)B.menu.hasta=v.replace(/^0(\d)/,'$1')}else if(H.IDI.includes(h)){const p=de(k);p[h]=v;if(h==='ca'&&p.o!=='ca'){p.camano=1;p.rev=0}if(h===p.o){p.c='';p.dud=0}}guarda();pie()});
document.addEventListener('change',e=>{const h=e.target.dataset&&e.target.dataset.h;if(h==='foto'){const f=e.target.files&&e.target.files[0];e.target.value='';if(f)lee(f);return}
 /* si cambia el nombre, la traducción ya no vale: se busca otra vez, salvo que la haya escrito el dueño */
 if(B&&H.IDI.includes(h)){const p=de(e.target.dataset.k);if(!p||h!==p.o||!p[p.o].trim())return;const v=p[p.o].trim(),o=L.idioma(v);conoce();const s=L.busca(v,LI);
  if(s&&!p.camano){p.o=s.o;sabido(p,s);if(!deMenu(p))propon([p])}else if(o&&o!==p.o&&H.IDI.every(l=>l===p.o||!p[l])){p[p.o]='';p[o]=v;p.o=o}else if(!p.camano){H.IDI.forEach(l=>{if(l!==p.o)p[l]=''});p.rev=0}else if(p.o!=='ca')p.rev=1;guarda();setTimeout(()=>{refresca(p);pie();traduce([p])},0)}});

window.HOYM={V,X,encoge,abreFoto,
 /* en «Más cosas»: si da o no menú */
 menu:()=>T.comida?boton('ve-menu','Menú del día: '+(da()?'encendido':'apagado')):'',
 /* el botón del principio, con lo que hay puesto */
 boton(){const h=hayHoy();if(!jefe()||!T.comida)return'';return h?boton('ve-hoy','<span>'+(esHoy(h.f)?'Hoy hay':'Para '+esc(cual(h.f)))+': '+esc(resumen(h))+'</span>','g n'):boton('ve-hoy','Hoy hay…','g n')},
 /* en «se ha acabado algo», lo de hoy va lo primero. Es lo único de aquí que ve el equipo */
 acabados(){const h=hayHoy();return h&&esHoy(h.f)?`<section class="sec"><h2>Lo de hoy</h2>${H.todos(h).map(filaFin).join('')}</section>`:''},
 FALLOS:{'sin-mirar':'Falta mirar algún precio: tócalo para darlo por bueno.',catalan:'Falta algún plato en catalán.',precio:'Falta algún precio.',cifra:'Hay un precio que no puede ser.',enlace:'En los platos no puede haber teléfonos, correos ni direcciones de internet.',nombre:'Hay un plato sin nombre.',vacio:'No has puesto ningún plato.',muchos:'Son más de 24 platos.','sin-platos':'El menú no tiene platos.',producto:'Ese plato ya no está puesto. Vuelve a entrar.'}};
})();
