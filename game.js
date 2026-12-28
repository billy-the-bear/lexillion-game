// On a real web address, shared results link back to it. In a preview (a file, localhost or a Claude artifact)
// there is no link, and restart buttons show for testing. Players on the live site never see them.
const SITE=location.protocol==='https:'&&!window.claude&&!/claude|^localhost$/.test(location.hostname)?(location.origin+location.pathname).replace(/index\.html$/,'').replace(/\/$/,''):'';
const TEST=!SITE;
const NAME='Lexillion',TIERS=['Out of time','Obvious','Familiar','Uncommon','Rare','Deep cut','The best answer'],LEAP=[0,100,500,1200,2200,3200,5000],LEN=30;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,' and ').replace(/['’.]/g,'').replace(/[^a-z0-9]+/g,' ').replace(/\b(vs|versus)\b/g,'v').trim().replace(/^(the|a|an) /,'').replace(/ (amendment|court)$/,'');
for(const p of PROMPTS){p.all=[];p.map=new Map();p.txt=new Map();p.a.forEach((s,i)=>s.split(';').forEach(e=>{const al=e.split('|'),o={n:al[0],t:al[0]===p.best?6:i+1};p.all.push(o);if(p.last)al.push(al[0].split(' ').pop());al.forEach(x=>{const k=norm(x);if(!p.map.has(k)){p.map.set(k,o);p.txt.set(k,x)}})}))}
const dist=(a,b)=>{const d=[];for(let i=0;i<=a.length;i++){d[i]=[i];for(let j=1;j<=b.length;j++)d[i][j]=!i?j:Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]!==b[j-1]),i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]?d[i-2][j-2]+1:99)}return d[a.length][b.length]};
// Autocorrect. A guess is tried five ways, strictest first: the same key words in any order or ending, a few letters
// off, the same words with typos or some left out, then the same sound. Ties go to the more common answer.
const FILLER=new Set('of the a an to in for on and or i we they their his her its it not go going get do doing be your you my at by with from is are being getting having someone someones persons something some bottle kind right rights'.split(' '));
const stem=w=>{if(w.length>4)w=w.replace(/ies$/,'y').replace(/([sxz]|ch|sh)es$/,'$1').replace(/([^su])s$/,'$1');if(w.length>5)w=w.replace(/ing$/,'');if(w.length>8)w=w.replace(/ment$/,'');if(w.length>5)w=w.replace(/ed$/,'');if(w.length>4)w=w.replace(/e$/,'');return w.replace(/(.)\1$/,'$1')};
const words=k=>{const a=k.split(' '),b=a.filter(w=>!FILLER.has(w));return(b.length?b:a).map(stem)};
const sound2=k=>k.replace(/ /g,'').replace(/ph/g,'f').replace(/gh/g,'').replace(/^(k|g|p)n/,'n').replace(/b(?=[pt])/g,'').replace(/x/g,'ks').replace(/c(?=[eiy])/g,'s').replace(/[cq]/g,'k').replace(/z/g,'s').replace(/d?g(?=[ei])/g,'j').replace(/(?!^)[aeiouyhw]/g,'').replace(/(.)\1+/g,'$1');
// Words that a prompt implies are optional: "Emory University School of Law" is Emory, "Department of Labor" is Labor.
const CUT={lawschool:/\b(university|college|school|of|law|at|the|center)\b/g,cabinet:/\b(us|united states|department|dept|secretary|of|the)\b/g,agency:/\b(us|united states|federal|national|department|dept|bureau|agency|administration|of|the)\b/g,practice:/\b(law|lawyer|attorney|litigation|practice|legal)\b/g,prison:/\b(prison|jail|penitentiary|state|correctional|facility|institution|center|the)\b/g,court:/\b(court|courts|of|the)\b/g,act:/\b(act|law|of|the|federal|national|\d{4})\b/g,justice:/\b(chief|associate|justice)\b/g,uspres:/\bpresident\b/g,evidence:/\b(evidence|analysis|samples?|reports?)\b/g,show:/\b(tv|show|series|movie|film|the)\b/g,crimeshow:/\b(tv|show|series|the)\b/g,monopoly:/\b(avenue|ave|railroad|place|space|square)\b/g,case:/\b(case|the|us|united states|board of education|city of|inc|co|corp)\b/g,trial:/\b(trials?|case|murders?|the|of)\b/g,document:/\b(legal|documents?|papers?|forms?|agreement)\b/g,latin:/\b(writ|of)\b/g,rights:/\b(rights?|freedom|protection|to|of|from|against|the|a|no)\b/g,contractlaw:/\b(contracts?|clause|doctrine|rule)\b/g,objection:/\b(objection|the|witness|calls|for|question)\b/g};
const cut=(p,k)=>CUT[p.id]?k.replace(CUT[p.id],' ').replace(/ +/g,' ').trim():'';
const slack=n=>n>15?4:n>9?3:n>7?2:n>3?1:0;
for(const p of PROMPTS){p.keys=new Map();for(const[k,o]of p.map){const b=cut(p,k);if(b.length>2)(p.cuts||=new Map()).set(b,p.cuts.has(b)&&p.cuts.get(b)?.o!==o?null:{o,k});const w=words(k),s=[...w].sort().join(' ');if(!p.keys.has(s))p.keys.set(s,{o,k});(p.idx||=[]).push({k,o,w,n:w.join('').length,s:sound2(k)})}}
const HIT={};
function find(p,s){let k=norm(s);HIT.k='';if(!k)return null;const at=(o,k)=>{HIT.k=k;return o};if(p.map.has(k))return at(p.map.get(k),k);
if(p.id==='lawschool'){const n=k.replace(/ (law school|school of law|college of law|law center|law)$/,'');if(p.map.has(n))return at(p.map.get(n),n)}
const b=cut(p,k);if(b.length>2){if(p.map.has(b))return at(p.map.get(b),b);const c=p.cuts.get(b);if(c)return at(c.o,c.k)}
const w=words(k),key=[...w].sort().join(' ');if(key.length>2&&p.keys.has(key)){const c=p.keys.get(key);return at(c.o,c.k)}if(/\d/.test(k))return null;
const pick=f=>{let hit=null,top=0;for(const e of p.idx){const v=f(e);if(v>top||(v&&v===top&&e.o.t<hit.t)){top=v;hit=e.o;HIT.k=e.k}}return hit};
const lim=slack(k.length),near=lim&&pick(({k:a})=>{if(a.length<4||Math.abs(a.length-k.length)>lim||(k.length<6&&a[0]!==k[0]))return 0;const d=dist(k,a);return d<=Math.min(lim,Math.max(1,a.length*.34))?1-d/20:0});if(near)return near;
const n=w.join('').length;if(n>3){const same=(g,a)=>g===a||(g.length>2&&a.startsWith(g)&&g.length/a.length>.65)||(Math.min(g.length,a.length)>3&&g[0]===a[0]&&dist(g,a)<=slack(Math.min(g.length,a.length)));
const part=pick(e=>{let got=0,hit=0,miss=0;const left=[...e.w];for(const g of w){const i=left.findIndex(a=>same(g,a));if(i<0)miss+=g.length;else{got+=left.splice(i,1)[0].length;hit+=g.length}}const a=got/e.n,b=hit/(hit+miss);return a>=.66&&b>=.7&&a+b>=1.45?a+b:0});if(part)return part}
const h=sound2(k);return h.length>2&&k.length>6?pick(({k:a,s:b})=>b===h&&a.length>6&&a[0]===k[0]&&dist(k,a)<=a.length*.45?1:0):null}
// Everyday questions keep the player's own word ("Pants" stays "Pants"). The rest show the full name ("rbg" becomes Ruth Bader Ginsburg).
const OWN=new Set('ticket steal sue age police license sign sign2 school object airport lslife people evidence sentence document crimstep crimdefense order family crime tort court entity contractlaw'.split(' '));
const label=(p,o)=>{const a=OWN.has(p.id)&&p.txt.get(HIT.k);return!a?o.n:/^(tvs?|id|nda|dnr|dna|gps|gsr|cctv|dui|dwi|hiv|ai|w ?[249]|iied|nied|rico|llc|llp|lp|lllp|pllc|plc|pc|reit|spac|spv|hoa|ngo|pac|ucc|mou|irac|crac|creac|lrw|jd|llm|mpre|mbe|ube|mee|mpt|oci|sba|icj|icc|fisa|emt|cpa|md|rn|lpn|cna|hvac|dj|qdro|icwa|cps|adr|erisa|gpa|frcp|lsac|eula|pda|rvs|atvs|scotus)$/i.test(a)?a.toUpperCase():a[0].toUpperCase()+a.slice(1)};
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

