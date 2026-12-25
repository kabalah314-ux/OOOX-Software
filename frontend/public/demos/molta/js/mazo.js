/* mazo.js · el paso entre secciones de las webs de OOOX (24-12-2026).
   Una pantalla por sección: cada gesto sube la siguiente como una cortina y la anterior se queda quieta detrás.
   No hay scroll de página, así que se comporta igual en iPhone, Android, Chrome, Safari y Firefox.

   Reglas (que no se rompan):
   1. Ningún gesto se ignora. Si llega uno a mitad de una animación, la animación cambia de destino desde donde está.
   2. Con el dedo puesto, la sección va pegada al dedo. Al soltar, manda la velocidad o la distancia.
   3. La rueda y el panel táctil nunca se quedan bloqueados: un gesto pasa una sección; si se sigue girando, sigue pasando.
      La inercia del panel táctil no cuenta como un gesto nuevo.
   4. Si una sección no cabe en la pantalla, primero se recorre por dentro y, al llegar al borde, el siguiente gesto pasa.
   5. Tocar un botón siempre lo pulsa, aunque el dedo se mueva un poco. Un iPhone no hace clic si la página ha frenado el gesto: lo hace Toque.

   Uso:  const M = Mazo({raiz, paneles:[…elementos en orden], portada:{dur:3, final:elemento}, bloqueado:()=>false, alMover(e), alLlegar(k,fase), alVer(k), alApretar(k,n)});
         M.paso(1|-1) · M.ir(panel, {fase, sinAnimar, luego}) · M.rueda(dy, dentro, t) · M.dedo('ini'|'mov'|'fin'|'nada', y, hora) · M.estado()
   portada: si se pone, la primera sección tiene dos paradas (0 = al llegar, 1 = al acabar su recorrido). dur son los segundos que
   tarda sola y final es el elemento que solo se ve en la segunda parada.
   Sección que puede no caber: atributo data-larga="selector de su contenido". Se prueba tal cual y, si no cabe, con data-ap="1", "2" y "3"
   (el CSS dice qué se aprieta en cada paso). Si ni así cabe, recibe la clase «larga» y se recorre por dentro. */
