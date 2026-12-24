/* ============================================================
   TARJETA DE LA CASA · la tarjeta de socio de 6 sellos de la portada (sección #cupones de index.html).
   Hoy es una muestra: los sellos se guardan en el navegador del cliente. Por eso js/piezas.js solo la enseña con demo:true
   o cuando el local tenga servidor de tarjetas (tarjeta.servidor), que está por hacer.
   Se carga después del guion de index.html y usa lo suyo: $, $$, N, TX, PL, RM, LN, eur, partir y toast.
   ============================================================ */
/* ===== tarjeta 3D: inclinación, reflejo y giro ===== */
function card3d(bw,bc,onTap){let cx=0,cy=0,tx=0,ty=0,flipT=0,flipC=0,last=0,vis=false,raf=0;
 function tk(t){const n=performance.now();if(n-last>1600&&!RM){tx=Math.sin(t/1900)*3;ty=Math.sin(t/2600)*5}
  cx+=(tx-cx)*.085;cy+=(ty-cy)*.085;flipC+=(flipT-flipC)*(RM?1:.075);
  bc.style.transform=`rotateX(${cx.toFixed(2)}deg) rotateY(${(cy+flipC).toFixed(2)}deg)`;
  bc.style.setProperty('--mx',(50+cy*3.2).toFixed(1)+'%');bc.style.setProperty('--my',(50-cx*4.5).toFixed(1)+'%');
  raf=vis?requestAnimationFrame(tk):0}
 new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis&&!raf)raf=requestAnimationFrame(tk)}).observe(bw);
 bw.addEventListener('pointermove',e=>{const r=bw.getBoundingClientRect();tx=-((e.clientY-r.top)/r.height-.5)*20;ty=((e.clientX-r.left)/r.width-.5)*28;last=performance.now()});
 bw.addEventListener('pointerleave',()=>{last=0});
 addEventListener('deviceorientation',e=>{if(e.beta==null||!vis)return;card3d.gyro=true;tx=Math.max(-18,Math.min(18,(e.beta-45)*.5));ty=Math.max(-24,Math.min(24,e.gamma*.7));last=performance.now()});
 /* en el iPhone, inclinarla con el móvil exigiría pedir permiso de «movimiento y orientación»: en la web de un café eso asusta y no compensa. Allí se mueve con el dedo */
 const tap=()=>{onTap&&onTap()};
 bc.addEventListener('click',tap);bc.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tap()}});
 return{flip(x){flipT=x==null?(flipT?0:180):(x?180:0);return!!flipT},spin(){flipC=-360;flipT=0}}}

