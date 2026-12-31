// The scroll film: a four-storey model comes apart into four drawings, gets selected, plotted and bound into one PDF.
// Every position is a pure function of p, the scroll position as given by data-shot on the sections.
import * as T from 'three';
import {RoomEnvironment} from './RoomEnvironment.js';
import {RoundedBoxGeometry} from './RoundedBoxGeometry.js';
const cv=document.getElementById('film'),secs=[...document.querySelectorAll('[data-shot]')],still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k,ss=x=>{x=cl(x);return x*x*x*(x*(6*x-15)+10)},seg=(p,a,b)=>cl((p-a)/(b-a)),out=x=>1-(1-cl(x))**3,back=x=>{x=cl(x);return 1+2.4*(x-1)**3+1.4*(x-1)**2};
const R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio,innerWidth<700?1.6:1.8));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.12;
const S=new T.Scene(),BG=0x0f0d0c;S.background=new T.Color(BG);S.fog=new T.Fog(BG,17,34);
const pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.22;
const C=new T.PerspectiveCamera(32,1,.1,60);
const key=new T.SpotLight(0xffcf9c,330,30,.62,.75,2);key.castShadow=true;key.shadow.mapSize.set(innerWidth<700?1024:2048,innerWidth<700?1024:2048);key.shadow.bias=-.0004;key.shadow.normalBias=.02;key.shadow.radius=5;S.add(key,key.target);
const rim=new T.DirectionalLight(0x9db4e8,.38);S.add(rim,rim.target);
const mat=(c,r=.6,m=0,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const box=(w,h,d,m,r=0)=>{const o=new T.Mesh(r?new RoundedBoxGeometry(w,h,d,4,r):new T.BoxGeometry(w,h,d),m);o.castShadow=o.receiveShadow=true;return o};
// desk: dark walnut
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const wood=canvas(1024,1024,(g,w,h)=>{g.fillStyle='#3a2519';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){const y=rnd()*h,a=rnd()*.16;g.strokeStyle=rnd()>.5?`rgba(12,6,3,${a})`:`rgba(150,96,58,${a*.55})`;g.lineWidth=.5+rnd()*2.6;g.beginPath();g.moveTo(0,y);const k=rnd()*14-7;g.bezierCurveTo(w*.3,y+k,w*.7,y-k,w,y);g.stroke()}for(let x=0;x<4;x++){g.fillStyle='rgba(0,0,0,.45)';g.fillRect(0,x*256,w,2)}});
wood.wrapS=wood.wrapT=T.RepeatWrapping;wood.repeat.set(5,5);
const desk=new T.Mesh(new T.PlaneGeometry(60,60),mat(0xffffff,.52,.05,{map:wood}));desk.rotation.x=-Math.PI/2;desk.receiveShadow=true;S.add(desk);
// four storeys of one narrow house: walls as [x0,y0,x1,y1] in a 0..1 by 0..2 plot, gaps are doors
const OUT=[[0,0,.34,0],[.62,0,1,0],[1,0,1,2],[1,2,0,2],[0,2,0,0]],FULL=[[0,0,1,0],[1,0,1,2],[1,2,0,2],[0,2,0,0]];
const FL=[[...OUT,[0,.62,.42,.62],[.66,.62,1,.62],[.55,.62,.55,.72],[.55,.92,.55,1.2],[0,1.2,.3,1.2],[.5,1.2,1,1.2],[.6,1.2,.6,1.5],[.6,1.7,.6,2]],
[...FULL,[0,.7,.36,.7],[.56,.7,1,.7],[.5,0,.5,.45],[.55,.7,.55,1.15],[0,1.25,.4,1.25],[.62,1.25,1,1.25],[.48,1.25,.48,1.55],[.48,1.75,.48,2]],
[...FULL,[0,.55,.55,.55],[.78,.55,1,.55],[.6,.55,.6,1],[0,1.05,.22,1.05],[.42,1.05,.6,1.05],[.6,1.35,1,1.35],[.6,1.35,.6,1.62],[0,1.5,.35,1.5]],
[...FULL,[0,.8,.5,.8],[.72,.8,1,.8],[.56,.8,.56,1.25],[0,1.25,.56,1.25],[.3,0,.3,.5]]];
const PW=2.1,PH=2.97,HW=1.12,HH=2.24,X0=-4.05,DX=2.7,PX=-10.6;                         // sheet, house, row on the desk, plotter
const plan=(W,i,wm=1)=>canvas(768,1086,(g,w,h)=>{const u=w/PW;g.fillStyle='#f4f1ea';g.fillRect(0,0,w,h);g.strokeStyle='#22314f';g.lineWidth=3;g.strokeRect(26,26,w-52,h-52);g.strokeRect(26,h-96,w-52,70);g.font='700 30px Arial';g.fillStyle='#22314f';g.fillText('BAKER PLOT',48,h-51);g.textAlign='right';g.fillText('A-0'+(i+1),w-48,h-51);
 const X=x=>w/2+(x-.5)*HW*u,Y=y=>h/2-22+(y-1)*HH/2*u;g.strokeStyle='#d0503a';g.lineWidth=2;for(const s of[-1,1]){const x=w/2+s*(HW/2*u+44);g.beginPath();g.moveTo(x,Y(0));g.lineTo(x,Y(2));for(const y of[0,.6,1.2,2]){g.moveTo(x-9,Y(y)+9);g.lineTo(x+9,Y(y)-9)}g.stroke()}
 g.strokeStyle='#7c8aa8';g.lineWidth=2.5;for(let k=0;k<9;k++){g.beginPath();g.moveTo(X(.62),Y(.76+k*.05));g.lineTo(X(.96),Y(.76+k*.05));g.stroke()}g.strokeRect(X(.08),Y(1.62),.32*HW*u,.24*HW*u);g.strokeRect(X(.68),Y(1.62),.24*HW*u,.26*HW*u);g.beginPath();g.arc(X(.24),Y(.3),30,0,7);g.stroke();
 g.strokeStyle='#14203a';g.lineCap='square';g.lineWidth=11;for(const[a,b,c,d]of W){g.beginPath();g.moveTo(X(a),Y(b));g.lineTo(X(c),Y(d));g.stroke()}});
