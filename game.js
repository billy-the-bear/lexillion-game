const SITE='';// Set this to the live address and it is added to every shared result.
const NAME='Lexillion',TIERS=['Out of time','Obvious','Familiar','Uncommon','Rare','Deep cut','The best answer'],LEAP=[0,100,500,1200,2200,3200,5000],LEN=30;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,' and ').replace(/['’.]/g,'').replace(/[^a-z0-9]+/g,' ').replace(/\b(vs|versus)\b/g,'v').trim().replace(/^(the|a|an) /,'').replace(/ (amendment|court)$/,'');
for(const p of PROMPTS){p.all=[];p.map=new Map();p.a.forEach((s,i)=>s.split(';').forEach(e=>{const al=e.split('|'),o={n:al[0],t:al[0]===p.best?6:i+1};p.all.push(o);if(p.last)al.push(al[0].split(' ').pop());al.forEach(x=>{const k=norm(x);if(!p.map.has(k))p.map.set(k,o)})}))}
const dist=(a,b)=>{const d=[];for(let i=0;i<=a.length;i++){d[i]=[i];for(let j=1;j<=b.length;j++)d[i][j]=!i?j:Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]!==b[j-1]),i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]?d[i-2][j-2]+1:99)}return d[a.length][b.length]};
// Like Krillion, a guess a letter or two off any accepted answer or alias is corrected to it. Ties go to the more common answer.
function find(p,s){const k=norm(s);if(!k)return null;if(p.map.has(k))return p.map.get(k);const lim=k.length>13?3:k.length>7?2:k.length>3?1:0;let best=lim+1,hit=null;if(!lim)return null;for(const[a,o]of p.map){if(a.length<4||Math.abs(a.length-k.length)>lim||(k.length<6&&a[0]!==k[0]))continue;const d=dist(k,a);if(d<best||(d===best&&hit&&o.t<hit.t)){best=d;hit=o}}return hit}
const exact=(p,s)=>p.map.has(norm(s));
const today=()=>{const n=new Date();return Math.round(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/864e5)},byId=id=>PROMPTS.find(p=>p.id===id);
function shuffle(a,seed){a=[...a];for(let i=a.length-1;i>0;i--){seed=(Math.imul(seed^seed>>>15,2246822519)+i*7919)>>>0;const j=seed%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
let day=today();
// One set a day, the same for everyone. All prompts are used once per cycle. Each half of the
// list is shuffled on its own, so a prompt never comes back within a few days.
const EPOCH=Math.round(Date.UTC(2026,11,27)/864e5),number=()=>day-EPOCH+1;
const cycle=c=>{const ids=PROMPTS.map(p=>p.id),m=ids.length>>1,k=Math.imul(c+11,2654435761)>>>0;return[...shuffle(ids.slice(0,m),k),...shuffle(ids.slice(m),k^40503)]};
const daily=(d=day)=>{const n=PROMPTS.length,out=[];for(let i=0;i<7;i++){const at=(d-EPOCH)*7+i,c=Math.floor(at/n);out.push(cycle(c)[at-c*n])}return out};
let g=null,timer=0,level=-1,job=0;
const sum=(k=1e9)=>g?g.log.slice(0,k).reduce((n,l)=>n+LEAP[l.t],0):0,pos=()=>Math.min(SUMMIT,sum()),stage=()=>STAGES[Math.floor(pos()/GAP)],won=()=>sum()>=SUMMIT;

// Top screen: court name, distance, progress bar.
function hud(){const n=g?Math.min(5,Math.floor(view.shown/GAP+1e-6)):5;view.mode=g?'play':'home';
$('meta').textContent=!g?'Rarer answers leap higher':view.shown>=SUMMIT?'You made it to the top':`Supreme Court: ${ft(SUMMIT-view.shown)} to go`;$('meta').className=g?'goalline':'';
if(n!==level||!g){level=n;$('stage').textContent=g?STAGES[n]:NAME}
const b=$('bar');b.hidden=!g;const h=b.clientHeight,at=n=>17+(h-34)*n/SUMMIT;if(!g)return;b.querySelector('.fill').style.height=at(view.shown)-17+'px';$('me').style.bottom=at(view.shown)+'px';b.querySelectorAll('.stop').forEach((e,k)=>{e.style.bottom=at(k*GAP)+'px';e.classList.toggle('on',view.shown>=k*GAP);e.classList.toggle('now',k===level)})}
$('bar').innerHTML='<div class="rail"></div><div class="fill"></div>'+STAGES.map((t,k)=>`<div class="stop${k===5?' goal':''}">${k===5?`<svg width="18" height="18" viewBox="0 0 24 24" fill="#1a0d10" shape-rendering="crispEdges">${TEMPLE}</svg>`:''}<span>${t}</span></div>`).join('')+'<div id="me"></div>';
$('tags').innerHTML=LAND.map((l,i)=>`<span id="t${i}">${l[2]}</span>`).join('')+'<b id="plus"></b>';
const ro=new ResizeObserver(()=>{size();hud();paint(performance.now())});ro.observe($('view'));
const vv=window.visualViewport;vv?.addEventListener('resize',()=>{$('app').style.setProperty('--vh',vv.height+'px');scrollTo(0,0)});
function leap(gain){const id=++job,from=view.shown,to=pos(),d=Math.abs(to-from),t0=performance.now(),ms=calm||!d?0:900+Math.sqrt(d)*32,up=to>from;$('plus').textContent=gain?'+'+ft(gain):'';
if(!ms){view.shown=to;hud();return}
view.face=X(to)<X(from)-1?-1:1;view.pose='crouch';
const go=t=>{if(id!==job)return;const k=Math.max(0,Math.min(1,(t-t0-(up?170:0))/ms)),e=1-Math.pow(1-k,3);if(k>0){view.pose=up?(k<.9?'fly':'stand'):'stand';view.lines=up&&k<.72}view.shown=k<1?from+(to-from)*e:to;view.hop=up?Math.sin(Math.PI*k)*46:0;hud();if(k<1)requestAnimationFrame(go);else{view.pose='crouch';view.lines=false;view.hop=0;setTimeout(()=>{if(id===job)view.pose='stand'},130)}};requestAnimationFrame(go)}
function rest(){job++;view.pose='stand';view.lines=false;view.hop=0;view.face=1;$('plus').textContent=''}

// Typewriter. Sounds are made in the browser, so there are no audio files.
let ac=null,loud=store.get('sound')!==false;
function noise(at,len,freq,q,vol){const n=ac.createBufferSource(),b=ac.createBuffer(1,Math.ceil(ac.sampleRate*len),ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,4);n.buffer=b;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=freq;f.Q.value=q;const v=ac.createGain();v.gain.value=vol;n.connect(f).connect(v).connect(ac.destination);n.start(at)}
function tone(at,len,freq,vol,type='sine'){const o=ac.createOscillator(),v=ac.createGain();o.type=type;o.frequency.value=freq;v.gain.setValueAtTime(vol,at);v.gain.exponentialRampToValueAtTime(.0001,at+len);o.connect(v).connect(ac.destination);o.start(at);o.stop(at+len)}
function sound(kind){if(!loud)return;try{ac??=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const t=ac.currentTime+.002,j=.88+Math.random()*.24;
if(kind==='key'){noise(t,.035,3200*j,1.1,.75);noise(t+.012,.06,1150*j,1.6,.6);tone(t+.01,.05,170*j,.22,'triangle')}
else if(kind==='space'){noise(t,.07,620*j,1.2,.75);tone(t,.07,115*j,.25,'triangle')}
else if(kind==='back'){noise(t,.04,1900*j,2,.4)}
else if(kind==='bell'){tone(t,.9,2350,.13);tone(t,.6,4720,.05)}
else{for(let i=0;i<9;i++)noise(t+i*.03,.025,2300+i*90,3,.35);noise(t+.29,.09,700,1,.9);tone(t+.29,.09,95,.3,'triangle')}}catch{}}
const showMute=()=>{$('mute').innerHTML=`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" stroke-linejoin="round"/>${loud?'<path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12"/>':'<path d="M17 9.500l5 5M22 9.500l-5 5"/>'}</svg>`;$('mute').ariaLabel=$('mute').title=loud?'Turn typewriter sound off':'Turn typewriter sound on'};showMute();
$('mute').onclick=()=>{loud=!loud;store.set('sound',loud);showMute();sound('key');$('answer')?.focus({preventScroll:true})};
const ROWS=['qwertyuiop','asdfghjkl','zxcvbnm'],WRAP=22,CH=9;
const MACHINE=`<div id="top"><div id="arm"></div><div id="carriage"><div id="sheet"><pre id="ink"></pre></div><div id="roller"></div></div><div id="guide"></div></div><div id="machine" aria-hidden="true">${ROWS.map((r,i)=>`<div class="keys">${[...r].map(c=>`<button type="button" tabindex="-1" data-k="${c}">${c.toUpperCase()}</button>`).join('')}${i===2?'<button type="button" tabindex="-1" class="w" data-k="back">Back</button>':''}</div>`).join('')}<div class="keys"><button type="button" tabindex="-1" class="sp" data-k=" "></button><button type="button" tabindex="-1" class="w" data-k="enter">Return</button></div></div>`;
function machine(inp){let old='';const ink=$('ink'),car=$('carriage'),touch=matchMedia('(pointer:coarse)').matches;if(touch)inp.setAttribute('inputmode','none');
const cw=()=>{const p=document.createElement('span');p.textContent='0'.repeat(20);ink.append(p);const w=p.getBoundingClientRect().width/20;p.remove();return w||CH};
const press=k=>{const b=$('machine').querySelector(`[data-k="${CSS.escape(k)}"]`);if(!b)return;b.classList.add('dn');setTimeout(()=>b.classList.remove('dn'),95)};
const draw=ret=>{const v=inp.value,L=[];for(let i=0;i<v.length||!i;i+=WRAP)L.push(v.slice(i,i+WRAP));const w=cw();ink.textContent=L.join('\n');car.classList.toggle('ret',!!ret);car.style.transform=`translateX(${-L[L.length-1].length*w}px)`};
const strike=k=>{if(calm)return;const col=Math.max(0,...ROWS.map(r=>r.indexOf(k))),a=(col-4.5)*15||6;$('arm').animate([{transform:`rotate(${a}deg)`,opacity:1},{transform:'rotate(0deg)',opacity:1,offset:.4},{transform:`rotate(${a}deg)`,opacity:0}],{duration:125,easing:'ease-out'});$('top').animate([{transform:'none'},{transform:'translateY(2px)'},{transform:'none'}],{duration:90})};
const change=()=>{const v=inp.value,n=v.length;if(n>old.length){const c=v[n-1].toLowerCase();press(c);sound(c===' '?'space':'key');if(c!==' ')strike(c);const at=n%WRAP;if(at===WRAP-4)sound('bell');if(n>1&&at===1)sound('return');draw(at===1&&n>1)}else if(n<old.length){press('back');sound('back');draw()}old=v};
inp.maxLength=66;inp.oninput=change;draw();
inp.addEventListener('keydown',e=>{if(e.key==='Enter')press('enter')});
$('machine').onpointerdown=e=>{const b=e.target.closest('[data-k]');if(!b)return;e.preventDefault();const k=b.dataset.k;if(k==='enter'){press(k);$('f').requestSubmit();return}inp.value=k==='back'?inp.value.slice(0,-1):(inp.value+k).slice(0,66);change()};
$('machine').onclick=e=>e.preventDefault();
return{clear(){inp.value='';old='';draw(true)},
// Cross out what was typed, then retype the corrected answer.
fix(name,done){if(calm)return done();inp.disabled=true;let i=0;const step=Math.min(38,650/name.length);sound('back');ink.classList.add('x');draw();setTimeout(()=>{ink.classList.remove('x');inp.value='';draw(true);const id=setInterval(()=>{if(!inp.isConnected)return clearInterval(id);inp.value=name.slice(0,++i);const c=name[i-1].toLowerCase();press(c);if(i%2)sound('key');strike(c);draw();if(i>=name.length){clearInterval(id);setTimeout(done,300)}},step)},420)}}}


function dress(){clearInterval(timer);$('app').classList.add('dress');$('dress').innerHTML=`<div id="look"><img alt="Your lawyer"></div><div id="opts"><h2 tabindex="-1">Customize your lawyer</h2>${Object.entries(CHOICES).map(([k,[t,o]])=>`<fieldset><legend>${t}</legend><div class="pick">${o.map((v,i)=>v[0]==='#'?`<button class="sw" style="background:${v}" data-c="${k}" data-v="${i}" aria-label="${t} ${i+1}"></button>`:`<button data-c="${k}" data-v="${i}">${v}</button>`).join('')}</div></fieldset>`).join('')}<div class="row left"><button id="done">Save and go back</button><button class="alt" id="mix">Surprise me</button></div></div>`;
const show=async()=>{for(const b of $('dress').querySelectorAll('[data-c]'))b.setAttribute('aria-pressed',String(me[b.dataset.c]===+b.dataset.v));store.set('me',me);await dressHero();const im=$('look')?.firstChild;if(im&&hero.full)im.src=hero.full};show();$('dress').scrollTop=0;$('dress').querySelector('h2').focus({preventScroll:true});
$('dress').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.c){me={...me,[b.dataset.c]:+b.dataset.v};show()}else if(b.id==='mix'){for(const k in CHOICES)me[k]=Math.floor(Math.random()*CHOICES[k][1].length);show()}else if(b.id==='done'){$('app').classList.remove('dress');$('dress').innerHTML='';home()}}}

