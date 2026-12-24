/* ============================================================
   EL ARCHIVO DEL LOCAL. Todo lo que cambia de un negocio a otro vive aquí:
   nombre, textos, horario, carta, tarjeta de socio y mesas.
   El resto de la web (index, carta, sala) es plantilla común y no se toca.
   Molta es una cafetería INVENTADA para la demo pública de OOOX Local:
   el local, las fotos, la carta, los precios y los premios son de ejemplo.
   ============================================================ */
window.NEGOCIO={
 slug:'molta',                      /* minúsculas, sin espacios: se usa en claves y direcciones */
 tipo:'CafeOrCoffeeShop',            /* qué es, para Google */
 nombre:'molta',
 apellido:"cafè d'especialitat",    /* la línea pequeña junto al nombre */
 demo:true,                         /* true: enseña los avisos de «esto es una demo» */
 plan:'ultra',                      /* basico · pro · ultra (qué partes se enseñan) */
 titulo:"molta, cafè d'especialitat: café tostado aquí y desayunos en Gràcia",
 descripcion:'molta: café de especialidad tostado en el local y desayunos sin prisa en el Carrer de Verdi, Gràcia, Barcelona. Mira la carta, pide desde tu mesa y saca tu tarjeta de la casa.',

 lugar:{
  calle:'Carrer de Verdi, 52',
  zona:'Gràcia, Barcelona',
  como:'Metro Fontana (L3) o Joanic (L4). Reserva por chat o por teléfono con nuestro asistente, o entra y pide en barra o desde tu mesa con el QR.',
  mapa:'https://www.google.com/maps/search/?api=1&query=Carrer+de+Verdi+Barcelona',
  resena:'https://www.google.com/maps/search/?api=1&query=Carrer+de+Verdi+Barcelona'   /* en un local de verdad: el enlace de «escribir una reseña» de su ficha de Google */
 },
 instagram:'',                      /* vacío: no se enseña el enlace (molta no existe) */
 whatsapp:'',                       /* con prefijo y sin signos: 34612345678. Vacío: el cliente elige a quién lo manda */

 /* 0 domingo … 6 sábado. Cada día, sus tramos; un día cerrado es [] */
 horario:{1:[['8:00','17:00']],2:[['8:00','17:00']],3:[['8:00','17:00']],4:[['8:00','17:00']],5:[['8:00','17:00']],6:[['9:00','15:00']],0:[['9:00','15:00']]},
 /* días sueltos que mandan sobre la semana: festivos, vacaciones, horarios especiales. [] es cerrado. Valen para «abierto ahora», las horas de recogida y las reservas */
 festivos:{'2026-12-25':[],'2026-12-26':[],'2027-01-01':[],'2027-01-06':[]},

 /* diseño de la web: disco · plato · rotulo · mitad (se comparan en modelos.html).
    Para probar otro sin cambiar nada, añade ?modelo=plato al final de la dirección. Los colores de abajo son los del modelo elegido. */
 diseno:{modelo:'disco',galeria:true},
 /* colores de molta: barro, crema y café (solo los que cambian respecto a css/base.css) */
 color:{bg:'#f4eadc',surface:'#eadbc6',ink:'#2a1d15',muted:'#6e5646',accent:'#e08a5c','accent-ink':'#22160f',field:'#22160f','field-ink':'#f4eadc','field-surface':'#3a2a1f','field-muted':'#c9b39a',pc:'#c2643c'},

 /* textos de la portada. \n parte la línea en los titulares */
 textos:{
  entrada:{titulo:'tostado aquí,\nsin prisa.',lead:'Café de especialidad que tostamos en el local y desayunos de temporada en el Carrer de Verdi, Gràcia.',bienvenida:'bienvenido a molta.',saludo:'Bon dia. ¿Qué te apetece?'},
  indice:{carta:'{n} cosas ricas',tarjeta:'al sexto, invita molta',resena:'cuéntanos qué tal'},
  tarjeta:{titulo:'al sexto café,\ninvita molta.',lead:'Tu tarjeta de la casa se sella sola con cada café que pides.',consentimiento:'Quiero mi tarjeta de la casa, con mi nombre y mi número.'},
  visita:{titulo:'carrer de\nverdi, 52.'},
  cierre:{linea:"Cafè d'especialitat. Carrer de Verdi, 52, Gràcia, Barcelona.",demo:'molta no existe: el local, las fotos, la carta, los precios y los premios son de ejemplo.'},
  resena:{privado:'Enviar solo a molta',gracias:'Gracias. Le llega al equipo de molta.'}
 },
 marca:{antes:'m',despues:'lta'},   /* el nombre en grande del cierre: el plato hace de «o» */
 destacados:['flatwhite','tostadahuevo','tortitas','porridge'],   /* platos que salen en el índice de la portada */
 fotos:[
  {src:'assets/local-1.jpg',alt:'El interior de molta: la ventana en arco, la barra de roble y el suelo de terrazo'},
  {src:'assets/local-2.jpg',alt:'Un flat white y un croissant en una mesa al sol'},
  {src:'assets/local-3.jpg',alt:'Tostando café en el tostador del local'}
 ],

 /* tarjeta de socio: 6 sellos (los que tiene dibujados la tarjeta), un premio a mitad y otro al final */
 tarjeta:{
  prefijo:'MOLTA',medio:3,
  colores:{tinta:'#fff3ea',suave:'#fde0cc',codigo:'#2a1a12',historial:'#fde0cc',regalo:'#fff3ea',regalo_tinta:'#a54a29'},   /* lo que la web escribe encima de assets/tarjeta (nombre, sellos, código) */
  demo:['flatwhite','cappuccino','latte','cortado','icelatte','matchalatte'],   /* lo que «se toma» el socio en la demo del pago con el móvil */
  frases:{
   lista_medio:'Un croissant de la casa',lista_final:'Tu café gratis',
   falta_medio:'para tu croissant',falta_medio_largo:'para el croissant',falta_medio_corto:'para el croissant',
   falta_final:'para el café',falta_final_largo:'para el café gratis',
   medio_ganado:'Croissant ganado.',medio_tuyo:'El croissant ya es tuyo',
   final_listo:'Café gratis listo: enséñala en barra',final_completo:'Tarjeta completa: tu próximo café es gratis. Enséñala en barra.',
   aviso_medio:'Tercer sello: te has ganado un croissant.',aviso_final:'Sexto sello: tu próximo café es gratis.',
   canje:'Café gratis, canjeado',canje_aviso:'Café gratis canjeado. Empieza una tarjeta nueva.',
   nfc_gratis:'Café gratis: invita la casa.',nfc_invita:'invita molta',bienvenida:'Café de bienvenida'
  }
 },

 /* mesas: cuántas hay y cómo se aceptan los pedidos. servidor vacío = demo en este navegador */
 sala:{mesas:10,aceptar:'primera',servidor:''},

 /* reservas de mesa (las lleva el asistente de reservas o el local). Datos de ejemplo.
    mesas: [número, plazas] · juntar: mesas que se pueden unir · turno: minutos por reserva
    max: personas que reserva el asistente (más, pasa a una persona) · antelacion: días · paso: cada cuánto se ofrecen horas
    margen: minutos mínimos desde ahora para reservar hoy · cerrado: días sin reservas aunque se abra (los festivos ya cuentan) */
 reservas:{
  mesas:[[1,2],[2,2],[3,2],[4,2],[5,4],[6,4],[7,4],[8,4],[9,6],[10,6]],
  juntar:[[7,8],[9,10]],
  turno:90,max:8,antelacion:14,paso:30,margen:30,
  asistente:'https://molta-asistente.kabalah314.workers.dev',   /* el Worker con la IA (asistente-molta/codigo/worker) */
  turnstile:'0x4AAAAAAGy6T6l4FfD5RYUv',   /* clave pública de Turnstile (widget molta-asistente, solo ooox.es) */
  cerrado:[]
  /* medicion:true   cuando esté data/pruebas-asistente.json: enseña «¿Cuánto acierta?» en asistente.html */
 },

 /* asistente de llamadas (pack Ultra). De aquí y de la carta sale lo que sabe decir: herramientas/agente-llamadas.mjs.
    Las respuestas de molta son de ejemplo. */
 llamadas:{
  saludo:'Hola, has llamado a molta. Soy el asistente virtual del local, una inteligencia artificial. ¿En qué te ayudo?',
  idiomas:['castellano','catalán','inglés'],
  pedidos:true,                     /* coge pedidos para recoger */
  encargos:true,                    /* apunta encargos (los confirma el local) */
  reservas:'si',                    /* no · grupos · si */
  pasar_a:'',                       /* teléfono al que pasar lo urgente; vacío = toma recado */
  faq:[
   ['¿Se puede reservar mesa?','Sí, hasta 8 personas y con 14 días de antelación, por chat o por teléfono con el asistente. Para grupos más grandes, te pasamos con el local.'],
   ['¿Tostáis vuestro café?','Sí, lo tostamos aquí cada semana. Se puede comprar en grano o molido para casa.'],
   ['¿Tenéis wifi y enchufes?','Sí, hay wifi gratis y enchufes en la barra de la ventana.'],
   ['¿Se puede entrar con perro?','Sí, los perros son bienvenidos.'],
   ['¿Tenéis leche vegetal o sin lactosa?','Sí, de avena y sin lactosa, sin suplemento.'],
   ['¿Hacéis desayunos todo el día?','Los desayunos se sirven hasta las doce entre semana y hasta el cierre el fin de semana.']
  ]
 },

 carta:{
  aqui:{terraza:'mismo'},
  iva:10,
  barras:['Intensidad','Dulzor','Cuánto llena'],
  opciones:['Casa','Origen'],       /* nombres de las dos variantes cuando un producto tiene dos precios y no dice otra cosa */
  grupos:[['Bebidas',['Cafés','Otras']],['Comidas',['Caliente','Frío']]],   /* la carta se divide en grupos y cada grupo en sus secciones (sec) */
  corto:{},                         /* nombre corto de una sección, para huecos pequeños */
  estaciones:{barra:['Cafés','Otras'],cocina:['Caliente','Frío']},   /* a qué pantalla va cada parte de la carta */
  abre:'8:15',                      /* primera hora de recogida */
  nota:'molta es una cafetería inventada para la demo de OOOX: precios y alérgenos son de ejemplo. Si tienes alguna alergia, pregunta siempre en barra.',
  /* id (nombre de sus fotos: assets/carta/disc-<id>.webp y d-<id>.webp) · sec · name · line (una línea) · desc · price [uno o dos]
     st [las tres barras, de 0 a 5] · c (color del disco) · al (alérgenos) · tag · opts (nombres de las dos variantes) · ing [[detalle, ingrediente]] */
  productos:[
 /* Bebidas: cafés */
 {id:'flatwhite',sec:'Cafés',name:'Flat white',line:'Espresso doble, microespuma y leche.',desc:'Doble espresso y microespuma fina. Casa es nuestro tueste de siempre; Origen, el café de un solo origen que tostamos esta semana.',price:[3.3,3.8],st:[4,1,1],c:'#e3b98f',al:['leche'],ing:[['doble','Espresso'],['fina','Microespuma'],['entera, de avena o sin lactosa','Leche']]},
 {id:'espresso',sec:'Cafés',name:'Espresso',line:'Espresso doble, recién molido.',desc:'Doble, corto e intenso. Con nuestro tueste de la casa o con el origen de la semana.',price:[1.8,2.3],st:[5,0,0],c:'#c98a5a',al:[],ing:[['doble, recién molido','Espresso']]},
 {id:'cortado',sec:'Cafés',name:'Cortado',line:'Espresso y un toque de leche.',desc:'Espresso con un toque de leche texturizada, servido en vaso.',price:[2.0,2.5],st:[4,1,0],c:'#ddb48c',al:['leche'],ing:[['doble','Espresso'],['un toque, texturizada','Leche']]},
 {id:'cappuccino',sec:'Cafés',name:'Cappuccino',line:'Espresso, leche con mucha espuma y cacao.',desc:'Espresso, leche y mucha espuma, con un poco de cacao por encima.',price:[3.0,3.5],st:[3,1,1],c:'#d8a476',al:['leche'],ing:[['doble','Espresso'],['con espuma alta','Leche'],['por encima','Cacao']]},
 {id:'latte',sec:'Cafés',name:'Latte',line:'Espresso con mucha leche sedosa.',desc:'Espresso con mucha leche sedosa. El más suave de los cafés con leche.',price:[3.2,3.7],st:[2,1,2],c:'#ecc9a4',al:['leche'],ing:[['doble','Espresso'],['sedosa, con dibujo','Leche']]},
 {id:'americano',sec:'Cafés',name:'Americano',line:'Espresso alargado con agua caliente.',desc:'Espresso alargado con agua caliente. Café solo, largo y limpio.',price:[2.3,2.8],st:[3,0,1],c:'#c99a62',al:[],ing:[['doble','Espresso'],['caliente','Agua']]},
 {id:'icelatte',sec:'Cafés',name:'Ice latte',line:'Espresso, leche fría y hielo.',desc:'Espresso recién sacado sobre leche fría y hielo. Remueve y mira cómo se mezcla.',price:[3.7,4.2],st:[3,1,2],c:'#c9d6cf',al:['leche'],ing:[['Casa u Origen','Espresso'],['fría','Leche'],['en cubitos grandes','Hielo']]},
 {id:'coldbrew',sec:'Cafés',name:'Cold brew',line:'Café infusionado 18 horas en frío.',desc:'Nuestro café reposado en agua fría toda la noche. Suave, dulce de forma natural y sin amargor.',price:[3.8],st:[3,1,1],tag:'Vegano',c:'#b7c4b5',al:[],ing:[['18 horas en frío','Café de la casa'],['un cubito grande','Hielo']]},
 {id:'coldbrewfoam',sec:'Cafés',name:'Cold brew foam',line:'Cold brew con espuma fría y dulce.',desc:'Cold brew con una capa de espuma fría y dulce que cae despacio dentro del café.',price:[4.5],st:[3,3,2],tag:'De la casa',c:'#d5ddd3',al:['leche'],ing:[['18 horas en frío','Cold brew'],['dulce','Espuma fría'],['un cubito grande','Hielo']]},
 {id:'espressotonic',sec:'Cafés',name:'Espresso tonic',line:'Espresso, tónica y naranja.',desc:'Tónica bien fría con hielo y un espresso por encima. Burbujas, café y un toque de naranja.',price:[4.2],st:[3,2,1],tag:'Vegano',c:'#e9a36b',al:[],ing:[['por encima','Espresso'],['bien fría','Tónica'],['una rodaja','Naranja']]},

 /* Bebidas: otras */
 {id:'matchalatte',sec:'Otras',name:'Matcha latte',line:'Matcha con leche caliente y espuma.',desc:'Matcha batido al momento con leche caliente y espuma.',price:[4.5],st:[2,2,2],c:'#c5cf96',al:['leche'],ing:[['batido','Matcha'],['caliente, con espuma','Leche']]},
 {id:'icematcha',sec:'Otras',name:'Ice matcha',line:'Matcha, leche fría y hielo.',desc:'Matcha batido al momento sobre leche fría y hielo. Si lo prefieres caliente, pide el matcha latte.',price:[4.8],st:[2,2,2],c:'#b6c486',al:['leche'],ing:[['batido al momento','Matcha'],['fría','Leche'],['mucho','Hielo']]},
 {id:'chai',sec:'Otras',name:'Chai latte',line:'Té negro, especias y leche.',opts:['Caliente','Frío'],desc:'Té negro con canela, cardamomo y jengibre, con leche. Caliente o con hielo.',price:[4.2,4.5],st:[2,3,2],c:'#e1a873',al:['leche'],ing:[['especiado','Té negro'],['canela, cardamomo y jengibre','Especias'],['caliente o fría','Leche']]},
 {id:'sencha',sec:'Otras',name:'Té verde sencha',line:'Té verde japonés de hoja entera.',opts:['Caliente','Frío'],desc:'Té verde japonés de hoja entera. Fresco, vegetal y ligero.',price:[2.8,3.2],st:[1,0,0],tag:'Vegano',c:'#bfd0a1',al:[],ing:[['de hoja entera','Té verde sencha'],['a 75 °C','Agua']]},
 {id:'rooibos',sec:'Otras',name:'Rooibos',line:'Infusión roja sin teína.',opts:['Caliente','Frío'],desc:'Infusión roja sudafricana sin teína. Dulce de forma natural, perfecta por la tarde.',price:[2.8,3.2],st:[1,2,0],tag:'Vegano',c:'#e39a7c',al:[],ing:[['sin teína','Rooibos'],['hirviendo','Agua']]},
 {id:'hibisco',sec:'Otras',name:'Té frío de hibisco',line:'Hibisco, menta y mucho hielo.',desc:'Infusión de hibisco hecha aquí, fría, con hielo y una hoja de menta. Ácida y refrescante.',price:[3.5],st:[1,2,1],tag:'De la casa',c:'#d88a8f',al:[],ing:[['hecho aquí','Hibisco'],['fresca','Menta'],['mucho','Hielo']]},

 /* Comidas: caliente */
 {id:'tostadahuevo',sec:'Caliente',name:'Tostada de aguacate y huevo',line:'Masa madre, aguacate y huevo poché.',desc:'Pan de masa madre tostado con aguacate, huevo poché, rabanitos y dukkah de frutos secos. El desayuno que más sale.',price:[8.5],st:[0,0,5],tag:'De la casa',c:'#cbd39a',al:['gluten','huevo','frutos de cáscara','sésamo'],ing:[['de masa madre, tostado','Pan'],['machacado','Aguacate'],['poché','Huevo'],['por encima','Dukkah y rabanitos']]},
 {id:'shakshuka',sec:'Caliente',name:'Huevos al horno con espinacas',line:'Dos huevos, espinacas y feta.',desc:'Dos huevos al horno sobre espinacas con ajo, feta y semillas, en su cazuela de hierro. Con pan para mojar.',price:[9.5],st:[0,0,5],c:'#b9c98f',al:['huevo','leche','gluten'],ing:[['al horno','Huevos'],['con ajo','Espinacas'],['desmigado','Queso feta'],['para mojar','Pan']]},
 {id:'tortitas',sec:'Caliente',name:'Tortitas de trigo sarraceno',line:'Frutos rojos y yogur.',desc:'Tres tortitas de trigo sarraceno con frutos rojos, yogur espeso y un hilo de miel.',price:[8.0],st:[0,4,4],c:'#d9a98a',al:['huevo','leche'],ing:[['de trigo sarraceno','Tortitas'],['del día','Frutos rojos'],['espeso','Yogur'],['un hilo','Miel']]},
 {id:'porridge',sec:'Caliente',name:'Porridge de pera',line:'Avena, pera asada y nueces.',desc:'Avena cocida con leche y canela, pera asada al horno y nueces tostadas por encima.',price:[7.0],st:[0,3,4],c:'#e4c79e',al:['gluten','leche','frutos de cáscara'],ing:[['cocida con leche','Avena'],['asada','Pera'],['tostadas','Nueces'],['un poco','Canela']]},
 {id:'bananabread',sec:'Caliente',name:'Banana bread',line:'Bizcocho de plátano con mantequilla.',desc:'Bizcocho de plátano maduro con la parte de arriba caramelizada. Lo calentamos y te lo servimos con mantequilla.',price:[3.5],st:[0,3,3],c:'#e6c37a',al:['gluten','leche','huevo'],ing:[['maduro','Plátano'],['templado','Bizcocho'],['por encima','Mantequilla']]},

 /* Comidas: frío */
 {id:'yogur',sec:'Frío',name:'Yogur con higos',line:'Yogur griego, higos y pistacho.',desc:'Yogur griego cremoso con higos frescos, pistachos, miel y flores comestibles.',price:[7.0],st:[0,3,3],tag:'De temporada',c:'#e7b9a6',al:['leche','frutos de cáscara'],ing:[['griego','Yogur'],['frescos','Higos'],['picados','Pistachos'],['un hilo','Miel']]},
 {id:'chia',sec:'Frío',name:'Chía con mango',line:'Chía con leche de coco y mango.',desc:'Pudin de chía con leche de coco, mango y fruta de la pasión por encima.',price:[6.0],st:[0,3,2],tag:'Vegano',c:'#efc27f',al:[],ing:[['remojada en coco','Chía'],['en dados','Mango'],['por encima','Fruta de la pasión']]},
 {id:'acai',sec:'Frío',name:'Bowl de açaí',line:'Açaí, fruta, coco y granola.',desc:'Açaí batido con plátano, arándanos, fresas, coco tostado y granola de la casa.',price:[8.0],st:[0,4,3],tag:'Vegano',c:'#c9a0b4',al:['gluten','frutos de cáscara'],ing:[['batido con plátano','Açaí'],['frescos','Arándanos y fresas'],['tostado','Coco'],['de la casa','Granola']]},
 {id:'croissant',sec:'Frío',name:'Croissant',line:'Hojaldre de mantequilla, dorado.',desc:'Croissant de mantequilla, hojaldrado y dorado. Para acompañar el café.',price:[2.2],st:[0,1,2],c:'#eabf7c',al:['gluten','leche','huevo'],ing:[['de mantequilla','Hojaldre']]},
 {id:'cookie',sec:'Frío',name:'Cookie de chocolate',line:'Chocolate a trozos y sal en escamas.',desc:'Galleta grande de chocolate, crujiente por fuera y blanda por dentro, con un poco de sal en escamas.',price:[2.8],st:[0,4,2],c:'#dcae7e',al:['gluten','leche','huevo'],ing:[['de mantequilla','Masa'],['a trozos','Chocolate'],['en escamas','Sal']]},
  ]
 },
 /* idiomas de la web y los textos del local en los otros dos (la forma, en js/idiomas.js). El pedido llega siempre en castellano */
 idiomas:['es','ca','en'],
 traduce:{
 ca:{
  apellido:'cafè d’especialitat',
  titulo:'molta, cafè d’especialitat: cafè torrat aquí i esmorzars a Gràcia',
  descripcion:'molta: cafè d’especialitat torrat al local i esmorzars sense pressa al Carrer de Verdi, Gràcia, Barcelona. Mira la carta, demana des de la taula i fes-te la targeta de la casa.',
  lugar:{como:'Metro Fontana (L3) o Joanic (L4). Reserva per xat o per telèfon amb el nostre assistent, o entra i demana a la barra o des de la taula amb el QR.'},
  textos:{entrada:{titulo:'torrat aquí,\nsense pressa.',lead:'Cafè d’especialitat que torrem al local i esmorzars de temporada al Carrer de Verdi, Gràcia.',bienvenida:'benvinguts a molta.',saludo:'Bon dia. Què et ve de gust?'},indice:{carta:'{n} coses bones',tarjeta:'al sisè, convida molta',resena:'explica’ns què tal'},tarjeta:{titulo:'al sisè cafè,\nconvida molta.',lead:'La teva targeta de la casa se segella sola amb cada cafè que demanes.',consentimiento:'Vull la meva targeta de la casa, amb el meu nom i el meu número.'},cierre:{demo:'molta no existeix: el local, les fotos, la carta, els preus i els premis són d’exemple.'},resena:{privado:'Enviar només a molta',gracias:'Gràcies. Arriba a l’equip de molta.'}},
  fotos:[{src:'assets/local-1.jpg',alt:'L’interior de molta: la finestra en arc, la barra de roure i el terra de terratzo'},{src:'assets/local-2.jpg',alt:'Un flat white i un croissant en una taula al sol'},{src:'assets/local-3.jpg',alt:'Torrant cafè a la torradora del local'}],
  tarjeta:{frases:{lista_medio:'Un croissant de la casa',lista_final:'El teu cafè gratis',falta_medio:'per al teu croissant',falta_medio_largo:'per al croissant',falta_medio_corto:'per al croissant',falta_final:'per al cafè',falta_final_largo:'per al cafè gratis',medio_ganado:'Croissant guanyat.',medio_tuyo:'El croissant ja és teu',final_listo:'Cafè gratis a punt: ensenya-la a la barra',final_completo:'Targeta completa: el teu pròxim cafè és gratis. Ensenya-la a la barra.',aviso_medio:'Tercer segell: has guanyat un croissant.',aviso_final:'Sisè segell: el teu pròxim cafè és gratis.',canje:'Cafè gratis, bescanviat',canje_aviso:'Cafè gratis bescanviat. Comença una targeta nova.',nfc_gratis:'Cafè gratis: convida la casa.',nfc_invita:'convida molta',bienvenida:'Cafè de benvinguda'}},
  carta:{nota:'molta és una cafeteria inventada per a la mostra d’OOOX: preus i al·lèrgens són d’exemple. Si tens cap al·lèrgia, pregunta sempre a la barra.',productos:{
   flatwhite:{name:'Flat white',line:'Espresso doble, microescuma i llet.',desc:'Doble espresso i microescuma fina. Casa és el nostre torrat de sempre; Origen, el cafè d’un sol origen que torrem aquesta setmana.',ing:[['doble','Espresso'],['fina','Microescuma'],['sencera, de civada o sense lactosa','Llet']]},
   espresso:{name:'Espresso',line:'Espresso doble, acabat de moldre.',desc:'Doble, curt i intens. Amb el nostre torrat de la casa o amb l’origen de la setmana.',ing:[['doble, acabat de moldre','Espresso']]},
   cortado:{name:'Tallat',line:'Espresso i un toc de llet.',desc:'Espresso amb un toc de llet texturitzada, servit en got.',ing:[['doble','Espresso'],['un toc, texturitzada','Llet']]},
   cappuccino:{name:'Cappuccino',line:'Espresso, llet amb molta escuma i cacau.',desc:'Espresso, llet i molta escuma, amb una mica de cacau per sobre.',ing:[['doble','Espresso'],['amb força escuma','Llet'],['per sobre','Cacau']]},
   latte:{name:'Latte',line:'Espresso amb molta llet sedosa.',desc:'Espresso amb molta llet sedosa. El més suau dels cafès amb llet.',ing:[['doble','Espresso'],['sedosa, amb dibuix','Llet']]},
   americano:{name:'Americà',line:'Espresso allargat amb aigua calenta.',desc:'Espresso allargat amb aigua calenta. Cafè sol, llarg i net.',ing:[['doble','Espresso'],['calenta','Aigua']]},
   icelatte:{name:'Ice latte',line:'Espresso, llet freda i gel.',desc:'Espresso acabat de fer sobre llet freda i gel. Remena i mira com es barreja.',ing:[['Casa o Origen','Espresso'],['freda','Llet'],['en glaçons grossos','Gel']]},
   coldbrew:{name:'Cold brew',line:'Cafè infusionat 18 hores en fred.',desc:'El nostre cafè reposat en aigua freda tota la nit. Suau, dolç de manera natural i sense amargor.',ing:[['18 hores en fred','Cafè de la casa'],['un glaçó gros','Gel']],tag:'Vegà'},
   coldbrewfoam:{name:'Cold brew foam',line:'Cold brew amb escuma freda i dolça.',desc:'Cold brew amb una capa d’escuma freda i dolça que cau a poc a poc dins del cafè.',ing:[['18 hores en fred','Cold brew'],['dolça','Escuma freda'],['un glaçó gros','Gel']],tag:'De la casa'},
   espressotonic:{name:'Espresso tònic',line:'Espresso, tònica i taronja.',desc:'Tònica ben freda amb gel i un espresso per sobre. Bombolles, cafè i un toc de taronja.',ing:[['per sobre','Espresso'],['ben freda','Tònica'],['una rodanxa','Taronja']],tag:'Vegà'},
   matchalatte:{name:'Matcha latte',line:'Matcha amb llet calenta i escuma.',desc:'Matcha batut al moment amb llet calenta i escuma.',ing:[['batut','Matcha'],['calenta, amb escuma','Llet']]},
   icematcha:{name:'Ice matcha',line:'Matcha, llet freda i gel.',desc:'Matcha batut al moment sobre llet freda i gel. Si el prefereixes calent, demana el matcha latte.',ing:[['batut al moment','Matcha'],['freda','Llet'],['molt','Gel']]},
   chai:{name:'Chai latte',line:'Te negre, espècies i llet.',desc:'Te negre amb canyella, cardamom i gingebre, amb llet. Calent o amb gel.',ing:[['especiat','Te negre'],['canyella, cardamom i gingebre','Espècies'],['calenta o freda','Llet']]},
   sencha:{name:'Te verd sencha',line:'Te verd japonès de fulla sencera.',desc:'Te verd japonès de fulla sencera. Fresc, vegetal i lleuger.',ing:[['de fulla sencera','Te verd sencha'],['a 75 °C','Aigua']],tag:'Vegà'},
   rooibos:{name:'Rooibos',line:'Infusió vermella sense teïna.',desc:'Infusió vermella sud-africana sense teïna. Dolça de manera natural, perfecta a la tarda.',ing:[['sense teïna','Rooibos'],['bullint','Aigua']],tag:'Vegà'},
   hibisco:{name:'Te fred d’hibisc',line:'Hibisc, menta i molt gel.',desc:'Infusió d’hibisc feta aquí, freda, amb gel i una fulla de menta. Àcida i refrescant.',ing:[['fet aquí','Hibisc'],['fresca','Menta'],['molt','Gel']],tag:'De la casa'},
   tostadahuevo:{name:'Torrada d’alvocat i ou',line:'Massa mare, alvocat i ou poché.',desc:'Pa de massa mare torrat amb alvocat, ou poché, raves i dukkah de fruits secs. L’esmorzar que més surt.',ing:[['de massa mare, torrat','Pa'],['aixafat','Alvocat'],['poché','Ou'],['per sobre','Dukkah i raves']],tag:'De la casa'},
   shakshuka:{name:'Ous al forn amb espinacs',line:'Dos ous, espinacs i feta.',desc:'Dos ous al forn sobre espinacs amb all, feta i llavors, a la seva cassola de ferro. Amb pa per sucar.',ing:[['al forn','Ous'],['amb all','Espinacs'],['esmicolat','Formatge feta'],['per sucar','Pa']]},
   tortitas:{name:'Creps americanes de fajol',line:'Fruits vermells i iogurt.',desc:'Tres creps americanes de fajol amb fruits vermells, iogurt espès i un raig de mel.',ing:[['de fajol','Creps'],['del dia','Fruits vermells'],['espès','Iogurt'],['un raig','Mel']]},
   porridge:{name:'Porridge de pera',line:'Civada, pera rostida i nous.',desc:'Civada cuita amb llet i canyella, pera rostida al forn i nous torrades per sobre.',ing:[['cuita amb llet','Civada'],['rostida','Pera'],['torrades','Nous'],['una mica','Canyella']]},
   bananabread:{name:'Banana bread',line:'Pa de pessic de plàtan amb mantega.',desc:'Pa de pessic de plàtan madur amb la part de dalt caramel·litzada. L’escalfem i te’l servim amb mantega.',ing:[['madur','Plàtan'],['tebi','Pa de pessic'],['per sobre','Mantega']]},
   yogur:{name:'Iogurt amb figues',line:'Iogurt grec, figues i festucs.',desc:'Iogurt grec cremós amb figues fresques, festucs, mel i flors comestibles.',ing:[['grec','Iogurt'],['fresques','Figues'],['picats','Festucs'],['un raig','Mel']],tag:'De temporada'},
   chia:{name:'Xia amb mango',line:'Xia amb llet de coco i mango.',desc:'Púding de xia amb llet de coco, mango i fruita de la passió per sobre.',ing:[['remullada en coco','Xia'],['a daus','Mango'],['per sobre','Fruita de la passió']],tag:'Vegà'},
   acai:{name:'Bol d’açaí',line:'Açaí, fruita, coco i granola.',desc:'Açaí batut amb plàtan, nabius, maduixes, coco torrat i granola de la casa.',ing:[['batut amb plàtan','Açaí'],['frescos','Nabius i maduixes'],['torrat','Coco'],['de la casa','Granola']],tag:'Vegà'},
   croissant:{name:'Croissant',line:'Pasta de full de mantega, daurada.',desc:'Croissant de mantega, fullat i daurat. Per acompanyar el cafè.',ing:[['de mantega','Pasta de full']]},
   cookie:{name:'Galeta de xocolata',line:'Trossos de xocolata i sal en escates.',desc:'Galeta gran de xocolata, cruixent per fora i tova per dins, amb una mica de sal en escates.',ing:[['de mantega','Massa'],['a trossos','Xocolata'],['en escates','Sal']]}}}
 },
 en:{
  apellido:'specialty coffee',
  titulo:'molta, speciality coffee: roasted here, breakfasts in Gràcia',
  descripcion:'molta: speciality coffee roasted on site and unhurried breakfasts on Carrer de Verdi, Gràcia, Barcelona. See the menu, order from your table and get your loyalty card.',
  lugar:{como:'Metro Fontana (L3) or Joanic (L4). Book by chat or phone with our assistant, or walk in and order at the counter or from your table with the QR code.'},
  textos:{entrada:{titulo:'roasted here,\nno rush.',lead:'Speciality coffee we roast on site and seasonal breakfasts on Carrer de Verdi, Gràcia.',bienvenida:'welcome to molta.',saludo:'Good to see you. What are you in the mood for?'},indice:{carta:'{n} tasty things',tarjeta:'the sixth one’s on us',resena:'tell us how it was'},tarjeta:{titulo:'the sixth coffee\nis on molta.',lead:'Your loyalty card gets a stamp with every coffee you order.',consentimiento:'I want my loyalty card, with my name and number.'},cierre:{demo:'molta doesn’t exist: the place, photos, menu, prices and rewards are just examples.'},resena:{privado:'Send only to molta',gracias:'Thank you. The molta team will get it.'}},
  fotos:[{src:'assets/local-1.jpg',alt:'Inside molta: the arched window, the oak counter and the terrazzo floor'},{src:'assets/local-2.jpg',alt:'A flat white and a croissant on a sunny table'},{src:'assets/local-3.jpg',alt:'Roasting coffee in the on-site roaster'}],
  tarjeta:{frases:{lista_medio:'A croissant on the house',lista_final:'Your free coffee',falta_medio:'for your croissant',falta_medio_largo:'for the croissant',falta_medio_corto:'for the croissant',falta_final:'for your coffee',falta_final_largo:'for the free coffee',medio_ganado:'Croissant earned.',medio_tuyo:'The croissant is yours',final_listo:'Free coffee ready: show it at the counter',final_completo:'Card complete: your next coffee is free. Show it at the counter.',aviso_medio:'Third stamp: you’ve earned a croissant.',aviso_final:'Sixth stamp: your next coffee is free.',canje:'Free coffee, redeemed',canje_aviso:'Free coffee redeemed. A new card starts now.',nfc_gratis:'Free coffee: it’s on the house.',nfc_invita:'it’s on molta',bienvenida:'Welcome coffee'}},
  carta:{nota:'molta is a made-up café for the OOOX sample: prices and allergens are just examples. If you have an allergy, always ask at the counter.',productos:{
   flatwhite:{name:'Flat white',line:'Double espresso, microfoam and milk.',desc:'Double espresso with fine microfoam. House is our everyday roast; Origin, the single-origin coffee we’re roasting this week.',ing:[['double','Espresso'],['fine','Microfoam'],['whole, oat or lactose-free','Milk']]},
   espresso:{name:'Espresso',line:'Double espresso, freshly ground.',desc:'Double, short and intense. With our house roast or this week’s single origin.',ing:[['double, freshly ground','Espresso']]},
   cortado:{name:'Cortado',line:'Espresso with a dash of milk.',desc:'Espresso with a dash of steamed milk, served in a glass.',ing:[['double','Espresso'],['a dash, steamed','Milk']]},
   cappuccino:{name:'Cappuccino',line:'Espresso, very foamy milk and cocoa.',desc:'Espresso, milk and plenty of foam, with a little cocoa on top.',ing:[['double','Espresso'],['with thick foam','Milk'],['on top','Cocoa']]},
   latte:{name:'Latte',line:'Espresso with lots of silky milk.',desc:'Espresso with lots of silky milk. The mildest of our milky coffees.',ing:[['double','Espresso'],['silky, with latte art','Milk']]},
   americano:{name:'Americano',line:'Espresso topped up with hot water.',desc:'Espresso topped up with hot water. Black coffee, long and clean.',ing:[['double','Espresso'],['hot','Water']]},
   icelatte:{name:'Ice latte',line:'Espresso, cold milk and ice.',desc:'Freshly pulled espresso over cold milk and ice. Stir it and watch it blend.',ing:[['House or Origin','Espresso'],['cold','Milk'],['in large cubes','Ice']]},
   coldbrew:{name:'Cold brew',line:'Coffee steeped cold for 18 hours.',desc:'Our coffee, rested in cold water overnight. Smooth, naturally sweet and never bitter.',ing:[['18 hours, cold','House coffee'],['one large cube','Ice']],tag:'Vegan'},
   coldbrewfoam:{name:'Cold brew foam',line:'Cold brew with sweet cold foam.',desc:'Cold brew under a layer of sweet cold foam that slowly falls into the coffee.',ing:[['18 hours, cold','Cold brew'],['sweet','Cold foam'],['one large cube','Ice']],tag:'House special'},
   espressotonic:{name:'Espresso tonic',line:'Espresso, tonic water and orange.',desc:'Ice-cold tonic with ice and an espresso on top. Bubbles, coffee and a touch of orange.',ing:[['on top','Espresso'],['ice-cold','Tonic water'],['a slice','Orange']],tag:'Vegan'},
   matchalatte:{name:'Matcha latte',line:'Matcha with hot, foamy milk.',desc:'Matcha whisked to order with hot, foamy milk.',ing:[['whisked','Matcha'],['hot and foamy','Milk']]},
   icematcha:{name:'Ice matcha',line:'Matcha, cold milk and ice.',desc:'Matcha whisked to order over cold milk and ice. If you’d rather have it hot, ask for the matcha latte.',ing:[['whisked to order','Matcha'],['cold','Milk'],['plenty','Ice']]},
   chai:{name:'Chai latte',line:'Black tea, spices and milk.',desc:'Black tea with cinnamon, cardamom and ginger, with milk. Hot or iced.',ing:[['spiced','Black tea'],['cinnamon, cardamom and ginger','Spices'],['hot or cold','Milk']]},
   sencha:{name:'Sencha green tea',line:'Whole-leaf Japanese green tea.',desc:'Whole-leaf Japanese green tea. Fresh, grassy and light.',ing:[['whole-leaf','Sencha green tea'],['at 75 °C','Water']],tag:'Vegan'},
   rooibos:{name:'Rooibos',line:'Caffeine-free red infusion.',desc:'South African red infusion, caffeine-free. Naturally sweet and perfect for the afternoon.',ing:[['caffeine-free','Rooibos'],['boiling','Water']],tag:'Vegan'},
   hibisco:{name:'Iced hibiscus tea',line:'Hibiscus, mint and plenty of ice.',desc:'Hibiscus infusion made here, served cold with ice and a mint leaf. Tart and refreshing.',ing:[['made here','Hibiscus'],['fresh','Mint'],['plenty','Ice']],tag:'House special'},
   tostadahuevo:{name:'Avocado and egg toast',line:'Sourdough, avocado and poached egg.',desc:'Toasted sourdough with avocado, a poached egg, radishes and nut dukkah. Our most popular breakfast.',ing:[['toasted sourdough','Bread'],['crushed','Avocado'],['poached','Egg'],['on top','Dukkah and radishes']],tag:'House special'},
   shakshuka:{name:'Baked eggs with spinach',line:'Two eggs, spinach and feta.',desc:'Two eggs baked over garlic spinach with feta and seeds, served in the pan. With bread for dipping.',ing:[['baked','Eggs'],['with garlic','Spinach'],['crumbled','Feta cheese'],['for dipping','Bread']]},
   tortitas:{name:'Buckwheat pancakes',line:'Berries and yoghurt.',desc:'Three buckwheat pancakes with berries, thick yoghurt and a drizzle of honey.',ing:[['buckwheat','Pancakes'],['today’s','Berries'],['thick','Yoghurt'],['a drizzle','Honey']]},
   porridge:{name:'Pear porridge',line:'Oats, roast pear and walnuts.',desc:'Oats cooked with milk and cinnamon, topped with oven-roasted pear and toasted walnuts.',ing:[['cooked in milk','Oats'],['roasted','Pear'],['toasted','Walnuts'],['a little','Cinnamon']]},
   bananabread:{name:'Banana bread',line:'Banana loaf with butter.',desc:'Ripe banana loaf with a caramelised top. We warm it up and serve it with butter.',ing:[['ripe','Banana'],['warm','Loaf'],['on top','Butter']]},
   yogur:{name:'Yoghurt with figs',line:'Greek yoghurt, figs and pistachios.',desc:'Creamy Greek yoghurt with fresh figs, pistachios, honey and edible flowers.',ing:[['Greek','Yoghurt'],['fresh','Figs'],['chopped','Pistachios'],['a drizzle','Honey']],tag:'Seasonal'},
   chia:{name:'Chia with mango',line:'Chia with coconut milk and mango.',desc:'Chia pudding with coconut milk, topped with mango and passion fruit.',ing:[['soaked in coconut','Chia'],['diced','Mango'],['on top','Passion fruit']],tag:'Vegan'},
   acai:{name:'Açaí bowl',line:'Açaí, fruit, coconut and granola.',desc:'Açaí blended with banana, topped with blueberries, strawberries, toasted coconut and house granola.',ing:[['blended with banana','Açaí'],['fresh','Blueberries and strawberries'],['toasted','Coconut'],['house-made','Granola']],tag:'Vegan'},
   croissant:{name:'Croissant',line:'Golden, flaky butter pastry.',desc:'A golden, flaky butter croissant. The perfect match for your coffee.',ing:[['with butter','Puff pastry']]},
   cookie:{name:'Chocolate cookie',line:'Chocolate chunks and sea salt flakes.',desc:'A big chocolate cookie, crisp outside and soft inside, with a pinch of sea salt flakes.',ing:[['with butter','Dough'],['in chunks','Chocolate'],['flakes','Sea salt']]}}}
 }
 }
};
