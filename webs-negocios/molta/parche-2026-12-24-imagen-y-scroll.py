# uso: parche.py <carpeta de la web> [carpeta modelos-src]
import sys,re,os,io
W=sys.argv[1];SRC=sys.argv[2] if len(sys.argv)>2 else None
def ed(f,reps,opt=False):
    raw=open(f,encoding='utf-8',newline='').read();crlf='\r\n' in raw;s=raw.replace('\r\n','\n')
    for a,b in reps:
        n=s.count(a)
        if n!=1:
            print('  !!',f,n,a[:70]); 
            if n==0: continue
        s=s.replace(a,b)
    if crlf:s=s.replace('\n','\r\n')
    open(f,'w',encoding='utf-8',newline='').write(s);print('ok',f)
def rx(s,a,b):
    r,n=re.subn(a,lambda m:b,s,count=1,flags=re.S);assert n==1,a[:60];return r
j=lambda *p:os.path.join(W,*p)
ed(j('js','local.js'),[
("carta: cómo cambia el plato · fases: tramos del recorrido de la portada, de 0 a 1 · video: tramo en que avanza el vídeo","carta: cómo cambia el plato · fases: tramos del recorrido de la portada, de 0 a 1 · dur: segundos que dura ese recorrido\n    foto: la imagen del local en la portada (poster = la fachada, fin = el interior) · directa: la portada es una sola pantalla y el primer gesto lleva a la carta"),
("fotos: qué fotograma del vídeo hace de foto en la visita y en el cierre (poster = el primero, fin = el último; v- o h- fija la orientación)","fotos: qué imagen del local va en la visita y en el cierre (v- o h- fija la orientación)"),
("carta:'rodar'},","carta:'rodar',foto:'poster',directa:true},"),
("video:[.6,1],fotos","foto:'fin',dur:3.2,fotos"),
("fases:[[0,.1],[.03,.72]],video:[0,1]}","fases:[[0,.1],[.03,.94]],foto:'fin',dur:1.9}"),
("  pelicula:{nombre:'La película',carta:'pasar',pasar:'fundir',lista:'fija',fases:[[0,.55],[.74,.97]],video:[0,1],fotos:{visita:'fin',cierre:'v-fin',tarjeta:true}},\n",""),
("ori:'v',fases:[[0,.9],[.5,.88]],video:[0,1],","ori:'v',fases:[[0,.9],[.5,.88]],foto:'poster',dur:1.4,"),
])
f=j('index.html');raw=open(f,encoding='utf-8',newline='').read();crlf='\r\n' in raw;s=raw.replace('\r\n','\n')
R=[
('/* ===== entrada: el vídeo avanza con el scroll y te deja dentro ===== */','/* ===== entrada: la imagen del local ===== */'),
('.stage video{position','.stage #v{position'),
("html.snap{scroll","/* portada directa: una sola pantalla; el primer gesto lleva a la carta */\n.directa .track{height:100svh}\n.directa .index,.directa .roller,.directa .veil{display:none}\n.directa .intro{padding-bottom:calc(34px + var(--sb))}\nhtml.snap{scroll"),
('/* ===== pila: la sección que llega pasa por encima de la anterior, que se queda atrás, más pequeña y en sombra ===== */','/* ===== pila: la sección que llega sube como una cortina; la anterior se queda quieta y entera detrás ===== */'),
('.pila-dim{position:absolute;inset:0;z-index:60;background:#000;opacity:0;pointer-events:none}\n',''),
('rgba(0,0,0,.24),rgba(0,0,0,0));pointer-events:none}','rgba(0,0,0,.24),rgba(0,0,0,0));opacity:0;pointer-events:none}'),
('.atras{border-radius:22px;overflow:clip;scroll-snap-align','.atras{scroll-snap-align'),
('@media (max-width:699px){.atras{border-radius:16px}}\n',''),
('<video id="v" muted playsinline preload="auto" aria-hidden="true"></video>','<img id="v" alt="" aria-hidden="true" decoding="async" fetchpriority="high">'),
('O desliza y entra andando.','O desliza para verla.'),
('id="aMod" hidden><a href="modelos.html">Ver los cinco diseños','id="aMod" hidden><a href="modelos.html">Ver los cuatro diseños'),
("/* ===== entrada: el vídeo avanza con el scroll y se para donde acaba el clip (el clip se corta en el fotograma de llegada) ===== */","/* ===== entrada: una imagen del local. En disco es toda la portada; en los demás se llega a ella con el primer gesto ===== */"),
("let dur=7.9,target=0,cur=0,ready=false,auto=0,autoT=0,preTw=null;","let target=0,cur=0,ready=false,preTw=null;const DIR=!!CF.directa;\nif(DIR){HTML.classList.add('directa');$('#stage').appendChild(intro)}"),
("if(o===ori)return;if(auto||preTw)llega();ori=o;v.poster=`assets/entrada-${o}-poster.jpg`;v.src=`assets/entrada-${o}.mp4`;v.load()}","if(o===ori)return;ori=o;v.src=`assets/entrada-${o}-${CF.foto||'poster'}.jpg`}"),
("const VR=CF.video||[0,1],vt=()=>Math.min(1,Math.max(0,(cur-VR[0])/(VR[1]-VR[0])))*(dur-.05);\nv.addEventListener('loadedmetadata',()=>{dur=v.duration||dur;v.currentTime=vt()});\n",""),
("/* fotos de sección: un fotograma del vídeo de entrada hace de foto del local","/* fotos de sección: las imágenes del local"),
("la copia clara solo se ve sobre el vídeo","la copia clara solo se ve sobre la imagen"),
("/* película y mitad: el nombre","/* mitad: el nombre"),
("if(MO==='pelicula'||MO==='mitad'){","if(MO==='mitad'){"),
("en pantallas anchas el vídeo vive","en pantallas anchas la imagen vive"),
("const prog=()=>Math.min(1,Math.max(0,scrollY/tmax()));","const prog=()=>DIR?0:Math.min(1,Math.max(0,scrollY/tmax()));"),
(" if(v.readyState>=1&&!isNaN(v.duration)){const t=vt();if(Math.abs(v.currentTime-t)>.02)v.currentTime=t}\n",""),
("el.appendChild(s)}})}","el.appendChild(s);el._som=s}})}"),
("if(i<PILA.length-1){const d=document.createElement('i');d.className='pila-dim';d.setAttribute('aria-hidden','true');el.appendChild(d);el._dim=d}\n   if(i)","if(i)"),
("if(c===el._c)continue;el._c=c;","if(c===el._c)continue;el._c=c;PILA[i+1]._som.style.opacity=Math.min(1,c*8,(1-c)*8).toFixed(3); /* la sombra solo existe mientras se mueve */"),
("el.style.transform='';el.style.transformOrigin='';el.style.visibility","el.style.transform='';el.style.visibility"),
("el.classList.remove('atras');el._dim.style.opacity='0';continue}","el.classList.remove('atras');continue}"),
("el.classList.add('atras');el.style.transformOrigin=`50% ${Math.round(el.offsetHeight-vh/2)}px`;\n","el.classList.add('atras');\n"),
("translate3d(0,${over.toFixed(1)}px,0) scale(${(1-.075*c).toFixed(4)})`","translate3d(0,${over.toFixed(1)}px,0)`"),
("  el._dim.style.opacity=(c*.62).toFixed(3);el.style.visibility","  el.style.visibility"),
("100*(H*(dos?.6:.66))/r0.height","100*(H*(dos?.48:.66))/r0.height"),
("la anterior casi no se mueve, encoge un poco y se oscurece.","la anterior se queda quieta y entera (si encoge o se oscurece, asoman franjas de otro color)."),
("solo mueve transform y opacity, directamente en cada pieza","solo mueve transform y opacity"),
(" v.addEventListener('loadedmetadata',()=>{v.currentTime=v.duration-.05},{once:true});scrollTo(0,tmax());target=cur=1;arrive();"," scrollTo(0,tmax());if(!DIR){target=cur=1;arrive()}"),
("fin:{pre:['#fin .mark'],run(){gsap.fromTo('#fin .mark',","fin:{pre:[FM],run(){gsap.fromTo(FM,"),
(" const E=MO!=='disco'?{"," const FM=MO==='plato'?'#fin .mark .o img':'#fin .mark'; /* en plato el disco se coloca respecto a la sección: si se mueve .mark, el disco se descoloca y tapa el texto */\n const E=MO!=='disco'?{"),
]
for a,b in R:
    n=s.count(a)
    if n!=1: print('  !! index',n,a[:80])
    s=s.replace(a,b)
