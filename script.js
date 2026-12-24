(function(){
const $=id=>document.getElementById(id);
if(!window.THREE){$('err').hidden=false;return}
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const T=THREE, app=$('app');
let renderer;
try{renderer=new T.WebGLRenderer({antialias:true})}catch(e){$('err').hidden=false;return}
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
app.prepend(renderer.domElement);
const scene=new T.Scene();
scene.background=new T.Color(0x0b1640);
scene.fog=new T.Fog(0x0b1640,35,90);
const cam=new T.PerspectiveCamera(45,1,.1,200);
scene.add(new T.HemisphereLight(0x9fb6ff,0x34406b,.75));
const sun=new T.DirectionalLight(0xdfe8ff,.55);sun.position.set(-8,14,6);scene.add(sun);
const glow=new T.PointLight(0xffb45e,1.1,18);glow.position.set(0,4,3);scene.add(glow);

const mat=(c,o={})=>new T.MeshLambertMaterial(Object.assign({color:c},o));
const lit=c=>new T.MeshBasicMaterial({color:c});
function mesh(g,m,x=0,y=0,z=0,parent=scene){const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o}
const sphere=(r,c,x,y,z,p)=>mesh(new T.SphereGeometry(r,16,12),mat(c),x,y,z,p);
const box=(w,h,d,c,x,y,z,p)=>mesh(new T.BoxGeometry(w,h,d),mat(c),x,y,z,p);
const cone=(r,h,c,x,y,z,p,s=24)=>mesh(new T.ConeGeometry(r,h,s),mat(c),x,y,z,p);

/* ground, moon, stars */
mesh(new T.CylinderGeometry(15,13,2,48),mat(0xe8efff),0,-1,0);
mesh(new T.SphereGeometry(2.4,24,18),lit(0xfff3cf),-16,17,-28);
const stars=[];for(let i=0;i<400;i++){const a=Math.random()*6.28,r=45+Math.random()*20;stars.push(Math.cos(a)*r,4+Math.random()*40,Math.sin(a)*r)}
const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(stars,3));
scene.add(new T.Points(sg,new T.PointsMaterial({color:0xffffff,size:.25,fog:false})));

/* big tree */
const tree=new T.Group();scene.add(tree);
mesh(new T.CylinderGeometry(.45,.55,1.2,12),mat(0x6b4226),0,.6,0,tree);
const tiers=[[2.8,2.8,2.4],[2.25,2.5,3.9],[1.65,2.2,5.3],[1.05,1.8,6.5]];
const foliage=tiers.map(([r,h,y])=>cone(r,h,0x1f8a5b,0,y,0,tree,28));
const starShape=new T.Shape();
for(let i=0;i<10;i++){const r=i%2?.25:.62,a=i*Math.PI/5+Math.PI/2;starShape[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}
const topStar=mesh(new T.ExtrudeGeometry(starShape,{depth:.15,bevelEnabled:false}),lit(0xffd166),0,7.9,-.07,tree);
const bulbs=[],palette=[0xff4d6d,0xffd166,0x4cc9f0,0x80ed99,0xc77dff];
for(let i=0;i<70;i++){const t=i/70,y=1.35+t*5.7,a=t*Math.PI*11;
  let r=0;tiers.forEach(([tr,h,cy])=>{const b=cy-h/2;if(y>=b&&y<=cy+h/2)r=Math.max(r,tr*(1-(y-b)/h))});
  bulbs.push(mesh(new T.SphereGeometry(.07,8,6),lit(palette[i%5]),Math.cos(a)*(r+.06),y,Math.sin(a)*(r+.06),tree))}

/* cabins and little pines */
function cabin(x,z,wall){const g=new T.Group();g.position.set(x,0,z);g.lookAt(0,0,0);scene.add(g);
  box(3,2,2.4,wall,0,1,0,g);
  const roof=cone(2.45,1.6,0xf4f8ff,0,2.8,0,g,4);roof.rotation.y=Math.PI/4;
  box(.7,1.1,.1,0x5a2e1a,0,.55,1.22,g);
  [-.95,.95].forEach(wx=>mesh(new T.PlaneGeometry(.6,.6),lit(0xffd27a),wx,1.2,1.21,g));
  box(.4,1,.4,0x8a3b33,.9,3,-.3,g)}
cabin(-8,-5,0xb23a48);cabin(8,-6,0x2f6f8f);cabin(-10,4,0x8c5e3c);cabin(10,3,0x6a4c93);
[[-4,-10],[1,-11],[5,-10],[-12,-2],[12,-2],[-6,9],[7,9],[-3,-8]].forEach(([x,z],i)=>{
  const s=1+(i%3)*.25;cone(s,2*s,0x17694a,x,1.2*s,z);cone(s*.7,1.4*s,0x1f8a5b,x,2.1*s,z)});

/* snowman */
const man=new T.Group();man.position.set(-4.6,0,3.4);man.rotation.y=.6;scene.add(man);
sphere(.9,0xffffff,0,.8,0,man);sphere(.65,0xffffff,0,2,0,man);sphere(.45,0xffffff,0,2.9,0,man);
[-.15,.15].forEach(x=>sphere(.06,0x111111,x,3.02,.41,man));
cone(.09,.5,0xff8c1a,0,2.88,.65,man).rotation.x=Math.PI/2;
mesh(new T.TorusGeometry(.42,.12,8,24),mat(0xe8364f),0,2.5,0,man).rotation.x=Math.PI/2;
box(.9,.08,.9,0x222233,0,3.28,0,man);box(.55,.55,.55,0x222233,0,3.58,0,man);

/* presents */
const gifts=[];
[[3.1,1.8,0xe8364f,0xffd166],[1.4,3.5,0x3a86ff,0xffffff],[-1.5,3.5,0xffbe0b,0xe8364f],[4.4,3.9,0x8338ec,0x80ed99],[-3,1,0x2a9d8f,0xffffff],[.1,5.4,0xff70a6,0xffffff]].forEach(([x,z,c,r])=>{
  const g=new T.Group();g.position.set(x,0,z);g.rotation.y=x;scene.add(g);
  box(1,.85,1,c,0,.43,0,g);box(1.03,.87,.18,r,0,.43,0,g);box(.18,.87,1.03,r,0,.43,0,g);
  const lid=new T.Group();lid.position.y=.95;g.add(lid);
  box(1.12,.22,1.12,c,0,0,0,lid);box(1.15,.24,.2,r,0,0,0,lid);
  [-.18,.18].forEach(bx=>mesh(new T.TorusGeometry(.17,.06,8,16),mat(r),bx,.24,0,lid));
  gifts.push({g,lid,open:0})});

/* Santa and reindeer */
const sleigh=new T.Group();scene.add(sleigh);
box(1.6,.6,.9,0xc1121f,0,0,0,sleigh);box(2,.1,1,0xffd166,0,-.45,0,sleigh);
sphere(.42,0xc1121f,-.2,.6,0,sleigh);sphere(.28,0xffd9b8,-.2,1.1,0,sleigh);sphere(.24,0xffffff,0,.98,0,sleigh);
cone(.28,.5,0xc1121f,-.25,1.45,0,sleigh);sphere(.45,0x7b4a2a,-.75,.6,0,sleigh);
[2,3.6,5.2].forEach((x,i)=>{box(.8,.4,.35,0x8a5a36,x,0,0,sleigh);sphere(.22,0x8a5a36,x+.5,.35,0,sleigh);
  [-.25,.25].forEach(l=>box(.08,.45,.08,0x5a3a22,x+l,-.4,0,sleigh));cone(.06,.45,0xe9c46a,x+.45,.7,0,sleigh);
  if(i===2)mesh(new T.SphereGeometry(.1,8,8),lit(0xff1e3c),x+.73,.33,0,sleigh)});

/* snow */
const N=1200,pos=new Float32Array(N*3);
for(let i=0;i<N;i++){pos[i*3]=(Math.random()-.5)*36;pos[i*3+1]=Math.random()*20;pos[i*3+2]=(Math.random()-.5)*36}
const fg=new T.BufferGeometry();fg.setAttribute('position',new T.BufferAttribute(pos,3));
scene.add(new T.Points(fg,new T.PointsMaterial({color:0xffffff,size:.11,transparent:true,opacity:.85})));

/* sparkles */
const bits=[];
function burst(p,n=26){for(let i=0;i<n;i++){const m=mesh(new T.BoxGeometry(.13,.13,.13),lit(palette[i%5]),p.x,p.y,p.z);
  bits.push({m,life:1,v:new T.Vector3((Math.random()-.5)*6,2+Math.random()*5,(Math.random()-.5)*6)})}}

/* sound */
let ac,playing=false,tune;
function beep(f,when=0,d=.25,v=.12){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();
  const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+when;o.type='triangle';o.frequency.value=f;
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}}
function jingle(){const E=659,G=784,C=523,D=587,F=698;
  const s=[E,E,[E,2],E,E,[E,2],E,G,C,D,[E,4],F,F,F,F,F,E,E,E,E,D,D,E,[D,2],[G,2]];
  let t=0;s.forEach(n=>{const [f,l]=Array.isArray(n)?n:[n,1];beep(f,t,l*.24+.1);t+=l*.26});
  tune=setTimeout(()=>{if(playing)jingle()},(t+.6)*1000)}

/* play */
const card=(title,text)=>{$('card').innerHTML='<b></b><span></span>';$('card').firstChild.textContent=title;$('card').lastChild.textContent=text};
let mode='tree',color=palette[0],hung=0,giftNo=0,score=0,left=0,timer,best=0;
try{best=+localStorage.getItem('snowBest')||0}catch(e){}
palette.forEach((c,i)=>{const b=document.createElement('button');b.className='dot';b.style.background='#'+c.toString(16).padStart(6,'0');
  b.setAttribute('aria-label',['Red','Gold','Blue','Green','Purple'][i]+' bauble');b.setAttribute('aria-pressed',i===0);
  b.onclick=()=>{color=c;[...$('colors').children].forEach(x=>x.setAttribute('aria-pressed',x===b))};$('colors').append(b)});

const dares=[
 ['Charades time','Act out a snowman melting. Everyone else guesses!'],
 ['Kind words','Tell the person on your left one thing you love about them.'],
 ['Carol hum','Hum a Christmas song. First to name it goes next.'],
 ['Memory lane','Grown-ups: share your favourite Christmas from when you were little.'],
 ['Reindeer dance','Everybody up! Prance like a reindeer for 10 seconds.'],
 ['Group hug','The biggest, squishiest family hug. Count to five.'],
 ['Santa voice','Say "Merry Christmas" in your deepest Santa voice.'],
 ['Gratitude','Each person names one good thing from this year.'],
 ['Freeze!','Strike a Christmas tree pose. First to wobble is the next elf.'],
 ['Helper elf','Pick one small job to help someone before bedtime.'],
 ['Story chain','"Once upon a snowy night..." Each person adds one sentence.'],
 ['Silly face','Best Rudolph face wins a round of applause.']];
dares.sort(()=>Math.random()-.5);

const balls=[];
function newBall(b){const a=Math.random()*6.28,r=4+Math.random()*3;b.position.set(Math.cos(a)*r,1.5+Math.random()*4,Math.sin(a)*r)}
for(let i=0;i<6;i++){const b=new T.Group();scene.add(b);
  mesh(new T.SphereGeometry(.5,18,14),lit(0xffffff),0,0,0,b);
  mesh(new T.TorusGeometry(.68,.07,8,28),lit(0xe8364f),0,0,0,b);
  mesh(new T.SphereGeometry(.9,8,8),new T.MeshBasicMaterial({visible:false}),0,0,0,b);
  b.visible=false;newBall(b);balls.push(b)}

function endGame(){clearInterval(timer);left=0;balls.forEach(b=>b.visible=false)}
function startGame(){endGame();score=0;left=30;balls.forEach(b=>{b.visible=true;newBall(b)});
  const show=()=>card('Catch the snowballs: '+left+'s','Score '+score+'. Best '+best+'. Take turns and see who wins!');show();
  timer=setInterval(()=>{left--;if(left>0)return show();endGame();
    if(score>best){best=score;try{localStorage.setItem('snowBest',best)}catch(e){}}
    card('Time! You caught '+score,'Best score: '+best+'. Pass the screen and tap Snowball game to play again.')},1000)}

function setMode(m){mode=m;endGame();
  [['bTree','tree'],['bGift','gift'],['bBall','ball']].forEach(([id,k])=>$(id).setAttribute('aria-pressed',k===m));
  $('colors').hidden=m!=='tree';
  if(m==='tree')card('Decorate the tree','Pick a color, then tap the tree. Take turns hanging baubles.');
  if(m==='gift')card('Open a present','Tap a present. Each one holds a family challenge.');
  if(m==='ball')startGame()}
$('bTree').onclick=()=>setMode('tree');$('bGift').onclick=()=>setMode('gift');$('bBall').onclick=()=>setMode('ball');
$('bMusic').onclick=e=>{playing=!playing;e.target.setAttribute('aria-pressed',playing);clearTimeout(tune);
  if(playing)jingle();else if(ac){ac.close();ac=null}};
let santaBoost=0;
$('bSanta').onclick=()=>{santaBoost=6;[1047,1319,1568,2093].forEach((f,i)=>beep(f,i*.12));card('Ho ho ho!','Santa is swooping over the village. Wave before he flies away!')};

/* camera and taps */
let th=.15,ph=1.27,zoom=1,base=22,vel=0,down=null,pinch=0;
const pts=new Map(),ray=new T.Raycaster(),cv=renderer.domElement;
function resize(){const w=app.clientWidth,h=app.clientHeight;renderer.setSize(w,h);cam.aspect=w/h;
  base=w/h<.8?30:21;cam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);
  down=pts.size===1?{x:e.clientX,y:e.clientY,moved:false}:null;pinch=0});
