/* Lo común a todas las páginas del local: elige el modelo de diseño y aplica los colores y los textos de data/negocio.js. */
(function(){
 const N=window.NEGOCIO||{},R=document.documentElement,ID=window.Idioma||{t:(s,v)=>s.replace(/\{(\w+)\}/g,(m,k)=>v&&v[k]!=null?v[k]:m),actual:()=>'es',pagina(){}};   // sin js/idiomas.js (el panel del local), todo en castellano
 /* Modelos de diseño: el mismo motor (carta, pedido, mesa, tarjeta) con distinta puesta en escena.
    carta: cómo cambia el plato · fases: tramos del recorrido de la portada, de 0 a 1 · dur: segundos que dura ese recorrido
    foto: la imagen del local en la portada (poster = la fachada, fin = el interior) · directa: la portada es una sola pantalla y el primer gesto lleva a la carta
    fotos: qué imagen del local va en la visita y en el cierre (v- o h- fija la orientación) */
 const MODELOS={
  disco:{nombre:'El disco',carta:'rodar',foto:'poster',directa:true},
  plato:{nombre:'El plato',carta:'arco',fases:[[0,.27],[.25,.55],[.6,.86]],foto:'fin',dur:3.2,fotos:{visita:'poster'}},
  rotulo:{nombre:'El rótulo',carta:'pasar',pasar:'cortina',pestanas:true,fases:[[0,.1],[.03,.94]],foto:'fin',dur:1.9},
  mitad:{nombre:'La mitad',carta:'pasar',pasar:'subir',lista:'fija',marco:true,ori:'v',fases:[[0,.9],[.5,.88]],foto:'poster',dur:1.4,fotos:{visita:'v-fin',cierre:'fin'}}
 };
 const propio=MODELOS[(N.diseno||{}).modelo]?N.diseno.modelo:'disco';
 let M=new URLSearchParams(location.search).get('modelo');if(!MODELOS[M])M=propio;
 R.dataset.modelo=M;
 /* en la carta, el primer plato se pide ya: así la mesa no sale vacía al abrir */
 if(R.dataset.pg==='carta'){const p=new URLSearchParams(location.search).get('p'),D=(N.carta||{}).productos||[],d=(D.find(x=>x.id===p)||D[0]||{}).id;if(d){const l=document.createElement('link');l.rel='preload';l.as='image';l.fetchPriority='high';l.href='assets/carta/disc-'+d+'.webp';document.head.appendChild(l)}}
 /* en la portada, la imagen que se ve primero se pide ya, sin esperar al resto de la página: el plato en «plato», la foto del local en los demás */
 if((document.currentScript||{dataset:{}}).dataset.portada!=null){const c=MODELOS[M],l=document.createElement('link'),d=(N.destacados||[])[0]||(((N.carta||{}).productos||[])[0]||{}).id;
  l.rel='preload';l.as='image';l.fetchPriority='high';l.href=M==='plato'?'assets/carta/disc-'+d+'.webp':'assets/entrada-'+(c.ori||(matchMedia('(min-aspect-ratio:1/1)').matches?'h':'v'))+'-'+(c.foto||'poster')+'.jpg';document.head.appendChild(l)}
 /* los colores propios del local valen para su modelo; al probar otro con ?modelo= manda la paleta de ese modelo */
 if(M===propio)Object.entries(N.color||{}).forEach(([k,v])=>R.style.setProperty('--'+k,v));
 /* qué piezas tiene este local (js/piezas.js). Lo marcado con data-si="pieza" no se enseña si falta, y pintar() lo quita */
 const tiene=Piezas.de(N);
 /* a un producto le puede faltar un dato: la carta entera no se para por eso */
 ((N.carta||{}).productos||[]).forEach(d=>{d.al=d.al||[];d.ing=d.ing||[];d.st=d.st||[];d.line=d.line||'';d.desc=d.desc||''});
 {const no=['tarjeta','pago','pedido','mesa','resena','privado','opinion','legal','prueba','mando','llegar'].filter(k=>!tiene[k]);if(no.length){const s=document.createElement('style');s.textContent=no.map(k=>'[data-si="'+k+'"]').join(',')+'{display:none!important}';document.head.appendChild(s)}}
 if(!tiene.pedido)R.classList.add('sinpedido');
 /* el contador del informe del mes, solo en las webs que lo tienen */
 if(Piezas.enlace(N.contador)&&N.demo!==true&&/^(index|carta)$/.test(R.dataset.pg||''))document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('script');s.src='js/cuenta.js';document.body.appendChild(s)});   // sin esperar a las fotos: quien entra y llama enseguida también cuenta
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const get=p=>p.split('.').reduce((o,k)=>o==null?o:o[k],N);
 const css=k=>getComputedStyle(R).getPropertyValue(k).trim();
 /* plato de reserva: si a un producto le falta la foto, sale un plato liso y la web no se rompe */
 let PLATO='';const reserva=()=>PLATO||(PLATO='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="49" fill="'+(css('--field-surface')||'#22345c')+'"/><circle cx="50" cy="50" r="34" fill="'+(css('--field')||'#1b2b4e')+'"/></svg>'));
 document.addEventListener('error',e=>{const t=e.target;if(t&&t.tagName==='IMG'&&/assets\/carta\//.test(t.getAttribute('src')||''))t.src=reserva()},true);
 /* al probar un modelo que no es el del local, los enlaces entre páginas lo conservan */
 /* Cloudflare Pages y Vercel quitan el «.html» con una redirección: pidiendo ya la dirección limpia, la carta llega antes */
 const EN_LINEA=/^https?:$/.test(location.protocol)&&!/^(localhost|127\.0\.0\.1)$/.test(location.hostname),PAG=/^(index|carta|sala|prueba|modelos|asistente|legal(?:-ca|-en)?|mando)\.html/;
 const limpia=u=>EN_LINEA?u.replace(/^index\.html/,'./').replace(PAG,'$1'):u;
 const conIdioma=u=>{if(!ID.hay||ID.hay(N).length<2||/[?&]lang=/.test(u))return u;const k=u.indexOf('#'),a=k<0?u:u.slice(0,k),h=k<0?'':u.slice(k);return a+(a.includes('?')?'&':'?')+'lang='+ID.actual()+h};
 const con=u=>limpia(conIdioma(conModelo(u))),conModelo=u=>{if(M===propio||/[?&]modelo=/.test(u))return u;const k=u.indexOf('#'),a=k<0?u:u.slice(0,k),h=k<0?'':u.slice(k);return a+(a.includes('?')?'&':'?')+'modelo='+M+h};
 window.LOCAL={
  N,esc,get,con,MODELOS,tiene,t:ID.t,idioma:ID.actual(),
  modelo:M,propio,cfg:MODELOS[M],
  /* la hoja del modelo va después de los estilos de la página, para que mande ella. Escrita al vuelo, el navegador la espera
     antes de seguir; si el alojamiento no deja escribirla así, se cuelga a mano y la página se vuelve a medir cuando llega */
  estilo(){if(M==='disco')return;const h='css/modelo-'+M+'.css?v=55fe0a3d',hay=()=>document.querySelector('link[href="'+h+'"]');
   try{if(document.readyState==='loading')document.write('<link rel="stylesheet" href="'+h+'">')}catch(e){}
   if(!hay()){const l=document.createElement('link');l.rel='stylesheet';l.href=h;l.onload=()=>dispatchEvent(new Event('resize'));document.head.appendChild(l)}},
  /* lo que la web escribe encima de la tarjeta, según el color de su fondo: letra clara sobre oscuro y al revés */
  tintas(h){const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)),clara=.2126*v[0]+.7152*v[1]+.0722*v[2]>.3,t=clara?'#1d1512':'#fff6ee',s=clara?'#3a2c25':'#efe6dd';return{tinta:t,suave:s,codigo:'#1d1512',historial:s,regalo:t,regalo_tinta:clara?'#fff6ee':h}},
  /* eur: como lo lee el cliente; eurEs: como lo lee el local, en el mensaje del pedido */
  eur:n=>ID.actual()==='en'?'€'+n.toFixed(2):LOCAL.eurEs(n),eurEs:n=>n.toFixed(2).replace('.',',')+' €',
  /* la marca de la cabecera, siempre en una línea aunque el nombre sea largo: primero cede el apellido, luego encoge y, si ni así cabe, termina en puntos.
     Si el local tiene un nombre corto de uso (corto:'la montañesa' en negocio.js), se usa ese */
  marca(w){if(!w)return;const n=w.querySelector('[data-t="nombre"]'),s=w.querySelector('small');if(!n)return;if(N.corto&&n.textContent!==N.corto)n.textContent=N.corto;
   const d0=w.style.display;w.style.fontSize='';if(s)s.style.display='';const oculta=getComputedStyle(w).display==='none';if(oculta)w.style.display='flex';
   const no=()=>n.scrollWidth>n.clientWidth+1||(s&&s.scrollWidth>s.clientWidth+1&&getComputedStyle(s).display!=='none');if(no()&&s)s.style.display='none';
   let fs=parseFloat(getComputedStyle(w).fontSize),k=0;while(no()&&k++<9){fs*=.95;w.style.fontSize=fs.toFixed(1)+'px'}if(oculta)w.style.display=d0},
  plato:(id,grande)=>'assets/carta/'+(grande?'disc-':'d-')+id+'.webp',
  /* rellena lo marcado con data-t (texto), data-href (enlace) y data-src (imagen) */
  pintar(raiz){const r=raiz||document;ID.pagina(r===document?document.body:r);
   r.querySelectorAll('[data-si]').forEach(e=>{if(!tiene[e.dataset.si])e.remove()});
   r.querySelectorAll('[data-t]').forEach(e=>{const v=get(e.dataset.t);if(v==null)return;const h=esc(v).replace(/\n/g,' <br>');if(e.innerHTML!==h)e.innerHTML=h});
   r.querySelectorAll('[data-href]').forEach(e=>{const v=get(e.dataset.href);if(v)e.setAttribute('href',v)});
   r.querySelectorAll('[data-src]').forEach(e=>{const v=get(e.dataset.src);if(v&&e.getAttribute('src')!==v)e.setAttribute('src',v)});
   if(ID.actual()!=='es')r.querySelectorAll('a[href="legal.html"]').forEach(a=>a.setAttribute('href','legal-'+ID.actual()+'.html'));
   r.querySelectorAll('[data-alt]').forEach(e=>{const v=get(e.dataset.alt);if(v!=null)e.setAttribute('alt',v)});
   if(M!==propio||EN_LINEA||ID.actual()!=='es')r.querySelectorAll('a[href]').forEach(a=>{const h=a.getAttribute('href');if(PAG.test(h))a.setAttribute('href',con(h))});
   if(M!=='disco'&&r===document){const m=document.querySelector('meta[name="theme-color"]'),c=css('--tema');if(m&&c)m.content=c}}
 };
})();
