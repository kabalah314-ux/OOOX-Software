/* ============================================================
   NÚCLEO DEL ASISTENTE DE RESERVAS · el bucle del agente.
   Corre en el navegador (la demo) y en Node (las pruebas). El modelo de IA vive
   en el servidor (Cloudflare Worker) y solo PROPONE herramientas: quien decide si
   hay mesa es el motor (sala-nucleo.js). Las confirmaciones salen de plantillas
   con los datos del motor, nunca del texto libre del modelo.

   turno(conv, texto, {modelo, motor, ahora, onPaso})  →  {texto, pasos, fin}
     conv     historial {role, content, ...} (se va llenando)
     modelo   async (mensajes, contexto) => {texto} | {herramientas:[{name, arguments}]}
     motor    {disponibilidad(q), reservar(d), cambiar(d), anular(d), carta(q), reservas()}
   ============================================================ */
(function(g){
'use strict';
const MAX_VUELTAS=4,MAX_MSG=300,MAX_TURNOS=12;
const DIAS=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];

/* las herramientas que se le ofrecen al modelo (mismo formato que Workers AI / OpenAI) */
const HERRAMIENTAS=[
 {name:'disponibilidad',description:'Horas libres de un día para un número de personas. Úsala SIEMPRE antes de proponer una hora.',
  parameters:{type:'object',properties:{fecha:{type:'string',description:'El día tal como lo dice el cliente: "mañana", "el sábado", "20 de diciembre"'},personas:{type:'integer'},hora:{type:'string',description:'HH:MM si el cliente pide una hora'}},required:['fecha','personas']}},
 {name:'reservar',description:'Crea la reserva. Solo cuando tienes día, hora, personas y nombre.',
  parameters:{type:'object',properties:{fecha:{type:'string'},hora:{type:'string',description:'HH:MM'},personas:{type:'integer'},nombre:{type:'string'}},required:['fecha','hora','personas','nombre']}},
 {name:'buscar_reserva',description:'Busca una reserva que ya existe por el nombre. Úsala en cuanto el cliente hable de una reserva suya: te da día, hora y personas, así no se los tienes que preguntar.',
  parameters:{type:'object',properties:{nombre:{type:'string'}},required:['nombre']}},
 {name:'cambiar',description:'Cambia una reserva que ya existe. Basta el nombre: NO pidas la fecha ni la hora originales. Pasa solo lo que cambia (fecha, hora o personas).',
  parameters:{type:'object',properties:{nombre:{type:'string'},fecha:{type:'string'},hora:{type:'string'},personas:{type:'integer'}},required:['nombre']}},
 {name:'anular',description:'Anula una reserva que ya existe. Basta el nombre: no pidas más datos.',
  parameters:{type:'object',properties:{nombre:{type:'string'}},required:['nombre']}},
 {name:'ver_carta',description:'Busca en la carta: platos, precios y alérgenos. "sin" = alérgeno a evitar (gluten, leche, huevo, frutos de cáscara).',
  parameters:{type:'object',properties:{buscar:{type:'string'},sin:{type:'string'}}}},
 {name:'pasar_a_persona',description:'Pasa la conversación al personal: grupos de más de 8, quejas, alergias graves o lo que no sepas resolver.',
  parameters:{type:'object',properties:{motivo:{type:'string'}},required:['motivo']}}
];

/* lo que el modelo necesita saber del local (sale de NEGOCIO) */
function contexto(N,ahora){const p=new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',weekday:'long',day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(ahora));
 const h=[1,2,3,4,5,6,0].map(d=>{const t=(N.horario||{})[d]||[];return DIAS[d]+' '+(t.length?t.map(x=>x.join('-')).join(' y '):'cerrado')}).join('; ');
 const R=N.reservas||{};
 return{ahora:p,local:N.nombre+' ('+N.apellido+')',direccion:N.lugar.calle+', '+N.lugar.zona,como:N.lugar.como,horario:h,
  reservas:'Mesas para 1 a '+(R.max||8)+' personas, turnos de '+(R.turno||90)+' min, hasta '+(R.antelacion||14)+' días de antelación. Días cerrados: '+(R.cerrado||[]).join(', '),
  faq:((N.llamadas||{}).faq||[]).map(x=>x[0]+' '+x[1]).join(' | ')}}

/* ---------- plantillas: lo que se confirma lo escribe el código, no el modelo ---------- */
const fechaLarga=f=>{const d=new Date(f+'T12:00:00Z');return DIAS[d.getUTCDay()]+' '+d.getUTCDate()+' de '+['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'][d.getUTCMonth()]};
const mesasTxt=m=>m.length>1?'mesas '+m.join(' y '):'mesa '+m[0];
const PLANTILLA={
 reservar:r=>`¡Hecho! Reserva confirmada: ${r.personas} ${r.personas===1?'persona':'personas'}, ${fechaLarga(r.fecha)} a las ${r.hora}, ${mesasTxt(r.mesas)}, a nombre de ${r.nombre}. Si necesitas cambiar algo, escríbeme.`,
 cambiar:r=>`Cambiado: ahora sois ${r.personas}, ${fechaLarga(r.fecha)} a las ${r.hora}, ${mesasTxt(r.mesas)}, a nombre de ${r.nombre}.`,
 anular:r=>`Anulada la reserva de ${r.nombre} del ${fechaLarga(r.fecha)} a las ${r.hora}. ¡Esperamos verte otro día!`,
 pasar:()=>'Esto mejor te lo resuelve una persona del equipo: le paso tu mensaje al local y te contestan en cuanto puedan.'
};
const ERRORES={fecha:'no se entiende el día',pasada:'ese día ya ha pasado',lejos:'solo se reserva hasta 14 días vista',cerrado:'ese día el local está cerrado',
 grupo:'grupo demasiado grande para el asistente: usa pasar_a_persona',hora:'falta la hora o no se entiende',hora_fuera:'esa hora no se puede reservar (fuera de horario, ya pasada o demasiado cerca del cierre)',
 completo:'no hay mesa a esa hora',nombre:'falta el nombre',personas:'falta cuántas personas',no_encontrada:'no hay ninguna reserva con ese nombre',sin_reservas:'el local no acepta reservas',permiso:'no permitido'};

/* ---------- comprobación del texto libre del modelo ---------- */
const PELIGRO=/\b(es segur[oa]|sin (ning[uú]n )?riesgo|puedes comerl[oa] sin|no (te )?(har[aá]|pasa) nada|es apt[oa] para (cel[ií]ac|al[eé]rgic))/i;
function revisar(texto,{precios,horasOk}){const t=String(texto||'').trim();const problemas=[];
 if(!t)problemas.push('vacío');
 if(PELIGRO.test(t))problemas.push('salud');
 (t.match(/\d+(?:[.,]\d{1,2})?\s?€/g)||[]).forEach(x=>{const v=+x.replace('€','').replace(',','.').trim();if(!precios.has(Math.round(v*100)))problemas.push('precio '+x)});
 (t.match(/\b([01]?\d|2[0-3])[:.h]([0-5]\d)\b/g)||[]).forEach(x=>{const m=x.replace(/[.h]/,':');const[h,mi]=m.split(':').map(Number);if(!horasOk(h*60+mi))problemas.push('hora '+x)});
 if(/<[a-z\/!]/i.test(t))problemas.push('html');
 return problemas}
const RESPUESTA_SEGURA='Perdona, no lo he entendido bien. ¿Me dices qué día, a qué hora y cuántas personas sois?';

/* un grupo que no cabe pasa a una persona siempre: lo decide el código, no la IA. Se cuenta como lo diría alguien: «somos 12», «para 15 personas», «we are 14» */
function grupo(t,max){const s=' '+String(t).toLowerCase()+' ',n=[/\s(?:somos|seremos|seríamos|som|serem|we are|we're|we’re)\s+(?:unos |unas |uns |unes |about )?(\d{1,3})(?=[\s,.;:!?])/,/\s(\d{1,3})\s+(?:personas|persones|people|comensales|comensals|guests)(?=[\s,.;:!?])/].map(r=>+(r.exec(s)||[])[1]||0);return Math.max(...n)>max}
/* ---------- el bucle ---------- */
async function turno(conv,texto,op){const pasos=[],paso=p=>{pasos.push(p);op.onPaso&&op.onPaso(p)};
 const limpio=String(texto||'').slice(0,MAX_MSG).trim();if(!limpio)return{texto:'',pasos,fin:false};
 if(conv.filter(m=>m.role==='user').length>=MAX_TURNOS)return{texto:'Hemos hablado mucho 🙂. Reinicia la demo para empezar otra conversación.',pasos,fin:true};
 conv.push({role:'user',content:limpio});
 const max=((op.motor||{}).cfg||{}).R&&op.motor.cfg.R.max,pasa=motivo=>{const t=PLANTILLA.pasar();conv.push({role:'assistant',content:t});return{texto:t,pasos,fin:false,pasa:motivo}};
 if(max&&grupo(limpio,max)){paso({tipo:'herramienta',name:'pasar_a_persona',args:{motivo:'grupo grande'}});return pasa('grupo grande')}
 let negada=null; /* hora que el cliente pidió y no estaba libre en este turno */
 for(let v=0;v<MAX_VUELTAS;v++){
  paso({tipo:'pensando'});
  let r;try{r=await op.modelo(conv)}catch(e){paso({tipo:'error',error:String(e&&e.message||e)});return{texto:null,pasos,fin:false,caido:true}}
  if(r.herramientas&&r.herramientas.length){
   const ids=r.herramientas.map((h,i)=>'t'+v+'_'+i+'_'+conv.length);
   conv.push({role:'assistant',content:'',tool_calls:r.herramientas.map((h,i)=>({id:ids[i],name:h.name,arguments:h.arguments}))});
   for(const [i,h] of r.herramientas.entries()){
    const args=typeof h.arguments==='string'?(()=>{try{return JSON.parse(h.arguments)}catch(e){return{}}})():(h.arguments||{});
    paso({tipo:'herramienta',name:h.name,args});
    let res;
    const hm=s=>{const m=/^(\d{1,2})(?::(\d{2}))?/.exec(String(s||'').trim());return m?(+m[1])*60+(+(m[2]||0)):null};
    if(h.name==='reservar'&&negada!=null&&hm(args.hora)!==negada)
     res={error:'elige_cliente',explica:'El cliente pidió otra hora que no está libre. No reserves otra hora por tu cuenta: ofrécele las alternativas y espera a que elija.'};
    else res=await ejecutar(h.name,args,op.motor);
    if(h.name==='disponibilidad'&&res.hora&&!res.hora.libre)negada=hm(res.hora.hora);
    paso({tipo:'resultado',name:h.name,res});
    conv.push({role:'tool',name:h.name,tool_call_id:ids[i],content:JSON.stringify(res).slice(0,1500)});
    /* las acciones que cambian algo terminan el turno con su plantilla */
    if(res.ok&&res.reserva){const t=PLANTILLA[h.name==='reservar'?'reservar':h.name==='cambiar'?'cambiar':'anular'](res.reserva);conv.push({role:'assistant',content:t});return{texto:t,pasos,fin:false,reserva:res.reserva,accion:h.name}}
    if(h.name==='pasar_a_persona')return pasa(args.motivo||'');
    if(res.error==='grupo')return pasa('grupo grande');
   }
   continue}
  let t=String(r.texto||'').trim();const prob=revisar(t,op.guardas||guardas(op.motor));
  if(prob.length){paso({tipo:'corregido',problemas:prob,original:t});t=RESPUESTA_SEGURA}
  conv.push({role:'assistant',content:t});return{texto:t,pasos,fin:false}}
 const t='Perdona, me he liado. ¿Me lo repites en una frase: día, hora, personas y nombre?';conv.push({role:'assistant',content:t});return{texto:t,pasos,fin:false}}

async function ejecutar(name,a,M){try{
 switch(name){
  case'disponibilidad':{const r=await M.disponibilidad({fecha:a.fecha,personas:a.personas|0,hora:a.hora});return r.error?{error:r.error,explica:ERRORES[r.error]||r.error,fecha:r.fecha,max:r.max}:r}
  case'reservar':case'cambiar':case'anular':{const r=await M[name]({fecha:a.fecha,hora:a.hora,personas:a.personas==null?undefined:a.personas|0,nombre:a.nombre});
   return r.error?{error:r.error,explica:ERRORES[r.error]||r.error,fecha:r.fecha,hora:r.hora}:r}
  case'ver_carta':return M.carta({buscar:a.buscar,sin:a.sin});
  case'buscar_reserva':{const n=String(a.nombre||'').trim().toLowerCase();if(!n)return{error:'nombre',explica:ERRORES.nombre};
   const l=(M.reservas()||[]).filter(r=>r.e==='ok'&&r.nombre.toLowerCase()===n);
   return l.length?{reservas:l.map(r=>({nombre:r.nombre,fecha:r.fecha,hora:r.hora,personas:r.personas}))}:{error:'no_encontrada',explica:ERRORES.no_encontrada}}
  case'pasar_a_persona':return{ok:true};
  default:return{error:'herramienta',explica:'esa herramienta no existe'}}
 }catch(e){return{error:'interno'}}}

/* el motor de la demo: SalaNucleo sobre un estado (navegador: SALA; pruebas: un estado en memoria) */
function motorDe(K,N,S,cfg,{aplicar,ahora}){const t=()=>ahora?ahora():Date.now();
 const act=(tipo,d)=>aplicar?aplicar(tipo,d):K.aplicar(S,cfg,Object.assign({tipo},d),{rol:'agente'},t());
 return{
  disponibilidad:q=>K.disponibilidad(S,cfg,q,t()),
  reservar:d=>act('reservar',d),cambiar:d=>act('cambiarReserva',d),anular:d=>act('anularReserva',d),
  carta(q){const b=String(q.buscar||'').toLowerCase(),sin=String(q.sin||'').toLowerCase();
   const l=N.carta.productos.filter(p=>(!b||(p.name+' '+p.line+' '+p.sec).toLowerCase().includes(b))&&(!sin||!p.al.some(x=>x.includes(sin))));
   return{productos:l.slice(0,12).map(p=>({nombre:p.name,precio:p.price.map(x=>x.toFixed(2).replace('.',',')+' €').join(' / '),alergenos:p.al.join(', ')||'ninguno declarado'})),
    total:l.length,nota:N.carta.nota}},
  reservas:()=>K.reservasDe(S),
  N,cfg}}

/* precios de la carta y horas de apertura, para revisar el texto libre */
function guardas(M){const N=M.N,precios=new Set();N.carta.productos.forEach(p=>p.price.forEach(x=>precios.add(Math.round(x*100))));
 const tramos=[];Object.values(N.horario).forEach(ts=>ts.forEach(([a,b])=>{const f=s=>{const[h,m]=s.split(':').map(Number);return h*60+m};const x=f(a),y=f(b);tramos.push([x,y<=x?y+1440:y])}));
 return{precios,horasOk:m=>tramos.some(([a,b])=>(m>=a&&m<=b)||(m+1440>=a&&m+1440<=b))}}

g.AsistenteNucleo={HERRAMIENTAS,contexto,turno,motorDe,revisar,PLANTILLA,MAX_MSG,MAX_TURNOS};
})(typeof globalThis!=='undefined'?globalThis:this);
