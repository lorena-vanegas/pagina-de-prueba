{
const $=(s,e=document)=>e.querySelector(s), $$=(s,e=document)=>[...e.querySelectorAll(s)];
const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
const limita=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ---------- Comparador: --p es el único número que manda ---------- */
function comparador(caja){
  const m=$('.manija',caja); let activo=false,reloj;
  m.innerHTML='<i><svg viewBox="0 0 24 24" fill="none" stroke="#0b0d13" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 6l-6 6 6 6M16 6l6 6-6 6"/></svg></i>';
  Object.entries({role:'slider',tabindex:0,'aria-label':m.dataset.nombre,'aria-valuemin':3,'aria-valuemax':97}).forEach(a=>m.setAttribute(...a));
  let p=97;
  const pon=v=>{p=limita(v,3,97);caja.style.setProperty('--p',p+'%');m.setAttribute('aria-valuenow',Math.round(p))};
  const para=()=>{clearTimeout(reloj);caja.classList.remove('entrando')};
  const sigue=e=>{const b=caja.getBoundingClientRect();pon((e.clientX-b.left)*100/b.width)};
  caja.addEventListener('pointerdown',e=>{if(e.button)return;para();activo=true;caja.classList.add('arrastrando');caja.setPointerCapture(e.pointerId);sigue(e)});
  caja.addEventListener('pointermove',e=>{if(activo)sigue(e)});
  for(const n of ['pointerup','pointercancel'])caja.addEventListener(n,()=>{activo=false;caja.classList.remove('arrastrando')});
  m.addEventListener('keydown',e=>{const d={ArrowLeft:-5,ArrowDown:-5,ArrowRight:5,ArrowUp:5}[e.key];if(d){e.preventDefault();para();pon(p+d)}});
  const entra=()=>{para();if(quieto)return pon(50);pon(97);caja.offsetWidth;reloj=setTimeout(()=>{caja.classList.add('entrando');pon(50);reloj=setTimeout(para,1350)},350)};
  pon(97);
  const vista=new IntersectionObserver(v=>{if(v[0].isIntersecting){vista.disconnect();entra()}},{threshold:.35});
  vista.observe(caja);
  return entra;
}
comparador($('#inicio'));

/* ---------- Constelaciones con posiciones reales: [ascensión recta en horas, declinación, magnitud, nombre, lado del texto x, y] ---------- */
const cielos=[
 {n:'Escorpión',t:'De junio a septiembre, Escorpión cruza el cielo con la cola completa. Su corazón rojo es Antares.',
  e:[[16.005,-22.62,2.3],[16.09,-19.81,2.6],[15.98,-26.11,2.9],[16.353,-25.59,2.9],[16.49,-26.43,1,'Antares',1,1],[16.598,-28.22,2.8],[16.836,-34.29,2.3],[16.864,-38.05,3],[16.91,-42.36,3.6],[17.203,-43.24,3.3],[17.622,-43,1.9,'Sargas',1,1],[17.793,-40.13,3],[17.708,-39.03,2.4],[17.56,-37.1,1.6,'Shaula',1,-1]],
  l:[[1,0],[0,2],[0,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10],[10,11],[11,12],[12,13]]},
 {n:'Orión',t:'De diciembre a marzo manda Orión. Las tres del centro son el cinturón, las mismas que muchos llaman las Tres Marías.',
  e:[[5.919,7.41,.5,'Betelgeuse',-1,-1],[5.419,6.35,1.6,'Bellatrix',1,-1],[5.533,-.3,2.2],[5.604,-1.2,1.7],[5.679,-1.94,1.8],[5.242,-8.2,.1,'Rigel',1,1],[5.796,-9.67,2.1,'Saiph',-1,1],[5.585,9.93,3.4]],
  l:[[7,0],[7,1],[0,1],[0,4],[1,2],[2,3],[3,4],[2,5],[4,6],[5,6]]},
 {n:'Cruz del Sur',t:'De abril a julio aparece la Cruz del Sur. Su palo largo señala hacia el polo sur del cielo, y por eso guio a tantos navegantes.',
  e:[[12.443,-63.1,.8,'Acrux',1,1],[12.795,-59.69,1.3,'Mimosa',-1,1],[12.519,-57.11,1.6,'Gacrux',1,-1],[12.252,-58.75,2.8]],
  l:[[0,2],[1,3]]}];
let cual=0; const mapa=$('#mapa'),[sA,sB]=$$('.capa>svg',mapa);
function dibujaCielo(){
  const c=cielos[cual],W=mapa.clientWidth,H=mapa.clientHeight,d0=c.e.reduce((s,e)=>s+e[1],0)/c.e.length*Math.PI/180;
  const P=c.e.map(e=>[-e[0]*15*Math.cos(d0),-e[1]]),xs=P.map(p=>p[0]),ys=P.map(p=>p[1]);
  const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  const k=Math.min(W*(W<500?.42:.66)/(x1-x0),(H-170)/(y1-y0));
  const Q=P.map(p=>[W/2+(p[0]-(x0+x1)/2)*k,H/2-14+(p[1]-(y0+y1)/2)*k]);
  const brillo=(q,m,c)=>`<circle cx="${q[0]}" cy="${q[1]}" r="${15-m*3}" fill="${c}" opacity=".10"/><circle cx="${q[0]}" cy="${q[1]}" r="${8.5-m*1.7}" fill="${c}" opacity=".22"/>`;
  const color=i=>/Antares|Betel/.test(c.e[i][3])?'#ffc3a0':'#fff';
  const pts=Q.map((q,i)=>brillo(q,c.e[i][2],color(i))+`<circle cx="${q[0]}" cy="${q[1]}" r="${Math.max(1.6,4.6-c.e[i][2]*.9)}" fill="${color(i)}"/>`).join('');
  sA.innerHTML=pts;
  sB.innerHTML=c.l.map(([a,b])=>`<path d="M${Q[a]}L${Q[b]}" stroke="#fff" stroke-opacity=".75" stroke-width="1.5" stroke-linecap="round"/>`).join('')+pts+
   Q.map((q,i)=>c.e[i][3]?`<text x="${q[0]+c.e[i][4]*14}" y="${q[1]+(c.e[i][5]>0?24:-10)}" text-anchor="${c.e[i][4]<0?'end':'start'}" fill="#fff" font-size="16" font-weight="500">${c.e[i][3]}</text>`:'').join('');
  $('#dato').textContent=c.t;
}
$('#cuales').innerHTML=cielos.map((c,i)=>`<button type="button" aria-pressed="${!i}">${c.n}</button>`).join('');
const entraCielo=comparador(mapa);
$$('#cuales button').forEach((b,i)=>b.onclick=()=>{cual=i;$$('#cuales button').forEach((x,j)=>x.setAttribute('aria-pressed',i===j));dibujaCielo();entraCielo()});
const roMapa=new ResizeObserver(dibujaCielo);roMapa.observe(mapa);

/* ---------- Telescopio: el mismo recorte, pero en círculo ---------- */
const objetos=[
 {n:'Saturno',img:'saturno',x:.24,y:.42,t:'Con un telescopio pequeño ya se le ven los anillos.'},
 {n:'Pléyades',img:'pleyades',x:.6,y:.24,t:'A simple vista se cuentan seis o siete estrellas. Por el lente aparecen decenas.'},
 {n:'Júpiter',img:'jupiter',x:.82,y:.48,t:'Los puntos de al lado son sus cuatro lunas grandes, las mismas que Galileo vio en 1610.'},
 {n:'Nebulosa de Orión',img:'nebulosa',x:.5,y:.74,t:'Parece una estrella borrosa y es una nube de gas donde están naciendo estrellas, a unos 1.300 años luz.'}];
const campo=$('#campo'),vistos=new Set();let lx=.24,ly=.42,ultimo=-1,relojV;
$('#objetos').innerHTML=objetos.map(o=>`<button type="button">${o.n}</button>`).join('');
const btnO=$$('#objetos button');
const lugar=o=>`style="left:${o.x*100}%;top:${o.y*100}%"`;
$('#puntos').innerHTML=objetos.map(o=>`<i ${lugar(o)}></i>`).join('');
$('#lente').innerHTML=objetos.map(o=>`<img src="img/${o.img}.jpg" alt="" ${lugar(o)}>`).join('');
function dibujaCampo(){
  campo.style.setProperty('--r',limita(campo.clientWidth*.16,96,165)+'px');
  apunta(lx,ly);
}
function apunta(x,y){
  lx=limita(x,0,1);ly=limita(y,0,1);const W=campo.clientWidth,H=campo.clientHeight;
  campo.style.setProperty('--x',lx*W+'px');campo.style.setProperty('--y',ly*H+'px');
  const i=objetos.findIndex(o=>Math.hypot((o.x-lx)*W,(o.y-ly)*H)<62);
  campo.classList.toggle('hallado',i>=0);
  if(i>=0&&i!==ultimo){ultimo=i;vistos.add(i);btnO[i].classList.add('si');
    const q=$('#que'),b=document.createElement('b');b.textContent=objetos[i].n;const f=objetos.length-vistos.size;
    q.replaceChildren(b,objetos[i].t+(f?` Te ${f>1?'faltan '+f:'falta 1'}.`:' Ya los encontraste todos.'))}
}
const mueve=e=>{campo.classList.remove('viaja');const b=campo.getBoundingClientRect();apunta((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height)};
campo.addEventListener('pointermove',mueve);campo.addEventListener('pointerdown',mueve);
btnO.forEach((b,i)=>b.onclick=()=>{campo.classList.add('viaja');clearTimeout(relojV);relojV=setTimeout(()=>campo.classList.remove('viaja'),850);apunta(objetos[i].x,objetos[i].y)});
const roCampo=new ResizeObserver(dibujaCampo);roCampo.observe(campo);

/* ---------- La noche hora por hora: el scroll mueve el cielo ---------- */
const momentos=[
 {h:18,m:0,b:'Llegada',t:'Llegas con la última luz',p:'La carpa ya está armada. Es la hora en que la tierra se ve más roja.'},
 {h:18,m:45,b:'Anochecer',t:'La carpa se enciende',p:'Cenas mientras tus ojos se acostumbran a la oscuridad. Toma unos 20 a 30 minutos.'},
 {h:21,m:0,b:'Telescopio',t:'Empieza la función',p:'Planetas, cúmulos y nebulosas. Cada quien mira con calma y pregunta lo que quiera.'},
 {h:24,m:0,b:'Medianoche',t:'Café, cobija y silencio',p:'La mejor hora para acostarse en el suelo y no hacer nada más que mirar.'},
 {h:29,m:45,b:'Amanecer',t:'El desierto vuelve a ser rojo',p:'Desayuno frente a los cerros y camino de regreso.'}];
const tomas=$$('#tomas img');
const escena=$('#escena'),seccion=$('#noche');
$('#horas').innerHTML=momentos.map(m=>`<button type="button" aria-label="${m.b}">${m.b}</button>`).join('');
const btnH=$$('#horas button');
let ahora=-1,pide=false;
function anochece(){
  pide=false;const b=seccion.getBoundingClientRect(),largo=seccion.offsetHeight-escena.offsetHeight;
  const T=limita((60-b.top)/largo,0,1)*4,i=Math.min(3,Math.floor(T)),t=T-i;
  // Cada toma se funde sobre la anterior; entre las 21:00 y la medianoche es la misma toma, más cerca.
  tomas[1].style.opacity=limita(T,0,1);
  tomas[2].style.opacity=limita(T-1,0,1);
  tomas[3].style.opacity=limita(T-3,0,1);
  const cerca=T<3?T/3:4-T;
  $('#tomas').style.transform=`scale(${1+cerca*cerca*.38})`;
  const mi=momentos.map(m=>m.h*60+m.m),min=Math.round((mi[i]+(mi[i+1]-mi[i])*t)/5)*5;
  $('.hora').textContent=String(Math.floor(min/60)%24).padStart(2,'0')+':'+String(min%60).padStart(2,'0');
  const n=Math.round(T);if(n!==ahora){ahora=n;$('#relato h2').textContent=momentos[n].t;$('#relato p').textContent=momentos[n].p;btnH.forEach((x,j)=>x.setAttribute('aria-current',j===n))}
}
const avisa=()=>{if(!pide){pide=true;requestAnimationFrame(anochece)}};
addEventListener('scroll',avisa,{passive:true});addEventListener('resize',avisa);anochece();
btnH.forEach((b,i)=>b.onclick=()=>scrollTo({top:seccion.offsetTop-60+(seccion.offsetHeight-escena.offsetHeight)*i/4,behavior:quieto?'auto':'smooth'}));

/* ---------- Lunas reales de las próximas 28 noches ---------- */
const hoy=new Date(),mes=29.530588853,nueva=Date.UTC(2000,0,6,18,14);
const noches=Array.from({length:28},(_,i)=>{const f=new Date(hoy.getFullYear(),hoy.getMonth(),hoy.getDate()+i,21);
  const e=(((f-nueva)/864e5)%mes+mes)%mes/mes;return{f,e,l:(1-Math.cos(2*Math.PI*e))/2}});
let serie=0;
const dibujaLuna=e=>{const k=Math.abs(Math.cos(2*Math.PI*e))*48,crece=e<.5,cuerno=Math.cos(2*Math.PI*e)>0,id='l'+serie++;
  // la foto completa, apagada, y encima la misma foto recortada con la forma de la parte iluminada
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><clipPath id="${id}"><path d="M50 2A48 48 0 0 ${crece?1:0} 50 98A${k} 48 0 0 ${crece===cuerno?0:1} 50 2Z"/></clipPath><circle cx="50" cy="50" r="48" fill="#1d212b"/><image href="img/luna.png" x="2" y="2" width="96" height="96" opacity=".16"/><image href="img/luna.png" x="2" y="2" width="96" height="96" clip-path="url(#${id})"/></svg>`};
const corto=f=>f.toLocaleDateString('es-CO',{day:'numeric',month:'short'}).replace(' de ',' ').replace('.',''),largoF=f=>f.toLocaleDateString('es-CO',{weekday:'long',day:'numeric',month:'long'});
$('#lunas').innerHTML=noches.map(n=>`<button type="button" aria-label="${largoF(n.f)}, luna al ${Math.round(n.l*100)} %">${dibujaLuna(n.e)}${corto(n.f)}</button>`).join('');
const btnL=$$('#lunas button');let sel=0;
function elige(i){sel=i;const n=noches[i],pc=Math.round(n.l*100);btnL.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  $('#granluna').innerHTML=dibujaLuna(n.e);const d=largoF(n.f);$('#elegida h3').textContent=d[0].toUpperCase()+d.slice(1);
  $('#elegida p').textContent=`Luna iluminada al ${pc} %. `+(pc<25?'Noche oscura, la mejor para ver la Vía Láctea y las nebulosas.':pc<70?'Buena para mirar cráteres: la sombra los marca. También se ven planetas y estrellas brillantes.':'Mucha luz: se camina sin linterna y se ven los planetas, pero la Vía Láctea se pierde.');
  $('#ok').textContent=''}
btnL.forEach((b,i)=>b.onclick=()=>elige(i));
elige(noches.reduce((m,n,i)=>n.l<noches[m].l?i:m,0));
$('#quiero').onclick=()=>{$('#ok').textContent='Apartada para el '+largoF(noches[sel].f)+'. (Demostración: aquí se conecta el WhatsApp o el pago del negocio.)'};
}
