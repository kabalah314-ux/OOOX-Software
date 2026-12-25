/* ============================================================
   EL MANDO · las reglas de lo que el local cambia desde su móvil: hoy cerramos, vacaciones, pausa de pedidos, agotado, la frase y lo que hay hoy.
   El mismo archivo lo usan la web, la página del mando (mando.html), el servidor (servidor/mando.mjs) y las pruebas.

   Lo que se guarda (E). Todo tiene fin y se quita solo; nadie tiene que acordarse de volver a abrir:
     dias      {'2026-12-25':[], '2026-12-26':[['9:00','16:00']]}   el horario de un día suelto. Manda sobre data/negocio.js
     vac       [['2027-08-03','2027-08-20']]                        cerrado, los dos días incluidos. Si dos se pisan, se juntan
     pausa     1766660000000                                        no se cogen pedidos para recoger hasta ese momento (ms)
     agotado   {croissant:'2026-12-25'}                             hasta que acabe ese día · '9999-12-31': hasta que lo digan
     frase     {es, ca, en, hasta:'2026-12-27'}                     una línea arriba de la web, sin direcciones ni teléfonos: si roban un enlace, no sirve para pedir dinero
     hoy       {f, t, menu, platos}                                 el menú y los platos de hoy, o del próximo día que se abre (js/hoy-nucleo.js)
     menu      true o false: ¿este local da menú del día? Lo enciende el dueño. null: no lo ha dicho, y manda lo de serie (daMenu). No caduca: no es de un día
     vh        cuántas veces ha cambiado el horario, para poder deshacer sin pisar lo que haya hecho otro
     g         {dias, vac}: lo último que ya está puesto en Google. Lo que no coincida con lo de ahora está pendiente
     abrir     ['2027-08-20']: el último día de cada cierre de una semana o más. Google no lo reabre solo: ese día se avisa, y sigue pendiente hasta que alguien lo quite allí
   El día del local acaba a las 6 de la mañana: a la una de la noche, «hoy» sigue siendo la noche que se está trabajando.
   Pero lo que se marca a partir de las 4 es del día que empieza: una panadería que abre a las 5 no lo pierde a las 6.
   Quién puede: el dueño, todo. El equipo, solo la pausa y lo que se ha acabado hoy.
   ============================================================ */
(function(g){
'use strict';
const H=()=>g.Horario,MINUTO=60000,SIEMPRE='9999-12-31',FECHA=/^\d{4}-\d\d-\d\d$/,ID=/^[a-z0-9][a-z0-9-]{0,59}$/;
const TOPE={dias:60,agotado:200,frase:90,adelante:400,vacaciones:120,veces:4,pausa:180};
const nuevo=()=>({v:0,vh:0,dias:{},vac:[],pausa:0,agotado:{},frase:null,hoy:null,menu:null,g:{dias:{},vac:[]}});
const dia=t=>H().ahora(t-6*60*MINUTO).fecha,hoyLocal=t=>H().ahora(t-4*60*MINUTO).fecha,igual=(a,b)=>JSON.stringify(a)===JSON.stringify(b);   // el día del local cambia a las 6; al marcar algo, a las 4
const fechaOk=f=>typeof f==='string'&&FECHA.test(f)&&!isNaN(Date.parse(f))&&new Date(f+'T12:00:00Z').toISOString().slice(0,10)===f;
/* una línea escrita por una persona: sin saltos ni signos raros, y corta */
const linea=s=>String(s==null?'':s).replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}<>]/gu,' ').replace(/\s+/g,' ').trim().slice(0,TOPE.frase);
/* un teléfono, un enlace o un Bizum en la frase: no. Se mira el texto ya limpio, como se va a ver. Un precio, una hora o una fecha sí valen */
const mala=s=>{const x=linea(s).normalize('NFKC');return/https?:|www\.|@|[\p{L}\d-]{2,}\.\p{L}{2,}|\b\w\.(me|co|ly|gl|gg|cc|io|app|link)\b/iu.test(x)||(x.replace(/\d{1,3}([.,]\d{1,2})?\s*€|\d{1,2}:\d{2}/g,' ').match(/\d/g)||[]).length>=9||/bizum|iban|transfer/i.test(x)&&/\d{4}/.test(x)};
const tramoOk=r=>Array.isArray(r)&&r.length===2&&r.every(x=>typeof x==='string'&&H().min(x)!=null);