(function(G){
'use strict';

/* ===== la rueda: decide cuándo un movimiento es un gesto nuevo ===== */
function Rueda(){
 const PAUSA=280,     // ms sin eventos: lo siguiente es otro gesto
  UMBRAL=24,          // px acumulados para dar el primer paso
  SEGUIDO=850;        // ms: si se sigue girando sin parar, otro paso cada tanto
 let H=[],I=[],tU=-1e9,dU=0,sU=0,acc=0,tP=-1e9,suelo=1e9,dado=false,lista=false,tL=-1e9,resto=0,cte=false,tras=0,aU=0,aR=0;
 /* lo movido entre dos instantes; un evento gordo (el navegador juntó varios) se reparte por el rato que ocupa */
 const suma=(a,b)=>{let s=0;for(const e of H){const x=Math.min(b,e.t)-Math.max(a,e.t-e.h);if(x>0)s+=e.a*x/e.h}return s},
  mediana=v=>[...v].sort((x,y)=>x-y)[v.length>>1];
 /* devuelve 1 o -1 cuando toca pasar de sección, o 0. dentro = ese movimiento lo ha gastado una lista o una sección larga */
 const mueve=function(dy,t,dentro){
  const d=Math.sign(dy),a=Math.abs(dy);if(!d)return 0;
  const aP=aU,hueco=t-tU,typ=I.length>1?mediana(I):0,fino=typ>0&&typ<=25;         // fino: panel táctil (muchos eventos seguidos); si no, ratón de muescas
  if(d!==dU&&a<4&&hueco<120)return 0;                                       // temblor del dedo al acabar
  const corte=fino&&hueco>=Math.max(50,3.5*typ)&&a<.6*sU&&a<.35*sU*hueco/typ; // el dedo paró la inercia y empieza otro empujón (si solo fue un tirón del navegador, el evento llega gordo)
  if(hueco>PAUSA||d!==dU||corte){H=[];I=[];suelo=1e9;dado=lista=cte=false;tras=0;if(hueco>1200||d!==dU||corte)acc=0}  // gesto nuevo (los toques sueltos y muy cortos de rueda se van sumando)
  else{I.push(hueco);if(I.length>8)I.shift()}
  tU=t;dU=d;aU=a;H.push({t,a,h:H.length?Math.max(1,hueco):16,n:typ&&hueco>1.3*typ&&hueco<=PAUSA?a*1.3*typ/hueco:a});while(H.length&&t-H[0].t>700)H.shift();
  const n=H.length,s=sU=n<3?H[n-1].n:(H[n-1].n+H[n-2].n+H[n-3].n)/3;        // tamaño suavizado
  if(dentro){lista=true;tL=t;resto=0;suelo=1e9;acc=0;cte=false;return 0}
  const v1=suma(t-160,t),v0=suma(t-320,t-160);cte=v1>=(typ>60?4:60)&&v1>=v0*.9; // no decae: lo mueve la mano, no la inercia
  const paso=()=>{dado=true;lista=false;tP=t;suelo=s;acc=0;tras=0;return d};
  /* el gesto venía de mover una lista: lo que sobra no pasa de sección, salvo que se insista (otro empujón o seguir girando) */
  if(lista){resto+=a;if(t-tL>120&&s>suelo*1.7+9)return paso();suelo=Math.min(suelo,s);return resto>=260&&cte&&t-tL>=350?paso():0}
  if(!dado){acc+=a;return acc<UMBRAL||t-tP<140?0:paso()}
  const dt=t-tP;
  if(!fino){if(hueco>150&&hueco>2.2*typ){tras=1;aR=aP}else if(tras)tras++;if(a<.9*aR)tras=0;if(tras>1&&hueco<=130&&dt>=300)return paso()}  // ratón: dos giros con un respiro corto en medio son dos gestos
  if(dt<240){suelo=Math.max(s,suelo);return 0}                              // el mismo empujón, que todavía crece
  if(s>suelo*1.7+9)return paso();                                           // vuelve a acelerar: empujón nuevo encima de la inercia
  suelo=Math.min(suelo,s);
  return dt>=SEGUIDO&&cte?paso():0};                                        // se sigue girando
 /* un solo toque de rueda, corto y sin nada detrás (ratón corriente en un Mac): también es un gesto. Lo confirma quien llama, 90 ms después */
 mueve.suelto=()=>!dado&&!lista&&H.length===1&&H[0].a>=3?dU:0;
 mueve.vale=()=>{dado=true;acc=0;tP=tU};
 mueve.inercia=()=>dado&&!cte;                                              // el gesto ya pasó de sección y lo que queda es inercia
 return mueve}

/* ===== un toque con el dedo que se mueve un poco (25-12-2026) =====
   Nadie toca sin moverse nada. Al frenar esos píxeles para que la página no se vaya, el iPhone daba el toque por perdido: con 4 píxeles no contestaba ningún botón.
   Si se ha frenado algo, el dedo casi no se ha movido y ha sido corto, el clic se hace aquí, y el del navegador se para para que no haya dos. */
const Toque={PX:10,MS:700,
 es:(g,t,e)=>g.fr&&g.mx<Toque.PX&&t-g.t<Toque.MS&&e.cancelable&&!e.touches.length,
 pulsa(el,e){if(e)e.preventDefault();const b=el.closest&&el.closest('a,button,input,textarea,select,label,summary,[role="button"]')||el,c=b.tagName==='LABEL'?b.control:b;
  if(c&&/^(INPUT|TEXTAREA|SELECT)$/.test(c.tagName)&&!/^(checkbox|radio|button|submit)$/.test(c.type))c.focus();
  if(b.click)b.click();else b.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}))}};