// Header, progress bar, and where the scene sits behind the page.
const screen=on=>{const a=$('app');if(a.dataset.on!==on){a.dataset.on=on;size()}hud()};
function hud(){const n=g?Math.min(5,Math.floor(view.shown/GAP+1e-6)):5,on=$('app').dataset.on,play=on==='ask'||on==='ruled',v=$('view');view.mode=g?'play':'home';
if(play){view.top=v.offsetTop;view.bottom=$('app').clientHeight-10;view.want=(view.top+v.clientHeight*.84)/$('app').clientHeight}else{view.top=view.bottom=0;view.want=g?.86:.94}
$('meta').textContent=!play?'':view.shown>=SUMMIT?'You made it to the top':`Supreme Court: ${ft(SUMMIT-view.shown)} to go`;
if(n!==level||!g){level=n;$('stage').textContent=g?STAGES[n]:''}
if(!play)return;const b=$('bar'),h=b.clientHeight,at=n=>17+(h-34)*n/SUMMIT;b.querySelector('.fill').style.height=at(view.shown)-17+'px';$('me').style.bottom=at(view.shown)+'px';b.querySelectorAll('.stop').forEach((e,k)=>{e.style.bottom=at(k*GAP)+'px';e.classList.toggle('on',view.shown>=k*GAP);e.classList.toggle('now',k===level)})}
$('bar').innerHTML='<div class="rail"></div><div class="fill"></div>'+STAGES.map((t,k)=>`<div class="stop${k===5?' goal':''}">${k===5?`<svg width="18" height="18" viewBox="0 0 24 24" fill="#1a0d10">${TEMPLE}</svg>`:''}<span>${t}</span></div>`).join('')+'<div id="me"></div>';
$('tags').innerHTML=LAND.map((l,i)=>`<span id="t${i}">${l[2]}</span>`).join('')+'<b id="plus"></b>';
const ro=new ResizeObserver(()=>{size();hud();paint(performance.now())});ro.observe($('view'));ro.observe($('app'));
const vv=window.visualViewport;vv?.addEventListener('resize',()=>{$('app').style.setProperty('--vh',vv.height+'px');scrollTo(0,0)});
function leap(gain){const id=++job,from=view.shown,to=pos(),d=Math.abs(to-from),t0=performance.now(),ms=calm||!d?0:900+Math.sqrt(d)*32,up=to>from;$('plus').textContent=gain?'+'+ft(gain):'';
if(!ms){view.shown=to;hud();return}
view.face=X(to)<X(from)-1?-1:1;view.pose='crouch';
const go=t=>{if(id!==job)return;const k=Math.max(0,Math.min(1,(t-t0-(up?170:0))/ms)),e=1-Math.pow(1-k,3);if(k>0){view.pose=up?(k<.9?'fly':'stand'):'stand';view.lines=up&&k<.72}view.shown=k<1?from+(to-from)*e:to;view.hop=up?Math.sin(Math.PI*k)*80:0;hud();if(k<1)requestAnimationFrame(go);else{view.pose='crouch';view.lines=false;view.hop=0;setTimeout(()=>{if(id===job)view.pose='stand'},130)}};requestAnimationFrame(go)}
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