/* quita lo que ya ha pasado. Devuelve true si ha cambiado algo */
function limpia(E,t){const hoy=dia(t),ayer=H().suma(hoy,-1),antes=JSON.stringify(E);
 for(const f in E.dias)if(f<ayer)delete E.dias[f];E.vac=(E.vac||[]).filter(x=>x[1]>=ayer);if(E.pausa&&E.pausa<=t)E.pausa=0;
 for(const p in E.agotado)if(E.agotado[p]<hoy)delete E.agotado[p];if(E.frase&&E.frase.hasta<hoy)E.frase=null;if(E.hoy&&E.hoy.f<hoy)E.hoy=null;return JSON.stringify(E)!==antes}

/* aplica un cambio. quien:{rol:'dueno'|'equipo', n:'Marta'}. Devuelve {ok, txt} (txt: lo que se apunta en el historial) o {error} */
function aplicar(E,a,quien,t){a=a&&typeof a==='object'?a:{};const hoy=dia(t),max=H().suma(hoy,TOPE.adelante),jefe=quien&&quien.rol==='dueno';let txt='';limpia(E,t);
 const futura=f=>fechaOk(f)&&f>=H().suma(hoy,-1)&&f<=max;
 if(!jefe&&!(quien&&quien.rol==='equipo'))return{error:'permiso'};
 const vh=E.vh,previo=JSON.stringify([E.dias,E.vac]);switch(a.tipo){
  case'dia':if(!jefe)return{error:'permiso'};if(!futura(a.f))return{error:'fecha'};
   if(a.r===null){delete E.dias[a.f];txt=a.f+': el horario de siempre';E.vh=vh+1;break}
   if(!Array.isArray(a.r)||a.r.length>4||!a.r.every(tramoOk))return{error:'horario'};
   if(!(a.f in E.dias)&&Object.keys(E.dias).length>=TOPE.dias)return{error:'lleno'};
   E.dias[a.f]=a.r.map(([x,y])=>[x,y]);txt=a.f+': '+(a.r.length?a.r.map(x=>x.join(' a ')).join(' y '):'cerrado');E.vh=vh+1;break;
  case'vac':{if(!jefe)return{error:'permiso'};if(!futura(a.de)||!futura(a.a)||a.a<a.de)return{error:'fecha'};let de=a.de,al=a.a;
   const libres=E.vac.filter(x=>x[1]<H().suma(de,-1)||x[0]>H().suma(al,1)||(de=x[0]<de?x[0]:de,al=x[1]>al?x[1]:al,false));   // las que se pisan o se tocan, juntas
   if(al>H().suma(de,TOPE.vacaciones))return{error:'largas'};if(libres.length>=TOPE.veces)return{error:'lleno'};E.vac=[...libres,[de,al]].sort((x,y)=>x[0]<y[0]?-1:1);for(const f in E.dias)if(f>=a.de&&f<=a.a)delete E.dias[f];E.vh=vh+1;txt='Cerrado del '+de+' al '+al;break}   // «abrimos el 6» y después «cerramos del 2 al 10»: manda lo último
  case'novac':{if(!jefe)return{error:'permiso'};const q=E.vac.filter(x=>x[0]!==a.de);if(q.length===E.vac.length)return{ok:true,txt:''};E.vac=q;E.vh=vh+1;txt='Fuera las vacaciones del '+a.de;break}
  /* deshacer: el horario, como estaba antes del último cambio. Si alguien lo ha tocado después, no se pisa */
  case'vuelta':{if(!jefe)return{error:'permiso'};const ayer=H().suma(hoy,-1),d={},D=a.dias&&typeof a.dias==='object'&&!Array.isArray(a.dias)?a.dias:{},V=Array.isArray(a.vac)?a.vac:[];
   for(const f of Object.keys(D)){if(!fechaOk(f)||f>max||!Array.isArray(D[f])||D[f].length>4||!D[f].every(tramoOk))return{error:'horario'};if(f>=ayer)d[f]=D[f].map(([x,y])=>[x,y])}
   if(V.length>TOPE.veces||Object.keys(d).length>TOPE.dias||V.some(x=>!Array.isArray(x)||x.length!==2||!x.every(fechaOk)||x[1]<x[0]||x[1]>H().suma(x[0],TOPE.vacaciones)))return{error:'horario'};const v=V.filter(x=>x[1]>=ayer).map(([x,y])=>[x,y]);
   if(igual(d,E.dias)&&igual(v,E.vac))return{ok:true,txt:''};if(a.vh!==vh)return{error:'cambiado'};E.dias=d;E.vac=v;E.vh=vh+1;txt='Deshecho el último cambio de horario';break}
  case'google':if(!jefe)return{error:'permiso'};if(a.vh!=null&&a.vh!==vh)return{error:'cambiado'};E.g=JSON.parse(JSON.stringify({dias:E.dias,vac:E.vac,f:H().ahora(t).fecha}));txt='Puesto en Google';break;
  case'pausa':{const m=Math.round(+a.min);if(!(m>=0&&m<=TOPE.pausa))return{error:'minutos'};E.pausa=m?t+m*MINUTO:0;txt=m?'Pedidos parados '+m+' minutos':'Pedidos en marcha';break}
  case'agotado':if(typeof a.p!=='string'||!ID.test(a.p))return{error:'producto'};
   if(!a.on){delete E.agotado[a.p];txt='Vuelve a haber: '+a.p;break}
   if(a.siempre&&!jefe)return{error:'permiso'};if(!(a.p in E.agotado)&&Object.keys(E.agotado).length>=(jefe?TOPE.agotado:TOPE.agotado/2))return{error:'lleno'};
   E.agotado[a.p]=a.siempre||E.agotado[a.p]===SIEMPRE?SIEMPRE:hoyLocal(t);txt='Agotado: '+a.p+(a.siempre?', hasta que lo digan':' por hoy');break;
  case'frase':{if(!jefe)return{error:'permiso'};const es=linea(a.es);if(!es){E.frase=null;txt='Sin frase';break}
   if([a.es,a.ca,a.en].some(s=>s&&mala(s)))return{error:'frase'};if(!futura(a.hasta)||a.hasta<hoy)return{error:'fecha'};E.frase={es,ca:linea(a.ca),en:linea(a.en),hasta:a.hasta};txt='Frase: '+es;break}
  /* lo de hoy se publica entero, de una vez. era: la t de lo que tenía delante quien publica; si otra persona lo ha cambiado entre medias, que lo mire */
  case'hoy':{if(!jefe)return{error:'permiso'};if(a.hoy===null){if(!E.hoy)return{ok:true,txt:''};if(E.hoy.t!==a.era)return{error:'cambiado'};E.hoy=null;txt='Fuera lo de hoy';break}
   const f=a.hoy&&a.hoy.f||hoyLocal(t);if(!fechaOk(f)||f<hoy||f>H().suma(hoy,7))return{error:'fecha'};const r=g.Hoy.entra(a.hoy,{f,sinca:!!a.sinca,antes:E.hoy});if(r.error)return r;
   if(E.hoy&&g.Hoy.igual(E.hoy,r.hoy))return{ok:true,txt:''};if(E.hoy&&E.hoy.t!==a.era)return{error:'cambiado'};   // la página repite el envío si se corta la red: lo mismo otra vez no es un cambio
   E.hoy=Object.assign(r.hoy,{t});txt='Puesto hoy: '+g.Hoy.resumen(E.hoy,(s,v)=>s.replace(/\{(\w+)\}/g,(m,k)=>v[k]),'es',n=>n.toFixed(2).replace('.',',')+' €',80,4)+(f===hoyLocal(t)?'':', para el '+DIA(f));break}
  /* al apagarlo, el menú que hubiera puesto se quita de la web; lo suelto se queda */
  case'menudia':{if(!jefe)return{error:'permiso'};const on=a.on===true;if(E.menu===on)return{ok:true,txt:''};E.menu=on;if(!on&&E.hoy&&E.hoy.menu)E.hoy=E.hoy.platos.length?Object.assign({},E.hoy,{menu:null,t}):null;txt='Menú del día: '+(on?'encendido':'apagado');break}
  case'hoyfin':{const n=typeof a.i==='string'?g.Hoy.acaba(E.hoy,a.i,!!a.on):'';if(!n)return{error:'producto'};txt=(a.on?'Se ha acabado, de lo de hoy: ':'Vuelve a haber, de lo de hoy: ')+n;break}
  default:return{error:'tipo'}}
 /* los cierres largos que habrá que quitar a mano en Google. «Ya está en Google» borra los que ya han acabado */
 if(JSON.stringify([E.dias,E.vac])===previo)E.vh=vh;   // repetir lo mismo no es un cambio
 const h=H().ahora(t).fecha,C=cierres(E),[dias,vac]=JSON.parse(previo),ant=cierres({dias,vac}),ab=[...new Set([...(E.abrir||[]).filter(b=>b<=h&&a.tipo!=='google'),...C.filter(larga).map(x=>x[1]).filter(b=>b>h||b===h&&!ant.some(x=>x[1]===b))])];if(ab.length)E.abrir=ab;else delete E.abrir;
 /* un cierre largo que Google ya tiene puesto y que se acorta, se parte o se anula: también hay que quitar «cerrado temporalmente» */
 const vigor=x=>larga(x)&&x[0]<=h&&x[1]>=h,puesto=cierres(E.g||{}).some(x=>vigor(x)&&x[1]>h);if(a.tipo==='google')delete E.corte;else if(puesto&&!C.some(vigor))E.corte=h;else if(puesto)delete E.corte;
 E.v++;return{ok:true,txt}}

