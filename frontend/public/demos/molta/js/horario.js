/* ============================================================
   HORARIO · cuándo está abierto el local. Lo usan la portada («abierto ahora») y la carta (horas de recogida).
   Las horas son siempre las de Madrid, esté donde esté el móvil del cliente.
   - horario: por día de la semana (0 domingo … 6 sábado), uno o varios tramos; [] es cerrado.
   - festivos: fechas sueltas que mandan sobre la semana: {'2026-12-25':[],'2027-01-05':[['9:00','14:00']]}
   - Un tramo que cierra «antes» de abrir acaba de madrugada: ['20:00','00:30'] cierra a las 00:30 del día siguiente.
   Las reservas (js/sala-nucleo.js) siguen las mismas reglas.
   ============================================================ */
(function(g){
'use strict';
/* cuántos días se mira hacia delante para saber cuándo abre: hay quien cierra dos meses */
const LEJOS=120;
const D=1440,DIAS=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'],
 MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
/* en qué idioma se escribe (js/idiomas.js); sin él, y para lo que lee el local, en castellano */
const es=(s,v)=>s.replace(/\{(\w+)\}/g,(m,k)=>v&&v[k]!=null?v[k]:m),tr=(s,v)=>g.Idioma?g.Idioma.t(s,v):es(s,v);
const min=s=>{const m=/^(\d{1,2}):(\d{2})$/.exec(String(s||'').trim());return m&&+m[2]<60&&m[1]*60+ +m[2]<=D?m[1]*60+ +m[2]:null};
const hora=m=>{m=((m%D)+D)%D;return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')};
const diaDe=f=>new Date(f+'T12:00:00Z').getUTCDay();
const suma=(f,n)=>{const d=new Date(f+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
function ahora(t){const p={};new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(t==null?new Date():new Date(t)).forEach(x=>{p[x.type]=x.value});
 const f=p.year+'-'+p.month+'-'+p.day;return{fecha:f,dia:diaDe(f),min:(+p.hour%24)*60+ +p.minute}}
const festivo=(N,f)=>Array.isArray((N.festivos||{})[f])?N.festivos[f]:null;

/* los tramos de una fecha, en minutos desde sus 0:00; el que acaba de madrugada pasa de 1440 */
function tramos(N,f){return(festivo(N,f)||(N.horario||{})[diaDe(f)]||[]).map(([a,b])=>[min(a),min(b)]).filter(([a,b])=>a!=null&&b!=null)
 .map(([a,b])=>[a,b<=a?b+D:b]).sort((x,y)=>x[0]-y[0])}

/* ¿está abierto? {abierto:true, hasta, siempre} o {abierto:false, abre:{dentro (días), dia, fecha, hora}} */
function estado(N,t){const n=ahora(t);
 const hoy=tramos(N,n.fecha).find(([a,b])=>n.min>=a&&n.min<b),noche=tramos(N,suma(n.fecha,-1)).find(([,b])=>n.min+D<b);
 if(hoy||noche){let fin=hoy?hoy[1]:noche[1]-D;
  for(let i=0;i<8;i++){const d=Math.floor(fin/D),r=tramos(N,suma(n.fecha,d)).find(([a,b])=>a<=fin-d*D&&b>fin-d*D);if(!r)break;fin=d*D+r[1]}   // un tramo pegado al siguiente (abierto 24 horas) es el mismo
  return{abierto:true,hasta:hora(fin),siempre:fin-n.min>=D,ahora:n}}
 for(let k=0;k<=LEJOS;k++){const f=suma(n.fecha,k),s=tramos(N,f).find(([a])=>k>0||a>n.min);if(s)return{abierto:false,abre:{dentro:k,dia:DIAS[diaDe(f)],fecha:f,hora:hora(s[0])},ahora:n}}
 return{abierto:false,abre:null,ahora:n}}

const cuando=(a,T)=>a.dentro===0?T('hoy'):a.dentro===1?T('mañana'):a.dentro<7?T('el {dia}',{dia:T(a.dia)}):T('el {n} {demes}',{n:+a.fecha.slice(8),demes:T('de '+MESES[+a.fecha.slice(5,7)-1])});
/* un día corto: «3 de agosto»; sin el mes si solo:true */
const corta=(f,T,solo)=>solo?String(+f.slice(8)):T('{n} {demes}',{n:+f.slice(8),demes:T('de '+MESES[+f.slice(5,7)-1])});
const enTexto=r=>r.map(([a,b])=>a===0&&b===D?tr('abierto las 24 horas'):tr('de {a} a {b}',{a:hora(a),b:hora(b)})).join(' '+tr('y')+' ');
/* las frases de la web. larga: la de la visita; corta: la del índice de la portada (vacías si el local no tiene horario) */
function frases(N,t){const e=estado(N,t),a=e.abre;let larga='',corta='';
 if(e.abierto){larga=e.siempre?tr('Abierto las 24 horas.'):tr('Ahora mismo está abierto, hasta las {h}.',{h:e.hasta});corta=e.siempre?tr('abierto las 24 horas'):tr('abierto hasta las {h}',{h:e.hasta})}
 else if(a){const d=cuando(a,tr);larga=a.dentro===0?tr('Abre hoy a las {h}.',{h:a.hora}):tr('Ahora está cerrado: abre {d} a las {h}.',{d,h:a.hora});corta=tr('abre {d} a las {h}',{d,h:a.hora})}
 else if(Object.values(N.horario||{}).flat().some(r=>Array.isArray(r)&&min(r[0])!=null&&min(r[1])!=null)){larga=tr('Ahora está cerrado.');corta=tr('ahora cerrado')}
 const m=suma(e.ahora.fecha,1),x=festivo(N,m);if(x&&(e.abierto||(a&&a.dentro===0)))larga+=' '+(x.length?tr('Mañana, horario especial: {t}.',{t:enTexto(tramos(N,m))}):tr('Mañana, cerrado.'));
 return{larga,corta,estado:e}}

/* a qué horas se puede recoger un pedido hecho ahora: solo con el local abierto. prepara: minutos que hacen falta;
   abre: primera hora del día para recoger, si no es la de abrir; dias: con cuántos días de antelación se puede. Devuelve [{chip, frase}]; vacío si no hay horario.
   chip es lo que lee el cliente, en su idioma; frase es lo que lee el local en el pedido, siempre en castellano */
function recogida(N,t,o){o=Object.assign({prepara:10,paso:15,cuantas:4,abre:'',dias:3},o);const n=ahora(t),out=[],techo=m=>Math.ceil(m/o.paso)*o.paso;
 for(let k=-1;k<=o.dias&&!out.length;k++){const f=suma(n.fecha,k),ya=n.min-k*D;   // ya: el minuto de ahora contado desde las 0:00 de ese día
  tramos(N,f).forEach(([a,b],i)=>{if(out.length>=o.cuantas||ya+o.prepara>b)return;
   const ini=i===0&&min(o.abre)>a?min(o.abre):a+o.prepara;let m;   // ini: desde cuándo se puede recoger ese día
   if(ya+o.prepara>=ini){out.push({chip:tr('En {n} minutos',{n:o.prepara}),frase:'en '+o.prepara+' minutos'});m=techo(ya+o.prepara+1)}else m=techo(ini);
   for(;m<=b&&out.length<o.cuantas;m+=o.paso){const h=hora(m),real=suma(f,Math.floor(m/D)),d=k+Math.floor(m/D);
    if(d<=0||m-ya<360)out.push({chip:h,frase:'a las '+h});   // dentro de un rato, aunque ya sea pasada la medianoche
    else{const q={dentro:d,dia:DIAS[diaDe(real)],fecha:real},c=cuando(q,tr);out.push({chip:c.charAt(0).toUpperCase()+c.slice(1)+', '+h,frase:cuando(q,es)+' a las '+h})}}})}
 return out}

g.Horario={ahora,tramos,estado,frases,recogida,festivo,min,hora,suma,diaDe,cuando,corta,enTexto,DIAS};
})(typeof globalThis!=='undefined'?globalThis:this);