const plaster=mat(0xf3ece1,.82),WH=.62,floors=FL.map((W,i)=>{const G=new T.Group(),t=plan(W,i),sh=new T.Mesh(new T.BoxGeometry(PW,.014,PH),[0,0,1,0,0,0].map(k=>k?mat(0xffffff,.88,0,{map:t}):mat(0xe9e4da,.9)));sh.castShadow=sh.receiveShadow=true;const w=new T.Group();
 for(const[a,b,c,d]of W){const L=Math.hypot((c-a)*HW,(d-b)*HH/2)+.05,o=box(a===c?.05:L,WH,a===c?L:.05,plaster);o.position.set(((a+c)/2-.5)*HW,WH/2,((b+d)/2-1)*HH/2-.06);w.add(o)}
 for(let k=0;k<7;k++){const o=box(.34*HW,.07*(k+1),.056,plaster);o.position.set((.79-.5)*HW,.035*(k+1),(.78+k*.05-1)*HH/2-.06);w.add(o)}
 G.add(sh,w);G.w=w;S.add(G);return G});
// selection windows
const glow=new T.MeshBasicMaterial({color:0xff7a1a,toneMapped:false}),frame=()=>{const G=new T.Group(),w=PW+.2,h=PH+.2,t=.035;for(const[a,b,x,z]of[[w,t,0,-h/2],[w,t,0,h/2],[t,h,-w/2,0],[t,h,w/2,0]]){const o=new T.Mesh(new T.BoxGeometry(a,t,b),glow);o.position.set(x,0,z);G.add(o)}for(const x of[-1,1])for(const z of[-1,1]){const o=new T.Mesh(new T.BoxGeometry(.13,.07,.13),glow);o.position.set(x*w/2,0,z*h/2);G.add(o)}const f=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:0xff7a1a,transparent:true,opacity:.13,depthWrite:false}));f.rotation.x=-Math.PI/2;G.add(f);S.add(G);return G},frames=FL.map(frame);
// the plotter
const pl=new T.Group();pl.position.x=PX;S.add(pl);const gr=mat(0x23262d,.42,.35),dk=mat(0x101216,.5,.3),or=mat(0xff7a1a,.45),lt=mat(0xd9dce2,.38,.1);
{const add=(o,x,y,z)=>{o.position.set(x,y,z);pl.add(o);return o};add(box(3.7,.62,1.35,gr,.12),0,1.92,-.1);add(box(3.2,.5,1.15,lt,.1),0,1.45,-.12);add(box(3.72,.05,1.0,or),0,1.70,-.02);add(box(2.5,.07,.12,dk),0,1.36,.48);for(const s of[-1,1]){add(box(.42,1.5,1.25,gr,.12),s*1.72,1.18,-.1);add(box(.3,.95,.3,dk),s*1.72,.48,-.1);add(box(.36,.1,1.7,dk,.04),s*1.72,.05,0)}add(box(2.4,.06,.5,dk),0,2.25,-.45);
 const roll=new T.Mesh(new T.CylinderGeometry(.09,.09,3.0,24),mat(0x8d939e,.25,.9));roll.rotation.z=Math.PI/2;roll.castShadow=true;add(roll,0,1.2,.42);pl.roll=roll;
 const sc=new T.Mesh(new T.PlaneGeometry(.62,.32),new T.MeshBasicMaterial({toneMapped:false,map:canvas(310,160,(g,w,h)=>{g.fillStyle='#0b1c42';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='900 92px Arial';g.textAlign='center';g.fillText('BP',w/2,112)})}));sc.rotation.x=-.25;add(sc,1.15,2.0,.60)}
