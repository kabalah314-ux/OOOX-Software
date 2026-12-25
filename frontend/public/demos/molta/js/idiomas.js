/* ============================================================
   IDIOMAS · castellano, catalán e inglés.
   - Los textos de la web (botones, avisos, horario) están aquí, en FRASES: castellano → [catalán, inglés]. {x} es un hueco.
   - Los del negocio (portada, platos, cómo llegar) van en data/negocio.js:
       idiomas:['es','ca','en']                         los que tiene este local. Sin esto, la web es solo en castellano
       traduce:{ca:{textos:{…}, lugar:{como:'…'}, carta:{nota:'…', productos:{flatwhite:{name,line,desc,ing,opts}}}, frases:{'Cafés':'Cafès'}}, en:{…}}
     Con la misma forma que el original, solo lo que cambia. frases: palabras sueltas del local (secciones, opciones) que no estén aquí.
   - Qué idioma sale: el de la dirección (?lang=ca), el que eligió la persona, el de su móvil y, si no es ninguno de los tres, inglés para quien no habla
     castellano. Se cambia en la cabecera o en el menú.
   - Lo que recibe el local (el pedido por WhatsApp, la comanda) sale siempre en castellano: d.es guarda el nombre original de cada plato.
   herramientas/comun.mjs avisa de lo que falte por traducir, y pruebas/idiomas.test.mjs y navegador.mjs comprueban que no queda nada en castellano.
   ============================================================ */