/* ===== el mazo ===== */
function Mazo(o){
 const R=document.documentElement,raiz=o.raiz,PN=o.paneles,PORT=o.portada||null,
  RM=!!(G.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches),
  lim=(x,a,b)=>Math.min(b,Math.max(a,x)),sg=Math.sign,ab=Math.abs,
  bloq=()=>!!(o.bloqueado&&o.bloqueado());
 /* paradas: con portada, el primer panel tiene dos (0 y 1); los demás, una */
 const TODAS=[];PN.forEach((el,k)=>{if(k===0&&PORT)TODAS.push({k,f:0},{k,f:1});else TODAS.push({k,f:0})});
 const todas=()=>TODAS.map((_,i)=>i),paradaDe=(k,f)=>PORT?(k===0?(f?1:0):k+1):k;
 let L=todas(),                               // paradas en juego (al saltar desde el menú, las de en medio no cuentan)
  pos=0,vel=0,meta=0,modo='quieto',W=9,       // W: dureza del muelle; con 9 llega en unos 0,7 s
  t0=0,tA=0,de=0,v0=0,dur=0,raf=0,alto=1,visto=[],alFin=null;
 const vh=()=>alto,ult=()=>L.length-1;

 /* ----- medir: qué secciones no caben y se recorren por dentro ----- */
 function contenido(el){const c=el.querySelector(el.dataset.larga)||el.firstElementChild,s=getComputedStyle(el);return c?c.offsetHeight+parseFloat(s.paddingTop)+parseFloat(s.paddingBottom):0}
 function mide(){alto=raiz.clientHeight||innerHeight;PN.forEach((el,k)=>{if(!el.dataset.larga)return;
  const no=()=>contenido(el)>alto+1,pon=n=>{if(n)el.dataset.ap=n;else delete el.dataset.ap;if(o.alApretar)o.alApretar(k,n)};let n=0;pon(0);while(no()&&n<3)pon(++n);
  const l=n===3&&no();if(l)pon(1);if(el._larga!==l){el._larga=l;el.classList.toggle('larga',l);if(!l)el.scrollTop=0}})}

 /* ----- pintar ----- */
 const sombra=document.createElement('i');sombra.className='mazo-sombra';sombra.setAttribute('aria-hidden','true');raiz.appendChild(sombra);
 PN.forEach((el,k)=>{el.style.zIndex=String(k*2)});
 function pinta(){
  const p=lim(pos,0,ult()),i0=L.indexOf(0),i1=L.indexOf(1),f=!PORT||i1<0?0:i0<0?1:lim(p-i0,0,1);   // f: recorrido de la portada, de 0 a 1
  let tapa=false,mov=null;
  for(let k=PN.length-1;k>=0;k--){const el=PN[k],j=k?L.indexOf(paradaDe(k,0)):0,ty=!k?0:j<0?1:lim(j-p,0,1),ver=!tapa;
   if(el._ty!==ty){el._ty=ty;el.style.transform=k?`translate3d(0,${(ty*100).toFixed(3)}%,0)`:'none'}
   if(el._ver!==ver){el._ver=ver;el.style.visibility=ver?'visible':'hidden'}   // las tapadas del todo no se pintan; las que esperan debajo sí existen, para el teclado y los lectores de pantalla
   if(ver&&ty>0&&ty<1)mov={k,ty};
   if(ver&&ty<=.78&&!visto[k]){visto[k]=true;if(o.alVer)o.alVer(k)}
   if(ty<=0)tapa=true}
  if(mov){sombra.style.zIndex=String(mov.k*2-1);sombra.style.transform=`translate3d(0,${(mov.ty*vh()).toFixed(1)}px,0)`;sombra.style.opacity=Math.min(1,mov.ty*8,(1-mov.ty)*8).toFixed(3)}
  else if(sombra.style.opacity!=='0')sombra.style.opacity='0';
  let cab=0,sec=0;for(let k=1;k<PN.length;k++){const ty=PN[k]._ty;if(ty*vh()<=34)cab=k;if(ty<.45)sec=k}  // la que queda bajo la cabecera (a 34 px) y la que manda en el menú
  if(o.alMover)o.alMover({pos:p,fase:f,cabecera:cab,seccion:sec,moviendo:modo!=='quieto'})}

 /* ----- mover ----- */
 function marcha(m){if(modo===m)return;modo=m;R.classList.toggle('viaje',m!=='quieto')}
 function arranca(){if(!raf){tA=performance.now();raf=requestAnimationFrame(bucle)}}
 function bucle(t){raf=0;const dt=lim((t-tA)/1000,.001,.034);tA=t;
  if(modo==='muelle'){const x=pos-meta,c=vel+W*x,e=Math.exp(-W*dt);let nx=(x+c*dt)*e;vel=(vel-W*c*dt)*e;if(x&&nx*x<0)nx=vel=0;pos=meta+nx;
   if(ab(nx)<.0007&&ab(vel)<.02){acaba();return}}
  else if(modo==='tramo'){const k=lim((t-t0)/1000/dur,0,1),p0=pos;pos=de+(meta-de)*(3*k*k-2*k*k*k)+v0*dur*(k*k*k-2*k*k+k);vel=(pos-p0)/dt;if(k>=1){acaba();return}}
  else return;
  pinta();raf=requestAnimationFrame(bucle)}
 function acaba(){const s=L[lim(meta,0,ult())];L=todas();pos=meta=s;vel=0;marcha('quieto');pinta();const f=alFin;alFin=null;if(o.alLlegar)o.alLlegar(TODAS[s].k,TODAS[s].f);if(f)f()}
 /* ir a una posición de L desde donde esté ahora. op.v: velocidad con la que se suelta; op.prisa: sin el paseo de la portada; op.w: dureza */
 function lleva(m,op){op=op||{};meta=lim(m,0,ult());if(op.v!=null)vel=op.v;
  if(RM||document.hidden||(ab(pos-meta)<.0007&&ab(vel)<.02)){acaba();return}
  if(PORT&&!op.prisa&&L[0]===0&&L[1]===1&&Math.max(pos,meta)<=1.0001){      // el recorrido de la portada va a su ritmo
   de=pos;const x=meta-pos;dur=Math.max(.35,(x>0?PORT.dur:Math.min(PORT.dur,1.3))*ab(x));v0=sg(vel)===sg(x)?lim(vel*dur,-3*ab(x),3*ab(x))/dur:0;t0=performance.now();marcha('tramo')}
  else{W=op.w||7.6;const x=ab(pos-meta);vel=lim(vel,-W*x,W*x);marcha('muelle')}
  arranca()}
 /* un paso adelante o atrás. Durante una animación se suma al destino, no al sitio por el que va; durante el paseo de la portada, lo acelera */
 function paso(d){alFin=null;if(modo==='tramo'&&sg(meta-pos)===d){lleva(meta,{prisa:true});return true}
  const m=lim(meta+d,0,ult());if(m===meta&&modo==='quieto')return false;lleva(m);return true}
 /* directo a un panel: sube (o baja) como una sola cortina, sin enseñar los de en medio */
 function ir(k,op){op=op||{};const s=paradaDe(k,op.fase||0);
  if(op.sinAnimar){L=todas();pos=meta=s;vel=0;alFin=op.luego||null;acaba();return}
  const p=lim(pos,0,ult()),a=Math.min(Math.floor(p+1e-4),ult()),q=Math.max(0,p-a),lo=L[a],hi=q>1e-3?L[Math.min(a+1,ult())]:lo;
  let base=lo;                                                                // la que queda quieta detrás de la que se mueve
  if(s>hi)L=todas().filter(i=>i<=lo||i===hi||i>=s);
  else if(s<lo)L=todas().filter(i=>i<=s||i===lo||i>=hi);
  else if(s===lo||s===hi)L=todas().filter(i=>i<=lo||i>=hi);
  else if(q<.5)L=todas().filter(i=>i<=lo||i>=s);                             // cambio de idea a mitad de un salto: si la cortina acaba de asomar, pasa a ser la nueva
  else{base=s;L=todas().filter(i=>i<=s||i>=hi)}                               // y si ya tapaba media pantalla, baja y deja ver la nueva
  pos=L.indexOf(base)+q;if(modo==='quieto')vel=0;alFin=op.luego||null;lleva(L.indexOf(s),{prisa:op.prisa})}

 /* ¿hay algo bajo el puntero o el dedo que todavía pueda moverse por dentro? hacia d (1 abajo, -1 arriba) o, con x, de lado */
 function dentroDe(t,d,x){for(let el=t&&t.nodeType===1?t:t&&t.parentElement;el&&el!==raiz&&el!==R;el=el.parentElement){
   if(x){if(el.scrollWidth>el.clientWidth+2&&/auto|scroll/.test(getComputedStyle(el).overflowX))return el;continue}
   if(el.scrollHeight<=el.clientHeight+2||!/auto|scroll/.test(getComputedStyle(el).overflowY))continue;
   if(d>0?el.scrollTop+el.clientHeight<el.scrollHeight-2:el.scrollTop>2)return el}return null}
 const lupa=()=>!!G.visualViewport&&visualViewport.scale>1.02;               // con la página ampliada con dos dedos, el gesto es para moverse por ella

 /* ----- la rueda y el panel táctil ----- */
 const rd=Rueda();let tS=0,tW=-1e9;
 function rueda(dy,dentro,t){clearTimeout(tS);const n=performance.now();if(!(ab(t-n)<1000))t=n;tW=n;const d=rd(dy,t,!!dentro);
  if(d){if(modo!=='dedo')paso(d);return}
  if(!dentro&&rd.suelto())tS=setTimeout(()=>{const s=rd.suelto();if(s&&modo!=='dedo'&&!bloq()){rd.vale();paso(s)}},90)}
 addEventListener('wheel',e=>{if(e.ctrlKey||lupa()||bloq()||ab(e.deltaX)>ab(e.deltaY))return;
  const dy=e.deltaMode===1?e.deltaY*18:e.deltaMode===2?e.deltaY*vh():e.deltaY,den=modo==='quieto'&&!rd.inercia()&&dentroDe(e.target,sg(dy));if(!den&&e.cancelable)e.preventDefault();rueda(dy,den,e.timeStamp)},{passive:false});

 /* ----- el dedo ----- */
 let D=null;   // D.mx: lo más que se ha movido; D.fr: la página ha frenado algún aviso, y el iPhone ya no hará el clic
 /* la hora del propio dedo: si el navegador va atascado, los avisos llegan tarde y juntos, pero la velocidad sale bien */
 const hora=x=>{const n=performance.now();return ab(x-n)<3000?x:n};
 function agarra(y,t,y1,t1){D.base=meta;D.paseo=modo==='tramo'?sg(meta-pos):0;D.pos0=pos;D.y0=y;D.H=t1<t?[[y1,t1],[y,t]]:[[y,t]];D.mio=true;vel=0;alFin=null;marcha('dedo')}
 function sigue(y,t){D.H.push([y,t]);while(D.H.length>2&&t-D.H[0][1]>110)D.H.shift();
  pos=lim(lim(D.pos0-(y-D.y0)/vh(),Math.min(D.pos0,D.base-1),Math.max(D.pos0,D.base+1)),0,ult());pinta()}
 function suelta(t,corta){const H=D.H,u=H[H.length-1],b=D.base,g=(D.y0-u[0])/vh(),paseo=D.paseo;let v=0,m=b;D=null;
  if(!corta&&H.length>1&&t-u[1]<110){const dt=(u[1]-H[0][1])/1000;if(dt>.008)v=(H[0][0]-u[0])/vh()/dt}
  if(!corta){const s=sg(v);
   if(ab(v)>.25)m=s===sg(g)||ab(g)<.02?(paseo===s?b:b+s):s>0?Math.ceil(pos-.02):Math.floor(pos+.02);   // con un tirón: una sección en esa dirección
   else if(ab(g)>.15)m=g>0?Math.ceil(pos-.02):Math.floor(pos+.02)}                                      // despacio: si ha recorrido bastante, la siguiente; si no, vuelve
  m=lim(m,0,ult());lleva(m,{v:sg(v)===sg(m-pos)?v:0,prisa:!!paseo&&paseo===sg(m-pos)&&!corta,w:9.4})}
 const deja=()=>{if(D&&(D.fuera||D.mio))suelta(0,true);D=null};
 /* para lo que ocurre dentro de un marco (la carta): él decide que el gesto es vertical y manda dónde está el dedo */
 function dedo(f,y,t,y1,t1){t=hora(t);if(f==='ini'){if(D)deja();if(bloq()||lupa())return;D={fuera:true};agarra(y,t,y1,t1)}else if(!D||!D.fuera)return;else if(f==='mov')sigue(y,t);else suelta(t,f==='nada')}
 const este=e=>{for(const q of e.changedTouches)if(q.identifier===D.id)return q;return null};
 document.addEventListener('touchstart',e=>{const t=hora(e.timeStamp),p=e.changedTouches[0],junto=D&&!D.fuera&&(D.mio||t-D.t<300);
  if(D)deja();if(bloq()||lupa()||(e.touches.length>1&&junto))return;                                      // dos dedos a la vez: ampliar; un dedo apoyado en el borde no estorba al otro
  D={id:p.identifier,x:p.clientX,y:p.clientY,el:e.target,t,mio:null,mx:0,fr:false}},{passive:true});
 document.addEventListener('touchmove',e=>{if(!D||D.fuera||D.mio===false)return;const p=este(e),t=hora(e.timeStamp);if(!p)return;D.mx=Math.max(D.mx,ab(p.clientX-D.x),ab(p.clientY-D.y));
  if(D.mio===null){const ax=ab(p.clientX-D.x),dy=p.clientY-D.y,ay=ab(dy);if(ax<1&&ay<1)return;
   if(ax>ay*1.2){if(ax>=10||dentroDe(D.el,0,true)){D.mio=false;return}if(e.cancelable){e.preventDefault();D.fr=true}return}  // de lado: es de la tira de fotos, no de la página
   if(modo==='quieto'&&dentroDe(D.el,-sg(dy))){D.mio=false;return}                                          // la sección todavía se puede recorrer por dentro
   if(e.cancelable){e.preventDefault();D.fr=true}if(ay<5)return;agarra(p.clientY,t,D.y,D.t)}
  if(e.cancelable)e.preventDefault();sigue(p.clientY,t)},{passive:false});
 const alza=corta=>e=>{if(!D||D.fuera||!este(e))return;const q=!corta&&Toque.es(D,hora(e.timeStamp),e)?D.el:null;if(D.mio)suelta(hora(e.timeStamp),corta||!!q);D=null;if(q)Toque.pulsa(q,e)};
 document.addEventListener('touchend',alza(false),{passive:false});document.addEventListener('touchcancel',alza(true),{passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)deja()});addEventListener('pagehide',deja);

 /* ----- el teclado ----- */
 function porDentro(d){const el=PN[TODAS[L[lim(Math.round(pos),0,ult())]].k];if(modo!=='quieto'||!el._larga)return false;
  if(!(d>0?el.scrollTop+el.clientHeight<el.scrollHeight-2:el.scrollTop>2))return false;el.scrollBy({top:d*vh()*.8,behavior:RM?'auto':'smooth'});return true}
 addEventListener('keydown',e=>{if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||bloq())return;const a=document.activeElement||document.body,k=e.key;
  if(/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)||a.isContentEditable)return;
  if(k===' '&&a!==document.body&&a!==R)return;                              // la barra sobre un botón o un enlace lo pulsa
  const d=k==='ArrowDown'||k==='PageDown'||(k===' '&&!e.shiftKey)?1:k==='ArrowUp'||k==='PageUp'||(k===' '&&e.shiftKey)?-1:0;
  if(d){e.preventDefault();tecla(d,e.repeat)}else if(k==='Home'){e.preventDefault();ir(0)}else if(k==='End'){e.preventDefault();ir(PN.length-1)}});
 function tecla(d,repite){if(repite&&modo!=='quieto')return;if(!porDentro(d))paso(d)}   // con la tecla pulsada, una sección cada vez que se llega
 /* si el foco entra en otra sección (tabulador, lector de pantalla), se va a ella */
 raiz.addEventListener('focusin',e=>{if(modo==='dedo')return;const k=PN.findIndex(p=>p.contains(e.target));if(k<0||TODAS[L[lim(meta,0,ult())]].k===k)return;ir(k,{fase:!k&&PORT&&PORT.final&&PORT.final.contains(e.target)?1:0})});

 /* la página nunca se desplaza: si el navegador la mueve (al cerrar el teclado, al enfocar algo), vuelve a su sitio.
    Mientras se escribe manda el navegador, que la sube para que el teclado no tape el campo. También si el campo está dentro de un marco (la carta) */
 const escribe=()=>{let a=document.activeElement;try{while(a&&a.tagName==='IFRAME')a=a.contentDocument.activeElement}catch(e){}return!!a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&!/^(checkbox|radio)$/.test(a.type)};
 const recoloca=()=>{if(raiz.scrollTop)raiz.scrollTop=0;if(raiz.scrollLeft)raiz.scrollLeft=0;if(!lupa()&&!escribe()&&(scrollX||scrollY))scrollTo(0,0)};
 addEventListener('scroll',recoloca,{passive:true});raiz.addEventListener('scroll',recoloca,{passive:true});addEventListener('focusout',()=>setTimeout(recoloca,80));
 if(G.visualViewport)visualViewport.addEventListener('resize',()=>setTimeout(recoloca,80));   // el teclado se cierra: lo que pasa dentro de un marco no avisa aquí
 const remide=()=>{mide();pinta()};
 addEventListener('resize',remide);addEventListener('orientationchange',()=>setTimeout(remide,250));addEventListener('load',remide);
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(remide);
 if(G.ResizeObserver){const ob=new ResizeObserver(remide);ob.observe(raiz);PN.forEach(el=>{if(!el.dataset.larga)return;const c=el.querySelector(el.dataset.larga)||el.firstElementChild;if(c)ob.observe(c)})}
 R.classList.add('mazo');mide();pinta();
 return{paso,ir,rueda,dedo,tecla,mide:remide,desplaza:k=>PN[k]._ty*vh(),conInercia:()=>rd.inercia()&&performance.now()-tW<160,
  estado:()=>{const s=TODAS[L[lim(Math.round(pos),0,ult())]],m=TODAS[L[lim(meta,0,ult())]];return{pos,modo,panel:s.k,fase:s.f,destino:m.k,faseDestino:m.f,ty:PN.map(e=>e._ty),larga:PN.map(e=>!!e._larga)}}}}
Mazo.Rueda=Rueda;G.Mazo=Mazo;G.Toque=Toque;   // Toque lo usa también la carta, que va en su propio marco
})(typeof window!=='undefined'?window:globalThis);