/* lo que tiene que decir Google, línea a línea: los días sueltos y los cerrados que quedan por delante */
const larga=([a,b])=>(Date.parse(b)-Date.parse(a))/864e5>=6;
const DIA=f=>H().DIAS[H().diaDe(f)]+' '+f.split('-').reverse().join('-');
const horas24=x=>x[0]===x[1]?'abierto 24 horas':x.join(' a ');
/* los cierres de varios días, sin los días sueltos que el dueño ha dicho que sí abre: si no, la web y Google dirían dos cosas de ese día */
function cierres(E){return(E.vac||[]).flatMap(([a,b])=>{const L=[];let de=a;for(let f=a;f<=b;f=H().suma(f,1))if(((E.dias||{})[f]||[]).length){if(de<f)L.push([de,H().suma(f,-1)]);de=H().suma(f,1)}if(de<=b)L.push([de,b]);return L})}
function paraGoogle(E,hoy,ya){return[...Object.keys(E.dias||{}).filter(f=>f>=hoy).sort().map(f=>DIA(f)+': '+(E.dias[f].length?E.dias[f].map(horas24).join(' y '):'cerrado')),
 ...cierres(E).filter(x=>x[1]>=hoy).map(([a,b])=>a===b?DIA(a)+': cerrado':'del '+DIA(a)+' al '+DIA(b)+': cerrado'+(!larga([a,b])?'':ya&&a>ya?' (una semana o más: el '+DIA(a)+', no antes, poner en Google «cerrado temporalmente», y quitarlo al volver)':' (una semana o más: en Google, «cerrado temporalmente», y quitarlo al volver)'))]}