function dress(){const from=$('app').dataset.on;$('app').classList.add('dress');$('dress').innerHTML=`<div id="look"><img alt="Your lawyer"></div><div id="opts"><button class="back" id="done">${ARROW}Save and go back</button><h2 tabindex="-1">Customize your lawyer</h2>${Object.entries(CHOICES).map(([k,[t,o]])=>`<fieldset><legend>${t}</legend><div class="pick">${o.map((v,i)=>v[0]==='#'?`<button class="sw" style="background:${v}" data-c="${k}" data-v="${i}" aria-label="${t} ${i+1}"></button>`:`<button data-c="${k}" data-v="${i}">${v}</button>`).join('')}</div></fieldset>`).join('')}<div class="row left"><button class="alt" id="mix">Surprise me</button></div></div>`;
const show=async()=>{for(const b of $('dress').querySelectorAll('[data-c]'))b.setAttribute('aria-pressed',String(me[b.dataset.c]===+b.dataset.v));store.set('me',me);await dressHero();const im=$('look')?.firstChild;if(im&&hero.full)im.src=hero.full};show();$('dress').scrollTop=0;$('dress').querySelector('h2').focus({preventScroll:true});
$('dress').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.c){me={...me,[b.dataset.c]:+b.dataset.v};show()}else if(b.id==='mix'){for(const k in CHOICES)me[k]=Math.floor(Math.random()*CHOICES[k][1].length);show()}else if(b.closest('#done')){$('app').classList.remove('dress');$('dress').innerHTML='';from==='end'?end():home()}}}

