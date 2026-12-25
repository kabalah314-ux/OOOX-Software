/* ============================================================
   PLATOS · los nombres más corrientes de un bar, en castellano, catalán e inglés: castellano|català|English, uno por línea.
   Lo usa solo la página del mando (js/hoy-mando.js), para traducir lo de hoy sin gastar IA. Se busca por el nombre entero, sin mirar acentos ni mayúsculas.

   FALTA QUE LO LEA UNA PERSONA que hable catalán. Lo ha escrito una IA (25-12-2026) con el «Vocabulari de restaurants» de la Generalitat delante
   (empresa.gencat.cat), que no trae todos estos platos. Mientras no esté leído, el dueño ve siempre el catalán antes de publicar y puede cambiarlo.

   Catalán de carta, no calcado: pastís, entrepà, vedella, llom, lluç, a la planxa. El apóstrofo, siempre ’.
   ============================================================ */
(function(g){
'use strict';
g.PLATOS=`
Bocadillo de jamón|Entrepà de pernil|Ham sandwich
Bocadillo de jamón serrano|Entrepà de pernil serrà|Serrano ham sandwich
Bocadillo de jamón ibérico|Entrepà de pernil ibèric|Iberian ham sandwich
Bocadillo de jamón y queso|Entrepà de pernil i formatge|Ham and cheese sandwich
Bocadillo de queso|Entrepà de formatge|Cheese sandwich
Bocadillo de tortilla|Entrepà de truita|Omelette sandwich
Bocadillo de tortilla de patatas|Entrepà de truita de patates|Spanish potato omelette sandwich
Bocadillo de lomo|Entrepà de llom|Pork loin sandwich
Bocadillo de lomo con queso|Entrepà de llom amb formatge|Pork loin and cheese sandwich
Bocadillo de lomo con pimientos|Entrepà de llom amb pebrots|Pork loin and pepper sandwich
Bocadillo de bacon con queso|Entrepà de bacó amb formatge|Bacon and cheese sandwich
Bocadillo de atún|Entrepà de tonyina|Tuna sandwich
Bocadillo vegetal|Entrepà vegetal|Salad sandwich
Bocadillo de calamares|Entrepà de calamars|Fried squid sandwich
Bocadillo de fuet|Entrepà de fuet|Fuet sausage sandwich
Bocadillo de butifarra|Entrepà de botifarra|Catalan sausage sandwich
Bocadillo de chorizo|Entrepà de xoriço|Chorizo sandwich
Bocadillo de pollo|Entrepà de pollastre|Chicken sandwich
Bocadillo de sobrasada|Entrepà de sobrassada|Sobrassada sandwich
Bikini|Bikini|Toasted ham and cheese sandwich
Sándwich mixto|Bikini|Toasted ham and cheese sandwich
Sándwich club|Sandvitx club|Club sandwich
Pan con tomate|Pa amb tomàquet|Bread with tomato
Tostada con tomate|Torrada amb tomàquet|Toast with tomato
Tostada con mantequilla y mermelada|Torrada amb mantega i melmelada|Toast with butter and jam
Tostada de aguacate|Torrada d’alvocat|Avocado toast
Tostada de aguacate y huevo|Torrada d’alvocat i ou|Avocado and egg toast
Croissant|Croissant|Croissant
Croissant de chocolate|Croissant de xocolata|Chocolate croissant
Croissant de jamón y queso|Croissant de pernil i formatge|Ham and cheese croissant
Churros|Xurros|Churros
Churros con chocolate|Xurros amb xocolata|Churros with hot chocolate
Chocolate a la taza|Xocolata desfeta|Thick hot chocolate
Chocolate con churros|Xocolata amb xurros|Hot chocolate with churros
Ensaimada|Ensaïmada|Ensaïmada pastry
Empanadillas|Crestes|Small savoury pasties
Empanadillas de atún|Crestes de tonyina|Tuna pasties
Croquetas|Croquetes|Croquettes
Croquetas caseras|Croquetes casolanes|Homemade croquettes
Croquetas de jamón|Croquetes de pernil|Ham croquettes
Croquetas de jamón ibérico|Croquetes de pernil ibèric|Iberian ham croquettes
Croquetas de pollo|Croquetes de pollastre|Chicken croquettes
Croquetas de bacalao|Croquetes de bacallà|Salt cod croquettes
Croquetas de setas|Croquetes de bolets|Mushroom croquettes
Croquetas de espinacas|Croquetes d’espinacs|Spinach croquettes
Croquetas de queso|Croquetes de formatge|Cheese croquettes
Croquetas de rabo de toro|Croquetes de cua de bou|Oxtail croquettes
Patatas bravas|Patates braves|Patatas bravas
Bravas|Braves|Patatas bravas
Patatas fritas|Patates fregides|French fries
Patatas alioli|Patates amb allioli|Potatoes with aioli
Patatas al horno|Patates al forn|Roast potatoes
Patatas estofadas|Patates estofades|Potato stew
Ensaladilla rusa|Ensalada russa|Russian salad
Ensaladilla|Ensalada russa|Russian salad
Pimientos de Padrón|Pebrots de Padrón|Padrón peppers
Aceitunas|Olives|Olives
Aceitunas rellenas|Olives farcides|Stuffed olives
Tabla de quesos|Assortiment de formatges|Cheese platter
Tabla de embutidos|Assortiment d’embotits|Cured meat platter
Tabla de ibéricos|Assortiment d’ibèrics|Iberian cured meat platter
Queso manchego|Formatge manxec|Manchego cheese
Jamón serrano|Pernil serrà|Serrano ham
Jamón ibérico|Pernil ibèric|Iberian ham
Anchoas|Anxoves|Anchovies
Anchoas de l’Escala|Anxoves de l’Escala|L’Escala anchovies
Boquerones en vinagre|Seitons en vinagre|Anchovies in vinegar
Boquerones fritos|Seitons fregits|Fried anchovies
Pescadito frito|Peixet fregit|Fried small fish
Calamares a la romana|Calamars a la romana|Battered squid rings
Calamares a la andaluza|Calamars a l’andalusa|Andalusian-style fried squid
Calamares a la plancha|Calamars a la planxa|Grilled squid
Chipirones a la plancha|Calamarsets a la planxa|Grilled baby squid
Chipirones a la andaluza|Calamarsets a l’andalusa|Andalusian-style baby squid
Chipirones fritos|Calamarsets fregits|Fried baby squid
Pulpo a la gallega|Pop a la gallega|Galician-style octopus
Pulpo a la brasa|Pop a la brasa|Chargrilled octopus
Gambas al ajillo|Gambes a l’all|Garlic prawns
Gambas a la plancha|Gambes a la planxa|Grilled prawns
Langostinos a la plancha|Llagostins a la planxa|Grilled king prawns
Mejillones al vapor|Musclos al vapor|Steamed mussels
Mejillones a la marinera|Musclos a la marinera|Mussels in marinara sauce
Mejillones en escabeche|Musclos en escabetx|Pickled mussels
Almejas a la marinera|Cloïsses a la marinera|Clams in marinara sauce
Berberechos|Escopinyes|Cockles
Navajas a la plancha|Navalles a la planxa|Grilled razor clams
Champiñones al ajillo|Xampinyons amb all i julivert|Garlic mushrooms
Setas salteadas|Bolets saltats|Sautéed mushrooms
Nachos con queso|Natxos amb formatge|Nachos with cheese
Nachos con guacamole|Natxos amb guacamole|Nachos with guacamole
Guacamole|Guacamole|Guacamole
Hummus|Hummus|Hummus
Hummus con crudités|Hummus amb cruditats|Hummus with raw vegetables
Alitas de pollo|Ales de pollastre|Chicken wings
Empanada gallega|Empanada gallega|Galician pie
Empanada argentina|Empanada argentina|Argentinian empanada
Bomba de la Barceloneta|Bomba de la Barceloneta|Barceloneta potato and meat bomba
Caracoles|Cargols|Snails
Caracoles a la llauna|Cargols a la llauna|Oven-baked snails
Tortilla de patatas|Truita de patates|Spanish potato omelette
Tortilla de patatas con cebolla|Truita de patates amb ceba|Spanish potato and onion omelette
Tortilla española|Truita a l’espanyola|Spanish potato omelette
Tortilla francesa|Truita a la francesa|Plain omelette
Tortilla de calabacín|Truita de carbassó|Courgette omelette
Tortilla de espinacas|Truita d’espinacs|Spinach omelette
Tortilla de alcachofas|Truita de carxofes|Artichoke omelette
Tortilla de queso|Truita de formatge|Cheese omelette
Tortilla de atún|Truita de tonyina|Tuna omelette
Pincho de tortilla|Tall de truita de patates|Slice of Spanish omelette
Huevos fritos con patatas|Ous ferrats amb patates|Fried eggs with potatoes
Huevos fritos con jamón|Ous ferrats amb pernil|Fried eggs with ham
Huevos rotos con jamón|Ous estrellats amb pernil|Fried eggs with potatoes and ham
Huevos rotos|Ous estrellats|Fried eggs with potatoes
Huevos revueltos|Ous remenats|Scrambled eggs
Huevos revueltos con setas|Ous remenats amb bolets|Scrambled eggs with mushrooms
Revuelto de setas|Ous remenats amb bolets|Scrambled eggs with mushrooms
Huevos Benedict|Ous Benedict|Eggs Benedict
Ensalada verde|Amanida verda|Green salad
Ensalada mixta|Amanida mixta|Mixed salad
Ensalada catalana|Amanida catalana|Catalan salad with cured meats
Ensalada de la casa|Amanida de la casa|House salad
Ensalada César|Amanida Cèsar|Caesar salad
Ensalada de tomate|Amanida de tomàquet|Tomato salad
Ensalada de tomate y burrata|Amanida de tomàquet i burrata|Tomato and burrata salad
Ensalada de burrata|Amanida de burrata|Burrata salad
Ensalada de queso de cabra|Amanida de formatge de cabra|Goat’s cheese salad
Ensalada de atún|Amanida de tonyina|Tuna salad
Ensalada de pasta|Amanida de pasta|Pasta salad
Ensalada de arroz|Amanida d’arròs|Rice salad
Ensalada de garbanzos|Amanida de cigrons|Chickpea salad
Ensalada de lentejas|Amanida de llenties|Lentil salad
Ensalada de pollo|Amanida de pollastre|Chicken salad
Ensalada de quinoa|Amanida de quinoa|Quinoa salad
Ensalada de aguacate|Amanida d’alvocat|Avocado salad
Ensalada caprese|Amanida caprese|Caprese salad
Ensalada griega|Amanida grega|Greek salad
Xató|Xató|Xató salad with romesco sauce
Esqueixada|Esqueixada|Esqueixada (shredded salt cod salad)
Esqueixada de bacalao|Esqueixada de bacallà|Shredded salt cod salad
Empedrat|Empedrat|Bean and salt cod salad
Escalivada|Escalivada|Escalivada (roasted vegetables)
Coca de escalivada|Coca d’escalivada|Flatbread with roasted vegetables
Trinxat|Trinxat|Trinxat (cabbage and potato mash)
Calçots|Calçots|Calçots (chargrilled spring onions)
Calçots con romesco|Calçots amb romesco|Chargrilled spring onions with romesco
Verdura del día|Verdura del dia|Vegetables of the day
Parrillada de verduras|Graellada de verdures|Grilled vegetables
Judías verdes con patatas|Mongetes tendres amb patates|Green beans with potatoes
Acelgas con patatas|Bledes amb patates|Chard with potatoes
Espinacas a la catalana|Espinacs a la catalana|Spinach with raisins and pine nuts
Alcachofas a la brasa|Carxofes a la brasa|Chargrilled artichokes
Alcachofas rebozadas|Carxofes arrebossades|Battered artichokes
Berenjenas rellenas|Albergínies farcides|Stuffed aubergines
Calabacín relleno|Carbassó farcit|Stuffed courgette
Pimientos rellenos|Pebrots farcits|Stuffed peppers
Puré de patatas|Puré de patates|Mashed potato
Lentejas|Llenties|Lentils
Lentejas estofadas|Llenties estofades|Lentil stew
Lentejas con chorizo|Llenties amb xoriço|Lentils with chorizo
Lentejas con verduras|Llenties amb verdures|Lentils with vegetables
Garbanzos con espinacas|Cigrons amb espinacs|Chickpeas with spinach
Garbanzos con bacalao|Cigrons amb bacallà|Chickpeas with salt cod
Potaje de garbanzos|Potatge de cigrons|Chickpea stew
Fabada asturiana|Favada asturiana|Asturian bean stew
Habas a la catalana|Faves a la catalana|Catalan-style broad beans
Guisantes con jamón|Pèsols amb pernil|Peas with ham
Escudella|Escudella|Escudella (Catalan meat and noodle soup)
Escudella i carn d’olla|Escudella i carn d’olla|Catalan soup with boiled meats
Sopa de galets|Sopa de galets|Pasta shell soup
Sopa de fideos|Sopa de fideus|Noodle soup
Sopa de cebolla|Sopa de ceba|Onion soup
Sopa de ajo|Sopa d’all|Garlic soup
Sopa de pescado|Sopa de peix|Fish soup
Sopa de verduras|Sopa de verdures|Vegetable soup
Sopa del día|Sopa del dia|Soup of the day
Crema de calabaza|Crema de carbassa|Cream of pumpkin soup
Crema de calabacín|Crema de carbassó|Cream of courgette soup
Crema de verduras|Crema de verdures|Cream of vegetable soup
Crema de zanahoria|Crema de pastanaga|Cream of carrot soup
Crema de puerros|Crema de porros|Cream of leek soup
Crema de champiñones|Crema de xampinyons|Cream of mushroom soup
Vichyssoise|Vichyssoise|Vichyssoise
Gazpacho|Gaspatxo|Gazpacho
Salmorejo|Salmorejo|Salmorejo (thick cold tomato soup)
Paella|Paella|Paella
Paella de marisco|Paella de marisc|Seafood paella
Paella mixta|Paella mixta|Meat and seafood paella
Paella valenciana|Paella valenciana|Valencian paella
Paella de verduras|Paella de verdures|Vegetable paella
Arroz negro|Arròs negre|Black rice with squid ink
Arroz caldoso|Arròs caldós|Soupy rice
Arroz a la cubana|Arròs a la cubana|Rice with tomato sauce and fried egg
Arroz de montaña|Arròs de muntanya|Mountain-style rice with meat
Arroz con verduras|Arròs amb verdures|Rice with vegetables
Arroz con pollo|Arròs amb pollastre|Rice with chicken
Arroz con bogavante|Arròs amb llamàntol|Rice with lobster
Fideuá|Fideuada|Fideuà (noodle paella)
Fideos a la cazuela|Fideus a la cassola|Noodle casserole
Macarrones|Macarrons|Macaroni
Macarrones a la boloñesa|Macarrons a la bolonyesa|Macaroni bolognese
Macarrones gratinados|Macarrons gratinats|Macaroni au gratin
Macarrones con tomate|Macarrons amb tomàquet|Macaroni with tomato sauce
Espaguetis a la boloñesa|Espaguetis a la bolonyesa|Spaghetti bolognese
Espaguetis a la carbonara|Espaguetis a la carbonara|Spaghetti carbonara
Espaguetis al pesto|Espaguetis amb pesto|Spaghetti with pesto
Canelones|Canelons|Cannelloni
Canelones de carne|Canelons de carn|Meat cannelloni
Canelones de la abuela|Canelons de l’àvia|Grandma’s cannelloni
Canelones de espinacas|Canelons d’espinacs|Spinach cannelloni
Canelones de rustido|Canelons de rostit|Roast meat cannelloni
Lasaña|Lassanya|Lasagne
Lasaña de carne|Lassanya de carn|Meat lasagne
Lasaña de verduras|Lassanya de verdures|Vegetable lasagne
Risotto de setas|Risotto de bolets|Mushroom risotto
Pizza margarita|Pizza margarida|Margherita pizza
Pizza cuatro quesos|Pizza de quatre formatges|Four cheese pizza
Pizza de jamón y queso|Pizza de pernil i formatge|Ham and cheese pizza
Quiche de verduras|Quiche de verdures|Vegetable quiche
Quiche lorraine|Quiche lorraine|Quiche Lorraine
Pollo al ast|Pollastre a l’ast|Spit-roast chicken
Pollo asado|Pollastre rostit|Roast chicken
Pollo al horno|Pollastre al forn|Oven-roast chicken
Pollo a la plancha|Pollastre a la planxa|Grilled chicken
Pechuga de pollo a la plancha|Pit de pollastre a la planxa|Grilled chicken breast
Pollo rebozado|Pollastre arrebossat|Breaded chicken
Pollo al curry|Pollastre amb curri|Chicken curry
Pollo con ciruelas|Pollastre amb prunes|Chicken with prunes
Pollo con sanfaina|Pollastre amb samfaina|Chicken with Catalan ratatouille
Pollo al ajillo|Pollastre amb all i julivert|Garlic chicken
Lomo a la plancha|Llom a la planxa|Grilled pork loin
Lomo con patatas|Llom amb patates|Pork loin with potatoes
Lomo rebozado|Llom arrebossat|Breaded pork loin
Libritos de lomo|Llibrets de llom|Breaded pork stuffed with ham and cheese
Costillas de cerdo|Costelles de porc|Pork ribs
Costillas a la brasa|Costelles a la brasa|Chargrilled ribs
Costillas a la barbacoa|Costelles a la barbacoa|Barbecue ribs
Secreto ibérico|Secret ibèric|Iberian pork secreto
Secreto ibérico a la brasa|Secret ibèric a la brasa|Chargrilled Iberian pork secreto
Presa ibérica|Presa ibèrica|Iberian pork shoulder steak
Pluma ibérica|Ploma ibèrica|Iberian pork pluma steak
Carrilleras de cerdo|Galtes de porc|Pork cheeks
Carrilleras al vino tinto|Galtes amb vi negre|Pork cheeks in red wine
Carrilleras de ternera|Galtes de vedella|Beef cheeks
Solomillo de cerdo|Filet de porc|Pork tenderloin
Solomillo de ternera|Filet de vedella|Beef fillet
Pies de cerdo|Peus de porc|Pig’s trotters
Butifarra con judías|Botifarra amb mongetes|Catalan sausage with white beans
Butifarra a la brasa|Botifarra a la brasa|Chargrilled Catalan sausage
Butifarra|Botifarra|Catalan sausage
Cap i pota|Cap i pota|Cap i pota (calf’s head and foot stew)
Callos|Tripa|Tripe stew
Callos a la madrileña|Tripa a la madrilenya|Madrid-style tripe
Fricandó|Fricandó|Fricandó (veal and mushroom stew)
Fricandó de ternera|Fricandó de vedella|Veal and mushroom stew
Estofado de ternera|Estofat de vedella|Beef stew
Ternera estofada|Vedella estofada|Beef stew
Ternera con setas|Vedella amb bolets|Beef with wild mushrooms
Ternera a la jardinera|Vedella a la jardinera|Beef stew with vegetables
Rabo de toro|Cua de bou|Oxtail stew
Bistec con patatas|Bistec amb patates|Steak and chips
Bistec de ternera|Bistec de vedella|Beef steak
Entrecot|Entrecot|Entrecote steak
Entrecot a la brasa|Entrecot a la brasa|Chargrilled entrecote steak
Entrecot de ternera|Entrecot de vedella|Beef entrecote steak
Escalope de ternera|Escalopa de vedella|Breaded veal escalope
Escalope de pollo|Escalopa de pollastre|Breaded chicken escalope
Albóndigas|Mandonguilles|Meatballs
Albóndigas con tomate|Mandonguilles amb tomàquet|Meatballs in tomato sauce
Albóndigas con sepia|Mandonguilles amb sèpia|Meatballs with cuttlefish
Hamburguesa|Hamburguesa|Hamburger
Hamburguesa con patatas|Hamburguesa amb patates|Hamburger and chips
Hamburguesa con queso|Hamburguesa amb formatge|Cheeseburger
Hamburguesa de ternera|Hamburguesa de vedella|Beef burger
Hamburguesa vegetal|Hamburguesa vegetal|Veggie burger
Conejo al ajillo|Conill amb all i julivert|Rabbit with garlic and parsley
Conejo a la brasa|Conill a la brasa|Chargrilled rabbit
Cordero a la brasa|Xai a la brasa|Chargrilled lamb
Costillas de cordero|Costelles de xai|Lamb chops
Parrillada de carne|Graellada de carn|Mixed grilled meats
Merluza a la plancha|Lluç a la planxa|Grilled hake
Merluza a la romana|Lluç a la romana|Battered hake
Merluza rebozada|Lluç arrebossat|Battered hake
Merluza al horno|Lluç al forn|Baked hake
Merluza en salsa verde|Lluç amb salsa verda|Hake in green sauce
Bacalao a la llauna|Bacallà a la llauna|Baked salt cod with garlic and paprika
Bacalao con sanfaina|Bacallà amb samfaina|Salt cod with Catalan ratatouille
Bacalao con tomate|Bacallà amb tomàquet|Salt cod in tomato sauce
Bacalao al horno|Bacallà al forn|Baked salt cod
Bacalao al pilpil|Bacallà al pil-pil|Salt cod in pil-pil sauce
Buñuelos de bacalao|Bunyols de bacallà|Salt cod fritters
Salmón a la plancha|Salmó a la planxa|Grilled salmon
Salmón al horno|Salmó al forn|Baked salmon
Atún a la plancha|Tonyina a la planxa|Grilled tuna
Atún encebollado|Tonyina amb ceba|Tuna with onions
Tartar de atún|Tàrtar de tonyina|Tuna tartare
Tartar de salmón|Tàrtar de salmó|Salmon tartare
Dorada al horno|Orada al forn|Baked sea bream
Dorada a la plancha|Orada a la planxa|Grilled sea bream
Lubina al horno|Llobarro al forn|Baked sea bass
Lubina a la plancha|Llobarro a la planxa|Grilled sea bass
Lenguado a la plancha|Llenguado a la planxa|Grilled sole
Rape a la marinera|Rap a la marinera|Monkfish in marinara sauce
Trucha a la navarra|Truita de riu a la navarresa|Trout with ham
Sardinas a la plancha|Sardines a la planxa|Grilled sardines
Sardinas a la brasa|Sardines a la brasa|Chargrilled sardines
Sepia a la plancha|Sèpia a la planxa|Grilled cuttlefish
Sepia con guisantes|Sèpia amb pèsols|Cuttlefish with peas
Suquet de pescado|Suquet de peix|Catalan fish stew
Pescado del día|Peix del dia|Fish of the day
Zarzuela|Sarsuela|Fish and seafood casserole
Tarta de zanahoria|Pastís de pastanaga|Carrot cake
Tarta de queso|Pastís de formatge|Cheesecake
Tarta de chocolate|Pastís de xocolata|Chocolate cake
Tarta de manzana|Pastís de poma|Apple tart
Tarta de limón|Pastís de llimona|Lemon tart
Tarta de almendra|Pastís d’ametlla|Almond cake
Tarta de Santiago|Pastís de Santiago|Santiago almond cake
Tarta de la abuela|Pastís de l’àvia|Biscuit and chocolate cake
Tarta del día|Pastís del dia|Cake of the day
Tarta casera|Pastís casolà|Homemade cake
Tarta red velvet|Pastís red velvet|Red velvet cake
Bizcocho|Pa de pessic|Sponge cake
Bizcocho de limón|Pa de pessic de llimona|Lemon sponge cake
Bizcocho de yogur|Pa de pessic de iogurt|Yoghurt sponge cake
Bizcocho de plátano|Pa de pessic de plàtan|Banana bread
Brownie|Brownie|Brownie
Brownie con helado|Brownie amb gelat|Brownie with ice cream
Cookie de chocolate|Galeta de xocolata|Chocolate cookie
Flan|Flam|Crème caramel
Flan de huevo|Flam d’ou|Egg crème caramel
Flan casero|Flam casolà|Homemade crème caramel
Flan con nata|Flam amb nata|Crème caramel with whipped cream
Crema catalana|Crema catalana|Crema catalana
Natillas|Natilles|Custard
Arroz con leche|Arròs amb llet|Rice pudding
Yogur natural|Iogurt natural|Plain yoghurt
Yogur con miel|Iogurt amb mel|Yoghurt with honey
Requesón con miel|Mel i mató|Fresh cheese with honey
Mel i mató|Mel i mató|Fresh cheese with honey
Fruta del tiempo|Fruita del temps|Seasonal fruit
Fruta|Fruita|Fruit
Macedonia|Macedònia|Fruit salad
Melón con jamón|Meló amb pernil|Melon with ham
Piña natural|Pinya natural|Fresh pineapple
Helado|Gelat|Ice cream
Helado de vainilla|Gelat de vainilla|Vanilla ice cream
Helado de chocolate|Gelat de xocolata|Chocolate ice cream
Sorbete de limón|Sorbet de llimona|Lemon sorbet
Tiramisú|Tiramisú|Tiramisu
Coulant de chocolate|Coulant de xocolata|Chocolate fondant
Mousse de chocolate|Mousse de xocolata|Chocolate mousse
Profiteroles|Profiterols|Profiteroles
Torrijas|Torrades de Santa Teresa|Spanish-style French toast
Buñuelos|Bunyols|Fritters
Panellets|Panellets|Panellets (almond and pine nut sweets)
Coca de Sant Joan|Coca de Sant Joan|Sant Joan sweet flatbread
Roscón de Reyes|Tortell de Reis|Epiphany ring cake
Brazo de gitano|Braç de gitano|Swiss roll
Turrón|Torró|Nougat
Crep de chocolate|Crep de xocolata|Chocolate crêpe
Gofre|Gofra|Waffle
Gofre con chocolate|Gofra amb xocolata|Waffle with chocolate
Postre del día|Postres del dia|Dessert of the day
Zumo de naranja|Suc de taronja|Orange juice
Zumo de naranja natural|Suc de taronja natural|Fresh orange juice
Horchata|Orxata|Tiger nut milk
Granizado de limón|Granissat de llimona|Lemon slush
Batido de chocolate|Batut de xocolata|Chocolate milkshake
Vermut de la casa|Vermut de la casa|House vermouth
Sangría|Sangria|Sangria
Copa de cava|Copa de cava|Glass of cava
`.trim().split('\n').map(l=>l.split('|'));
})(typeof globalThis!=='undefined'?globalThis:this);