s=rx(s,r"function tick\(\)\{\n /\* reproduciendo.*?\n cur\+=","function tick(){\n cur+=")
s=rx(s,r"/\* ===== la entrada se reproduce sola:.*?/\* hacia arriba desde la bienvenida","""/* ===== un gesto hacia abajo recorre la portada entera y te deja en la bienvenida ===== */
function corta(){if(preTw){preTw.kill();preTw=null}}
function entrar(){if(gliding)return;if(ready||RM){glide(tmax(),RM?0:.6);return}
 gliding=true;HTML.classList.remove('snap');HTML.classList.add('viaje');holdUntil=0;
 const tw={y:scrollY};preTw=gsap.to(tw,{y:tmax(),duration:Math.max(.4,(1-prog())*(CF.dur||1.6)),ease:'power1.inOut',onUpdate:()=>scrollTo(0,tw.y),onComplete:llega})}
function llega(){preTw=null;target=1;scrollTo(0,tmax());gliding=false;HTML.classList.remove('viaje');holdUntil=performance.now()+350;onScroll()}
/* hacia arriba desde la bienvenida""")
s=s.replace("gliding||auto","gliding").replace("!gliding&&!auto","!gliding")
assert not re.search(r"\bauto\b(?!mat)",s.split('const v=')[1].split('/* ===== reseña')[0].replace("'auto'","")) or print('  ?? queda auto')
if crlf:s=s.replace('\n','\r\n')
open(f,'w',encoding='utf-8',newline='').write(s);print('ok',f)
# hojas de los modelos
def hoja(d,pre):
    C="\n/* carta en el móvil: la foto empieza por debajo de la cabecera, sin tocarla */\n@media (max-width:%s){[data-pg=\"carta\"] .hero{padding-top:0;margin-top:calc(var(--top) + 4px)}}\n"
    for m,mw in (('mitad','899px'),('rotulo','900px'),('plato',None)):
        p=os.path.join(d,pre+m+'.css');t=open(p,encoding='utf-8',newline='').read()
        t=t.replace('.mframe video{','.mframe #v{').replace('.stage video{','.stage #v{')
        t=t.replace('--fp:min(118vw,62svh)','--fp:min(100vw,50svh)')
        if m=='rotulo' and 'miniaturas fuera' not in t:t=t.rstrip()+'\n/* miniaturas fuera en móviles estrechos: chocaban con el texto */\n@media (max-width:480px){[data-pg="carta"] #list .mt{display:none}[data-pg="carta"] #list{padding-left:16px}}\n'
        if m=='mitad' and 'apellido fuera' not in t:t=t.rstrip()+'\n/* apellido fuera sobre la carta en ordenador: no cabe junto al menú y el pedido */\n@media (min-width:900px){.in-carta .wm small,.hascart .wm small{display:none}}\n'
        if mw and 'sobra del nombre' not in t:t=t.rstrip()+'\n/* la sobra del nombre gigante no alarga la página */\n[data-pg="index"] .fin{overflow:clip}\n'
        if mw and 'sin tocarla' not in t:t=t.rstrip()+C%mw
        open(p,'w',encoding='utf-8',newline='').write(t);print('ok',p)