/* lo que falta por poner allí. Vacío si ya dice lo mismo: cerrar y deshacer no deja nada pendiente, y un día que ya pasó tampoco */
const REABRIR='quitar «cerrado temporalmente»: se vuelve a abrir',CORTO='quitar «cerrado temporalmente»: el cierre ha cambiado',VUELVE='quitar lo que se puso y dejar lo de antes';
/* los días que Google tiene por el mando y la web ya no: si no se dicen, se quedan allí */
function sobra(E,hoy){const G=E.g||{},esta=f=>f in(E.dias||{})||(E.vac||[]).some(([a,b])=>a<=f&&f<=b),F=new Set(Object.keys(G.dias||{})),L=[];(G.vac||[]).forEach(([a,b])=>{for(let f=a;f<=b;f=H().suma(f,1))F.add(f)});
 [...F].filter(f=>f>=hoy&&!esta(f)).sort().forEach(f=>{const u=L[L.length-1];if(u&&H().suma(u[1],1)===f)u[1]=f;else L.push([f,f])});return L.map(([a,b])=>(a===b?DIA(a):'del '+DIA(a)+' al '+DIA(b))+': '+VUELVE)}
function faltaGoogle(E,t){const hoy=H().ahora(t).fecha,C=cierres(E),a=paraGoogle(E,hoy,hoy),s=sobra(E,hoy),v=(E.abrir||[]).filter(b=>b<=hoy&&!C.some(([x,y])=>x<=hoy&&y>=hoy&&y>b)).sort().pop();
 if(v)return[REABRIR,...paraGoogle(Object.assign({},E,{vac:C.filter(x=>x[1]!==v)}),hoy,hoy),...s];if(E.corte)return[a.length?CORTO:REABRIR,...a,...s];
 const empieza=C.some(x=>larga(x)&&x[0]===hoy)&&!((E.g||{}).f>=hoy);   // «cerrado temporalmente» vale desde que se pone: el primer día se recuerda
 return igual(a,paraGoogle(E.g||{},hoy,hoy))&&!empieza?null:a.length?[...a,...s]:a}

