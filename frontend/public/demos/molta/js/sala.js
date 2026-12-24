/* ============================================================
   CONEXIÓN CON LA SALA (la usan la carta, el panel y la prueba).
   - Sin servidor (NEGOCIO.sala.servidor vacío): modo demo. El estado vive en este
     navegador y se comparte entre pestañas y marcos de la misma web.
   - Con servidor: las mismas acciones viajan al Worker de Cloudflare
     (servidor/worker.mjs) y los cambios llegan por websocket.
   Las pantallas solo usan:  SALA.mesa(n) · SALA.estado() · SALA.on(fn) · y las acciones.
   ============================================================ */
window.SALA=(function(){
 const N=window.NEGOCIO,K=window.SalaNucleo,cfg=K.cfgDe(N),KEY='ooox_sala_'+N.slug,subs=[];
 const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
 const q=new URLSearchParams(location.search),URLB=((N.sala&&N.sala.servidor)||'').replace(/\/$/,'');
 let disp=ls.get('ooox_disp');if(!disp){disp='d'+Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);if((!window.LOCAL||LOCAL.tiene.mesa)&&(q.get('mesa')||/sala|prueba|asistente/.test(location.pathname)))ls.set('ooox_disp',disp)}
 if(q.get('disp')&&!URLB)disp='demo-'+q.get('disp').slice(0,12);   /* en la demo, un segundo «móvil» */
 const emit=()=>subs.forEach(f=>{try{f()}catch(e){console.error(e)}});

 /* ---------- modo demo: sin servidor ---------- */
 let mem=null,bc=null;
 function load(){const raw=ls.get(KEY);if(raw){try{const s=JSON.parse(raw);if(!mem||s.v>=mem.v)mem=s}catch(e){}}if(!mem)mem=K.nuevo();return mem}
 function recibir(s){if(!s||typeof s.v!=='number')return false;if(mem&&s.v<=mem.v)return false;mem=s;emit();return true}
 function relevo(m,menos){try{if(parent!==window&&parent!==menos)parent.postMessage(m,'*')}catch(e){}
  for(let i=0;i<frames.length;i++){try{if(frames[i]!==menos)frames[i].postMessage(m,'*')}catch(e){}}}
 function save(){ls.set(KEY,JSON.stringify(mem));try{bc&&bc.postMessage({s:mem})}catch(e){}relevo({ooox:'sala',s:mem})}
 if(!URLB){
  try{bc=new BroadcastChannel(KEY);bc.onmessage=e=>{const d=e.data||{};if(d.s)recibir(d.s);else if(d.q&&mem)bc.postMessage({s:mem})};bc.postMessage({q:1})}catch(e){}
  addEventListener('storage',e=>{if(e.key===KEY&&e.newValue){try{recibir(JSON.parse(e.newValue))}catch(_){}}});
  addEventListener('message',e=>{const d=e.data||{};if(d.ooox!=='sala')return;if(d.s){if(recibir(d.s))relevo({ooox:'sala',s:mem},e.source)}else if(d.q&&mem&&e.source)e.source.postMessage({ooox:'sala',s:mem},'*')});
  try{if(parent!==window)parent.postMessage({ooox:'sala',q:1},'*')}catch(e){}
 }
 function local(tipo,d,rol){load();const r=K.aplicar(mem,cfg,Object.assign({tipo},d),{rol,disp});save();emit();return Promise.resolve(r)}

 /* ---------- con servidor ---------- */
 let vista=null,todo=null,ws=null,reint=0,miMesa=+q.get('mesa')||0,red='abriendo',latido=0,visto=0;   // red: abriendo · bien · cortada · clave (la clave guardada no vale)
 /* la clave del local solo la usan el panel y la nota del camarero: abrir la carta normal en la tablet no la manda */
 const PERSONAL=/\/sala(\.html)?$/.test(location.pathname)||q.has('sala'),clave=()=>PERSONAL&&ls.get('ooox_clave_'+N.slug)||'',b64=s=>btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 /* la llave de la mesa viene en su QR (&k=). Se quita de la dirección y se recuerda solo mientras dure la pestaña: quien mande el enlace a un amigo no le manda la mesa */
 const KK='ooox_llave_'+N.slug+'_'+miMesa;let kk=(q.get('k')||'').slice(0,20);try{if(URLB&&kk){sessionStorage.setItem(KK,kk);q.delete('k');history.replaceState(null,'',location.pathname+'?'+q+location.hash)}else if(URLB)kk=sessionStorage.getItem(KK)||''}catch(e){}
 const llave=()=>kk;
 const cambia=r=>{if(red===r)return;red=r;emit()};
 /* una respuesta que llega tarde no puede pisar algo más nuevo: haría desaparecer un pedido del panel. primera: lo que manda el servidor al conectar vale siempre */
 function entra(d,primera){const vale=(a,b)=>primera||!a||a.mesa!==b.mesa||!(b.v<a.v);if(d.vista&&vale(vista,d.vista))vista=d.vista;if(d.estado&&vale(todo,d.estado))todo=d.estado;emit()}
 function conecta(){if(!URLB||ws||red==='clave'||red==='bloqueado')return;const c=clave(),u=URLB.replace(/^http/,'ws')+'/'+N.slug+'/ws?disp='+encodeURIComponent(disp)+(miMesa?'&mesa='+miMesa:'');
  try{const w=ws=c?new WebSocket(u,['sala','clave.'+b64(c)]):new WebSocket(u);
   let primera=true;w.onmessage=e=>{visto=Date.now();if(e.data==='pong')return;reint=0;cambia('bien');try{entra(JSON.parse(e.data),primera);primera=false}catch(_){}};
   w.onclose=e=>{if(ws!==w)return;ws=null;clearInterval(latido);if(e.code===4001||e.code===4002){todo=null;cambia(e.code===4001?'clave':'bloqueado');return}cambia('cortada');setTimeout(conecta,Math.min(15000,1000*2**reint++))};
   /* cada 20 s se pregunta si hay alguien: una wifi que se cae sin avisar deja la conexión «abierta» y muerta */
   clearInterval(latido);visto=Date.now();latido=setInterval(()=>{if(ws!==w)return;if(Date.now()-visto>45000){try{w.close()}catch(_){}ws=null;clearInterval(latido);cambia('cortada');conecta();return}try{if(w.readyState===1)w.send('ping')}catch(_){}},20000)}
  catch(e){ws=null;cambia('cortada');setTimeout(conecta,5000)}}
 /* lo que no se puede apuntar dos veces lleva una señal. Si no hay respuesta, se reintenta solo con la misma; y si aun así falla, volver a tocar con lo mismo en los 3 minutos siguientes la conserva */
 const UNICAS=/^(pedir|nota|llamada|reservar|cambiarReserva)$/,senas={},duerme=ms=>new Promise(r=>setTimeout(r,ms));
 function envia(cuerpo,veces){const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);return fetch(URLB+'/'+N.slug+'/accion',{method:'POST',headers:{'content-type':'application/json'},body:cuerpo,signal:c.signal}).then(x=>x.json()).finally(()=>clearTimeout(t))
  .catch(e=>veces?duerme(veces>1?800:2500).then(()=>envia(cuerpo,veces-1)):Promise.reject(e))}
 function remoto(tipo,d,rol){const mia=UNICAS.test(tipo)&&tipo+JSON.stringify(d),t=Date.now(),s=mia?(senas[mia]&&t-senas[mia].t<18e4?senas[mia]:senas[mia]={t,u:t.toString(36)+Math.random().toString(36).slice(2,10)}):{},u=s.u;
  return envia(JSON.stringify({a:Object.assign({tipo,u},rol==='sala'?{}:{k:llave()},d),disp,mesa:miMesa,clave:rol==='sala'?clave():''}),mia?2:0).then(d=>{if(mia)delete senas[mia];entra(d);if(rol==='sala'&&d.r&&/^(clave|bloqueado)$/.test(d.r.error)){todo=null;cambia(d.r.error)}return d.r||{error:'red'}}).catch(()=>{conecta();return{error:'red'}})}
 if(URLB){conecta();document.addEventListener('visibilitychange',()=>{if(!document.hidden)conecta()});addEventListener('online',conecta)}

 const act=URLB?remoto:local;
 return{
  N,cfg,disp,remoto:!!URLB,
  /* cómo va la conexión: siempre 'bien' en la demo · con servidor: 'abriendo', 'bien', 'cortada', 'clave' (no es esa) o 'bloqueado' (demasiados intentos) */
  red:()=>URLB?red:'bien',conClave:()=>!URLB||!!todo,
  on(f){subs.push(f)},
  /* lo que ve un cliente de su mesa · lo que ve el local entero */
  mesa(n){return URLB?(todo?K.vistaCliente(todo,cfg,n,disp):vista||{mesa:n,e:'libre',agotados:[],pend:[],l:[],total:0,tk:[],avisos:{}}):K.vistaCliente(load(),cfg,n,disp)},
  estado(){return URLB?(todo||K.nuevo()):load()},
  cuenta(n){return K.cuentaDe(this.estado(),n)},
  resumen(){return K.resumen(this.estado())},
  entrar(c){ls.set('ooox_clave_'+N.slug,String(c||'').trim());red='abriendo';const w=ws;ws=null;clearInterval(latido);if(w)try{w.close()}catch(e){}emit();conecta()},
  salir(){try{localStorage.removeItem('ooox_clave_'+N.slug)}catch(e){}todo=null;this.entrar('')},
  /* cliente */
  pedir:(mesa,l)=>act('pedir',{mesa,l},'cliente'),
  unirse:(mesa,cod)=>act('unirse',{mesa,cod},'cliente'),
  avisar:(mesa,que)=>act('avisar',{mesa,que},'cliente'),
  /* local */
  aceptar:id=>act('aceptar',{id},'sala'),
  rechazar:id=>act('rechazar',{id},'sala'),
  ticket:(id,est,e)=>act('ticket',{id,est,e},'sala'),
  agotar:(p,on)=>act('agotar',{p,on},'sala'),
  atender:id=>act('atender',{id},'sala'),
  abrir:mesa=>act('abrir',{mesa},'sala'),
  cerrar:mesa=>act('cerrar',{mesa},'sala'),
  nota:(mesa,l)=>act('nota',{mesa,l},'sala'),
  llamada:d=>act('llamada',d,'sala'),
  llamadaOk:id=>act('llamadaOk',{id},'sala'),
  llamadaBorra:id=>act('llamadaBorra',{id},'sala'),
  /* reservas: las hace el asistente (rol 'agente') o el local ('sala'); el motor decide si hay mesa */
  disponibilidad(q){return K.disponibilidad(this.estado(),cfg,q)},
  reservas(f){return K.reservasDe(this.estado(),f)},
  reservar:(d,rol)=>act('reservar',d,rol||'agente'),
  cambiarReserva:(d,rol)=>act('cambiarReserva',d,rol||'agente'),
  anularReserva:(d,rol)=>act('anularReserva',d,rol||'agente'),
  reiniciar:()=>act('reiniciar',{},'sala')
 }
})();