/* QR de verdad: versión 1 (21×21), corrección M, modo byte, hasta 14 caracteres */
function qr1(text){
 const N=21,data=[...new TextEncoder().encode(text)].slice(0,14),bits=[];
 const put=(x,n)=>{for(let i=n-1;i>=0;i--)bits.push(x>>i&1)};
 put(4,4);put(data.length,8);data.forEach(b=>put(b,8));put(0,Math.min(4,128-bits.length));
 while(bits.length%8)bits.push(0);
 const cw=[];for(let i=0;i<bits.length;i+=8)cw.push(parseInt(bits.slice(i,i+8).join(''),2));
 for(let p=0;cw.length<16;p^=1)cw.push(p?0x11:0xEC);
 const EXP=[],LOG=[];for(let i=0,x=1;i<255;i++){EXP[i]=x;LOG[x]=i;x<<=1;if(x&256)x^=0x11d}
 const mul=(a,b)=>a&&b?EXP[(LOG[a]+LOG[b])%255]:0;
 let gen=[1];for(let i=0;i<10;i++){const g=[...gen,0];for(let j=0;j<gen.length;j++)g[j+1]^=mul(gen[j],EXP[i]);gen=g}
 const rem=Array(10).fill(0);cw.forEach(b=>{const f=b^rem.shift();rem.push(0);for(let j=0;j<10;j++)rem[j]^=mul(gen[j+1],f)});
 const stream=[];[...cw,...rem].forEach(b=>{for(let i=7;i>=0;i--)stream.push(b>>i&1)});
 const m=Array.from({length:N},()=>Array(N).fill(0)),f=Array.from({length:N},()=>Array(N).fill(false));
 const fn=(r,c,x)=>{if(r<0||c<0||r>=N||c>=N)return;m[r][c]=x?1:0;f[r][c]=true};
 [[0,0],[0,N-7],[N-7,0]].forEach(([r0,c0])=>{for(let y=-1;y<=7;y++)for(let x=-1;x<=7;x++){const inb=x>=0&&x<=6&&y>=0&&y<=6;fn(r0+y,c0+x,inb&&(x===0||x===6||y===0||y===6||(x>=2&&x<=4&&y>=2&&y<=4)))}});
 for(let i=8;i<N-8;i++){fn(6,i,i%2===0);fn(i,6,i%2===0)}
 for(let i=0;i<9;i++){if(!f[8][i])fn(8,i,0);if(!f[i][8])fn(i,8,0)}
 for(let i=0;i<8;i++){fn(8,N-1-i,0);fn(N-1-i,8,0)}
 fn(N-8,8,1);
 let k=0,up=true;
 for(let c=N-1;c>0;c-=2){if(c===6)c--;for(let i=0;i<N;i++){const r=up?N-1-i:i;for(const cc of[c,c-1])if(!f[r][cc])m[r][cc]=stream[k++]||0}up=!up}
 const MASK=[(r,c)=>(r+c)%2===0,(r,c)=>r%2===0,(r,c)=>c%3===0,(r,c)=>(r+c)%3===0,(r,c)=>((r>>1)+Math.floor(c/3))%2===0,(r,c)=>(r*c)%2+(r*c)%3===0,(r,c)=>((r*c)%2+(r*c)%3)%2===0,(r,c)=>((r+c)%2+(r*c)%3)%2===0];
 const build=q=>{const g=m.map(r=>r.slice());for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(!f[r][c]&&MASK[q](r,c))g[r][c]^=1;
  let fm=q,rm=fm<<10;for(let i=14;i>=10;i--)if(rm>>i&1)rm^=0x537<<(i-10);fm=((fm<<10)|rm)^0x5412;const b=i=>fm>>i&1;
  for(let i=0;i<=5;i++)g[i][8]=b(i);g[7][8]=b(6);g[8][8]=b(7);g[8][7]=b(8);for(let i=9;i<15;i++)g[8][14-i]=b(i);
  for(let i=0;i<8;i++)g[8][N-1-i]=b(i);for(let i=8;i<15;i++)g[N-15+i][8]=b(i);g[N-8][8]=1;return g};
 const pen=g=>{let p=0,dark=0;
  for(let r=0;r<N;r++)for(let rc=0;rc<2;rc++){let run=1;for(let c=1;c<N;c++){const a=rc?g[c][r]:g[r][c],b=rc?g[c-1][r]:g[r][c-1];if(a===b){run++;if(run===5)p+=3;else if(run>5)p++}else run=1}
   const line=(rc?g.map(x=>x[r]):g[r]).join('');for(const pat of['10111010000','00001011101']){let i=-1;while((i=line.indexOf(pat,i+1))>=0)p+=40}}
  for(let r=0;r<N-1;r++)for(let c=0;c<N-1;c++){const x=g[r][c];if(x===g[r][c+1]&&x===g[r+1][c]&&x===g[r+1][c+1])p+=3}
  g.forEach(r=>r.forEach(x=>dark+=x));return p+Math.floor(Math.abs(dark*20/(N*N)-10))*10};
 let best=null,bp=1e9;for(let q=0;q<8;q++){const g=build(q),p=pen(g);if(p<bp){bp=p;best=g}}
 return best}
function drawQr(code){const c=$('#mQr'),x=c.getContext('2d'),g=qr1(code),N=g.length,q=2,s=c.width/(N+2*q);
 x.fillStyle='#efe7d6';x.fillRect(0,0,c.width,c.height);x.fillStyle='#1b1410';
 for(let r=0;r<N;r++)for(let k=0;k<N;k++)if(g[r][k])x.fillRect(Math.round((k+q)*s),Math.round((r+q)*s),Math.ceil(s),Math.ceil(s))}

