/* ============================================================
   HOY HAY, EL LECTOR · de lo que escribe una persona, o de lo que dice la máquina que ve en una foto, a platos con su precio.
   Lo usan la página del mando y el servidor (servidor/pizarra.mjs). La web de los clientes no lo carga. Va detrás de js/hoy-nucleo.js.

     lee(texto)            lo escrito o pegado: «Tarta de zanahoria 4,50», «Menú 13'50», «Primeros», «Postre o café»… Ante la duda, el precio se queda vacío
     foto(respuesta, hoy)  lo que contesta la IA de la foto, ya limpio. Lo que no cuadra se borra o se marca: un precio que no está en su línea, vacío
     traduce(respuesta, pedidos)   lo mismo con las traducciones
     idioma(nombre)        'ca', 'es' o '' si no se sabe · busca(nombre, listas) la traducción que ya se conoce
   Los tres primeros devuelven texto y números, nunca HTML ni órdenes. De alérgenos no sale nada: los pone el dueño.
   ============================================================ */
(function(g){
'use strict';
const H=()=>g.Hoy;
const INC=[['postre_o_cafe',/postres?\s+(?:o|u)\s+caf[eéè]|caf[eéè]\s+(?:o|u)\s+postres?/iu],['pan',/(^|\P{L})pan?(?!\p{L})/iu],['agua',/(^|\P{L})(?:agua|aigua)(?!\p{L})/iu],['bebida',/(^|\P{L})(?:bebida|beguda)(?!\p{L})/iu],['vino',/(^|\P{L})(?:vino|vi)(?!\p{L})/iu],['postre',/(^|\P{L})postres?(?!\p{L})/iu],['cafe',/(^|\P{L})caf[eéè](?!\p{L})/iu]];
/* un título ocupa la línea entera o acaba en dos puntos: «Postre casero 4,50» es un plato */
const CAB=[['primeros',/^(?:(?:de|los|els)\s+)?(?:1(?:os|ros|rs?|ers?|[º°])|primer(?:os|s|o)?|entrantes?|entrants?)(?:\s+plat(?:os|s|o)?)?(?:\s+\(?a\s+(?:elegir|escoger|escollir|triar)\)?)?\s*[.–—-]*\s*(:|,|$)/iu],['segundos',/^(?:(?:de|los|els)\s+)?(?:2(?:os|dos|ns|ons?|n|[º°])|segund(?:os|o)|segons|segon|principal(?:es|s)?)(?:\s+plat(?:os|s|o)?)?(?:\s+\(?a\s+(?:elegir|escoger|escollir|triar)\)?)?\s*[.–—-]*\s*(:|,|$)/iu],['postres',/^(?:(?:de|los|els)\s+)?postres?(?:\s+o\s+caf[eéè])?(?:\s+\(?a\s+(?:elegir|escoger|escollir|triar)\)?)?\s*[.–—-]*\s*(:|,|$)/iu]];
/* «Bocadillos y platos», sin precio, es el título de una lista */
const GRUPO='(?:tapas|tapes|platos|plats|platillos|platets|raciones|racions|bocadillos|bocatas|entrepans|tostadas|torrades|ensaladas|amanides|hamburguesas|hamburgueses|pizzas|pizzes|pastas|carnes|carns|pescados|peixos|arroces|arrossos|vinos|vins|bebidas|begudes|desayunos|esmorzars|sugerencias|suggeriments|especiales|especials)',TITULO=new RegExp('^'+GRUPO+'(?:\\s*(?:,|y|i|&|/)\\s*'+GRUPO+')*(?:\\s+(?:del?\\s+(?:hoy|avui|d[ií]a)|calientes|fr[ií]os|freds|calents))?$','iu');
/* «1º lentejas», «De segundo pollo»: el título y el plato en la misma línea. Solo dentro de un menú */
const JUNTO=/^(?:de\s+)?(?:(1\s?[º°]|primero?)|2\s?[º°]|segundo?|segon)(?:\s+plat(?:os|s|o)?(?!\p{L}))?\s*[-.:)]?\s+(?=\p{L})/iu;
/* «Menú infantil 8,50» es un plato con ese nombre: aquí solo entra el menú del día */
const MENU=/^(?:(?:hoy|avui)\s*[,:]?\s+)?(?:el\s+)?men[uú](?:\s+(?:del?\s+|d['’]\s?)?(?:d[ií]a|mediod[ií]a|migdia|hoy|avui|diario?|laborable|feiner|festi(?:vo|u)|complet[oa]?|enter[oa]?|sencer|especial|fin\s+de\s+semana|cap\s+de\s+setmana|s[aá]bado|dissabte|domingo|diumenge))*(?=\s*(?:$|[\d:(·.,–—-]|a\s+\d))/iu,MEDIO=/(?:medio|mig|½|1\/2)\s*men[uú]/iu;
/* detrás de un número pelado, esto es otro precio: «Tarta 4 (terraza 5)», «Bravas 5 media 3», «Caña 2 / jarra 4» */
const OTRO=/^\s*[(,;:\/–—-]*\s*(?:(?:y|o|i|en|a)\s+)?(?:la\s+|una?\s+)?(?:terra(?:za|ssa)|fuera|fora|medi[ao]|mitja|mig|½|1\/2|enter[ao]|sencer[ao]?|raci[oó]n?|copa|botella|ampolla|jarra|gerra|tapa|plato|con|amb|sin|sense)(?!\p{L})/iu;
/* los números que pueden ser un precio. Sin € ni dos decimales, solo al final de la línea, hasta 30 y nunca detrás de «para», «nº»… Ante la duda, se deja vacío y lo dice el dueño.
   o.pelado: hay además otro número suelto · o.otro: y es otro precio, o el único que hay es el de la terraza
   Sin miradas hacia atrás en las expresiones: en un iPhone viejo el archivo entero no cargaría */
function precios(s){const o=[],R=/(\d+)(?:\s?([.,'’´`€])\s?(\d{1,2})(?!\d))?(?:\s?(€|euros?(?!\p{L})|eur(?!\p{L})))?/giu;let m;
 while(m=R.exec(s)){const a=s.slice(0,m.index),z=s.slice(m.index+m[0].length),eur=!!m[4]||m[2]==='€',fija=eur||(m[3]||'').length===2,v=+(m[1]+'.'+(m[3]||'0').padEnd(2,'0'));
  if(m[1].length>3||/[\d.,'’x]$/iu.test(a)||!eur&&/^\p{L}|^\s*(?:(?:cl|ml|l|g|gr|kg|uds?|u|unid\p{L}*|pers\p{L}*|min|h)(?!\p{L})|[%º°])/iu.test(z))continue;
  const mas=/(?:\+|sup(?:lemento|lement|l)?\.?:?(?:\s+de)?)\s*$/iu.test(a)||/^\s*(?:de\s+)?sup(?:lemento|lement|l)?(?!\p{L})/iu.test(z),para=!mas&&/(?:^|\s)(?:para|per|de|n\.?º|n[uú]m\.?|m[ií]n\.?|con|amb)\s*$/iu.test(a);
  if(!fija&&!(mas&&v<=30)&&(/[\p{L}\d]/u.test(z)||v>30||para)){if(!para&&v>0&&/\p{L}\s*[:·–—-]?\s*$/u.test(a)){o.pelado=1;if(OTRO.test(z))o.otro=1}continue}
  if(/^\s*\(?\s*(?:en\s+|a\s+)?(?:la\s+)?terra(?:za|ssa)(?!\p{L})/iu.test(z)||/(?:^|\P{L})terra(?:za|ssa)\s*:?\s*$/iu.test(a))o.otro=1;
  o.push({i:m.index,l:m[0].length,v,mas,par:/\(\s*$/.test(a),barra:/\/\s*$/.test(a)})}return o}
const mayus=s=>s.charAt(0).toUpperCase()+s.slice(1);
const limpio=s=>mayus(s.replace(/\(\s*(?:\+|(?:de\s+)?sup(?:lemento|lement|l)?\.?:?(?:\s+de)?)?\s*\)/giu,' ').replace(/(?:\s?\.){2,}/g,' ').replace(/\s\/\s?(?=\p{L})/gu,' ').replace(/\s+/g,' ').replace(/^[\s·:,=€–—\/-]+|[\s·:,=€(+–—\/-]+$/gu,'').replace(/\s*\(?\s*(?:(?:con|amb|de)\s+)*sup(?:lemento|lement|l)?\.?:?(?:\s+de)?$/iu,'').replace(/\s+a$/,'').trim());
/* una línea: {n: nombre, p: precio, sup: suplemento, mira: 1 si hay números y no está claro cuál es el precio}. enMenu: 2 en los primeros y los segundos: ahí «Entrecot (3 €)» es lo que se paga de más */
function linea(s,enMenu){s=String(s).replace(/[\p{Extended_Pictographic}‍️]/gu,'').replace(/^\s*(?:[-*•·–—✓]\s*|\d{1,2}\s?[.)-]\s+)/u,'').replace(/^\s*(?:hoy\s+(?:hay|tenemos)|avui\s+(?:hi\s+ha|tenim))\s*:?\s*/iu,'').replace(/\s+/g,' ').trim();const p=precios(s),x=p[0],mas=!!x&&(x.mas||enMenu===2&&x.par);
 if(p.length!==1||p.otro||x.barra||x.v<=0||mas&&!enMenu)return{n:limpio(s),p:null,sup:null,mira:p.length||/\d\s*\/\s*\d/.test(s)?1:0};
 return{n:limpio(s.slice(0,x.i)+' '+s.slice(x.i+x.l)),p:mas?null:x.v,sup:mas?x.v:null,mira:0}}
/* lo que añade WhatsApp al copiar: «[24/12/26, 10:33] Marta: », los asteriscos de la negrita y los emojis */
const pega=l=>l.replace(/[\u200e\u200f\u202a-\u202f]/g,' ').replace(/(\d)\ufe0f?\u20e3/g,'$1. ').replace(/[\p{Extended_Pictographic}\u{1f3fb}-\u{1f3ff}\u200d\ufe0e\ufe0f]/gu,' ').replace(/^\s*\[?\d{1,2}\/\d{1,2}\/\d{2,4},?\s+\d{1,2}:\d{2}(?::\d{2})?(?:\s?[ap]\.?\s?m\.?)?\]?\s*(?:-\s*)?[^:]{1,40}:\s*/iu,'').replace(/[*_~]+/g,' ').replace(/\s+/g,' ').replace(/^\s*[-•·–—✓▪▸►]\s*/u,'').trim();
/* «Pan, bebida y postre», «Postre incluido»: una línea que solo dice lo que incluye */
const solo=l=>{let r=l,n=0;INC.forEach(([k,re])=>{if(re.test(r)){n+=k==='postre_o_cafe'?2:1;r=r.replace(re,' ')}});return(n>1||n===1&&/inclu|incl[oò]/i.test(l))&&!/\p{L}{3,}|\d/u.test(r.replace(/(^|\P{L})(?:inclu\p{L}*|incl[oò]\p{L}*|tod[oa]s?|tot|con|amb|una?)(?!\p{L})/giu,' '))};
function lee(t){const L={menu:null,platos:[]},M=()=>L.menu||(L.menu={precio:null,medio:null,incluye:[],primeros:[],segundos:[],postres:[]}),resto=[],aparte=[];let d='',duda=false;
 const mete=(x,k)=>{if(!x.n)return;(k&&x.p==null&&!x.mira?M()[k]:L.platos).push(x)},   // un plato con su propio precio es suelto, aunque no se sepa cuál de los números es
  lleva=r=>INC.forEach(([k,re])=>{if(re.test(r)){if(!M().incluye.includes(k))M().incluye.push(k);r=r.replace(re,' ')}});
 String(t).split(/\n|;/).map(pega).filter(x=>/[\p{L}\d]/u.test(x)&&!/^\(?iva\s+incl/i.test(x)).forEach(l=>{const me=MEDIO.exec(l),mn=MENU.exec(l);
  /* con otro número en la misma línea («Menú 14 (terraza 15)») el precio lo dice el dueño */
  if(mn||me&&!me.index){const a=precios(me?l.slice(0,me.index):l),b=precios(me?l.slice(me.index+me[0].length):'');M();if(mn&&(a.length||a.pelado)){if(a.length===1&&!a.otro&&!a.pelado)L.menu.precio=a[0].v;else duda=true}if(b.length===1)L.menu.medio=b[0].v;if(mn&&!duda)lleva(l.slice(mn[0].length));d='';return}
  if(L.menu&&(/^(?:incluye|inclou)(?!\p{L})/iu.test(l)||solo(l))){lleva(l);return}
  /* el precio en su propia línea o detrás de todo: «12,50 €», «Precio: 12,50», «Pan, bebida y postre 12,50» */
  const y=linea(l);if(y.p!=null&&(/^(?:(?:el\s+)?(?:precio|preu|total|todo|tot)(?:\s+(?:del?\s+)?men[uú])?)?$/iu.test(y.n)||L.menu&&L.menu.precio==null&&solo(y.n))){aparte.push(y.p);if(y.n&&L.menu)lleva(y.n);return}
  const c=CAB.map(([k,r])=>[k,r.exec(l)]).find(([,m])=>m&&(m[1]!==','||/^de\s/i.test(l)));
  if(c){d=c[0];const h=c[1][0],r=l.slice(h.length).trim();if(/caf/i.test(h))lleva(h);if(r)r.split(/,(?!\d)|\s\/\s/).forEach(x=>mete(linea(x,d==='postres'?1:2),d));return}
  const j=L.menu&&JUNTO.exec(l);if(j){d=j[1]?'primeros':'segundos';mete(linea(l.slice(j[0].length),2),d);return}
  const x=linea(l,d==='primeros'||d==='segundos'?2:!!d||!!L.menu);if(!d&&L.menu&&x.p==null&&!x.mira)resto.push(x);else mete(x,d)});
 /* el menú con otro título («Bon dia! Avui menú a 13,50», «Menú de Navidad 45»), o con el precio al final */
 if(L.menu&&L.menu.precio==null&&!duda){const k=L.platos.findIndex(x=>x.p!=null&&/(?:^|\s)men[uú](?!\p{L})/iu.test(x.n)&&!/infantil|ni[ñn]|nen/i.test(x.n));if(k>=0)L.menu.precio=L.platos.splice(k,1)[0].p;else if(aparte.length===1)L.menu.precio=aparte[0]}
 /* un menú escrito sin decir qué es primero y qué es segundo: la mitad y la mitad. El dueño lo ve y lo cambia */
 if(resto.length){const m=L.menu,n=m.primeros.length||m.segundos.length?resto.length:Math.ceil(resto.length/2);m.primeros=[...resto.slice(0,n),...m.primeros];m.segundos=[...resto.slice(n),...m.segundos]}return L}

/* ---------- ¿en qué idioma está? ---------- */
const EN={ca:/\b(?:amb|i|els|pernil|formatge|pollastre|vedella|llom|llu[cç]|ous?|tomaquet|botifarra|amanida|truita|entrepa|pastis|pastanaga|bacalla|calamars|mongetes|cigrons|llenties|patates|bolets|arros|musclos|sipia|sepia amb|gelat|flam|llet|poma|ceba|allioli|xai|conill|croquetes|escalivada amb|farcits?|farcides|fregits?|fregides|arrebossa\w+|rostit|casolan\w*|planxa|forn)\b/,
 es:/\b(?:con|y|los|jamon|queso|pollo|ternera|lomo|merluza|huevos?|tomate|butifarra|ensalada|tortilla|bocadillo|tarta|zanahoria|bacalao|calamares|judias|garbanzos|lentejas|patatas|setas|arroz|mejillones|helado|flan|leche|manzana|cebolla|alioli|cordero|conejo|croquetas|rellen\w+|frit\w+|rebozad\w+|asado|caser\w+|plancha|horno|pan|pescado|atun|mantequilla)\b/};
function idioma(s){const c=H().clave(s),n=k=>(c.match(new RegExp(EN[k].source,'g'))||[]).length,a=n('ca')+(/[çàèò]|l·l|\bl[’']|\bd[’']/i.test(s)?1:0),b=n('es')+(/ñ/i.test(s)?1:0);return a>b?'ca':b>a?'es':''}

/* ---------- lo que ya se sabe: la carta del local, lo que se confirmó otro día y js/platos.js, por ese orden. Solo por el nombre entero ---------- */
function listas(N,saber){const L=new Map(),pon=(x,de)=>H().IDI.forEach(o=>{const k=H().clave(x[o]);if(k&&!L.has(k))L.set(k,Object.assign({},x,{o,de}))}),t=(l,id)=>((((N.traduce||{})[l]||{}).carta||{}).productos||{})[id]||{};
 ((N.carta||{}).productos||[]).forEach(d=>pon({es:d.name,ca:t('ca',d.id).name||'',en:t('en',d.id).name||'',c:d.id},'carta'));(saber||[]).forEach(x=>pon(Object.assign({},x),'antes'));(g.PLATOS||[]).forEach(([es,ca,en])=>pon({es,ca,en},'lista'));return L}
const busca=(n,L)=>L.get(H().clave(n))||null;

/* ---------- la foto ---------- */
const cifras=s=>[...String(s||'').matchAll(/(\d{1,3})(?:\s*[.,'’´`€]\s*(\d{1,2}))?/gu)].map(m=>+(m[1]+'.'+(m[2]||'0').padEnd(2,'0'))),num=x=>typeof x==='number'&&Number.isFinite(x)&&x>0?Math.round(x*100)/100:null;
/* un precio solo vale si está escrito en su línea; si no, lo pone el dueño */
const precio=(x,texto)=>{const n=num(x);return n!=null&&cifras(texto).includes(n)?n:null};
const AVISOS=/[\s,.(–-]*\b(?:sin gluten|sense gluten|gluten free|apto para cel[ií]acos|apte per a cel[ií]acs|vegan[oa]s?|veg[aà](?:na)?|vegetarian[oa]s?|vegetari[aà](?:na)?|sin lactosa|sense lactosa)(?![\p{L}])[\s).]*/giu;
const palabras=s=>H().clave(s).split(' ').filter(w=>w.length>3);
const SEMANA=[['domingo','diumenge'],['lunes','dilluns'],['martes','dimarts'],['miercoles','dimecres'],['jueves','dijous'],['viernes','divendres'],['sabado','dissabte']],MESES=['enero|gener','febrero|febrer','marzo|marc','abril','mayo|maig','junio|juny','julio|juliol','agosto|agost','septiembre|setembre','octubre','noviembre|novembre','diciembre|desembre'];
/* ¿la pizarra lleva la fecha de otro día? Devuelve lo que pone, o '' */
function otraFecha(s,hoy){const c=H().clave(s);if(!c)return'';const ds=SEMANA.findIndex(x=>x.some(w=>c.includes(w))),d=new Date(hoy+'T12:00:00Z');if(ds>=0&&ds!==d.getUTCDay())return SEMANA[ds][0]==='miercoles'?'miércoles':SEMANA[ds][0]==='sabado'?'sábado':SEMANA[ds][0];
 const m=/(\d{1,2})\s*[/.-]\s*(\d{1,2})/.exec(String(s)),mes=MESES.findIndex(x=>new RegExp('\\b(?:'+x+')\\b').test(c)),n=/\b(\d{1,2})\b/.exec(c),dia=m?+m[1]:n?+n[1]:0,me=m?+m[2]:mes+1;return dia&&(dia!==d.getUTCDate()||me&&me!==d.getUTCMonth()+1)?H().nombre(String(s)).slice(0,30):''}

function foto(r,hoy){r=r&&typeof r==='object'&&!Array.isArray(r)?r:{};const av=[],di=(q,x)=>{if(!av.some(a=>a.q===q&&a.x===x))av.push({q,x:x||''})},l=x=>Array.isArray(x)?x.filter(y=>y&&typeof y==='object').slice(0,60):[],vistos=new Set();
 if(r.es_pizarra!==true)return{pizarra:false};const enlace=g.MandoNucleo.mala,lleva=new Set();let n=0;
 const plato=(x,suelto)=>{const texto=typeof x.texto==='string'?x.texto.slice(0,200):'';let m=typeof x.nombre==='string'?x.nombre:'';const sin=m.replace(AVISOS,' ').replace(/\s+/g,' ').trim();if(sin!==m.trim()){di('dieta',H().nombre(sin));m=sin}m=H().nombre(m.replace(/[\s.·:]+$/,''));
  /* la máquina toma a veces un título («2ns») o lo que incluye («Postre o café») por un plato */
  if(num(x.precio)==null&&num(x.suplemento)==null&&(CAB.some(([,r])=>(r.exec(m)||[''])[0]===m)||TITULO.test(m)||solo(m))){let s=m;INC.forEach(([k,re])=>{if(re.test(s)&&!(k==='postre'&&/^postres?$/i.test(m))){lleva.add(k);s=s.replace(re,' ')}});return null}
  /* el mismo postre puede ir en el menú y suelto */
  const k=H().clave(m)+(suelto?'|':'');if(k.length<2||vistos.has(k)||enlace(m))return null;vistos.add(k);if(++n>H().TOPE.platos){di('muchos');return null}
  const T=H().clave(texto),W=palabras(m),fuera=W.filter(w=>!T.includes(w.slice(0,4))).length,p=suelto?precio(x.precio,texto):null,sup=suelto?null:precio(x.suplemento,texto),v=p!=null?p:sup;
  return{n:mayus(m),p,sup,...(x.dudoso===true||W.length&&fuera/W.length>.5?{dud:1}:{}),...(v!=null&&(suelto?v<.5||v>60:v>20)?{raro:1}:{})}},hay=(x,s)=>l(x).map(y=>plato(y,s)).filter(Boolean);
 /* un plato del menú con su propio precio en su línea se vende suelto; si lleva un «+», es un suplemento */
 const aparte=[],suyo=y=>{const t=typeof y.texto==='string'?y.texto.slice(0,200):'',q=precios(t);if(q.length!==1||q.otro||num(y.suplemento)!=null)return y;if(q[0].mas)return Object.assign({},y,{suplemento:q[0].v});if(q[0].v===num(r.precio_menu))return y;aparte.push(Object.assign({},y,{precio:q[0].v}));return null};
 let menu=null;const partes=Object.fromEntries(H().PARTES.map(k=>[k,hay(l(r[k]).map(suyo).filter(Boolean),false)]));if(r.hay_menu===true||H().PARTES.some(k=>partes[k].length)){const p=precio(r.precio_menu,r.texto_menu),medio=[r.texto_menu].concat(Array.isArray(r.otros)?r.otros:[]).filter(x=>typeof x==='string').join('\n').split(/\n|·|;/).map(x=>{const m=MEDIO.exec(x);return m?precios(x.slice(m.index+m[0].length)):[]}).find(x=>x.length),me=precio(r.medio_menu,r.texto_menu)??(medio&&medio[0].v!==p?medio[0].v:null),dice=k=>lleva.has(k)||Array.isArray(r.incluye)&&r.incluye.includes(k),inc=H().INCLUYE.filter(k=>dice(k)&&!(dice('postre_o_cafe')&&(k==='postre'||k==='cafe')));
  if(p!=null||H().PARTES.some(k=>partes[k].length))menu={precio:p,medio:me,...(p!=null&&(p<6||p>40)?{raro:1}:{}),incluye:inc,...partes}}
 const platos=hay(l(r.platos).concat(aparte),true),f=otraFecha(typeof r.fecha==='string'?r.fecha:'',hoy);if(f)di('fecha',f);
 return{pizarra:!!(menu||platos.length),idioma:['es','ca'].includes(r.idioma)?r.idioma:'',menu,platos,avisos:av}}

/* ---------- las traducciones ---------- */
/* lo que da alergia no puede cambiar al traducir: si el original dice almendra, la traducción también. [castellano, catalán, inglés], sin acentos */
const ING=[['almendras?|almendrad\\w*','ametll\\w+','almonds?'],['nuez|nueces','nous?','walnuts?'],['avellanas?','avellan\\w+','hazelnuts?'],['pistachos?','(?:pistatx\\w*|festuc\\w*)','pistachios?'],['anacardos?','anacards?','cashews?'],['cacahuetes?','cacauets?','peanuts?'],['pinones|pinon','pinyons?','pine nuts?'],
 ['gambas?|gambitas','gamb\\w+','(?:prawns?|shrimps?)'],['langostinos?','llagostins?','prawns?'],['cangrejos?','crancs?','crabs?'],['bogavante','llamantol','lobster'],['huevos?','ous?','(?:eggs?|omelette)'],['leche','llet','(?:milk|rice pudding)'],['nata','nata','(?:cream|whipped)'],['quesos?','formatges?','(?:cheese\\w*|mozzarella|burger)'],['mantequilla','mantega','butter'],['yogur','iogurt','yog\\w+'],
 ['pescados?|pescadito','peix\\w*','fish'],['merluza','lluc\\w*','hake'],['bacalao','bacalla','cod'],['atun','tonyina','tuna'],['salmon','salmo','salmon'],['anchoas?','anxoves?','anchov\\w+'],['boquerones|boqueron','seito\\w*','anchov\\w+'],['sardinas?','sardin\\w+','sardines?'],
 ['sepias?','(?:sepi\\w+|sipi\\w+)','cuttlefish'],['calamares|calamar','calamars?','(?:squid|calamari)'],['chipirones|chipiron','calamarsets?','squid'],['pulpos?','pops?','octopus'],['mejillones|mejillon','musclos?','mussels?'],['almejas?','clois\\w+','clams?'],['berberechos?','escopiny\\w+','cockles?'],['navajas?','navall\\w+','razor\\w*'],
 ['soja','soja','soy\\w*'],['sesamo','sesam','sesame'],['mostaza','mostassa','mustard'],['apio','api','celery'],['pan','pa','(?:bread|toast|sandwich)'],['altramuces|altramuz','tramussos?','lupin\\w*']].map(x=>x.map(r=>new RegExp('\\b(?:'+r+')\\b')));
const CALCO=/\b(?:con|y|pollo|queso|jamon|huevos?|leche|tarta|bocadillo|ternera|merluza|lomo|cerdo|naranja|manzana|pescado|plancha|horno)\b/,numeros=s=>(String(s).match(/\d+/g)||[]).join();
/* ¿hay que mirar este catalán? */
const rara=ca=>/ñ/i.test(ca)||CALCO.test(H().clave(ca));
function traduce(r,pedidos){const l=r&&Array.isArray(r.platos)?r.platos:[],K3={es:0,ca:1,en:2};return pedidos.map(q=>{const x=l.find(y=>y&&typeof y==='object'&&+y.n===q.n);if(!x)return null;const o={n:q.n},enlace=g.MandoNucleo.mala;let rev=x.duda===true;
  H().IDI.forEach(i=>{o[i]=i===q.o?q.t:H().nombre(x[i]);if(enlace(o[i]))o[i]=''});const T={es:H().clave(o.es),ca:H().clave(o.ca),en:H().clave(o.en)},de=H().clave(q.t);
  ['ca','es','en'].filter(i=>i!==q.o).forEach(i=>{if(o[i]&&(numeros(o[i])!==numeros(q.t)||ING.some(x=>x[K3[q.o]].test(de)&&!x[K3[i]].test(T[i])))){if(i==='ca')rev=true;else o[i]=''}});
  if(!o.ca)return null;if(q.o!=='ca'&&rara(o.ca))rev=true;if(rev)o.rev=1;return o}).filter(Boolean)}

g.HoyLector={linea,lee,idioma,listas,busca,otraFecha,foto,traduce,rara};
})(typeof globalThis!=='undefined'?globalThis:this);