const tray=box(2.5,.05,3.2,dk);tray.position.set(PX,.03,2.6);S.add(tray);
const outs=FL.map((W,i)=>{const o=new T.Mesh(floors[i].children[0].geometry,floors[i].children[0].material);o.castShadow=o.receiveShadow=true;S.add(o);return o});
// the bound file
const cover=new T.Mesh(new T.BoxGeometry(PW+.1,.03,PH+.1),[0,0,1,0,0,0].map(k=>k?mat(0xffffff,.55,0,{map:canvas(768,1086,(g,w,h)=>{g.fillStyle='#ff7a1a';g.fillRect(0,0,w,h);g.fillStyle='#1b0d02';g.font='900 270px Arial';g.textAlign='center';g.fillText('PDF',w/2,h*.52);g.fillRect(w*.2,h*.6,w*.6,10);g.font='700 62px Arial';g.fillText('A-01 … A-04',w/2,h*.7)})}):mat(0xe0620c,.6)));cover.castShadow=true;S.add(cover);
// dust in the lamp light
const DN=140,dp=new Float32Array(DN*3);for(let i=0;i<DN;i++)dp.set([mix(-15,6,rnd()),rnd()*5,mix(-4,6,rnd())],i*3);const dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dp,3));const dust=new T.Points(dg,new T.PointsMaterial({color:0xffcf9a,size:.022,transparent:true,opacity:.55,depthWrite:false}));S.add(dust);
// camera stations: p, position, look-at
const V=(x,y,z)=>new T.Vector3(x,y,z),ST=[[0,V(5.6,4.7,8.2),V(0,1.75,0)],[2,V(-1.2,10.6,11.8),V(-.2,0,.2)],[4,V(PX+5.0,3.9,8.2),V(PX+.1,1.15,.7)],[5,V(PX+1.2,3.2,9.6),V(PX,1.5,2.6)]];
const xi=i=>X0+DX*i,q=V(),l=V();let W=0,H=0,p=0,want=0;
function pose(p,t){
 let n=0;while(n<ST.length-2&&p>=ST[n+1][0])n++;const A=ST[n],B=ST[n+1],k=ss((p-A[0])/(B[0]-A[0]));q.lerpVectors(A[1],B[1],k);l.lerpVectors(A[2],B[2],k);
 const wide=W/H,far=wide<1?mix(1.62,1.25,cl((wide-.45)/.55)):wide<1.5?1.12:1;q.sub(l).multiplyScalar(far*(wide<1?mix(1.22,1,cl(p)):1)).add(l);q.y+=Math.sin(Math.PI*k)*.7;q.x+=Math.sin(t*.35)*.05;q.y+=Math.sin(t*.5)*.03;C.position.copy(q);C.lookAt(l);
 key.position.set(l.x-3.6,l.y+8.2,l.z+3.4);key.target.position.set(l.x,0,l.z);rim.position.set(l.x+6,5,l.z-7);rim.target.position.copy(l);
 const op=seg(p,0,.16),fly=i=>ss(seg(p,.16+.05*(3-i),.62+.05*(3-i)));
 floors.forEach((G,i)=>{const e=fly(i),bob=Math.sin(t*.8+i)*.015*(1-e),hop=Math.sin(Math.PI*e),y0=.03+i*(.70+.26*op)+bob;                       // model -> drawings on the desk
  let x=xi(i)*e,y=mix(y0,.012,e)+hop*(.7+.25*i),z=0,rx=0,rz=-hop*.22*Math.sign(xi(i)),s=1;
  const g=ss(seg(p,3.18+.07*i,3.58+.07*i));if(g>0){x=mix(x,PX,g);y=mix(y,2.36,g)+Math.sin(Math.PI*g)*1.9;z=mix(0,-.45,g);rx=-1.45*g**2;s=mix(1,.96,g);const d=seg(p,3.58+.07*i,3.70+.07*i);y-=d*2.0;G.visible=d<.98}else G.visible=true;
  G.position.set(x,y,z);G.rotation.set(rx,0,rz);G.scale.setScalar(s);const f=1-ss(seg(p,.30+.05*(3-i),.66+.05*(3-i)));G.w.scale.y=Math.max(.001,f);G.w.visible=f>.012});
 frames.forEach((F,i)=>{const d=back(seg(p,1.25+.12*i,1.62+.12*i));F.visible=p>1.25+.12*i&&p<3.17+.07*i;F.position.set(xi(i),mix(3.4,.05,d),0);const s=mix(1.5,1,d);F.scale.set(s,1,s)});
 const up=ss(seg(p,4.42,4.92));outs.forEach((o,i)=>{const e=out(seg(p,3.74+.075*i,3.98+.075*i));o.visible=e>.01;const z=mix(-.55,2.6,e),y=mix(1.33,.07+.02*i,ss((e-.45)/.55)),tl=.95*Math.sin(Math.PI*cl((e-.15)/.85))*(1-e)*.7;   // out of the slot, onto the pile
  o.position.set(PX+(rn[i]*.09)*(1-up),mix(y,1.62,up),mix(z,2.9-.035*(3-i)-.0,up));o.rotation.set(mix(tl,Math.PI/2-.10,up),mix(rn[i]*.10*e,0,up),0)});
 const cv_=ss(seg(p,4.62,5.0));cover.visible=cv_>.01;cover.position.set(PX,mix(4.6,1.62,cv_),mix(4.6,2.96,cv_));cover.rotation.set(Math.PI/2-.10+(1-cv_)*1.5,0,0);
 pl.roll.rotation.x=p*22;dust.position.y=Math.sin(t*.12)*.3;dust.rotation.y=Math.sin(t*.05)*.02}