/* ===== socios: la tarjeta se sella con lo que te tomas ===== */
const KEY=N.slug+'_club_v1',TJ=N.tarjeta,F=TJ.frases,MED=TJ.medio||3,PRE=String(TJ.prefijo||N.slug).toUpperCase().slice(0,9);
{const V={tinta:'--card-ink',suave:'--card-soft',codigo:'--card-code',historial:'--card-hist',regalo:'--card-gift',regalo_tinta:'--card-gift-ink'},c={...(TJ.fondo?LOCAL.tintas(TJ.fondo):{}),...(TJ.colores||{})};for(const k in V)if(c[k])$('#mcw').style.setProperty(V[k],c[k])}
const store={get(){try{return JSON.parse(localStorage.getItem(KEY))||{users:{},cur:null}}catch(e){return{users:{},cur:null}}},set(x){try{localStorage.setItem(KEY,JSON.stringify(x))}catch(e){}}};
let user=null;
const memberCard=card3d($('#mcw'),$('#mcard'),()=>{const b=memberCard.flip();$('#mcHint').textContent=tr(b?'Toca otra vez para volver a la cara de delante.':'Toca la tarjeta para darle la vuelta.')});
const SX=[10.4,26.1,42,57.9,73.6,89.8];
const DEMO=(TJ.demo||PL.slice(0,6).map(d=>d.id)).map(id=>PL.find(d=>d.id===id)).filter(Boolean).map(d=>[d.id,d.name,d.price[0]]);
{const li=$$('#rewards li');li[0].dataset.at=MED;li[0].querySelector('span').innerHTML='<b>'+tr('{n} sellos',{n:MED})+'</b>'+LOCAL.esc(F.lista_medio);li[1].querySelector('span').innerHTML='<b>'+tr('{n} sellos',{n:6})+'</b>'+LOCAL.esc(F.lista_final)}
const Falta=n=>falta(n).replace(/^./,x=>x.toUpperCase());
const IGIFT='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="9" width="17" height="11.5" rx="1.5"/><path d="M12 9v11.5M3.5 13h17M12 9C10 4.6 5.8 5 6.3 7.4 6.7 9 12 9 12 9zM12 9c2-4.4 6.2-4 5.7-1.6C17.3 9 12 9 12 9z"/></svg>';
const stampsOf=u=>u?u.uses.filter(x=>x.id).slice(-u.count):[];
function drawStamps(){const n=user?user.count:0,ids=stampsOf(user);
 $('#mStamps').innerHTML=SX.map((x,k)=>k>=n?'':k===5?`<div class="m-st gift" style="left:${x}%">${IGIFT}</div>`:`<div class="m-st" style="left:${x}%;background-image:url(${LOCAL.plato((ids[k]&&ids[k].id)||DEMO[0][0])})"></div>`).join('')}
function stampAnim(){const el=$('#mStamps').lastElementChild;if(!el||RM)return;
 const w=$('#mcw').clientWidth,dx=w*.5;gsap.fromTo(el,{x:dx,rotation:dx*360/(Math.PI*w*.108),opacity:0},{x:0,rotation:0,opacity:1,duration:1,ease:'power3.out'});
 setTimeout(()=>{const r=document.createElement('div');r.className='m-rip';r.style.left=el.style.left;$('#mStamps').appendChild(r);
  gsap.fromTo(r,{scale:1,opacity:.9},{scale:1.9,opacity:0,duration:.7,ease:'power2.out',onComplete:()=>r.remove()});
  gsap.fromTo('#mcw',{y:0},{y:4,duration:.08,yoyo:true,repeat:1})},900)}
const falta=n=>n===1?tr('te falta 1'):tr('te faltan {n}',{n});
function render(){const u=user,c=u?u.count:0,sec=$('#cupones');document.body.classList.toggle('club-on',!!u);
 $('#mName').textContent=u?(u.name||tr('Socio')):($('#nm').value.trim()||tr('Tu nombre'));$('#mNum').textContent=tr('Socio n.º {n}',{n:u?u.num:'····'});
 $('#mLeft').textContent=!u?tr('Únete y llévate el primer sello'):c>=6?F.final_listo:c>=MED?F.medio_ganado+' '+Falta(6-c)+' '+F.falta_final:Falta(MED-c)+' '+F.falta_medio;
 drawStamps();$('#mCode').textContent=u?u.code:PRE+'-····';drawQr(u?u.code:PRE);
 $('#mHist').innerHTML=u&&u.uses.length?'<b>'+tr('Lo último')+'</b>'+u.uses.slice(-3).reverse().map(x=>`<span>${x.date} ${x.item}</span>`).join(''):'<span>'+tr('Aquí verás lo último que te has tomado.')+'</span>';
 $('#cT').innerHTML=u?tr('hola, {n}.',{n:(u.name||tr('socio')).split(' ')[0].replace(/[<>&]/g,'')}):LOCAL.esc(TX.tarjeta.titulo).replace(/\n/g,' <br>');{const ls=partir($('#cT'));if(LN['#cT']&&window.gsap)gsap.set(ls,{yPercent:108})}
 $('#cLead').textContent=!u?TX.tarjeta.lead:c>=6?F.final_completo:c>=MED?tr('Llevas {c} de 6 sellos. {m} y {f} {q}.',{c,m:F.medio_tuyo,f:falta(6-c),q:F.falta_final_largo}):tr('Llevas {c} de 6 sellos: {f} {q}.',{c,f:falta(MED-c),q:F.falta_medio_largo});
 $$('#rewards li').forEach(li=>li.classList.toggle('got',c>=+li.dataset.at));
 $('#cJoin').hidden=!!u||sec.classList.contains('joining');$('#jform').hidden=!!u||!sec.classList.contains('joining');$('#mon').hidden=!u;
 const h=$('#hist'),us=u?u.uses.slice(-3).reverse():[];h.hidden=!us.length;
 h.innerHTML=us.length?'<h3>'+tr('Lo último que te has tomado')+'</h3><ul>'+us.map(x=>`<li><img src="${LOCAL.plato(x.id||DEMO[0][0])}" alt="" width="36" height="36"><span>${x.item}</span><time>${x.date}</time></li>`).join('')+'</ul>':''}