function home(){clearInterval(timer);rest();const done=store.get('day4');if(done?.day===day){g=done.g;view.shown=pos();hud();return end()}
g=null;view.shown=0;hud();
$('play').innerHTML=`<h2>Get your case to the Supreme Court</h2><p>It sits 10,000 ft up. You get seven prompts to reach it, and rarer answers leap further. Each prompt has one best answer, worth 5,000 ft.</p><div class="row"><button id="go">Start</button><button class="alt" id="custom">Customize your lawyer</button></div>${note()}`;
$('go').onclick=()=>start(daily());$('custom').onclick=dress}
const note=()=>'<small>Prototype: rarity is estimated by hand. Not affiliated with Krillion. Trivia, not legal advice.</small>';
const wait=()=>{const n=new Date(),m=Math.ceil((new Date(n.getFullYear(),n.getMonth(),n.getDate()+1)-n)/6e4);return m>59?`${Math.floor(m/60)} h ${m%60} min`:`${m} min`};
// A page left open past midnight moves on to the new set, unless a climb is under way.
setInterval(()=>{if((g&&g.on!=='end')||$('app').classList.contains('dress'))return;if(today()!==day){day=today();home()}else if($('wait'))$('wait').textContent=wait()},15e3);
function start(ids){rest();g={ids,i:0,log:[],obj:1,struck:null,left:LEN,on:'ask'};view.shown=0;hud();pan(2400);ask()}
function ask(){const p=byId(g.ids[g.i]);g.on='ask';$('main').scrollTop=0;
$('play').innerHTML=`<h2>${esc(p.q)}</h2><form id="f"><input id="answer" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" aria-label="Your answer">${MACHINE}</form><div id="clock"><i></i></div><p id="msg">${g.struck?'Struck: '+esc(g.struck)+'. This one is final.':`Prompt ${g.i+1} of ${g.ids.length}. Type, then press Return.`}</p>`;
const inp=$('answer'),tw=machine(inp);inp.focus({preventScroll:true});const endAt=Date.now()+g.left*1000;clearInterval(timer);
const bar=$('clock').firstElementChild;timer=setInterval(()=>{g.left=Math.max(0,(endAt-Date.now())/1000);bar.style.width=Math.ceil(g.left/LEN*30)/30*100+'%';if(!g.left)rule(null)},100);
$('f').onsubmit=e=>{e.preventDefault();const v=inp.value.trim();if(!v)return;sound('return');const o=find(p,v);if(o&&o.n!==g.struck){if(exact(p,v))return rule(o);clearInterval(timer);$('msg').textContent='Autocorrected';return tw.fix(o.n,()=>rule(o,v))}$('msg').textContent=o?'That one was struck. Try another.':`"${v}" is not in our record. Try another.`;tw.clear()}}
function rule(o,typed){clearInterval(timer);g.log.push({id:g.ids[g.i],n:o?.n||'No answer',t:o?.t||0,typed});g.on='ruled';leap(LEAP[o?.t||0]);ruled()}
const some=(p,l)=>{const at=t=>p.all.filter(o=>o.t===t&&o.n!==l.n),deep=at(5);return`${deep.length?'Deep cuts':'Next rarest'}: ${shuffle(deep.length?deep:at(4),day*31+l.n.length).slice(0,3).map(o=>esc(o.n)).join(', ')}`};
function ruled(){const l=g.log[g.i],lastQ=won()||g.i===g.ids.length-1,can=g.obj&&!won()&&l.t>0&&l.t<5;
$('play').innerHTML=`<p class="rank">${TIERS[l.t]}${l.t?`: ${ft(LEAP[l.t])} leap`:''}</p><h2>${esc(l.n)}</h2>${l.typed?`<p>Autocorrected from "${esc(l.typed)}"</p>`:''}${can?'<p>Object once per game to strike this and try for a rarer answer.</p>':''}<div class="row"><button id="next">${won()?'Enter the Supreme Court':lastQ?'See your result':'Next'}</button>${can?'<button class="alt" id="obj">Object</button>':''}</div>`;
$('next').onclick=()=>{g.i++;g.struck=null;g.left=LEN;lastQ?finish():ask()};$('next').focus({preventScroll:true});
if(can)$('obj').onclick=()=>{g.obj=0;g.struck=l.n;g.log.pop();g.left=15;leap();ask()}}
function finish(){g.on='end';{const s=store.get('streak');store.set('streak',{d:day,n:s&&day-s.d===1?s.n+1:s?.d===day?s.n:1});store.set('day4',{day,g})}end()}

