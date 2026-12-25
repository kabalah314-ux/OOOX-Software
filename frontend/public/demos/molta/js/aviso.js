/* ============================================================
   AVISO · lo que el local ha dicho desde su mando (mando.html): hoy cerramos, vacaciones, pausa, agotado, la frase de arriba y lo que hay hoy.
   La web se abre con el horario de siempre y pregunta a la vez, sin esperar. Si el servidor no contesta, se queda como estaba y no se dice nada.
   Pregunta una vez al abrir, y otra al volver a la página o al abrir el pedido si ha pasado un minuto. Nunca cada poco: el cupo gratis es de todos.
   La carta que va dentro de la portada no pregunta: usa lo que ya sabe la portada. En las muestras todo pasa en este navegador.
     AVISO.on(f) · AVISO.pide(ms) · AVISO.out() lo agotado · AVISO.pausa() hasta qué hora, o '' · AVISO.hoy() el menú y los platos de hoy, o null · AVISO.ahora() la hora del servidor
   ============================================================ */
window.AVISO=(function(){
'use strict';
const N=window.NEGOCIO,K=window.MandoNucleo,H=window.Horario,R=document.documentElement,BASE=Object.assign({},N.festivos),SIN=Object.assign({},N,{festivos:BASE}),subs=[],U=Piezas.enlace(N.mando).replace(/\/+$/,''),KEY='ooox_mando_'+N.slug;
let P=null,des=0,visto=0,en=null,reloj=0,madre=null;try{if(parent!==window&&parent.AVISO)madre=parent.AVISO}catch(e){}
const ahora=()=>Date.now()+des,emite=()=>subs.forEach(f=>{try{f()}catch(e){console.error(e)}});
/* lo que hay hoy, si es de hoy y el local aún no ha cerrado (js/hoy-nucleo.js) */
const hoy=()=>P&&P.hoy?window.Hoy.visible(N,P.hoy,ahora()):null;
function entra(p){if(!p||typeof p!=='object'||p.error)return;P=p;visto=Date.now();des=p.t&&Math.abs(p.t-visto)>5000?p.t-visto:0;N.festivos=K.festivos(BASE,P);
 clearTimeout(reloj);if(P.pausa>ahora())reloj=setTimeout(emite,Math.min(P.pausa-ahora()+500,2e9));   // la pausa se acaba sola, sin recargar
 emite()}
/* el menú, el cierre y el día también se acaban solos: con la página abierta se repasa cada minuto, sin preguntar al servidor, y solo se avisa si ha cambiado */
if(!madre){let antes='';const mira=()=>{const h=P&&P.hoy?JSON.stringify(hoy()):'';if(h!==antes){antes=h;emite()}};subs.push(()=>{antes=P&&P.hoy?JSON.stringify(hoy()):''});setInterval(mira,60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)mira()})}
/* ---------- la franja de arriba. Empuja la cabecera y las secciones (--fr en css/base.css); se pone con la página quieta, para no dar un salto a media pasada ---------- */
let F=null,alto=-1;
const quieta=()=>{try{return typeof M==='undefined'||!M.estado||M.estado().modo==='quieto'}catch(e){return true}};
function mide(){const h=F&&!F.hidden?Math.ceil(F.getBoundingClientRect().height-(parseFloat(getComputedStyle(F).getPropertyValue('--sat'))||0)):0;if(h===alto)return false;alto=h;R.style.setProperty('--fr',h+'px');R.classList.toggle('con-franja',h>0);return true}
/* si no hay nada que avisar, dice lo que hay hoy, y tocarla lleva a la carta (js/hoy-web.js) */
function franja(veces){const l=window.Idioma?Idioma.actual():'es',h=hoy();let t=K.franja(SIN,N,P,ahora(),l),b=false;if(!t&&h){t=LOCAL.t('Hoy hay {x}.',{x:window.Hoy.resumen(h,LOCAL.t,l,LOCAL.eur,48)});b=true}if(!F){if(!t)return;F=document.createElement('p');F.className='franja';F.id='franja';F.setAttribute('role','status');F.hidden=true;document.body.appendChild(F)}
 if(F.textContent===t&&F.hidden===!t&&!!F.firstElementChild===b)return;if(!quieta()&&(veces||0)<40){setTimeout(()=>franja((veces||0)+1),250);return}
 F.textContent=b?'':t;if(b){const x=document.createElement('button');x.type='button';x.id='verHoy';x.textContent=t;x.onclick=()=>dispatchEvent(new Event('ooox-hoy'));F.appendChild(x)}
 F.classList.toggle('toca',b);F.hidden=!t;if(mide()){emite();requestAnimationFrame(()=>dispatchEvent(new Event('resize')))}}
/* ---------- lo que lee Google si ejecuta la página: los mismos días sueltos, en la ficha ---------- */
function ficha(){const s=document.querySelector('script[type="application/ld+json"]');if(!s||!P||!(P.dias||P.vac))return;try{const f=JSON.parse(s.textContent),D=Object.keys(N.festivos).filter(d=>JSON.stringify(N.festivos[d])!==JSON.stringify(BASE[d])),hh=x=>x.padStart(5,'0');
 f.openingHoursSpecification=(f.openingHoursSpecification||[]).filter(x=>!D.includes(x.validFrom)).concat(D.flatMap(d=>(N.festivos[d].length?N.festivos[d].map(r=>r[0]===r[1]?['0:00','24:00']:r):[['00:00','00:00']]).map(([a,b])=>({'@type':'OpeningHoursSpecification',validFrom:d,validThrough:d,opens:hh(a),closes:hh(b)}))));s.textContent=JSON.stringify(f)}catch(e){}}

if(madre){const copia=()=>{const p=madre.P();if(!p)return;R.style.setProperty('--fr',parent.document.documentElement.style.getPropertyValue('--fr')||'0px');if(p!==P)entra(p);else emite()};madre.on(copia);addEventListener('load',copia)}
else{
 subs.push(franja,ficha);addEventListener('resize',()=>{if(F&&mide()){emite();requestAnimationFrame(()=>dispatchEvent(new Event('resize')))}});
 if(!U){const lee=()=>{let E=null;try{E=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(E)entra(K.publico(Object.assign(K.nuevo(),E),Date.now()))};lee();addEventListener('storage',e=>{if(e.key===KEY)lee()})}   // la muestra
}
function pide(ms){if(madre)return madre.pide(ms);if(!U||en||(ms&&Date.now()-visto<ms))return;const c=new AbortController(),t=setTimeout(()=>c.abort(),10000);en=fetch(U+'/'+N.slug+'/mando',{signal:c.signal}).then(r=>r.ok?r.json():null).then(entra).catch(()=>{}).finally(()=>{clearTimeout(t);en=null})}
if(!madre){pide(0);document.addEventListener('visibilitychange',()=>{if(!document.hidden){franja();pide(60000)}});setInterval(()=>{if(!document.hidden)franja()},60000)}   // lo que dice la franja también caduca con la página abierta o sin servidor
return{on:f=>{subs.push(f);if(P)try{f()}catch(e){console.error(e)}},pide,ahora,P:()=>P,out:()=>P&&P.agotado||[],pausa:()=>P&&P.pausa>ahora()?H.hora(H.ahora(P.pausa).min):'',hoy};
})();
