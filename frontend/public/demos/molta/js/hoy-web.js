/* ============================================================
   HOY HAY, EN LA WEB · lo que el local ha publicado hoy desde su mando, visto por el cliente. Solo lo llevan las webs con mando.
   En la portada: el índice pasa de «26 cosas ricas» a «hoy: tarta de zanahoria», y la franja de arriba (js/aviso.js) lleva a la carta.
   En la carta: «Hoy» es la primera pestaña y la primera sección de la carta entera; también con el QR de siempre y en la mesa. El QR abre un solo plato en grande:
   por eso el botón «La carta», que está siempre a la vista, dice «hoy: menú a 13,50 €», y la carta entera se abre por ahí.
   No se pide por WhatsApp ni desde la mesa, salvo un plato que ya está en la carta y cuesta lo mismo. Va detrás del programa de cada página y usa sus piezas.
   ============================================================ */
(function(){
'use strict';
const H=window.Hoy,tr=LOCAL.t,l=LOCAL.idioma,eur=n=>LOCAL.eur(n).replace(' ','\u00a0'),esc=LOCAL.esc,YO='·hoy';

/* ---------- la portada ---------- */
if(document.documentElement.dataset.pg!=='carta'){
 const ix=$('#ixCarta'),antes=ix.textContent;AVISO.on(()=>{const h=AVISO.hoy(),t=h?tr('hoy: {x}',{x:H.resumen(h,tr,l,eur,34-tr('hoy: {x}',{x:''}).length)}):antes;if(ix.textContent!==t)ix.textContent=t});
 /* la carta va en un marco y puede no haber llegado todavía: se le dice al tocar y otra vez cuando avisa de que está */
 let pend=false;const di=()=>aCarta({ooox:'hoy'});addEventListener('ooox-hoy',()=>{pend=true;closeAll();M.ir(1,{luego:di})});
 addEventListener('message',e=>{if(e.source===cf.contentWindow&&(e.data||{}).ooox==='hoy-listo'&&pend)di()});return}

/* ---------- la carta ---------- */
const cuerpo=$('#sBody'),pest=$('#stabs');let puesto='',visto=false,espera=location.hash==='#hoy';
const enCarta=p=>p.c?D.findIndex(d=>d.id===p.c):-1,sabe=p=>{const k=enCarta(p);return k>=0?D[k].al:p.al&&p.al.map(a=>tr(a))},
 /* con recargo en la terraza, el precio entero de cada cosa, como en el resto de la carta */
 ter=n=>TER?eur(Math.round(Math.round(n*100)*(100+TER)/100)/100):'',terr=n=>TER?tr('En la terraza, {x}.',{x:ter(n)}):'',alergia=a=>a.length?tr('Contiene {x}.',{x:join(a)}):tr('Sin alérgenos declarados.');
function html(h){const P=H.todos({menu:h.menu,platos:h.platos}),alguno=P.some(sabe),nota=p=>{const a=sabe(p);return alguno?`<small>${esc(a?alergia(a):tr('Pregunta al personal por los alérgenos.'))}</small>`:''},nom=p=>esc(H.nom(p,l));let menu='';
 if(h.menu){const m=h.menu,inc=m.incluye.map(k=>tr({pan:'pan',agua:'agua',bebida:'una bebida',vino:'vino',postre:'postre',cafe:'café',postre_o_cafe:'postre o café'}[k]));
  menu=`<div class="hm"><div class="hmt"><h4>${tr('Menú del día')}</h4><b>${eur(m.precio)}</b></div><p>${esc([inc.length?tr('Incluye {x}.',{x:join(inc)}):'',m.medio!=null?tr('Medio menú, {e}.',{e:eur(m.medio)}):'',TER?tr('En la terraza, {x}.',{x:[m.precio,m.medio].filter(x=>x!=null).map(ter).join(' / ')}):'',tr('Hasta las {h}.',{h:m.hasta})].filter(Boolean).join(' '))}</p><div class="hps">`+
   H.PARTES.filter(k=>m.partes[k].length).map(k=>`<div class="hp"><h5>${tr({primeros:'Primeros',segundos:'Segundos',postres:'Postres'}[k])}</h5><ul>${m.partes[k].map(p=>`<li>${nom(p)}${p.sup!=null?` <i>${tr('Suplemento, {e}',{e:eur(p.sup)})}</i>`:''}${nota(p)}</li>`).join('')}</ul></div>`).join('')+'</div></div>'}
 /* las fotos, solo si las tienen todos: media lista con foto y media sin ella queda fea */
 const foto=h.platos.length&&h.platos.every(p=>enCarta(p)>=0),filas=h.platos.map(p=>{const k=enCarta(p),pide=k>=0&&PED&&D[k].price[0]===p.precio,t=`<span class="rt"><span class="r1"><span>${nom(p)}</span><span>${eur(p.precio)}</span></span>${TER?`<span class="r2">${terr(p.precio)}</span>`:''}${alguno?`<span class="r2">${nota(p)}</span>`:''}</span>`;
  return `<div class="row hr${k>=0?'':' solo'}">${k>=0?`<button class="rmain${foto?'':' sinf'}" data-go="${k}">${foto?`<img class="rp" src="${T(k)}" alt="" width="56" height="56" decoding="async">`:''}${t}</button>`:t}${pide?`<button class="rb radd" data-a="${k}" aria-label="${esc(tr('Añadir {p} al pedido',{p:D[k].name}))}">${I.plus}</button>`:''}</div>`}).join('');
 const pie=[alguno?'':tr('Pregunta al personal por los alérgenos.'),MESA&&!STAFF&&P.some(p=>enCarta(p)<0)?tr('Lo de hoy, pídeselo al camarero.'):''].filter(Boolean).join(' '),e=Horario.ahora(AVISO.ahora()),dia=Horario.DIAS[Horario.diaDe(h.f)];
 return`<div class="sh2 sg"><h3>${tr('Hoy')}</h3><span>${esc(tr(dia)+' '+(+h.f.slice(8)))}</span></div>${menu}${filas?`<div class="rows">${filas}</div>`:''}${pie?`<p class="hpie">${esc(pie)}</p>`:''}`}
/* se pone encima de todo sin mover lo que se está leyendo */
function pinta(){const h=AVISO.hoy(),t=h?html(h):'';if(t!==puesto){puesto=t;let s=$('#hoyS'),b=pest.querySelector(`[data-s="${YO}"]`);const y=cuerpo.scrollTop,alto=cuerpo.scrollHeight;
  if(!t){if(s)s.remove();if(b)b.remove()}
  else{if(!s){s=document.createElement('section');s.id='hoyS';s.className='ssec sgrp hoyc';s.dataset.s=s.dataset.g=YO;cuerpo.insertBefore(s,cuerpo.firstChild);b=document.createElement('button');b.dataset.s=YO;b.textContent=tr('Hoy');pest.insertBefore(b,pest.firstChild)}s.innerHTML=t}
  pest.classList.toggle('conhoy',!!t);if(y>0)cuerpo.scrollTop=Math.max(0,y+cuerpo.scrollHeight-alto);spy()}
 lista();if(t&&espera){espera=false;ver()}}
/* el botón «La carta»: la segunda línea dice lo de hoy en vez de «Cafés, 1 de 10» */
const lleno=fill;fill=i=>{lleno(i);lista()};fill.last=cur;let decia='';
function lista(){const e=$('#list small'),h=AVISO.hoy();if(!e)return;if(!e.dataset.hoy)decia=e.textContent;if(h){e.dataset.hoy=1;e.textContent=tr('hoy: {x}',{x:H.resumen(h,tr,l,LOCAL.eur,34)});if(h.menu&&e.scrollWidth>e.clientWidth)e.textContent=tr('Menú del día')}   /* nunca un precio a medias: «menú a 1…» */else if(e.dataset.hoy){delete e.dataset.hoy;e.textContent=decia}}
function ver(){if(!puesto){espera=true;return}visto=true;if(!DOCK()&&!document.body.classList.contains('sheet-open')){closeCart();openSheet()}cuerpo.scrollTop=0;spy()}
/* la primera vez, o mirando el primer plato, la carta entera se abre por lo de hoy; después, por el plato en el que estás, como siempre */
$('#list').onclick=()=>{openSheet();if(puesto&&(!visto||cur===0)&&!DOCK()){visto=true;cuerpo.scrollTop=0;spy()}};
/* con la lista fija al lado («mitad», en el ordenador) se empieza viendo lo de hoy; en cuanto se pasa de plato, la lista lo sigue */
const sigue=veFila,primero=cur;let movido=false;veFila=i=>{if(i!==primero)movido=true;if(movido||!puesto)sigue(i)};
AVISO.on(pinta);addEventListener('ooox-hoy',ver);addEventListener('message',e=>{if(e.source===parent&&(e.data||{}).ooox==='hoy')ver()});aWeb({ooox:'hoy-listo'});
})();
