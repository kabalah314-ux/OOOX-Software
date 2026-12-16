/* ============================================================
   PANEL DE RESERVAS · las mesas de un día por horas.
   Lo usan sala.html (vista «Reservas») y asistente.html (la demo del asistente).
   PanelReservas.dias(cfg, ahora)                 → los días que se pueden mirar (hoy y los 13 siguientes abiertos o no)
   PanelReservas.html(S, cfg, fecha, {nuevas})    → HTML del día (las reservas «nuevas» entran resaltadas)
   ============================================================ */
(function(g){
'use strict';
const K=g.SalaNucleo,DIAS=['dom','lun','mar','mié','jue','vie','sáb'];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hhmm=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
const sumar=(f,n)=>{const d=new Date(f+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const dow=f=>new Date(f+'T12:00:00Z').getUTCDay();

function dias(cfg,ahora){const hoy=K.madrid(ahora||Date.now()).fecha,R=cfg.R,out=[];
 for(let i=0;i<=R.antelacion;i++){const f=sumar(hoy,i),ts=R.tramos[dow(f)]||[];
  out.push({fecha:f,corto:i===0?'hoy':i===1?'mañana':DIAS[dow(f)]+' '+(+f.slice(8)),abierto:ts.length>0&&!R.cerrado.includes(f)})}
 return out}

function html(S,cfg,fecha,op){op=op||{};const R=cfg.R,ts=R.tramos[dow(fecha)]||[];
 const lista=(S.reservas||[]).filter(r=>r.fecha===fecha&&r.e==='ok');
 if(!ts.length||R.cerrado.includes(fecha))return `<p class="rp-vacio">Ese día el local está cerrado.</p>`;
 const ini=Math.min(...ts.map(t=>t[0])),fin=Math.max(...ts.map(t=>t[1])),paso=R.paso,cols=(fin-ini)/paso;
 const nuevas=new Set(op.nuevas||[]);
 let h=`<div class="rp" style="--cols:${cols}" role="table" aria-label="Reservas del ${esc(fecha)}">`;
 /* cabecera con las horas en punto */
 h+=`<div class="rp-esq" role="columnheader"></div>`;
 for(let c=0;c<cols;c++){const m=ini+c*paso;h+=`<div class="rp-h" style="grid-column:${c+2}" role="columnheader">${m%60===0?hhmm(m):''}</div>`}
 R.mesas.forEach((m,i)=>{const fila=i+2;
  h+=`<div class="rp-m" style="grid-row:${fila}" role="rowheader"><b>${m.n}</b><small>${m.p}p</small></div>`;
  h+=`<div class="rp-f" style="grid-row:${fila};grid-column:2/span ${cols}"></div>`});
 lista.forEach(r=>r.mesas.forEach((n,j)=>{const i=R.mesas.findIndex(m=>m.n===n);if(i<0)return;
  const c0=Math.round((r.min-ini)/paso),span=Math.round(R.turno/paso);
  h+=`<div class="rp-r${nuevas.has(r.id)?' nueva':''}${r.mesas.length>1?' junta':''}" data-r="${r.id}" style="grid-row:${i+2};grid-column:${c0+2}/span ${span}" role="cell">
   <b>${esc(r.nombre)}</b><small>${hhmm(r.min)} · ${r.personas}p${r.mesas.length>1&&j===0?' · mesas '+r.mesas.join('+'):''}${r.de==='voz'?' · ☎':r.de==='chat'?' · 💬':''}</small></div>`}));
 h+=`</div>`;
 const n=lista.length,p=lista.reduce((s,r)=>s+r.personas,0);
 return `<p class="rp-res">${n?`${n} ${n===1?'reserva':'reservas'} · ${p} ${p===1?'persona':'personas'}`:'Sin reservas ese día todavía.'}</p>${h}`}

g.PanelReservas={dias,html};
})(typeof globalThis!=='undefined'?globalThis:this);