(function(g){
'use strict';
const TODOS={es:'Castellano',ca:'Català',en:'English'},COL={ca:0,en:1};
const FRASES={
/* secciones y cabecera */
'Carta':['Carta','Menu'],'Tarjeta':['Targeta','Card'],'Visita':['Visita','Visit'],'Reseña':['Ressenya','Review'],'Pedido':['Comanda','Order'],
'carta':['carta','menu'],'tarjeta':['targeta','card'],'visita':['visita','visit'],'reseña':['ressenya','review'],
'Secciones':['Seccions','Sections'],'Idioma':['Idioma','Language'],'Volver a la entrada':['Tornar a l’entrada','Back to the start'],'Ver tu pedido':['Veure la teva comanda','See your order'],
'Abrir el menú de secciones':['Obrir el menú de seccions','Open the sections menu'],'Cerrar el menú':['Tancar el menú','Close the menu'],'Cerrar':['Tancar','Close'],'Cancelar':['Cancel·lar','Cancel'],
/* portada */
'Entrada a {n}':['Entrada a {n}','Welcome to {n}'],'Qué quieres hacer':['Què vols fer','What would you like to do'],'¿Qué te apetece?':['Què et ve de gust?','What are you in the mood for?'],
'Ver la carta':['Veure la carta','See the menu'],'O desliza para verla.':['O llisca per veure-la.','Or swipe to see it.'],'La carta':['La carta','The menu'],'la carta':['la carta','the menu'],
'La carta de {n}':['La carta de {n}','The menu at {n}'],'bienvenido a {n}.':['benvinguts a {n}.','welcome to {n}.'],'La fachada de {n}':['La façana de {n}','The front of {n}'],'El interior de {n}':['L’interior de {n}','Inside {n}'],
/* visita */
'Horario de la semana':['Horari de la setmana','Opening hours'],'Cómo llegar':['Com arribar-hi','Get directions'],'Llamar':['Trucar','Call'],
'Hola, {n}. ':['Hola, {n}. ','Hi, {n}. '],
'Cerrado':['Tancat','Closed'],'Hoy':['Avui','Today'],'(hoy)':['(avui)','(today)'],'{a} a {b}':['{a} a {b}','{a} to {b}'],'y':['i','and'],'e':['i','and'],
'Lunes':['Dilluns','Monday'],'Martes':['Dimarts','Tuesday'],'Miércoles':['Dimecres','Wednesday'],'Jueves':['Dijous','Thursday'],'Viernes':['Divendres','Friday'],'Sábado':['Dissabte','Saturday'],'Domingo':['Diumenge','Sunday'],
'lunes':['dilluns','Monday'],'martes':['dimarts','Tuesday'],'miércoles':['dimecres','Wednesday'],'jueves':['dijous','Thursday'],'viernes':['divendres','Friday'],'sábado':['dissabte','Saturday'],'domingo':['diumenge','Sunday'],
'de enero':['de gener','January'],'de febrero':['de febrer','February'],'de marzo':['de març','March'],'de abril':['d’abril','April'],'de mayo':['de maig','May'],'de junio':['de juny','June'],
'de julio':['de juliol','July'],'de agosto':['d’agost','August'],'de septiembre':['de setembre','September'],'de octubre':['d’octubre','October'],'de noviembre':['de novembre','November'],'de diciembre':['de desembre','December'],
/* la tarjeta de la casa */
'Crear mi tarjeta gratis':['Crear la meva targeta gratis','Get my free card'],'Sin app ni contraseña.':['Sense app ni contrasenya.','No app, no password.'],'tu tarjeta, gratis':['la teva targeta, gratis','your card, for free'],'Tu nombre, como saldrá en la tarjeta':['El teu nom, com sortirà a la targeta','Your name, as it will appear on the card'],
'Tu WhatsApp. Si ya eres socio, basta con esto':['El teu WhatsApp. Si ja ets soci, amb això n’hi ha prou','Your WhatsApp. If you’re already a member, that’s all we need'],'Crear mi tarjeta':['Crear la meva targeta','Create my card'],'Pagar en barra con el móvil':['Pagar a la barra amb el mòbil','Pay at the counter with your phone'],'Salir':['Sortir','Sign out'],
'Tu tarjeta de socio. Pulsa para darle la vuelta.':['La teva targeta de soci. Prem per girar-la.','Your loyalty card. Press to flip it.'],'Enséñala en barra':['Ensenya-la a la barra','Show it at the counter'],'Código QR de tu tarjeta':['Codi QR de la teva targeta','Your card’s QR code'],
'Toca la tarjeta para darle la vuelta.':['Toca la targeta per girar-la.','Tap the card to flip it.'],'Toca otra vez para volver a la cara de delante.':['Torna a tocar per veure la cara de davant.','Tap again to see the front.'],'{n} sellos':['{n} segells','{n} stamps'],'te falta 1':['te’n falta 1','1 to go'],'te faltan {n}':['te’n falten {n}','{n} to go'],
'Socio':['Soci','Member'],'socio':['soci','there'],'Tu nombre':['El teu nom','Your name'],'Socio n.º {n}':['Soci núm. {n}','Member no. {n}'],'Únete y llévate el primer sello':['Uneix-t’hi i emporta’t el primer segell','Join and get your first stamp'],'Lo último':['L’últim','Latest'],'Aquí verás lo último que te has tomado.':['Aquí veuràs l’últim que has pres.','Your latest orders will show here.'],
'hola, {n}.':['hola, {n}.','hi, {n}.'],'Llevas {c} de 6 sellos. {m} y {f} {q}.':['Portes {c} de 6 segells. {m} i {f} {q}.','{c} of 6 stamps. {m}, and {f} {q}.'],'Llevas {c} de 6 sellos: {f} {q}.':['Portes {c} de 6 segells: {f} {q}.','{c} of 6 stamps: {f} {q}.'],'Lo último que te has tomado':['L’últim que has pres','Your latest orders'],
'Sello nuevo en tu tarjeta. {f} {q}.':['Segell nou a la teva targeta. {f} {q}.','New stamp on your card. {f} {q}.'],'Pon tu número de WhatsApp, con sus 9 cifras.':['Posa el teu número de WhatsApp, amb les 9 xifres.','Enter your WhatsApp number (at least 9 digits).'],'Hola de nuevo, {n}.':['Hola de nou, {n}.','Welcome back, {n}.'],
'Marca la casilla para crear tu tarjeta.':['Marca la casella per crear la teva targeta.','Tick the box to create your card.'],'Sesión cerrada en este navegador.':['Sessió tancada en aquest navegador.','Signed out on this browser.'],'acerca el móvil':['acosta el mòbil','hold your phone near'],'pago aceptado':['pagament acceptat','payment accepted'],
'Empiezas una tarjeta nueva.':['Comences una targeta nova.','You start a new card.'],'Se sella en tu tarjeta.':['Se segella a la teva targeta.','It’s stamped on your card.'],
/* abierto o cerrado (js/horario.js) */
'hoy':['avui','today'],'mañana':['demà','tomorrow'],'el {dia}':['{dia}','on {dia}'],'el {n} {demes}':['el {n} {demes}','on {n} {demes}'],'de {a} a {b}':['de {a} a {b}','{a} to {b}'],
'Abierto las 24 horas.':['Obert les 24 hores.','Open 24 hours.'],'abierto las 24 horas':['obert les 24 hores','open 24 hours'],
'Ahora mismo está abierto, hasta las {h}.':['Ara mateix és obert, fins a les {h}.','Open now, until {h}.'],'abierto hasta las {h}':['obert fins a les {h}','open until {h}'],
'Abre hoy a las {h}.':['Obre avui a les {h}.','Opens today at {h}.'],'Ahora está cerrado: abre {d} a las {h}.':['Ara és tancat: obre {d} a les {h}.','Closed now: opens {d} at {h}.'],'abre {d} a las {h}':['obre {d} a les {h}','opens {d} at {h}'],
'Ahora está cerrado.':['Ara és tancat.','Closed now.'],'ahora cerrado':['ara tancat','closed now'],'Mañana, horario especial: {t}.':['Demà, horari especial: {t}.','Special hours tomorrow: {t}.'],'Mañana, cerrado.':['Demà, tancat.','Closed tomorrow.'],
'En {n} minutos':['D’aquí a {n} minuts','In {n} minutes'],
/* reseña y mensaje privado */
'¿qué tal':['què tal','how was'],'tu visita?':['la teva visita?','your visit?'],'Diez segundos. Lo leemos todo.':['Deu segons. Ho llegim tot.','Ten seconds. We read everything.'],
'Tu nota, de una a cinco estrellas':['La teva nota, d’una a cinc estrelles','Your rating, from one to five stars'],'estrella':['estrella','star'],'estrellas':['estrelles','stars'],
'Escribir la reseña en Google':['Escriure la ressenya a Google','Write a review on Google'],'¿Algo que mejorar? Esto solo lo lee el equipo.':['Alguna cosa a millorar? Això només ho llegeix l’equip.','Anything we could do better? Only the team reads this.'],
'Escribe algo y se lo pasamos al equipo.':['Escriu alguna cosa i la passem a l’equip.','Write something and we’ll pass it on to the team.'],'En la web de verdad, esto llega al WhatsApp del local.':['A la web de veritat, això arriba al WhatsApp del local.','On the real website, this goes to the business’s WhatsApp.'],
'Dale a enviar en WhatsApp y le llega al equipo.':['Prem enviar a WhatsApp i arriba a l’equip.','Press send in WhatsApp and the team will get it.'],
/* pie */
'Aviso legal y privacidad':['Avís legal i privacitat','Legal notice and privacy'],'Aviso legal':['Avís legal','Legal notice'],'Web de':['Web feta per','Website by'],'Web de prueba de {n}, hecha por':['Web de prova de {n}, feta per','Trial website for {n}, made by'],
'Esta web es una demo de':['Aquesta web és una mostra de','This website is a sample by'],'Ver los cuatro diseños':['Veure els quatre dissenys','See the four designs'],'Probar una mesa':['Provar una taula','Try a table'],
/* la carta */
'Partes de la carta':['Parts de la carta','Menu sections'],'Cerrar la carta':['Tancar la carta','Close the menu'],'Abrir la carta completa':['Obrir la carta completa','Open the full menu'],'Plato anterior':['Plat anterior','Previous dish'],'Plato siguiente':['Plat següent','Next dish'],'Opciones':['Opcions','Options'],
'Ingredientes':['Ingredients','Ingredients'],'Contiene {x}.':['Conté {x}.','Contains {x}.'],'Sin alérgenos declarados.':['Sense al·lèrgens declarats.','No declared allergens.'],'Si tienes alguna alergia, pregunta siempre en barra.':['Si tens cap al·lèrgia, pregunta sempre a la barra.','If you have an allergy, always ask at the counter.'],
'Precios con el IVA incluido.':['Preus amb l’IVA inclòs.','Prices include VAT.'],'Te ofrecemos agua del grifo gratis.':['T’oferim aigua de l’aixeta gratis.','We offer free tap water.'],'Si te sobra comida, te la ponemos para llevar sin coste.':['Si et sobra menjar, te’l posem per emportar sense cost.','If you have leftovers, we’ll pack them for you at no charge.'],
'En la terraza, los mismos precios.':['A la terrassa, els mateixos preus.','Same prices on the terrace.'],'En la terraza, el precio que pone en cada producto.':['A la terrassa, el preu que hi ha a cada producte.','On the terrace, the price shown for each item.'],'En la terraza, {x}.':['A la terrassa, {x}.','On the terrace, {x}.'],
'{n} {demes}':['{n} {demes}','{n} {demes}'],'Hoy ya hemos cerrado.':['Avui ja hem tancat.','Closed for the rest of today.'],'Hoy cerramos.':['Avui tanquem.','Closed today.'],'Hoy cerramos a las {h}.':['Avui tanquem a les {h}.','We close at {h} today.'],'Hoy, horario especial: {t}.':['Avui, horari especial: {t}.','Special hours today: {t}.'],
'Hoy cerramos. Volvemos {d}.':['Avui tanquem. Tornem {d}.','Closed today. Back {d}.'],'Estos días cerramos. Volvemos {d}.':['Aquests dies tanquem. Tornem {d}.','We’re closed these days. Back {d}.'],'Cerramos del {a} al {b}.':['Tanquem del {a} al {b}.','Closed from {a} to {b}.'],'Cerramos {d}.':['Tanquem {d}.','Closed {d}.'],
'Pedidos en pausa':['Comandes en pausa','Orders paused'],'Ahora hay mucha gente y no cogemos pedidos. Vuelve a probar a las {h}.':['Ara hi ha molta gent i no agafem comandes. Torna-ho a provar a les {h}.','We’re very busy and not taking orders. Try again at {h}.'],'Ahora no cogemos pedidos. Volvemos {d}.':['Ara no agafem comandes. Tornem {d}.','We’re not taking orders right now. Back {d}.'],'Ahora no cogemos pedidos.':['Ara no agafem comandes.','We’re not taking orders right now.'],
'Ahora no cogemos pedidos desde la mesa. Pide a un camarero.':['Ara no agafem comandes des de la taula. Demana-ho a un cambrer.','No table orders right now. Please ask a waiter.'],'Agotado':['Esgotat','Sold out'],
/* hoy hay: el menú y los platos de hoy (js/hoy-nucleo.js, hoy-web.js y hoy-imagen.js) */
'Hoy hay {x}.':['Avui hi ha {x}.','Today: {x}.'],'hoy: {x}':['avui: {x}','today: {x}'],'hoy hay':['avui hi ha','today'],'hoy, {d}':['avui, {d}','today, {d}'],'{d} {n} {demes}':['{d} {n} {demes}','{d} {n} {demes}'],'menú a {e}':['menú a {e}','set menu {e}'],'y {n} más':['i {n} més','and {n} more'],
'Menú del día':['Menú del dia','Set menu'],'Primeros':['Primers','Starters'],'Segundos':['Segons','Mains'],'Incluye {x}.':['Inclou {x}.','Includes {x}.'],'pan':['pa','bread'],'agua':['aigua','water'],'una bebida':['una beguda','a drink'],'vino':['vi','wine'],'postre':['postres','dessert'],'café':['cafè','coffee'],'postre o café':['postres o cafè','dessert or coffee'],
'Suplemento, {e}':['Suplement, {e}','{e} extra'],'Medio menú, {e}.':['Mig menú, {e}.','Half menu, {e}.'],'Hasta las {h}.':['Fins a les {h}.','Until {h}.'],'Pregunta al personal por los alérgenos.':['Pregunta al personal pels al·lèrgens.','Ask our staff about allergens.'],'Lo de hoy, pídeselo al camarero.':['El que hi ha avui, demana-ho al cambrer.','Today’s dishes: ask your waiter.'],
'¿Alergias? Pregúntanos.':['Al·lèrgies? Pregunta’ns.','Allergies? Just ask us.'],
'{n} de 5':['{n} de 5','{n} out of 5'],'{s}, {n} de {t}':['{s}, {n} de {t}','{s}, {n} of {t}'],'Agotado por hoy':['Esgotat per avui','Sold out today'],
'Añadir al pedido':['Afegir a la comanda','Add to order'],'Añadir':['Afegir','Add'],'Añadir {p} al pedido':['Afegir {p} a la comanda','Add {p} to order'],
'gluten':['gluten','gluten'],'crustáceos':['crustacis','crustaceans'],'huevo':['ou','egg'],'pescado':['peix','fish'],'cacahuetes':['cacauets','peanuts'],'soja':['soja','soy'],'leche':['llet','milk'],'frutos de cáscara':['fruita de closca','tree nuts'],
'apio':['api','celery'],'mostaza':['mostassa','mustard'],'sésamo':['sèsam','sesame'],'sulfitos':['sulfits','sulphites'],'altramuces':['tramussos','lupin'],'moluscos':['mol·luscs','molluscs'],
'Bebidas':['Begudes','Drinks'],'Comidas':['Menjar','Food'],'Cafés':['Cafès','Coffee'],'Otras':['Altres','Other'],'Caliente':['Calent','Hot'],'Frío':['Fred','Cold'],'Tapas':['Tapes','Tapas'],'Postres':['Postres','Desserts'],'Vinos':['Vins','Wines'],'Cervezas':['Cerveses','Beers'],
'Bocadillos':['Entrepans','Sandwiches'],'Ensaladas':['Amanides','Salads'],'Dulces':['Dolços','Sweets'],'Para compartir':['Per compartir','To share'],'Platos':['Plats','Mains'],'Refrescos':['Refrescos','Soft drinks'],'Desayunos':['Esmorzars','Breakfast'],
'Casa':['Casa','House'],'Pequeño':['Petit','Small'],'Grande':['Gran','Large'],'De la casa':['De la casa','House special'],'Vegano':['Vegà','Vegan'],'Vegetariano':['Vegetarià','Vegetarian'],'De temporada':['De temporada','Seasonal'],'Origen':['Origen','Origin'],'Tapa':['Tapa','Tapa'],'Media ración':['Mitja ració','Half portion'],'Ración':['Ració','Full portion'],'Copa':['Copa','Glass'],'Botella':['Ampolla','Bottle'],
'Intensidad':['Intensitat','Strength'],'Dulzor':['Dolçor','Sweetness'],'Cuánto llena':['Com omple','How filling'],
/* el pedido */
'Cuenta':['Compte','Bill'],'Sala':['Sala','Floor'],'tu pedido':['la teva comanda','your order'],'Cerrar el pedido':['Tancar la comanda','Close the order'],'Hora de recogida':['Hora de recollida','Pick-up time'],'Ahora está cerrado. ¿Cuándo lo recoges?':['Ara és tancat. Quan ho reculls?','Closed now. When will you pick it up?'],
'Nombre para el pedido':['Nom per a la comanda','Name for the order'],'Subtotal':['Subtotal','Subtotal'],'Total':['Total','Total'],'IVA incluido ({n} %)':['IVA inclòs ({n} %)','VAT included ({n}%)'],
'Escribe tu nombre para que te llamemos en barra.':['Escriu el teu nom perquè et cridem a la barra.','Write your name so we can call you at the counter.'],'Enviar pedido':['Enviar la comanda','Send order'],'Pagas en barra al recogerlo.':['Pagues a la barra quan ho reculls.','Pay at the counter when you pick it up.'],
'Quitar uno':['Treure’n un','Remove one'],'Añadir uno':['Afegir-ne un','Add one'],
'Tu pedido está vacío. Elige algo de la carta y te lo llevamos a la mesa.':['La teva comanda és buida. Tria alguna cosa de la carta i te la portem a taula.','Your order is empty. Pick something from the menu and we’ll bring it to your table.'],
'Tu pedido está vacío. Elige algo de la carta y lo tendrás listo en barra.':['La teva comanda és buida. Tria alguna cosa de la carta i la tindràs a punt a la barra.','Your order is empty. Pick something from the menu and it’ll be ready at the counter.'],
'Pedir por WhatsApp':['Demanar per WhatsApp','Order on WhatsApp'],'Pedir a la mesa {n}':['Demanar a la taula {n}','Order to table {n}'],'Anotar en la mesa {n}':['Apuntar a la taula {n}','Add to table {n}'],
'Esa hora ya no se puede. Mira las que quedan.':['Aquesta hora ja no pot ser. Mira les que queden.','That time is no longer available. See the ones left.'],
'casi está.':['ja quasi hi som.','almost there.'],'casi está, {n}.':['ja quasi hi som, {n}.','almost there, {n}.'],'Abrir WhatsApp':['Obrir WhatsApp','Open WhatsApp'],'Ya lo he enviado':['Ja l’he enviat','I’ve sent it'],'Cambiar algo':['Canviar alguna cosa','Change something'],'El mensaje con tu pedido':['El missatge amb la teva comanda','The message with your order'],
'Tu pedido está escrito en WhatsApp. Dale a enviar y el local te lo confirma por ahí.':['La teva comanda està escrita a WhatsApp. Prem enviar i el local te la confirma per allà.','Your order is written in WhatsApp, in Spanish so the team understands it. Press send and they’ll confirm it there.'],
'En la web de verdad, aquí se abre el WhatsApp del local con tu pedido ya escrito, y te lo confirman por ahí.':['A la web de veritat, aquí s’obre el WhatsApp del local amb la comanda ja escrita, i te la confirmen per allà.','On the real website, this opens the business’s WhatsApp with your order already written, in Spanish so the team understands it.'],
'Se acaba de agotar: {x}. Lo hemos quitado de tu pedido.':['S’acaba d’esgotar: {x}. Ho hem tret de la teva comanda.','Just sold out: {x}. We’ve taken it off your order.'],'Se acaba de agotar: {x}. No va en tu pedido.':['S’acaba d’esgotar: {x}. No va a la teva comanda.','Just sold out: {x}. It’s not in your order.'],
/* en la mesa */
'pedido enviado.':['comanda enviada.','order sent.'],'Código de la mesa, para quien llegue después':['Codi de la taula, per a qui arribi després','Table code, for anyone who joins later'],'Estado del pedido':['Estat de la comanda','Order status'],'Recibido':['Rebuda','Received'],'Preparando':['Preparant-se','Preparing'],'Listo':['A punt','Ready'],
'Pedir algo más':['Demanar més coses','Order more'],'Llamar al camarero':['Avisar el cambrer','Call the waiter'],'Camarero avisado':['Cambrer avisat','Waiter on the way'],'Pedir la cuenta':['Demanar el compte','Ask for the bill'],'Dejar una reseña':['Deixar una ressenya','Leave a review'],'Mi tarjeta de socio':['La meva targeta de soci','My loyalty card'],'Volver a la carta':['Tornar a la carta','Back to the menu'],
'mesa abierta.':['taula oberta.','table open.'],'Código de la mesa, 4 cifras':['Codi de la taula, 4 xifres','Table code, 4 digits'],'Entrar en la mesa':['Entrar a la taula','Join the table'],'Solo ver la carta':['Només veure la carta','Just see the menu'],
'La mesa {n} ya tiene una cuenta en marcha. Pide el código a alguien de tu mesa y pedís a la misma cuenta.':['La taula {n} ja té un compte en marxa. Demana el codi a algú de la teva taula i demaneu al mateix compte.','Table {n} already has an open bill. Ask someone at your table for the code to order on the same bill.'],
'en espera':['en espera','waiting'],'gracias.':['gràcies.','thank you.'],'Mesa cerrada. Si te ha gustado, cuéntalo: nos ayuda mucho.':['Taula tancada. Si t’ha agradat, explica-ho: ens ajuda molt.','Table closed. If you enjoyed it, tell others: it really helps us.'],'Mesa cerrada. Hasta la próxima.':['Taula tancada. Fins a la propera.','Table closed. See you next time.'],
'no ha podido ser.':['no ha pogut ser.','sorry, not this time.'],'El camarero no ha aceptado el pedido. Acércate a la barra o prueba otra vez.':['El cambrer no ha acceptat la comanda. Acosta’t a la barra o torna-ho a provar.','The waiter didn’t accept the order. Come to the counter or try again.'],
'Mesa {n}. En cuanto el camarero lo confirme, sale a cocina y a barra.':['Taula {n}. Quan el cambrer la confirmi, surt cap a la cuina i la barra.','Table {n}. As soon as the waiter confirms it, we’ll start preparing it.'],
'cuenta pedida.':['compte demanat.','bill requested.'],'Son {e}. El camarero viene a cobrar con el datáfono.':['Són {e}. El cambrer ve a cobrar amb el datàfon.','That’s {e}. The waiter is coming with the card reader.'],
'Mesa {n} abierta. Todo lo que pidáis va a la misma cuenta y se paga al final.':['Taula {n} oberta. Tot el que demaneu va al mateix compte i es paga al final.','Table {n} is open. Everything you order goes on the same bill, and you pay at the end.'],
'estás en la mesa {n}.':['ets a la taula {n}.','you’re at table {n}.'],'que aproveche.':['bon profit.','enjoy.'],'ya sale.':['ja surt.','on its way.'],'en marcha.':['en marxa.','in progress.'],
'Eso se acaba de agotar. Elige otra cosa.':['Això s’acaba d’esgotar. Tria una altra cosa.','That has just sold out. Please pick something else.'],
'Ya hay pedidos esperando en esta mesa. En cuanto el camarero los acepte, podrás pedir más.':['Ja hi ha comandes esperant en aquesta taula. Quan el cambrer les accepti, podràs demanar més.','There are orders waiting at this table. Once the waiter accepts them, you can order more.'],
'Escanea otra vez el código QR de tu mesa para pedir.':['Torna a escanejar el codi QR de la teva taula per demanar.','Scan your table’s QR code again to order.'],'Escanea otra vez el código QR de tu mesa.':['Torna a escanejar el codi QR de la teva taula.','Scan your table’s QR code again.'],
'Demasiado rápido: espera un momento.':['Massa ràpid: espera un moment.','Too fast: please wait a moment.'],'No se ha podido enviar: puede que no haya conexión. Prueba otra vez.':['No s’ha pogut enviar: potser no hi ha connexió. Torna-ho a provar.','It couldn’t be sent: you may be offline. Please try again.'],
'Anotado, menos {x}: se ha agotado.':['Apuntat, menys {x}: s’ha esgotat.','Added, except {x}: sold out.'],'Anotado en la mesa {n}. Sale a cocina y a barra.':['Apuntat a la taula {n}. Surt cap a la cuina i la barra.','Added to table {n}. Sent to the kitchen and bar.'],
'No se ha podido avisar. Prueba otra vez o acércate a la barra.':['No s’ha pogut avisar. Torna-ho a provar o acosta’t a la barra.','We couldn’t let them know. Try again or come to the counter.'],'Avisado. Ahora va alguien a tu mesa.':['Avisat. Ara ve algú a la teva taula.','Done. Someone is coming to your table.'],
'No se ha podido pedir la cuenta. Prueba otra vez o llama al camarero.':['No s’ha pogut demanar el compte. Torna-ho a provar o avisa el cambrer.','We couldn’t request the bill. Try again or call the waiter.'],
'Son 4 cifras.':['Són 4 xifres.','It’s 4 digits.'],'Estás en la mesa {n}. Lo que pidas va a la misma cuenta.':['Ets a la taula {n}. El que demanis va al mateix compte.','You’re at table {n}. What you order goes on the same bill.'],
'Demasiados intentos. Espera unos minutos o avisa al camarero.':['Massa intents. Espera uns minuts o avisa el cambrer.','Too many attempts. Wait a few minutes or ask the waiter.'],'Esa mesa ya no está abierta.':['Aquesta taula ja no és oberta.','That table is no longer open.'],
'Ese no es el código de esta mesa.':['Aquest no és el codi d’aquesta taula.','That’s not the code for this table.'],'No se ha podido entrar. Prueba otra vez.':['No s’ha pogut entrar. Torna-ho a provar.','Couldn’t join. Please try again.'],
'mesa {n}':['taula {n}','table {n}'],'pedido, mesa {n}':['comanda, taula {n}','order, table {n}'],'nota, mesa {n}':['nota, taula {n}','note, table {n}'],
'Sale directo a cocina y a barra, a la cuenta de la mesa.':['Surt directe cap a la cuina i la barra, al compte de la taula.','It goes straight to the kitchen and bar, on the table’s bill.'],
'El camarero lo confirma y sale a cocina y a barra. Se paga al final, en la mesa.':['El cambrer ho confirma i surt cap a la cuina i la barra. Es paga al final, a la taula.','The waiter confirms it and we start preparing it. You pay at the end, at your table.']
};

const pon=(s,v)=>v?s.replace(/\{(\w+)\}/g,(m,k)=>v[k]==null?m:v[k]):s,hay=N=>{const l=((N||{}).idiomas||[]).filter(x=>TODOS[x]);return l.length?[...new Set(['es',...l])]:['es']};
/* qué idioma toca. quiere: lo que pide la dirección o eligió la persona; suyos: los idiomas de su móvil, por orden */
function elige(N,quiere,suyos){const l=hay(N);if(l.includes(quiere))return quiere;for(const x of suyos||[]){const k=String(x).slice(0,2).toLowerCase();if(l.includes(k))return k;if(/^(gl|eu|es|pt)$/.test(k))return'es'}return(suyos||[]).length&&l.includes('en')?'en':'es'}
/* pone encima de los datos del local los de otro idioma, con la misma forma; los productos se buscan por su id y guardan su nombre original en d.es */
function encima(o,t){for(const k in t){if(k==='productos'&&Array.isArray(o[k])){o[k].forEach(d=>{const x=t[k][d.id];if(x)Object.assign(d,x)});continue}if(t[k]&&typeof t[k]==='object'&&!Array.isArray(t[k])&&o[k]&&typeof o[k]==='object')encima(o[k],t[k]);else o[k]=t[k]}return o}
let actual='es',propias={};
const falta=new Set();
function t(s,v){if(actual==='es')return pon(s,v);const x=propias[s]||(FRASES[s]&&FRASES[s][COL[actual]]);if(x==null)falta.add(s);return pon(x==null?s:x,v)}
function aplica(N,lang){const C=N.carta||{};(C.productos||[]).forEach(d=>{const o=d.opts||(d.price&&d.price.length>1?C.opciones:null);d.es={name:d.name,opts:o||null,al:(d.al||[]).slice()}});
 actual=hay(N).includes(lang)?lang:'es';propias={};if(actual==='es')return N;const T=(N.traduce||{})[actual]||{},{frases,...resto}=T;propias=frases||{};encima(N,resto);
 (C.productos||[]).forEach(d=>{if(d.opts&&!((T.carta||{}).productos||{})[d.id]?.opts)d.opts=d.opts.map(x=>t(x));d.al=(d.al||[]).map(x=>t(x));if(d.tag&&!(((T.carta||{}).productos||{})[d.id]||{}).tag)d.tag=t(d.tag)});['opciones','barras'].forEach(k=>{if(C[k]&&!(T.carta||{})[k])C[k]=C[k].map(x=>t(x))});return N}
/* los textos escritos en el HTML: se cambian enteros, sin tocar lo que rellena data-t */
function pagina(r){if(actual==='es')return;const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT),l=[];let n;while(n=w.nextNode())l.push(n);
 l.forEach(n=>{const s=n.nodeValue.replace(/\s+/g,' ').trim();if(!s||!FRASES[s]&&!propias[s]||n.parentElement.closest('script,style,[data-t]'))return;n.nodeValue=n.nodeValue.replace(/\S[\s\S]*\S|\S/,()=>t(s))});
 r.querySelectorAll('[aria-label],[placeholder],[title]').forEach(e=>['aria-label','placeholder','title'].forEach(a=>{const s=e.getAttribute(a);if(s&&(FRASES[s]||propias[s]))e.setAttribute(a,t(s))}))}

/* lo que le falta a un local para estar entero en un idioma: lo mira comun.mjs antes de publicar. La dirección y el nombre no se traducen */
function pendiente(N,lang){const T=(N.traduce||{})[lang]||{},C=N.carta||{},tc=T.carta||{},f=T.frases||{},no=[],L=N.lugar||{},
 /* la dirección y el nombre son iguales en todos los idiomas: un texto hecho solo con esas palabras no se pide */
 pal=s=>String(s||'').toLowerCase().match(/[\p{L}\p{M}]{3,}/gu)||[],casa=new Set(pal([L.calle,L.zona,N.nombre,N.corto,N.apellido,'calle carrer avenida avinguda plaza plaça passeig paseo'].join(' '))),deCasa=s=>typeof s==='string'&&pal(s).every(w=>casa.has(w)),
 hayT=(a,b,p)=>{for(const k in a){const r=p+k;if(/^textos\.(visita\.|cierre\.linea)/.test(r)&&deCasa(a[k])||(r==='textos.cierre.demo'||/^textos\.tarjeta/.test(r)||r==='textos.indice.tarjeta')&&N.demo!==true)continue;if(a[k]&&typeof a[k]==='object')hayT(a[k],(b||{})[k],r+'.');else if(String(a[k]||'').trim()&&!String((b||{})[k]||'').trim())no.push(r)}};
 if(String(N.apellido||'').trim()&&!T.apellido)no.push('apellido (la línea junto al nombre; si es igual, se repite)');
 hayT({titulo:N.titulo,descripcion:N.descripcion,lugar:{como:(N.lugar||{}).como},textos:N.textos||{}},T,'');if(C.nota&&!tc.nota)no.push('carta.nota');
 (C.productos||[]).forEach(d=>{const x=(tc.productos||{})[d.id]||{},q=['name','line','desc'].filter(k=>String(d[k]||'').trim()&&!x[k]);if((d.ing||[]).length&&(x.ing||[]).length!==d.ing.length)q.push('ing');if(q.length)no.push('plato '+d.id+' ('+q.join(', ')+')')});
 const sabe=s=>!s||f[s]||FRASES[s];[...new Set([...(C.productos||[]).flatMap(d=>[(C.corto||{})[d.sec]||d.sec,d.sec,d.tag&&!((tc.productos||{})[d.id]||{}).tag?d.tag:'',...(((((tc.productos||{})[d.id]||{}).opts||[]).length===(d.opts||[]).length)?[]:d.opts||[]),...(d.al||[])]),...(C.grupos||[]).map(x=>x[0]),...((tc.opciones||[]).length===(C.opciones||[]).length?[]:C.opciones),...((tc.barras||[]).length===(C.barras||[]).length?[]:C.barras)])].filter(s=>!sabe(s)).forEach(s=>no.push('la palabra «'+s+'» (traduce.'+lang+'.frases)'));
 (N.fotos||[]).forEach((x,k)=>{if(x.alt&&!((T.fotos||[])[k]||{}).alt)no.push('fotos.'+k+'.alt')});return no}

const I=g.Idioma={pendiente,TODOS,FRASES,hay,elige,aplica,t,pagina,falta,actual:()=>actual};

/* en la web */
if(typeof document!=='undefined'&&g.NEGOCIO){const N=g.NEGOCIO,q=new URLSearchParams(location.search).get('lang'),K='ooox_idioma';let s='';try{s=localStorage.getItem(K)||''}catch(e){}
 const l=hay(N),robot=/bot|crawl|spider|google|bing|slurp/i.test(navigator.userAgent);   // Google pasa con el navegador en inglés: sin esto guardaría la web en inglés
 aplica(N,l.length>1?elige(N,l.includes(q)?q:s,robot?['es']:navigator.languages||[navigator.language]):'es');document.documentElement.lang=actual;
 /* con varios idiomas, cada uno tiene su dirección buena para Google (los enlaces entre ellos los escribe comun.mjs en la cabecera) */
 if(l.length>1&&N.web&&!N.demo){const c=document.createElement('link');c.rel='canonical';c.href=N.web.replace(/\/+$/,'')+(/\/carta(\.html)?$/.test(location.pathname)?'/carta':'/')+(actual==='es'?'':'?lang='+actual);document.head.appendChild(c)}
 /* cambiar de idioma recarga la página en la misma sección; el pedido a medias lo guarda la carta */
 I.pon=x=>{if(x===actual||!l.includes(x))return;try{localStorage.setItem(K,x)}catch(e){}const u=new URL(location.href);u.searchParams.set('lang',x);u.hash=I.seccion?I.seccion():'';location.replace(u.href)};
 /* en la cabecera, solo las siglas con el selector del propio móvil encima; en el menú, los nombres enteros */
 I.selector=()=>l.length<2?'':'<label class="idioma"><span aria-hidden="true">'+actual.toUpperCase()+'</span><select data-idioma-sel aria-label="'+t('Idioma')+'">'+l.map(x=>'<option value="'+x+'"'+(x===actual?' selected':'')+'>'+TODOS[x]+'</option>').join('')+'</select></label>';
 I.botones=()=>l.length<2?'':'<div class="idiomas" role="group" aria-label="'+t('Idioma')+'">'+l.map(x=>'<button type="button" data-idioma="'+x+'" lang="'+x+'" aria-pressed="'+(x===actual)+'">'+TODOS[x]+'</button>').join('')+'</div>';
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-idioma]');if(b)I.pon(b.dataset.idioma)});document.addEventListener('change',e=>{if(e.target.matches&&e.target.matches('[data-idioma-sel]'))I.pon(e.target.value)})}
})(typeof globalThis!=='undefined'?globalThis:this);
