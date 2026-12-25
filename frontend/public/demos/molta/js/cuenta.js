/* ============================================================
   CUENTA · avisa al contador de OOOX de que la web se ha abierto o de que se ha pulsado un botón, para el informe del mes.
   Sin cookies, sin guardar nada en el móvil y sin mandar nada de la persona: solo «visita», «llamar»…, el idioma, si es móvil u ordenador y si viene de Google,
   de Instagram o de otro sitio. Solo cuenta si el local tiene contador:'https://…' en data/negocio.js, y nunca en las muestras.
   No cuenta los robots, ni a quien pide que no se le mida (las dos señales que mandan los navegadores), ni las recargas ni el ir y venir dentro de la web, ni a OOOX si abre la web con ?sincontar.
   ============================================================ */
(function(){
'use strict';
const N=window.NEGOCIO||{},U=window.Piezas&&Piezas.enlace(N.contador),EMB=parent!==window;
if(!U||N.demo===true||navigator.webdriver&&!window.__cuentaPrueba||navigator.globalPrivacyControl||navigator.doNotTrack==='1'||/bot|crawl|spider|preview|lighthouse/i.test(navigator.userAgent)||/[?&]sincontar/.test(location.search+(EMB?parent.location.search:'')))return;
const l=document.documentElement.lang||'es',a=Math.min(screen.width,screen.height)<600?'movil':'pc',viene=()=>{let h='';try{h=new URL(document.referrer).hostname}catch(e){return'directo'}
 if(h===location.hostname)return'';if(/^maps\.|maps/.test(document.referrer)&&/google/.test(h))return'maps';return/chatgpt|openai|perplexity|gemini|claude|copilot/.test(h)?'ia':/^(www\.)?google\.|googlequicksearchbox/.test(h)?'google':/instagram/.test(h)?'instagram':/facebook|fb\./.test(h)?'facebook':/tiktok/.test(h)?'tiktok':'otro'};
const di=(q,v)=>{try{navigator.sendBeacon(U.replace(/\/+$/,'')+'/'+N.slug+'/cuenta',[q,l,a,v||''].join('|'))}catch(e){}};
/* la visita: solo al llegar de fuera. La carta que va dentro de la portada no cuenta aparte; la suelta, la del QR, cuenta como visita a la carta */
const t=(performance.getEntriesByType('navigation')[0]||{}).type;if(!EMB&&t!=='reload'&&t!=='back_forward'){const v=viene();if(v){di('visita',v);if(/carta/.test(location.pathname))di('carta')}}
let dado=0;addEventListener('click',e=>{const x=e.target.closest&&e.target.closest('a[href],button');if(!x)return;const h=x.getAttribute('href')||'',L=N.lugar||{};
 if(x.id==='sendPriv')return;if(x.id==='back'){dado=0;return}if(x.id==='waLink'){if(!dado)di('pedido');dado=1}   // un pedido corregido o abierto dos veces es uno, hasta que dice «Ya lo he enviado»
 else if(x.id==='verHoy'||x.dataset.s==='·hoy')di('hoy');else if(/^tel:/.test(h))di('llamar');else if(/wa\.me/.test(h))di(/Os%20escribo/.test(h)&&!x.id?'privado':'whatsapp');else if(x.dataset.href==='lugar.mapa'||h&&h===L.mapa)di('llegar');else if(x.id==='gReview')di('resena');else if(/instagram\.com/.test(h))di('instagram')},{capture:true,passive:true});
})();
