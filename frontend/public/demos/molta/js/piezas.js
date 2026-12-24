/* ============================================================
   PIEZAS · qué partes de la web tiene cada negocio y con qué datos funcionan.
   Una muestra (demo:true) enseña todo lo que esté relleno, avisando de que es un ejemplo.
   La web de un negocio de verdad (demo:false) solo enseña lo que funciona de verdad: ningún botón hace teatro.
   Lo usan las páginas (js/local.js → LOCAL.tiene) y las herramientas (comun.mjs quita del HTML las piezas que sobran).
     tarjeta   la tarjeta de la casa. De verdad, solo con servidor (tarjeta.servidor): sin él, cada cliente se pondría los sellos
     pago      «pagar en barra con el móvil»: es una simulación, solo en las muestras
     pedido    pedir para recoger. De verdad, sale por el WhatsApp del negocio. Se quita con  pedido:'no'
     mesa      pedir desde la mesa con el QR. De verdad, solo con servidor (sala.servidor)
     resena    el botón de escribir la reseña en Google (lugar.resena)
     privado   «esto solo lo lee el equipo»: de verdad, sale por WhatsApp
     opinion   la hoja de la reseña: sale si hay al menos una de las dos anteriores
     prueba    las páginas para enseñar la web en la visita (prueba guiada, los cuatro diseños)
   ============================================================ */
(function(g){
'use strict';
/* un teléfono español escrito de cualquier manera → solo cifras y con el 34 delante; vacío si no lo parece */
const cifras=s=>{const n=String(s||'').replace(/\D/g,'').replace(/^00/,'');return n.length===9?'34'+n:n.length>=10&&n.length<=15?n:''};
const enlace=u=>/^https:\/\/\S+$/.test(String(u||''))?String(u):'';
function de(N){N=N||{};const demo=!!N.demo,wa=cifras(N.whatsapp),tel=cifras(N.telefono),L=N.lugar||{},hay=!!((N.carta||{}).productos||[]).length;
 return{demo,wa,tel:tel?'+'+tel:'',
  tarjeta:!!N.tarjeta&&(demo||!!enlace(N.tarjeta.servidor)),pago:demo&&!!N.tarjeta,
  pedido:hay&&N.pedido!=='no'&&(demo||!!wa),mesa:hay&&(demo||!!enlace((N.sala||{}).servidor)),
  resena:!!enlace(L.resena),privado:demo||!!wa,opinion:!!enlace(L.resena)||demo||!!wa,prueba:demo}}
/* el enlace que abre WhatsApp con el mensaje ya escrito */
const whatsapp=(N,texto)=>'https://wa.me/'+cifras((N||{}).whatsapp)+(texto?'?text='+encodeURIComponent(texto):'');
g.Piezas={de,whatsapp,cifras,enlace};
})(typeof globalThis!=='undefined'?globalThis:this);