/* ¿ha dicho el mando que ese día ya no se abre? Entonces lo de hoy tampoco sale. El horario de siempre no lo sabe el servidor: eso lo mira la web (Hoy.visible) */
function cerrado(E,f,t){const e=H().ahora(t),r=E.dias[f];if(r)return!H().tramos({festivos:{[f]:r}},f).some(([,b])=>b>(e.fecha<f?0:e.min+(e.fecha>f?1440:0)));return E.vac.some(([a,b])=>a<=f&&b>=f)}

/* ¿da menú del día? De serie, solo los restaurantes; en cafeterías y bares se enciende desde el mando. menuDia en data/negocio.js cambia lo de serie */
const daMenu=(E,N)=>E&&typeof E.menu==='boolean'?E.menu:typeof N.menuDia==='boolean'?N.menuDia:N.tipo==='Restaurant';

/* lo que ve cualquiera que abre la web: sin historial ni quién lo hizo */
function publico(E,t){const c=JSON.parse(JSON.stringify(E));limpia(c,t);const o={v:c.v,t};if(Object.keys(c.dias).length)o.dias=c.dias;if(c.vac.length)o.vac=c.vac;if(c.pausa)o.pausa=c.pausa;
 const ag=Object.keys(c.agotado);if(ag.length)o.agotado=ag;if(c.frase)o.frase=c.frase;
 const h=c.hoy&&!cerrado(c,c.hoy.f,t)&&g.Hoy.publico(c.hoy,t,ag);if(h)o.hoy=h;return o}

/* pone encima del horario del local lo que ha dicho el mando. base: los festivos de data/negocio.js, sin tocar */
function festivos(base,P){const F=Object.assign({},base||{});((P&&P.vac)||[]).forEach(([de,a])=>{for(let f=de,n=0;f<=a&&n<=TOPE.vacaciones;f=H().suma(f,1),n++)F[f]=[]});if(P&&P.dias)Object.assign(F,P.dias);return F}