// Going back never loses a climb: it is saved, and the home page offers to continue it. A prompt that is
// already on screen keeps its deadline, so leaving does not buy time to look things up.
const ARROW='<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10 2L4 8l6 6"/></svg>';
$('back').innerHTML=ARROW+'Back';
const fresh=r=>r?.day===day&&r.g?.ids?.join()===daily().join();// false for games saved before the prompts changed
const save=()=>store.set('run',g&&g.on!=='end'?{day,g}:null),saved=()=>{const r=store.get('run');return fresh(r)?r.g:null};
const back=()=>{if($('app').classList.contains('dress'))$('done').click();else if($('app').dataset.on!=='home'){save();home()}};
$('back').onclick=back;addEventListener('keydown',e=>{if(e.key==='Escape')back()});
const again=()=>{clearInterval(timer);store.set('run',null);store.set('day4',null);start(daily())};
const redo=TEST?'<div class="row"><button class="alt redo">Restart run (testing)</button></div>':'';
if(TEST){$('mute').insertAdjacentHTML('beforebegin','<button id="redo" class="redo" aria-label="Restart run (testing)" title="Restart run (testing)"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12a7.500 7.500 0 1 0 2.500-5.500M8 2.500v4.500h4.500"/></svg></button>');document.addEventListener('click',e=>{if(e.target.closest('.redo'))again()})}
const resume=s=>{g=s;view.shown=pos();({ask,ruled,end})[g.on]()};
function home(){clearInterval(timer);rest();const done=store.get('day4'),over=fresh(done),run=!over&&saved();g=null;view.shown=0;screen('home');$('main').scrollTop=0;
$('play').innerHTML=`<div class="seal">${icon(2,'#e2b04a',62)}</div><h1 class="logo">${NAME}</h1><p class="sub">Court is in session</p><p>7 prompts. ${LEN} seconds each. Rarer answers climb higher. Get your case 10,000 ft up to the Supreme Court.</p><div class="row"><button id="go">${over?"See today's results":run?'Continue your case':'Approach the bench'}</button><button class="alt" id="custom">Customize your lawyer</button></div>${over?`<p>New prompts in <span id="wait">${wait()}</span>.</p>`:''}${over||run?redo:''}${note()}`;
$('go').onclick=()=>over?resume(done.g):run?resume(run):start(daily());$('custom').onclick=dress}
const note=()=>'<small>Prototype: rarity is estimated by hand. Not affiliated with Krillion. Trivia, not legal advice.</small>';
const wait=()=>{const n=new Date(),s=Math.max(0,Math.ceil((new Date(n.getFullYear(),n.getMonth(),n.getDate()+1)-n)/1e3)),two=x=>String(x).padStart(2,'0');return`${Math.floor(s/3600)}:${two(Math.floor(s/60)%60)}:${two(s%60)}`};
// A page left open past midnight moves on to the new set, unless a climb is under way.
setInterval(()=>{if((g&&g.on!=='end')||$('app').classList.contains('dress'))return;if(today()!==day){day=today();home()}else if($('wait'))$('wait').textContent=wait()},1e3);
function start(ids){rest();g={ids,i:0,log:[],obj:1,struck:null,left:LEN,on:'ask'};view.shown=0;ask();pan(2400)}
function ask(){const p=byId(g.ids[g.i]);g.on='ask';screen('ask');$('main').scrollTop=0;
$('play').innerHTML=`<h2>${esc(p.q)}</h2><form id="f"><input id="answer" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" aria-label="Your answer">${MACHINE}</form><div id="clock"><i></i></div><p id="msg">${g.struck?'Struck: '+esc(g.struck)+'. This one is final.':`Prompt ${g.i+1} of ${g.ids.length}. Type, then press Return.`}</p>`;
const inp=$('answer'),tw=machine(inp);inp.focus({preventScroll:true});g.endAt||=Date.now()+g.left*1000;save();clearInterval(timer);
const bar=$('clock').firstElementChild;timer=setInterval(()=>{g.left=Math.max(0,(g.endAt-Date.now())/1000);bar.style.width=g.left/LEN*100+'%';if(!g.left)rule(null)},100);
$('f').onsubmit=e=>{e.preventDefault();const v=inp.value.trim();if(!v)return;sound('return');const o=find(p,v);if(o&&o.n!==g.struck){const as=label(p,o);if(exact(p,v))return rule(o,'',as);clearInterval(timer);$('msg').textContent='Autocorrected';return tw.fix(as,()=>rule(o,v,as))}$('msg').textContent=o?'That one was struck. Try another.':`"${v.length>16?v.slice(0,15)+'...':v}" is not in our record.`;tw.clear()}}
function rule(o,typed,as){clearInterval(timer);g.log.push({id:g.ids[g.i],n:o?.n||'No answer',as,t:o?.t||0,typed});g.on='ruled';g.endAt=0;save();leap(LEAP[o?.t||0]);ruled()}
const some=(p,l)=>{const at=t=>p.all.filter(o=>o.t===t&&o.n!==l.n),deep=at(5);return`${deep.length?'Deep cuts':'Next rarest'}: ${shuffle(deep.length?deep:at(4),day*31+l.n.length).slice(0,3).map(o=>esc(o.n)).join(', ')}`};
function ruled(){screen('ruled');const l=g.log[g.i],lastQ=won()||g.i===g.ids.length-1,can=g.obj&&!won()&&l.t>0&&l.t<5;
$('play').innerHTML=`<p class="rank">${TIERS[l.t]}${l.t?`: ${ft(LEAP[l.t])} leap`:''}</p><h2>${esc(l.as||l.n)}</h2>${l.typed?`<p>Autocorrected from "${esc(l.typed)}"</p>`:''}${can?'<p>Object once per game to strike this and try for a rarer answer.</p>':''}<div class="row"><button id="next">${won()?'Enter the Supreme Court':lastQ?'See your result':'Next'}</button>${can?'<button class="alt" id="obj">Object</button>':''}</div>`;
$('next').onclick=()=>{g.i++;g.struck=null;g.left=LEN;lastQ?finish():ask()};$('next').focus({preventScroll:true});
if(can)$('obj').onclick=()=>{g.obj=0;g.struck=l.n;g.log.pop();g.left=15;leap();ask()}}
function finish(){g.on='end';{const s=store.get('streak');store.set('streak',{d:day,n:s&&day-s.d===1?s.n+1:s?.d===day?s.n:1});store.set('day4',{day,g});store.set('run',null)}end()}

