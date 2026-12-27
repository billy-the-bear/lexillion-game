// Pixel renderer. Art is drawn as vectors once, sampled at one pixel per 2.5 units with hard
// edges, a limited palette and a dark outline, then blitted to a small canvas and scaled up.
const PX=2.5,BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
const DEFS='<defs><linearGradient id="col"><stop offset="0" stop-color="#fff4ea"/><stop offset=".55" stop-color="#d9c2ba"/><stop offset="1" stop-color="#8d6c6c"/></linearGradient></defs>';
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function raster(svg,x,y,w,h,{lit=true,dim=0,line=true,px=PX,flat=false}={}){return new Promise(done=>{const W=Math.ceil(w/px)+2,H=Math.ceil(h/px)+2,im=new Image();
im.onload=()=>{const c=mk(W,H),q=c.getContext('2d',{willReadFrequently:true});q.drawImage(im,1,1,W-2,H-2);const I=q.getImageData(0,0,W,H),D=I.data,A=new Uint8Array(W*H);
for(let i=0;i<W*H;i++){const p=i*4;A[i]=D[p+3]>118?1:0;if(!A[i]){D[p+3]=0;continue}D[p+3]=255;const b=(BAYER[(i%W&3)+((i/W&3)<<2)]-.5)*(flat?0:14);for(let k=0;k<3;k++){let v=D[p+k];if(dim)v=v*(1-dim)+[38,30,66][k]*dim;D[p+k]=Math.max(0,Math.min(255,Math.round((v+b)/22)*22))}}
if(line)for(let i=0;i<W*H;i++)if(!A[i]){const a=i%W;if((a&&A[i-1])||(a<W-1&&A[i+1])||A[i-W]||A[i+W]){const p=i*4;D[p]=20;D[p+1]=12;D[p+2]=32;D[p+3]=255}}
q.putImageData(I,0,0);done({c,x:x/px-1,y:y/px-1})};im.onerror=()=>done(null);
const body=svg.replace(/class="lit"/g,lit?'':'opacity=".1"');im.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${(W-2)*4}" height="${(H-2)*4}" viewBox="${x} ${y} ${(W-2)*px} ${(H-2)*px}">${DEFS}${body}</svg>`)})}
// A dithered ring of light.
function glowSprite(r,rgb,power){const n=Math.ceil(r/PX),c=mk(n*2,n*2),q=c.getContext('2d'),I=q.createImageData(n*2,n*2);for(let y=0;y<n*2;y++)for(let x=0;x<n*2;x++){const d=1-Math.hypot(x-n,y-n)/n;if(d>0&&d*power>BAYER[(x&3)+((y&3)<<2)])I.data.set([...rgb,105],(y*n*2+x)*4)}q.putImageData(I,0,0);return{c,x:-n,y:-n}}
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const BANDS=['#4a2433','#3a2140','#33244f','#26305c','#1d3f66','#1e3a63','#241f57','#3a2260','#5a2452','#8a2f45'].map(hex);
const SKYTOP=5400;// units of painted sky
function skyStrip(){const H=Math.ceil((SKYTOP+700)/PX),c=mk(8,H),q=c.getContext('2d'),I=q.createImageData(8,H);for(let y=0;y<H;y++){const t=Math.max(0,Math.min(1,(H-y-280)/(H-280)))*(BANDS.length-1),i=Math.min(BANDS.length-2,Math.floor(t)),f=t-i;for(let x=0;x<8;x++){const m=Math.floor(f*4+BAYER[(x&3)+((y&3)<<2)])/4,a=BANDS[i],b=BANDS[i+1];for(let k=0;k<3;k++)I.data[(y*8+x)*4+k]=a[k]+(b[k]-a[k])*m;I.data[(y*8+x)*4+3]=255}}q.putImageData(I,0,0);return c}

const S={};let hero={},ready=false;
const cx=k=>k===5?280:k%2?400:160;
async function loadArt(){const jobs=[];const put=(k,p)=>jobs.push(p.then(v=>S[k]=v));
for(let k=0;k<6;k++){const wide=k===5,c=cloud(280,2,wide?700:520,...TINT[k])+(wide?cloud(280,34,520,'#c98a98','#80495f'):cloud(280,26,330,TINT[k][1],shade(TINT[k][1],.78)));
const s=(wide?DECO[5]():DECO[k]())+at(cx(k),0,BUILD[k]())+(wide?FRONT():'')+c;for(const on of[1,0])put('c'+k+on,raster(s,-120,-300,800,440,{lit:!!on,dim:on?0:.5}))}
LAND.forEach(([,,,a],i)=>put('l'+i,raster(cloud(0,2,170,'#b9b0d2','#7a7299')+at(0,2,a),-110,-122,220,200)));
AIR.forEach((a,i)=>put('a'+i,raster(at(0,0,a[3],a[4]),-110,-80,220,170)));
for(let i=0;i<4;i++){put('f'+i,raster(cloud(0,0,130+i*46,'#6f668e','#524a72'),-170,-50,340,150,{line:false}));put('n'+i,raster(cloud(0,0,150+i*50,'#d8d0e6','#a79fc0'),-180,-50,360,150,{line:false}))}
put('moon',raster(MOON,-80,-80,160,160));put('planet',raster(PLANET,-60,-50,120,100));put('city',raster(CITY(),0,-200,936,340,{line:false,dim:.12}));
put('beacon',raster(`<g transform="scale(3.200) translate(-12,-12)" fill="#ffe28a">${TEMPLE}</g>`,-45,-45,90,90));put('puff',raster('<path d="M-46 14a13 13 0 0 1 8-20a18 18 0 0 1 31-4a20 20 0 0 1 34 3a13 13 0 0 1 17 17q-4 8-16 8h-62q-9 0-12-4z" fill="#e6def0"/><path d="M-44 14q30 6 86-2q-4 7-14 6h-62q-7 0-10-4z" fill="#a79fc0"/>',-60,-26,120,56));
S.sky=skyStrip();S.glow=glowSprite(260,[255,196,92],.62);S.big=glowSprite(520,[255,196,92],.6);S.halo=glowSprite(90,[255,226,138],.75);await Promise.all(jobs);await dressHero();ready=true}
const POSE={stand:'',crouch:'scale(1.14,.76)',fly:'scale(.9,1.12)'};
async function dressHero(){const a=art(me),h={};for(const p in POSE){let b=a.body;if(p==='fly')b=b.replace('data-leg="a"','transform="rotate(38 -3 -32)"').replace('data-leg="b"','transform="rotate(-18 3 -32)"');h[p]=await raster(`<g transform="${POSE[p]}">${b}</g>`,-60,-130,120,140,{flat:true})}
h.head=(await raster(a.headArt,-17,-108,40,40,{px:2,line:false,flat:true}))?.c.toDataURL();h.full=h.stand?.c.toDataURL();hero=h;const m=document.getElementById('me');if(m&&h.head)m.innerHTML=`<img src="${h.head}" alt="">`}

// Fixed scatter for stars and clouds.
const STARS=Array.from({length:240},()=>({x:rnd()*700,y:rnd()*1000,p:rnd()*6,s:rnd()<.12})),FAR=Array.from({length:44},(_,i)=>({x:-500+rnd()*1560,y:200-i*64,k:i%4,v:2+rnd()*4})),NEAR=Array.from({length:12},(_,i)=>({x:i%2?-250-rnd()*160:790+rnd()*160,y:-260-i*390,k:i%4}));
const view={W:0,H:0,s:1,cam:0,from:0,to:0,t0:0,ms:0,mode:'home',hop:0,face:1,pose:'stand',lines:false,shown:0};
const Y=n=>-n*.45,X=n=>280+120*Math.cos(Math.PI*n/GAP);
function size(){const c=$('scene'),b=c.parentElement,w=b.clientWidth,h=b.clientHeight,d=window.devicePixelRatio||1,k=Math.max(1,Math.floor(Math.min(h/132,w/222)*d+.01)),s=k/d;view.s=s;view.W=Math.ceil(w/s);view.H=Math.ceil(h/s);if(c.width!==view.W||c.height!==view.H){c.width=view.W;c.height=view.H}c.style.width=view.W*s+'px';c.style.height=view.H*s+'px'}
const target=()=>view.mode==='home'?-Y(SUMMIT)+view.H*PX*.88:view.H*PX*.76-Y(view.shown);
function pan(ms){view.from=view.cam;view.t0=performance.now();view.ms=calm?0:ms}
function paint(now){const{W,H}=view,q=$('scene').getContext('2d');if(!W||!S.sky)return;const T=calm?0:now/1000;q.imageSmoothingEnabled=false;
const k=view.ms?Math.min(1,(now-view.t0)/view.ms):1,e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,to=target();view.cam=k<1?view.from+(to-view.from)*e:to;if(k>=1)view.ms=0;
const ox=W/2-280/PX,cam=view.cam/PX,put=(s,x,y,f=1)=>{if(!s)return;const a=Math.round(ox+x/PX+s.x),b=Math.round(cam*f+y/PX+s.y);if(b>H||b+s.c.height<0||a>W||a+s.c.width<0)return;q.drawImage(s.c,a,b)};
const top=Math.round(cam-SKYTOP/PX);for(let x=0;x<W;x+=8)q.drawImage(S.sky,x,top);
const high=Math.max(0,Math.min(1,view.cam/3200));for(const s of STARS){if(s.y/1000>.25+high)continue;const y=((s.y+cam*.12)%1000+1000)%1000*.5,x=s.x*W/700;if(y>H)continue;const on=Math.sin(T*2+s.p)>-.55;q.fillStyle=on?'#fff':'#8d85b8';q.fillRect(x|0,y|0,1,1);if(s.s&&on){q.fillStyle='#b9c8ff';q.fillRect((x|0)-1,y|0,3,1);q.fillRect(x|0,(y|0)-1,1,3)}}
put(S.moon,560,-820,.28);put(S.planet,20,-1330,.34);
for(const c of FAR){const span=1700,x=((c.x+T*c.v+600)%span+span)%span-600;put(S['f'+c.k],x,c.y,.5)}
if(S.city){const w=(S.city.c.width-2)*PX;for(let i=-2;i<3;i++)put(S.city,280-w/2+i*w,150,.96)}
if(!ready)return;
const home=view.mode==='home',lvl=home?5:Math.min(5,Math.floor(view.shown/GAP+1e-6));
LAND.forEach(([n,x],i)=>put(S['l'+i],x,Y(n)+Math.sin(T*1.1+i*2)*4));
for(let i=0;i<6;i++){const y=Y(i*GAP);if(i<=lvl)put(i===5?S.big:S.glow,cx(i),y-90);put(S['c'+i+(i<=lvl?1:0)],0,y)}
AIR.forEach((a,i)=>{const span=W*PX+400,x=((a[1]+T*a[2]+span/2-80)%span+span)%span-span/2+280;put(S['a'+i],x,Y(a[0])+Math.sin(T*1.6+i)*6)});
if(!home){const hx=X(view.shown),hy=Y(view.shown)-view.hop;if(view.shown<8300){const bx=280+Math.min(W*PX/2-54,300),by=(34*PX)-view.cam;put(S.halo,bx,by);put(S.beacon,bx,by)}
if(view.lines){q.fillStyle='#fff';const a=Math.round(ox+hx/PX),b=Math.round(cam+hy/PX);for(const[x,y,l]of[[-10,6,34],[-4,12,50],[3,8,40],[9,4,28]])for(let j=0;j<l;j+=j>l/2?5:3)q.fillRect(a+x,b+y+j,1,j>l/2?2:3)}
else put(S.puff,hx,hy+Math.round(Math.sin(T*2))*2);
const s=hero[view.pose]||hero.stand;if(s){const a=Math.round(ox+hx/PX),b=Math.round(cam+hy/PX);q.save();q.translate(a,b);if(view.face<0)q.scale(-1,1);q.drawImage(s.c,Math.round(s.x),Math.round(s.y));q.restore()}
tag($('plus'),hx,hy-142)}
for(const c of NEAR)put(S['n'+c.k],c.x,c.y*1.12,1.12);
LAND.forEach(([n,x],i)=>tag($('t'+i),x,Y(n)+22))}
function tag(el,x,y){if(!el)return;const s=view.s;let a=(view.W/2+(x-280)/PX)*s,b=(view.cam+y)/PX*s,off=b<-40||b>view.H*s+20;el.style.visibility=off?'hidden':'visible';if(!off&&el.id!=='plus'&&g){const h=(el._w||(el._w=el.offsetWidth))/2;a=Math.max(48+h,Math.min(view.W*s-h-4,a))}if(!off)el.style.transform=`translate(${Math.round(a)}px,${Math.round(b)}px) translateX(-50%)`}
let last=0;function loop(now){const busy=view.ms||view.lines||view.pose!=='stand';if(!document.hidden&&(busy||now-last>(calm?500:66))){last=now;paint(now)}requestAnimationFrame(loop)}