/* ---------- las cuentas de la página del mando ---------- */
/* los tramos de un día, sin lo que haya dicho el mando, como se escriben en el horario */
const escribe=r=>r.map(([a,b])=>[H().hora(a),H().hora(b)]);
/* qué día es «hoy» para cerrar: si queda abierta la noche de ayer, es esa */
function turno(N,t){const e=H().ahora(t),ayer=H().suma(e.fecha,-1);if(H().tramos(N,ayer).some(([,b])=>e.min+1440<b))return{f:ayer,min:e.min+1440};return{f:e.fecha,min:e.min}}
/* el horario de hoy si se cierra a esa hora (en minutos desde las 0:00 del día del turno). Lo que ya ha pasado se queda como estaba */
function hasta(N,f,m){return escribe(H().tramos(N,f).filter(([a])=>a<m).map(([a,b])=>[a,Math.min(b,m)]))}
/* cerrar ya: si está abierto, hasta ahora mismo; si aún no ha abierto, nada */
const cierraYa=(N,t)=>{const x=turno(N,t);return{f:x.f,r:hasta(N,x.f,x.min)}};
/* a qué horas se puede adelantar el cierre: de media en media hora, dentro de lo que queda abierto hoy */
function horasCierre(N,t){const x=turno(N,t),L=H().tramos(N,x.f),fin=L.length?L[L.length-1][1]:0;let o=[];
 L.forEach(([a,b])=>{for(let m=Math.max(a+30,Math.ceil((x.min+10)/30)*30);m<b;m+=30)o.push(m);if(b<fin&&b>x.min)o.push(b)});if(o.length>12)o=o.filter(m=>m%60===0||L.some(([,b])=>b===m));
 return{f:x.f,h:o.map(m=>({m,h:H().hora(m),turno:L.some(([,b])=>b===m)}))}}

/* lo que se lee arriba de la web, en el idioma de quien mira: primero lo de hoy, después las vacaciones y al final la frase del local.
   base: los datos del local sin el mando; N: con el mando puesto. '' si no hay nada que decir */
function franja(base,N,P,t,idioma){if(!P)return'';const T=(s,v)=>g.Idioma?g.Idioma.t(s,v):s.replace(/\{(\w+)\}/g,(m,k)=>v[k]),largo=turno(N,t),corto=turno(base,t),x=largo.f<corto.f?largo:corto,e=H().ahora(t),out=[],n=f=>H().cuando({dentro:Math.round((Date.parse(f)-Date.parse(e.fecha))/864e5),dia:H().DIAS[H().diaDe(f)],fecha:f},T);
 const antes=H().tramos(base,x.f),ahora=H().tramos(N,x.f),dentro=!ahora.length&&(P.vac||[]).find(([de,a])=>de<=x.f&&a>=x.f),fin=l=>l.length?l[l.length-1][1]:0,corte=antes.filter(([a])=>a<fin(ahora)).map(([a,b])=>[a,Math.min(b,fin(ahora))]);
 /* pasada la medianoche, con la noche de ayer cerrada desde el mando: «hoy» ya es otro día, y puede que abra */
 if(x.f<e.fecha&&fin(ahora)<=x.min&&!(dentro&&dentro[0]!==dentro[1])){if(!igual(antes,ahora))out.push(T('Hoy ya hemos cerrado.'))}
 else if(dentro){let f=H().suma(x.f,1),k=0;while(k++<TOPE.vacaciones+30&&!H().tramos(N,f).length)f=H().suma(f,1);out.push(T(dentro[0]===dentro[1]?'Hoy cerramos. Volvemos {d}.':'Estos días cerramos. Volvemos {d}.',{d:n(f)}))}   // «de vacaciones» no: también se cierra por una obra o por un entierro
 else if(P.dias&&P.dias[x.f]&&JSON.stringify(antes)!==JSON.stringify(ahora)){if(!antes.length||ahora.length&&!igual(ahora,corte))out.push(T(ahora.length?'Hoy, horario especial: {t}.':'Hoy cerramos.',{t:H().enTexto(ahora)}));
  else if(!ahora.length)out.push(T('Hoy cerramos.'));else if(fin(ahora)>x.min)out.push(T('Hoy cerramos a las {h}.',{h:H().hora(fin(ahora))}));else if(fin(antes)>x.min)out.push(T('Hoy ya hemos cerrado.'))}
 if(!dentro){const v=(P.vac||[]).filter(([de])=>de>x.f).flatMap(w=>cierres({dias:P.dias,vac:[w]}).slice(0,1)).find(([de])=>de<=H().suma(x.f,7));if(v)out.push(v[0]===v[1]?T('Cerramos {d}.',{d:n(v[0])}):T('Cerramos del {a} al {b}.',{a:H().corta(v[0],T,v[0].slice(0,7)===v[1].slice(0,7)),b:H().corta(v[1],T)}))}
 if(P.frase&&!(P.frase.hasta<dia(t)))out.push(P.frase[idioma]||P.frase.es);return out.join(' ')}