// Sharing. X takes text through a link. Instagram has no link for stories, so the page makes a 1080 by 1920 picture.
const verdict=()=>{const w=won(),k=g.log.findIndex((_,i)=>sum(i+1)>=SUMMIT)+1;return w?`I reached the Supreme Court in ${k}/${g.ids.length}`:`My case made it to ${{'Small claims':'small claims','Trial court':'the trial court','Court of appeals':'the court of appeals','En banc review':'en banc review','Cert petition':'the cert petition'}[stage()]}, ${ft(pos())} up`};
const boxes=()=>g.log.map(l=>['⬛','⬜','🟦','🟧','🟥','🟪','🟨'][l.t]).join('');
const shareText=()=>`${NAME} no. ${number()}\n${verdict()}\n${boxes()}${SITE?'\n'+SITE:''}`;
async function story(){await document.fonts.load('64px VT323').catch(()=>{});const w=540,h=960,c=mk(w*2,h*2),q=c.getContext('2d'),n=pos(),lv=Math.floor(n/GAP),base=590;q.scale(2,2);
q.drawImage(S.sky,0,base-Y(lv*GAP)-SKYTOP,w,6100);q.fillStyle='#fff';STARS.slice(0,150).forEach(s=>{q.globalAlpha=s.s?.9:.45;q.fillRect(s.x*w/700,s.y*.8,s.s?2.4:1.5,s.s?2.4:1.5)});q.globalAlpha=1;
const put=(s,x,y)=>s&&q.drawImage(s.c,w/2+x-280+s.x,base+y+s.y,s.w,s.h);put(S.moon,470,-330);put(S.f1,110,-190);put(S.f2,500,-250);put(lv===5?S.big:S.glow,cx(lv),-90);put(S['c'+lv+1],0,0);const hx=X(lv*GAP);put(S.puff,hx,16);put(hero.stand,hx,16);
const f=q.createLinearGradient(0,600,0,700);f.addColorStop(0,'#2f1a0f00');f.addColorStop(1,'#2f1a0ff2');q.fillStyle=f;q.fillRect(0,600,w,360);q.fillStyle='#0003';for(let y=0;y<h;y+=2)q.fillRect(0,y,w,.7);
const plank=(x,y,a,b)=>{q.fillStyle='#4a2a17';q.fillRect(x,y,a,b);q.fillStyle='#5b351e';for(let i=0;i<Math.max(a,b);i+=23)a>b?q.fillRect(x+i,y,7,b):q.fillRect(x,y+i,a,7)};plank(0,0,w,16);plank(0,h-16,w,16);plank(0,0,16,h);plank(w-16,0,16,h);q.strokeStyle='#a9782f';q.lineWidth=2;q.strokeRect(17,17,w-34,h-34);
q.textAlign='center';const text=(t,y,z,col)=>{q.font=`${z}px VT323,monospace`;while(q.measureText(t).width>480&&z>12)q.font=`${--z}px VT323,monospace`;q.fillStyle=col;q.fillText(t,w/2,y)};
for(const[d,col]of[[2.5,'#6b3f12'],[0,'#f3cc72']]){q.save();q.translate(d,0);text(NAME.toUpperCase(),178,96,col);q.restore()}text(`Daily climb no. ${number()}`,212,28,'#ead9b5');
const v=won()?['I reached the','Supreme Court',`in ${g.log.length} ${g.log.length===1?'answer':'answers'}`]:['My case reached',stage(),`${ft(n)} up`];text(v[0],690,28,'#ead9b5');text(v[1],734,58,'#ffd24a');text(v[2],764,28,'#fff');
const z=38,gap=12,x0=w/2-(g.log.length*(z+gap)-gap)/2;g.log.forEach((l,i)=>{q.fillStyle=TINTS[l.t];q.fillRect(x0+i*(z+gap),784,z,z)});
if(SITE)text(SITE.replace(/^https?:\/\//,''),850,28,'#fff');return new Promise(r=>c.toBlob(r,'image/png'))}
let pic=null;const saver=window.claude?.use?window.claude.use('downloads').catch(()=>null):Promise.resolve(null);let dl=null;saver.then(v=>dl=v);
async function toStory(){const m=$('msg'),name='lexillion-story.png';if(!pic)return m.textContent='Still drawing your picture. Try again in a second.';const file=new File([pic],name,{type:'image/png'}),how='Open Instagram, start a story and pick this picture.';
const img=$('pic');img.src=URL.createObjectURL(pic);img.hidden=false;
if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]}))try{await navigator.share({files:[file]});m.textContent='Shared.';return}catch(e){if(e.name==='AbortError')return}
if(dl)try{await dl.save({filename:name,data:pic});m.textContent='Picture saved. '+how;return}catch{}
else if(!window.claude){const a=document.createElement('a');a.href=img.src;a.download=name;a.click();m.textContent='Picture saved. '+how;return}
m.textContent='Press and hold the picture below, or right-click it, to save it. '+how}