function save(){if(!user)return;const s=store.get();s.users[user.tel]=user;s.cur=user.tel;store.set(s)}
function useNow(item,id){if(!user)return;const d=new Date(),date=d.getDate()+'/'+(d.getMonth()+1);
 if(user.count>=6){user.count=0;user.rewards=(user.rewards||0)+1;user.uses.push({date,item:F.canje});save();render();toast(F.canje_aviso);return}
 user.count++;user.uses.push({date,item,id});save();memberCard.flip(false);$('#mcHint').textContent=tr('Toca la tarjeta para darle la vuelta.');render();stampAnim();
 toast(user.count>=6?F.aviso_final:user.count===MED?F.aviso_medio:tr('Sello nuevo en tu tarjeta. {f} {q}.',{f:Falta(user.count<MED?MED-user.count:6-user.count),q:user.count<MED?F.falta_medio_corto:F.falta_final_largo}))}
/* sincronizado: si la cuenta cambia en otra pestaña (o en el panel del local), la tarjeta se actualiza sola */
addEventListener('storage',e=>{if(e.key!==KEY||!user)return;const u=store.get().users[user.tel];if(!u)return;const old=user.count;user=u;render();if(u.count>old)stampAnim()});
$('#joinOpen').onclick=()=>{$('#cupones').classList.add('joining');render();setTimeout(()=>$('#nm').focus(),150)};   // sin preventScroll: en el iPhone, el teclado taparía el campo
$('#nm').addEventListener('input',e=>{if(!user)$('#mName').textContent=e.target.value.trim()||tr('Tu nombre')});
$('#jform').addEventListener('submit',e=>{e.preventDefault();const tel=$('#tel').value.replace(/\D/g,'');if(tel.length<9){toast(tr('Pon tu número de WhatsApp, con sus 9 cifras.'));$('#tel').focus();return}
 const s=store.get(),sec=$('#cupones');if(s.users[tel]){user=s.users[tel];sec.classList.remove('joining');save();render();memberCard.spin();toast(tr('Hola de nuevo, {n}.',{n:user.name||tr('socio')}));return}
 if(!$('#ok').checked){toast(tr('Marca la casilla para crear tu tarjeta.'));$('#ok').focus();return}
 const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
 user={tel,name:$('#nm').value.trim(),num:String(1000+Object.keys(s.users).length*7+Math.floor(Math.random()*7)),code:PRE+'-'+[0,1,2,3].map(()=>A[Math.floor(Math.random()*A.length)]).join(''),count:0,rewards:0,uses:[]};
 sec.classList.remove('joining');save();render();memberCard.spin();setTimeout(()=>useNow(F.bienvenida,DEMO[0][0]),1300)});
$('#logout').onclick=()=>{const s=store.get();s.cur=null;store.set(s);user=null;$('#nm').value='';$('#tel').value='';$('#ok').checked=false;memberCard.flip(false);render();toast(tr('Sesión cerrada en este navegador.'))};
/* pago con el móvil en barra (demo de cómo iría con NFC) */
let nfcT=0;
if($('#payBtn'))$('#payBtn').onclick=()=>{if(!user)return;const n=$('#nfc'),free=user.count>=6,it=DEMO[user.uses.length%DEMO.length];n.className='nfc field on';n.inert=false;n.removeAttribute('aria-hidden');
 $('#nfcT').textContent=tr('acerca el móvil');$('#nfcS').textContent=free?F.nfc_gratis:it[1]+', '+eur(it[2])+'.';
 requestAnimationFrame(()=>n.classList.add('go'));
 nfcT=setTimeout(()=>{n.classList.add('ok');$('#nfcT').textContent=free?F.nfc_invita:tr('pago aceptado');$('#nfcS').textContent=tr(free?'Empiezas una tarjeta nueva.':'Se sella en tu tarjeta.');
  nfcT=setTimeout(()=>{n.className='nfc field';n.inert=true;n.setAttribute('aria-hidden','true');setTimeout(()=>useNow(it[1],it[0]),400)},1300)},2000)};
if($('#nfcX'))$('#nfcX').onclick=()=>{clearTimeout(nfcT);const n=$('#nfc');n.className='nfc field';n.inert=true;n.setAttribute('aria-hidden','true')};
/* al volver: si ya pusiste tu número en este navegador, entras directo */
(function(){const s=store.get();if(s.cur&&s.users[s.cur]){user=s.users[s.cur];if(user.count==null)user.count=0;user.uses=user.uses||[]}render()})();