// Sharing. X takes text through a link. Instagram has no link for stories, so the page makes a 1080 by 1920 picture.
const verdict=()=>{const w=won(),k=g.log.findIndex((_,i)=>sum(i+1)>=SUMMIT)+1;return w?`I reached the Supreme Court in ${k}/${g.ids.length}`:`My case made it to ${{'Small claims':'small claims','Trial court':'the trial court','Court of appeals':'the court of appeals','En banc review':'en banc review','Cert petition':'the cert petition'}[stage()]}, ${ft(pos())} up`};
const boxes=()=>g.log.map(l=>['⬛','⬜','🟫','🟧','🟥','🟪','🟨'][l.t]).join('');
const shareText=()=>`${NAME} no. ${number()}\n${verdict()}\n${boxes()}${SITE?'\n'+SITE:''}`;
async function story(){await Promise.all(['64px "Press Start 2P"','64px VT323'].map(f=>document.fonts.load(f))).catch(()=>{});const w=216,h=384,a=mk(w,h),q=a.getContext('2d'),n=pos(),lv=Math.floor(n/GAP);q.imageSmoothingEnabled=false;
const base=238,cam=base-Math.round(Y(lv*GAP)/PX),top=Math.round(cam-SKYTOP/PX);for(let x=0;x<w;x+=8)q.drawImage(S.sky,x,top);STARS.slice(0,150).forEach(s=>{q.fillStyle=s.s?'#fff':'#b9b0dc';q.fillRect(s.x*w/700|0,s.y*.3|0,s.s?2:1,s.s?2:1)});
const put=(s,x,y)=>s&&q.drawImage(s.c,Math.round(w/2+(x-280)/PX+s.x),Math.round(base+y/PX+s.y));put(S.moon,470,-330);put(S.f1,110,-190);put(S.f2,500,-250);put(lv===5?S.big:S.glow,cx(lv),-90);put(S['c'+lv+1],0,0);put(S.n0,60,175);put(S.n2,520,235);const hx=X(lv*GAP);put(S.puff,hx,16);put(hero.stand,hx,16);
const c=mk(1080,1920),d=c.getContext('2d');d.imageSmoothingEnabled=false;d.drawImage(a,0,0,1080,1920);d.textAlign='center';d.lineJoin='miter';const text=(t,y,z,col,f='"Press Start 2P"')=>{d.font=`${z}px ${f},monospace`;while(d.measureText(t).width>960&&z>20)d.font=`${--z}px ${f},monospace`;d.lineWidth=Math.max(10,z/4);d.strokeStyle='#140c20';d.strokeText(t,540,y);d.fillStyle=col;d.fillText(t,540,y)};
text(NAME.toUpperCase(),340,88,'#ffe28a');text(`Daily no. ${number()}`,430,64,'#fff','VT323');
const v=won()?['I reached the','Supreme Court',`in ${verdict().split(' in ')[1]}`]:['My case reached',stage(),`${ft(n)} up`];text(v[0],1370,40,'#fff');text(v[1],1450,60,'#ffe28a');text(v[2],1520,40,'#fff');
const col=['#2a2338','#efe6dc','#a9683c','#f0913c','#d1363f','#a45fd0','#ffd24a'],z=96,gap=22,x0=540-(g.log.length*(z+gap)-gap)/2;g.log.forEach((l,i)=>{const x=x0+i*(z+gap);d.fillStyle='#140c20';d.fillRect(x-8,1562,z+16,z+16);d.fillStyle=col[l.t];d.fillRect(x,1570,z,z);d.fillStyle='#ffffff55';d.fillRect(x,1570,z,12)});
if(SITE)text(SITE.replace(/^https?:\/\//,''),1770,56,'#fff','VT323');return new Promise(r=>c.toBlob(r,'image/png'))}
let pic=null;const saver=window.claude?.use?window.claude.use('downloads').catch(()=>null):Promise.resolve(null);let dl=null;saver.then(v=>dl=v);
async function toStory(){const m=$('msg'),name='lexillion-story.png';if(!pic)return m.textContent='Still drawing your picture. Try again in a second.';const file=new File([pic],name,{type:'image/png'}),how='Open Instagram, start a story and pick this picture.';
const img=$('pic');img.src=URL.createObjectURL(pic);img.hidden=false;
if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]}))try{await navigator.share({files:[file]});m.textContent='Shared.';return}catch(e){if(e.name==='AbortError')return}
if(dl)try{await dl.save({filename:name,data:pic});m.textContent='Picture saved. '+how;return}catch{}
else if(!window.claude){const a=document.createElement('a');a.href=img.src;a.download=name;a.click();m.textContent='Picture saved. '+how;return}
m.textContent='Press and hold the picture below, or right-click it, to save it. '+how}
function end(){g.on='end';$('plus').textContent='';$('main').scrollTop=0;const n=pos(),w=won(),k=g.log.findIndex((_,i)=>sum(i+1)>=SUMMIT)+1,sk=store.get('streak')?.n;
$('play').innerHTML=`<h2>${w?`You reached the Supreme Court in ${k} answers`:`Your case stopped ${ft(SUMMIT-n)} short`}</h2><p>${sk>1?sk+'-day streak. ':''}New prompts in <span id="wait">${wait()}</span>.</p><div class="row"><a class="btn" id="x" target="_blank" rel="noopener" href="https://x.com/intent/post?text=${encodeURIComponent(shareText())}">Post to X</a><button id="ig">Instagram story</button></div><div class="row"><button class="alt" id="copy">Copy result</button><button class="alt" id="custom">Customize</button></div><p id="msg"></p><img id="pic" alt="Your result as a story picture" hidden><ul>${g.log.map(l=>{const p=byId(l.id);return`<li><h3>${esc(p.q)}</h3><div class="you"><span>You: ${esc(l.n)}</span><b>+${ft(LEAP[l.t])}</b></div><div class="best"><span>Best answer: ${esc(p.best)}</span><b>${l.t===6?'You got it':ft(LEAP[6])}</b></div><p>${some(p,l)}</p></li>`}).join('')}</ul>${note()}`;
pic=null;art1.then(story).then(b=>pic=b).catch(()=>{});$('ig').onclick=toStory;$('custom').onclick=dress;
$('copy').onclick=async()=>{const t=shareText();try{await navigator.clipboard.writeText(t);$('msg').textContent='Copied. Paste it anywhere.'}catch{$('msg').textContent=t}}}

const art1=loadArt();
const boot=s=>{if(s?.g&&s.day===day&&s.g.ids.every(byId)){g=s.g;view.shown=pos();hud();({ask,ruled,end})[g.on]?.()}else home()};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({g,day}));hot?.ready?hot.ready(boot):boot(hot?.data);
size();requestAnimationFrame(loop);
window.LX={find,exact,byId,LEAP,daily,EPOCH,shareText,view,get pic(){return pic},get g(){return g}};