cv.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;
  const dx=e.clientX-p[0],dy=e.clientY-p[1];pts.set(e.pointerId,[e.clientX,e.clientY]);
  if(pts.size===2){const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom=T.MathUtils.clamp(zoom*pinch/d,.6,1.5);pinch=d;return}
  if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>8)down.moved=true;
  if(down&&down.moved){th-=dx*.006;vel=-dx*.006;ph=T.MathUtils.clamp(ph-dy*.004,.85,1.45)}});
function up(e){pts.delete(e.pointerId);if(e.type==='pointerup'&&down&&!down.moved)tap(e);down=null;pinch=0}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();zoom=T.MathUtils.clamp(zoom+e.deltaY*.001,.6,1.5)},{passive:false});

function tap(e){const r=cv.getBoundingClientRect();
  ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:-(e.clientY-r.top)/r.height*2+1},cam);
  if(mode==='tree'){const h=ray.intersectObjects(foliage)[0];if(!h)return;
    const p=h.point.clone().add(h.face.normal.clone().multiplyScalar(.15));
    mesh(new T.SphereGeometry(.22,16,12),new T.MeshPhongMaterial({color,shininess:90,emissive:color,emissiveIntensity:.3}),p.x,p.y,p.z,tree);
    burst(p,8);beep(880+(hung%8)*80);hung++;
    card(hung+(hung===1?' bauble':' baubles')+' hung',hung<10?'Pass it on to the next decorator.':'What a tree! Your family made this one.')}
  else if(mode==='gift'){const h=ray.intersectObjects(gifts.map(g=>g.g),true)[0];if(!h)return;
    let o=h.object;while(o.parent!==scene)o=o.parent;const g=gifts.find(x=>x.g===o);g.open=3;
    burst(g.g.position.clone().setY(1.3));[523,659,784].forEach((f,i)=>beep(f,i*.09));
    const d=dares[giftNo++%dares.length];card(d[0],d[1])}
  else if(left>0){const h=ray.intersectObjects(balls,true)[0];if(!h)return;
    const b=h.object.parent;burst(b.position,14);newBall(b);score++;beep(700+score*25,0,.15);
    $('card').lastChild.textContent='Score '+score+'. Best '+best+'. Take turns and see who wins!'}}