// Results page.
const TINTS=['#8d7a68','#d9c7ab','#5fd4e6','#f0913c','#e64458','#a78bfa','#ffd24a'];
const ICONS=['<circle cx="12" cy="12" r="8"/><path d="M14.500 9.500q-1-1.500-2.500-1.500-2.500 0-2.500 2t2.500 2 2.500 2-2.500 2q-1.500 0-2.500-1.500M12 6.500v11"/>','<path d="M8 8l5-5 5 5-5 5zM11.500 11.500L4 19M3 21h9"/>','<path d="M12 3v17M7 20h10M4 7h16M4 7l-2.500 6h5zM20 7l-2.500 6h5z"/>','<circle cx="12" cy="8" r="3"/><circle cx="5" cy="10" r="2.500"/><circle cx="19" cy="10" r="2.500"/><path d="M6.500 20q0-7 5.500-7t5.500 7M1.500 19q0-5 4-5M22.500 19q0-5-4-5"/>','<path d="M6 3h9l4 4v14H6zM15 3v4h4M9 11h7M9 14h7M9 17h4"/>','<path d="M3 9l9-6 9 6zM5 10v8M10 10v8M14 10v8M19 10v8M3 21h18"/>'];
const icon=(k,col,size=22)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${col}" stroke-width="1.700" stroke-linejoin="round" aria-hidden="true">${ICONS[k]}</svg>`;
const RULING=['Barely past the front desk.','You got your day in court.','Someone thinks you have a point.','The full bench is listening.','One good answer from the top.','The highest court in the land.'];
// There are no player records yet, so the curve comes from 4,000 simulated games. ODDS is a guess at how
// often a player lands on each kind of answer. Swap in real scores once the game has a server.
const ODDS=[.25,.22,.24,.14,.09,.045,.015],FIELD=(()=>{let s=20271;const r=()=>(s=s*48271%2147483647)/2147483647;return Array.from({length:4000},()=>{let n=0,k=0;while(k<7&&n<SUMMIT){let x=r(),t=0;while(t<6&&(x-=ODDS[t])>0)t++;n+=LEAP[t];k++}return[Math.min(SUMMIT,n),k]})})();
const beat=()=>{const n=pos(),k=g.log.length;return Math.min(99,Math.round(FIELD.filter(([a,b])=>a<n||(a===SUMMIT&&n===SUMMIT&&b>k)).length/FIELD.length*100))};
function curve(){const W=448,H=96,x=n=>n/SUMMIT*W,d=Array.from({length:57},(_,i)=>{const at=i/56*SUMMIT;return FIELD.reduce((s,[n])=>s+Math.exp(-(((n-at)/620)**2)/2),0)}),top=Math.max(...d),y=v=>H-v/top*(H-6),pts=d.map((v,i)=>`${(i/56*W).toFixed(1)} ${y(v).toFixed(1)}`),n=pos(),at=Math.round(n/SUMMIT*56),px=x(n);
return`<svg class="chart" viewBox="-10 0 468 122" role="img" aria-label="Estimated spread of scores. You are at ${ft(n)}."><path d="M0 ${H}L${pts.join('L')}L${W} ${H}z" fill="#e2b04a2b"/><path d="M${pts.join('L')}" fill="none" stroke="#e2b04a" stroke-width="1.600"/><path d="M0 ${H}H${W}" stroke="#8a5f38"/>${[0,2,4,6,8,10].map(k=>Math.abs(k*1000-n)<700?'':`<text x="${x(k*1000)}" y="114">${k?k+'k':0}</text>`).join('')}<path d="M${px} ${H}V${y(d[at])}" stroke="#ff4d6a" stroke-width="1.600"/><circle cx="${px}" cy="${y(d[at])}" r="4" fill="#ff4d6a"/><text x="${px}" y="114" class="me">YOU</text></svg>`}
function climb(){const y=v=>176-v/5000*160,x=i=>70+i*61;
return`<svg class="chart" viewBox="0 0 468 204" role="img" aria-label="Each answer's leap. ${g.log.map((l,i)=>`Prompt ${i+1}: ${ft(LEAP[l.t])}`).join('. ')}.">${[0,1,2,3,4,5].map(k=>`<path d="M34 ${y(k*1000)}H462" stroke="#6b452b" stroke-dasharray="3 4"/><text x="28" y="${y(k*1000)+4}" class="end">${k?k+'k':0}</text>`).join('')}${g.ids.map((_,i)=>{const l=g.log[i],c=l&&TINTS[l.t],v=l&&y(LEAP[l.t]);return`<text x="${x(i)}" y="198">${i+1}</text>`+(l?(l.t?`<path d="M${x(i)} 176V${v}" stroke="${c}" stroke-opacity=".6" stroke-width="1.500"/><circle cx="${x(i)}" cy="${v}" r="13" fill="#2f1a0f"/><g transform="translate(${x(i)-10} ${v-10})">${icon(l.t-1,c,20)}</g>`:`<path d="M${x(i)-5} 171l10 10m0-10l-10 10" stroke="${c}" stroke-width="2"/>`):'')}).join('')}</svg>`}
function end(){g.on='end';$('plus').textContent='';screen('end');$('main').scrollTop=0;const n=pos(),lv=Math.floor(n/GAP),k=g.log.length,sk=store.get('streak')?.n;
$('play').innerHTML=`<div class="top"><b class="logo">${NAME}</b><span>Case #${number()} adjourned</span></div><h2 class="score"><b>${n.toLocaleString('en-US')}</b><span>ft up${won()?`, in ${k} ${k===1?'answer':'answers'}`:`, ${ft(SUMMIT-n)} short`}</span></h2>
${curve()}<p class="beat">Better than ${beat()}% of players <i>estimated</i></p>
<h3>Court record <i>higher = rarer</i></h3>${climb()}
<h3>Judgment</h3><ol class="ruling">${STAGES.map((t,i)=>`<li${i===lv?' class="on" aria-current="true"':''}>${icon(i,TINTS[i+1])}<span style="color:${TINTS[i+1]}">${i===5?'10,000':(i*GAP).toLocaleString('en-US')+'+'}</span><p>${t}. ${RULING[i]}</p></li>`).join('')}</ol>
<div class="cta"><button id="copy">Copy result</button><button class="alt" id="share" aria-expanded="false">Share...</button></div><div class="cta" id="ways" hidden><a class="btn alt" id="x" target="_blank" rel="noopener" href="https://x.com/intent/post?text=${encodeURIComponent(shareText())}">Post to X</a><button class="alt" id="ig">Instagram story</button></div><p id="msg" role="status"></p><img id="pic" alt="Your result as a story picture" hidden>
<p>${sk>1?sk+'-day streak. ':''}New prompts in <span id="wait">${wait()}</span>.</p>${redo}
<h3>Answers</h3><ul>${g.log.map(l=>{const p=byId(l.id);return`<li><h4>${esc(p.q)}</h4><div><span>You: ${esc(l.as||l.n)}</span><b style="color:${TINTS[l.t]}">+${ft(LEAP[l.t])}</b></div><div class="best"><span>Best answer: ${esc(p.best)}</span><b>${l.t===6?'You got it':ft(LEAP[6])}</b></div><p>${some(p,l)}</p></li>`}).join('')}</ul><small>The player curve is an estimate from simulated games, because there are no player records yet.</small>${note()}`;
pic=null;art1.then(story).then(b=>pic=b).catch(()=>{});$('ig').onclick=toStory;$('share').onclick=()=>{const w=$('ways');w.hidden=!w.hidden;$('share').setAttribute('aria-expanded',String(!w.hidden));if(!w.hidden)$('x').focus()};
$('copy').onclick=async()=>{const t=shareText();try{await navigator.clipboard.writeText(t);$('msg').textContent='Copied. Paste it anywhere.'}catch{$('msg').textContent=t}}}

const art1=loadArt();
const boot=s=>{const done=store.get('day4');if(fresh(s))resume(s.g);else if(fresh(done))resume(done.g);else home()};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({g,day}));hot?.ready?hot.ready(boot):boot(hot?.data);
size();requestAnimationFrame(loop);
window.LX={find,exact,byId,LEAP,daily,EPOCH,shareText,view,get pic(){return pic},get g(){return g}};