const rn=[.6,-.8,.35,-.2];
function size(){W=cv.clientWidth;H=cv.clientHeight;R.setSize(W,H,false);C.aspect=W/H;const a=W/H;if(a<1)C.setViewOffset(W,H,0,H*.25,W,H);else C.setViewOffset(W,H,W*.17,0,W,H);C.updateProjectionMatrix();read();if(still)p=want}   // text sits on the right on a computer, below on a phone
function read(){const c=scrollY+H/2;let v=0;for(let i=0;i<secs.length;i++){const s=secs[i],m=i===secs.length-1,a=s.offsetTop+(m?s.offsetHeight-H/2:Math.min(s.offsetHeight/2,H/2+(i?s.offsetHeight/2-H/2:0))),P=+s.dataset.shot,n=secs[i+1];if(!n){if(c>=a)v=P;break}const nm=i+1===secs.length-1,b=n.offsetTop+(nm?n.offsetHeight-H/2:n.offsetHeight/2);if(c>=a)v=P+(+n.dataset.shot-P)*cl((c-a)/(b-a))}want=v}
let last=0,vis=true;const wrap=document.getElementById('shots'),io=new IntersectionObserver(e=>{vis=e.some(x=>x.isIntersecting)});io.observe(wrap);
function step(t){requestAnimationFrame(step);if(!vis||document.hidden)return;const d=Math.min(.05,(t-last)/1000);last=t;p+=(want-p)*(still?1:1-Math.exp(-d*7));if(Math.abs(want-p)<.0004)p=want;pose(p,still?0:t/1000);R.render(S,C)}
addEventListener('resize',size);addEventListener('scroll',read,{passive:true});size();p=want;pose(p,0);R.compile(S,C);document.documentElement.classList.add('live');requestAnimationFrame(step);
window.__film=v=>{want=p=v;pose(v,0);R.render(S,C)};