/* frases ya escritas en los tres idiomas. {h}: una hora que se elige */
const LISTAS=[['Terraza cerrada por la lluvia.','Terrassa tancada per la pluja.','Terrace closed because of the rain.'],['Hoy, solo en efectivo.','Avui, només en efectiu.','Cash only today.'],['La cocina cierra hoy a las {h}.','La cuina tanca avui a les {h}.','The kitchen closes at {h} today.'],['Hoy no hay cocina, solo bebida.','Avui no hi ha cuina, només beguda.','No food today, drinks only.'],
 ['Hay obras en la calle, pero estamos abiertos.','Hi ha obres al carrer, però som oberts.','Roadworks outside, but we’re open.'],['Hoy ponemos el partido.','Avui posem el partit.','Match on TV today.'],['Hoy vamos con retraso. Gracias por esperar.','Avui anem amb retard. Gràcies per esperar.','We’re running late today. Thanks for waiting.'],['Buscamos gente para el equipo. Pregunta en la barra.','Busquem gent per a l’equip. Pregunta a la barra.','We’re hiring. Ask at the bar.'],['Felices fiestas.','Bones festes.','Happy holidays.']];

/* los días en los que el mando pregunta «¿abrís?»: fiestas de Barcelona y vísperas en las que mucha gente cierra antes.
   Catalunya, Ordre EMT/52/2026; las dos locales de Barcelona, 17 de mayo y 24 de septiembre. Se renueva cada otoño; en otro municipio, N.fiestas */
const FIESTAS=(g.NEGOCIO||{}).fiestas||[['2026-12-31','Nochevieja'],['2027-01-01','Año Nuevo'],['2027-01-05','víspera de Reyes'],['2027-01-06','Reyes'],['2027-03-26','Viernes Santo'],['2027-03-29','Lunes de Pascua'],['2027-05-01','fiesta del Trabajo'],['2027-05-17','Segunda Pascua'],['2027-06-23','verbena de Sant Joan'],['2027-06-24','Sant Joan'],
 ['2027-08-15','la Asunción'],['2027-09-11','la Diada'],['2027-09-24','la Mercè'],['2027-10-12','el Pilar'],['2027-11-01','Todos los Santos'],['2027-12-06','la Constitución'],['2027-12-08','la Inmaculada'],['2027-12-24','Nochebuena'],['2027-12-25','Navidad'],['2027-12-26','Sant Esteve'],['2027-12-31','Nochevieja']];

g.MandoNucleo={daMenu,REABRIR,CORTO,VUELVE,cierres,larga,franja,LISTAS,FIESTAS,paraGoogle,faltaGoogle,hoyLocal,nuevo,aplicar,publico,festivos,limpia,dia,turno,hasta,cierraYa,horasCierre,escribe,linea,mala,cerrado,SIEMPRE,TOPE};
})(typeof globalThis!=='undefined'?globalThis:this);