if SRC:hoja(SRC,'')
else:hoja(j('css'),'modelo-')
ed(j('modelos.html'),[
('cinco webs: los modelos','cuatro webs: los modelos'),('Los cinco modelos','Los cuatro modelos'),('<small>cinco diseños','<small>cuatro diseños'),('un local,<br>cinco webs.','un local,<br>cuatro webs.'),('igual en las cinco','igual en las cuatro'),
('Vale disco, plato, rotulo, pelicula o mitad.','Vale disco, plato, rotulo o mitad.'),
('Los cinco usan el mismo material del local: el vídeo de entrada en vertical y en horizontal, una foto','Los cuatro usan el mismo material del local: una foto de la fachada y otra del interior (en vertical y en horizontal), una foto'),
("video:'Avanza con el dedo: entras andando desde la calle hasta la barra.'","foto:'Llena la portada. Al deslizar, sube la carta.'"),
("video:'Sale al final, a través del plato, y sigue hasta la barra.'","foto:'Sale al final, a través del plato.'"),
("y el vídeo se ve por sus letras","y el local se ve por sus letras"),
("video:'Está desde el primer segundo, dentro del rótulo.'","foto:'Está desde el primer segundo, dentro del rótulo.'"),
("video:'Vive en el marco fijo durante toda la visita.'","foto:'Vive en su marco durante la portada.'"),
('<b>El vídeo del local</b><span>${e(i.video)}','<b>La imagen del local</b><span>${e(i.foto)}'),
])
f=j('modelos.html');raw=open(f,encoding='utf-8',newline='').read();raw=re.sub(r" pelicula:\{idea:[^\n]*\n","",raw);open(f,'w',encoding='utf-8',newline='').write(raw)

# versión en los archivos, para que ningún navegador mezcle lo viejo con lo nuevo
import glob
for f in glob.glob(j('*.html')):
    t=open(f,encoding='utf-8',newline='').read();t=re.sub(r'js/local\.js(\?v=\d+)?"','js/local.js?v=20261224"',t);open(f,'w',encoding='utf-8',newline='').write(t)
f=j('js','local.js');t=open(f,encoding='utf-8',newline='').read();t=t.replace("'css/modelo-'+M+'.css'","'css/modelo-'+M+'.css?v=20261224'");open(f,'w',encoding='utf-8',newline='').write(t)
