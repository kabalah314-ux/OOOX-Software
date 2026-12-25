/* ============================================================
   PIEZAS · qué partes de la web tiene cada negocio y con qué datos funcionan.
   Una muestra (demo:true) enseña todo lo que esté relleno, avisando de que es un ejemplo.
   La semana gratis (demo:'prueba') ya es la web de verdad, pero Google no la ve: la usan clientes de verdad, así que no puede fingir nada.
   La web de un negocio de verdad (demo:false) solo enseña lo que funciona de verdad: ningún botón hace teatro.
   Lo usan las páginas (js/local.js → LOCAL.tiene) y las herramientas (comun.mjs quita del HTML las piezas que sobran).
     tarjeta   la tarjeta de la casa. Solo en las muestras hasta que exista su servidor: sin él, cada cliente se pondría los sellos
     pago      «pagar en barra con el móvil»: es una simulación, solo en las muestras
     pedido    pedir para recoger. De verdad, sale por el WhatsApp del negocio. Se quita con  pedido:'no'
     mesa      pedir desde la mesa con el QR. De verdad, solo con servidor (sala.servidor)
     resena    el botón de escribir la reseña en Google (lugar.resena)
     privado   «esto solo lo lee el equipo»: de verdad, sale por WhatsApp
     opinion   la hoja de la reseña: sale si hay al menos una de las dos anteriores
     legal     el aviso legal: sale en cuanto están los datos del titular
     mando     lo que el dueño cambia desde su móvil (mando.html), con «hoy hay» (hoy-*.js). De verdad, solo con servidor (mando:'https://…')
     comida    si vende comida o bebida: entonces habla de alérgenos. Una peluquería, no
     prueba    las páginas para enseñar la web en la visita (prueba guiada, los cuatro diseños)
   ============================================================ */
(function(g){
'use strict';
/* un teléfono escrito de cualquier manera → solo cifras y con el país delante. Vacío si le falta o le sobra una cifra: un pedido que va a otro número no lo ve nadie.
   Los de fuera de España, con su «+» o su «00» */
const cifras=s=>{const t=String(s||'').trim(),n=t.replace(/\D/g,'').replace(/^00/,''),fuera=/^\(?(\+|00)/.test(t);
 if(!fuera&&/^[6-9]\d{8}$/.test(n))return'34'+n;if(/^34[6-9]\d{8}$/.test(n))return n;return fuera&&!/^34/.test(n)&&n.length>=8&&n.length<=15?n:''};
const enlace=u=>/^https:\/\/\S+$/.test(String(u||''))?String(u):'';
/* los negocios de hostelería, con el nombre que entiende Google */
const HOSTELERIA=['CafeOrCoffeeShop','BarOrPub','Restaurant','Bakery','IceCreamShop','FastFoodRestaurant','Winery'];
function de(N){N=N||{};const demo=N.demo===true,T=N.titular||{},wa=cifras(N.whatsapp),tel=cifras(N.telefono),L=N.lugar||{},hay=!!((N.carta||{}).productos||[]).length;
 return{demo,wa,tel:tel?'+'+tel:'',
  tarjeta:demo&&!!N.tarjeta,pago:demo&&!!N.tarjeta,
  pedido:hay&&N.pedido!=='no'&&(demo||!!wa),mesa:hay&&(demo||!!enlace((N.sala||{}).servidor)),
  resena:!!enlace(L.resena),privado:demo||!!wa,opinion:!!enlace(L.resena)||demo||!!wa,
  llegar:demo||!!enlace(L.mapa),mando:demo||!!enlace(N.mando),
  comida:!N.tipo||HOSTELERIA.includes(N.tipo)||((N.carta||{}).productos||[]).some(d=>(d.al||[]).length),
  legal:!demo&&['nombre','nif','direccion','email'].every(k=>String(T[k]||'').trim()),prueba:demo}}
/* el enlace que abre WhatsApp con el mensaje ya escrito */
const whatsapp=(N,texto)=>'https://wa.me/'+cifras((N||{}).whatsapp)+(texto?'?text='+encodeURIComponent(texto):'');
/* la línea del pie. La escriben la página y, para quien la lee sin JavaScript, la herramienta que la publica. Vacía en una muestra: lleva su propio aviso */
const pie=N=>{const P=de(N);if(P.demo)return'';const tr=(s,v)=>g.Idioma?g.Idioma.t(s,v):s.replace('{n}',(v||{}).n),nom=String(N.nombre||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const id=g.Idioma&&g.Idioma.actual?g.Idioma.actual():'es';return(P.legal?'<a href="legal'+(id==='es'?'':'-'+id)+'.html">'+tr('Aviso legal y privacidad')+'</a>. ':'')+(N.demo?tr('Web de prueba de {n}, hecha por',{n:nom}):tr('Web de'))+' <a href="https://ooox.es">OOOX</a>.'};
g.Piezas={HOSTELERIA,de,whatsapp,cifras,enlace,pie};
})(typeof globalThis!=='undefined'?globalThis:this);