setMode('tree');
const clock=new T.Clock();let st=0;
(function loop(){requestAnimationFrame(loop);
  const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;
  if(!down){th+=vel;vel*=.92;if(!calm&&mode!=='ball')th+=dt*.04}
  const R=base*zoom;cam.position.set(Math.sin(th)*Math.sin(ph)*R,3+Math.cos(ph)*R,Math.cos(th)*Math.sin(ph)*R);cam.lookAt(0,cam.aspect<.8?1.2:2.2,0);
  for(let i=0;i<N;i++){let y=pos[i*3+1]-dt*(calm?.4:1.4);if(y<0)y=20;pos[i*3+1]=y;pos[i*3]+=Math.sin(t+i)*dt*.2}
  fg.attributes.position.needsUpdate=true;
  if(!calm)bulbs.forEach((b,i)=>b.scale.setScalar(1+.6*Math.max(0,Math.sin(t*3+i*1.7))));
  topStar.scale.setScalar(1+Math.sin(t*2)*.08);
  santaBoost=Math.max(0,santaBoost-dt);st+=dt*(santaBoost?1.3:.3);
  const sr=santaBoost?8:11,sy=(santaBoost?7.5:10)+Math.sin(st*3)*.6;
  sleigh.position.set(Math.cos(st)*sr,sy,Math.sin(st)*sr);sleigh.rotation.y=-st-Math.PI/2;
  if(santaBoost&&Math.random()<.2)burst(sleigh.position,2);
  man.rotation.z=Math.sin(t*1.5)*.04;
  gifts.forEach(g=>{g.open=Math.max(0,g.open-dt);const k=g.open>0?1:0;
    g.lid.position.y+=((.95+k*1.1)-g.lid.position.y)*.12;g.lid.rotation.z+=(k*.6-g.lid.rotation.z)*.12});
  balls.forEach((b,i)=>{if(b.visible){b.position.y+=Math.sin(t*3+i)*dt*.8;b.lookAt(cam.position)}});
  for(let i=bits.length-1;i>=0;i--){const p=bits[i];p.life-=dt;p.v.y-=9*dt;p.m.position.addScaledVector(p.v,dt);p.m.rotation.x+=dt*6;
    if(p.life<=0){scene.remove(p.m);p.m.geometry.dispose();p.m.material.dispose();bits.splice(i,1)}}
  renderer.render(scene,cam)})();
})();
