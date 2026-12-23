const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const ls={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const num=x=>Number.isFinite(x)?String(+x.toPrecision(10)):'undefined';

const root=document.documentElement;
const tl=()=>{$('#theme').textContent=root.dataset.theme=='dark'?'Light mode':'Dark mode'};
$('#theme').onclick=()=>{const t=root.dataset.theme=='dark'?'light':'dark';root.dataset.theme=t;try{localStorage.setItem('theme',t)}catch{}tl()};
tl();
const CO=['gen','cs','math','stat','phy','chem','biz','wri','nur'];
const CN={gen:'General Studies',cs:'Computer Science / IT',math:'Math & Engineering',stat:'Statistics',phy:'Physics',chem:'Chemistry',biz:'Business & Finance',wri:'Writing & Languages',nur:'Nursing',fav:'Pinned'};
const arr=k=>{const v=ls.get(k,[]);return Array.isArray(v)?v:[]};
let FV=arr('fav'),CL=arr('collapsed'),RC=arr('recent');
const cards=$$('.card'),title=c=>c.querySelector('h2').firstChild.textContent,secs={},main=$('main');
cards.forEach(c=>{const h=c.querySelector('h2');c.dataset.k=c.id||h.textContent.toLowerCase().replace(/[^a-z0-9]+/g,'-');
const g=document.createElement('span'),t=document.createElement('span'),b=document.createElement('button');
g.className='hr';t.className='tag';t.textContent=CN[c.dataset.c]||'';b.className='star';b.type='button';b.dataset.s=c.dataset.k;g.append(t,b);h.append(g)});
['fav',...CO].forEach(k=>{const s=document.createElement('section'),h=document.createElement('h2'),b=document.createElement('button'),n=document.createElement('span'),g=document.createElement('div');
s.className='course';s.dataset.course=k;if(k!='fav')s.dataset.c=k;
h.className='ch';b.type='button';b.className='ct';b.dataset.cs=k;b.textContent=CN[k];n.className='cnum';b.append(n);h.append(b);
g.className='cgrid';s.append(h,g);main.append(s);secs[k]={s,g,n,b}});
const place=()=>[...cards].sort((a,b)=>title(a).localeCompare(title(b))).forEach(c=>(FV.includes(c.dataset.k)?secs.fav:(secs[c.dataset.c]||secs.gen)).g.append(c));
const nc=()=>$$('nav button[data-f]').forEach(b=>{const k=b.dataset.f;let s=b.querySelector('.n');
if(!s){s=document.createElement('span');s.className='n';b.append(' ',s)}
s.textContent=k=='all'?cards.length:k=='fav'?cards.filter(c=>FV.includes(c.dataset.k)).length:cards.filter(c=>c.dataset.c==k).length});
const pin=()=>{cards.forEach(c=>{const on=FV.includes(c.dataset.k),b=c.querySelector('.star');b.textContent=on?'★':'☆';b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',(on?'Unpin ':'Pin ')+title(c))});place();nc()};
document.addEventListener('click',e=>{const s=e.target.dataset&&e.target.dataset.s;if(s){FV=FV.includes(s)?FV.filter(x=>x!=s):[...FV,s];ls.set('fav',FV);pin();ap()}});
const VF=['all','fav',...CO];let F=ls.get('filter','all');if(!VF.includes(F))F='all';
const ap=()=>{const q=$('#srch').value.trim().toLowerCase();let n=0;
cards.forEach(c=>{const s=(F=='all'||(F=='fav'&&FV.includes(c.dataset.k))||F==c.dataset.c)&&(!q||[...c.querySelectorAll('h2,h3')].map(x=>x.textContent).join(' ').toLowerCase().includes(q));c.hidden=!s;if(s)n++});
Object.entries(secs).forEach(([k,o])=>{const v=[...o.g.children].filter(c=>!c.hidden).length,shut=CL.includes(k)&&!q;
o.s.hidden=!v;o.s.classList.toggle('shut',shut);o.b.setAttribute('aria-expanded',!shut);o.n.textContent=`${v} tool${v==1?'':'s'}`});
$$('nav button[data-f]').forEach(b=>b.classList.toggle('on',b.dataset.f==F));
$('#cnt').textContent=n?`Showing ${n} of ${cards.length} tools.`:(F=='fav'&&!q?'No pinned tools yet. Press the star on a card to pin it.':'No tools match. Try another search or choose All tools.');
ls.set('filter',F)};
$('nav').onclick=e=>{const b=e.target.closest('button[data-f]');if(b){F=b.dataset.f;ap()}};
$('#srch').oninput=ap;
main.addEventListener('click',e=>{const b=e.target.closest('.ct');if(!b)return;const k=b.dataset.cs;CL=CL.includes(k)?CL.filter(x=>x!=k):[...CL,k];ls.set('collapsed',CL);ap()});
$('#exa').onclick=()=>{CL=[];ls.set('collapsed',CL);ap()};
$('#cla').onclick=()=>{CL=['fav',...CO];ls.set('collapsed',CL);ap()};
const byKey=k=>cards.find(c=>c.dataset.k==k);
const rcr=()=>{const r=$('#recent'),L=RC.filter(byKey);r.textContent='';r.hidden=!L.length;if(!L.length)return;
const s=document.createElement('span');s.textContent='Recently used:';r.append(s);
L.forEach(k=>{const a=document.createElement('a');a.href='#'+k;a.dataset.go=k;a.textContent=title(byKey(k));r.append(a)})};
const go=k=>{const c=byKey(k);if(!c)return false;F='all';$('#srch').value='';CL=CL.filter(x=>x!=c.closest('.course').dataset.course);ls.set('collapsed',CL);ap();
if(c.scrollIntoView)c.scrollIntoView({behavior:window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});
c.classList.add('flash');setTimeout(()=>c.classList.remove('flash'),1600);return true};
$('#recent').onclick=e=>{const k=e.target.dataset.go;if(k){e.preventDefault();if(go(k))history.replaceState(null,'','#'+k)}};
document.addEventListener('focusin',e=>{const c=e.target.closest&&e.target.closest('.card');if(!c)return;const k=c.dataset.k;if(RC[0]==k)return;RC=[k,...RC.filter(x=>x!=k)].slice(0,6);ls.set('recent',RC);rcr()});
const hs=()=>{let k='';try{k=decodeURIComponent(location.hash.slice(1))}catch{}if(k)go(k)};
addEventListener('hashchange',hs);
const sz=()=>{const h=$('header').offsetHeight,n=$('nav').offsetHeight;root.style.setProperty('--hh',h+'px');root.style.setProperty('--st',(h+n+8)+'px')};
addEventListener('resize',sz);
const u0=ls.get('ui',{})||{};$('#uis').value=['lg','xl'].includes(u0.s)?u0.s:'';$('#uih').checked=!!u0.h;
$('#disp').oninput=()=>{const s=$('#uis').value,h=$('#uih').checked;if(s)root.dataset.size=s;else delete root.dataset.size;if(h)root.dataset.contrast='high';else delete root.dataset.contrast;ls.set('ui',{s,h});sz();if(window.plt)plt()};
document.addEventListener('click',e=>{const d=$('#disp');if(d.open&&!d.contains(e.target))d.open=false});
pin();ap();rcr();sz();hs();

$$('#base input').forEach(i=>i.oninput=()=>{
const b=+i.dataset.b,s=i.value.trim().toLowerCase(),d='0123456789abcdef'.slice(0,b),ok=[...s].every(c=>d.includes(c));
i.classList.toggle('bad',!ok);
if(!s){$$('#base input').forEach(o=>o.value='');return}
if(!ok)return;
let n=0n;for(const c of s)n=n*BigInt(b)+BigInt(d.indexOf(c));
$$('#base input').forEach(o=>{if(o!==i)o.value=n.toString(+o.dataset.b).toUpperCase()})});

const BO=[['O(1)','Array index, hash lookup',n=>1],['O(log n)','Binary search',n=>Math.log2(n)],['O(n)','Linear search',n=>n],['O(n log n)','Merge sort, heap sort',n=>n*Math.log2(n)],['O(n²)','Bubble sort, nested loops',n=>n**2],['O(n³)','Naive matrix multiply',n=>n**3],['O(2ⁿ)','Subset enumeration',n=>2**n],['O(n!)','Brute-force permutations',n=>{let r=1;for(let i=2;i<=n&&isFinite(r);i++)r*=i;return r}]];
const tm=t=>{if(!isFinite(t))return 'never finishes';const U=[[1e-6,1e9,'ns'],[1e-3,1e6,'µs'],[1,1e3,'ms'],[60,1,'s'],[3600,1/60,'min'],[86400,1/3600,'hours'],[3.156e7,1/86400,'days'],[Infinity,1/3.156e7,'years']],[,k,u]=U.find(x=>t<x[0]),v=t*k;return (v>=1e6?v.toExponential(2):v.toLocaleString(undefined,{maximumFractionDigits:2}))+' '+u};
const bo=()=>{const n=Math.max(1,+$('#bign').value||1),r=Math.max(1,+$('#bips').value||1);
$('#bigo tbody').innerHTML=BO.map(([a,b,f])=>{const x=f(n);return `<tr><td>${a}</td><td>${b}</td><td>${isFinite(x)?(x>=1e15?x.toExponential(2):Math.max(1,Math.round(x)).toLocaleString()):'too large'}</td><td>${tm(x/r)}</td></tr>`}).join('')};
$('#bign').oninput=$('#bips').oninput=bo;bo();

const rx=()=>{const p=$('#rxp').value,fl=$('#rxf').value.replace(/[^dgimsuvy]/g,''),t=$('#rxt').value,o=$('#rxo'),c=$('#rxc');
if(!p){o.textContent=t;c.textContent='';return}
try{const r=new RegExp(p,fl.includes('g')?fl:fl+'g');let h='',l=0,n=0;const g=[];
for(const m of t.matchAll(r)){h+=esc(t.slice(l,m.index))+'<mark>'+esc(m[0])+'</mark>';l=m.index+m[0].length;n++;if(m.length>1&&n<=20)g.push(`#${n}: `+m.slice(1).map(x=>x===undefined?'(none)':x).join(' | '))}
o.innerHTML=h+esc(t.slice(l));c.textContent=n+(n==1?' match':' matches')+(g.length?'\nGroups\n'+g.join('\n'):'')}
catch(e){o.textContent=t;c.textContent=e.message}};
['#rxp','#rxf','#rxt'].forEach(s=>$(s).oninput=rx);rx();

const tt=()=>{const o=$('#tto'),s=$('#ttx').value.trim();
if(!s){o.innerHTML='';return}
const bad=m=>{o.innerHTML=`<div class="out">${m}</div>`},
e=s.replace(/\bAND\b/gi,'&&').replace(/\bOR\b/gi,'||').replace(/\bNOT\b/gi,'!').replace(/\bXOR\b/gi,'^').replace(/\bTRUE\b/gi,'1').replace(/\bFALSE\b/gi,'0'),
vs=[...new Set(e.match(/[A-Za-z_]\w*/g)||[])].sort();
if(vs.length>6)return bad('Use at most 6 variables.');
const rows=[];
for(let i=0;i<1<<vs.length;i++){const v={};vs.forEach((x,j)=>v[x]=i>>(vs.length-1-j)&1);
const z=e.replace(/[A-Za-z_]\w*/g,x=>v[x]);
if(!/^[01()!&|^\s]+$/.test(z))return bad('Invalid expression. Use variables, && || ! ^ and parentheses.');
let r;try{r=new Function('return !!('+z+')')()}catch{return bad('Invalid expression. Check operators and parentheses.')}
rows.push([vs.map(x=>v[x]),+r])}
const all=rows.every(r=>r[1]),none=rows.every(r=>!r[1]);
o.innerHTML='<table><thead><tr>'+vs.map(x=>`<th>${x}</th>`).join('')+'<th>Result</th></tr></thead><tbody>'+rows.map(([a,r])=>'<tr>'+a.map(x=>`<td>${x}</td>`).join('')+`<td class="${r?'t':''}">${r}</td></tr>`).join('')+`</tbody></table><p class="hint">${all?'Tautology: always true':none?'Contradiction: always false':'Contingent: true for some inputs'}</p>`};
$('#ttx').oninput=tt;tt();

const qd=()=>{const [a,b,c]=['qa','qb','qc'].map(i=>+$('#'+i).value),o=$('#qo');
if(!a){o.textContent=$('#qa').value===''?'Enter a, b and c.':'a cannot be 0 in a quadratic equation.';return}
const D=b*b-4*a*c,h=-b/(2*a),k=a*h*h+b*h+c,f=x=>+x.toFixed(6);
const L=[`Equation: ${a}x² ${b<0?'−':'+'} ${Math.abs(b)}x ${c<0?'−':'+'} ${Math.abs(c)} = 0`,`Step 1. Discriminant D = b² − 4ac = (${b})² − 4(${a})(${c}) = ${f(D)}`];
if(D>0){const s=Math.sqrt(D);L.push('Step 2. D > 0, so there are two distinct real roots.',`Step 3. x = (−b ± √D) / 2a = (${-b} ± ${f(s)}) / ${2*a}`,`x₁ = ${f((-b+s)/(2*a))}`,`x₂ = ${f((-b-s)/(2*a))}`)}
else if(D==0)L.push('Step 2. D = 0, so there is one repeated real root.',`Step 3. x = −b / 2a = ${f(h)}`);
else{const s=f(Math.abs(Math.sqrt(-D)/(2*a)));L.push('Step 2. D < 0, so there are two complex conjugate roots.','Step 3. x = (−b ± i√|D|) / 2a',`x₁ = ${f(h)} + ${s}i`,`x₂ = ${f(h)} − ${s}i`)}
L.push(`Vertex: (−b/2a, f(−b/2a)) = (${f(h)}, ${f(k)})`,`Axis of symmetry: x = ${f(h)}`,`Opens ${a>0?'upward (minimum)':'downward (maximum)'}`,`y-intercept: ${c}`);
o.textContent=L.join('\n')};
$('#quad').oninput=qd;qd();

const mxg=n=>$$('.mx').forEach(g=>{g.style.setProperty('--n',n);g.innerHTML='<input type="number" step="any" value="0" aria-label="Matrix cell">'.repeat(n*n)});
const mv=(id,n)=>{const v=[...$(id).children].map(i=>+i.value||0);return Array.from({length:n},(_,r)=>v.slice(r*n,r*n+n))};
const det=m=>m.length==2?m[0][0]*m[1][1]-m[0][1]*m[1][0]:m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]);
const mt=m=>m[0].map((_,j)=>m.map(r=>r[j]));
const mm=(a,b)=>a.map(r=>b[0].map((_,j)=>r.reduce((s,x,k)=>s+x*b[k][j],0)));
const mxc=()=>{const n=+$('#mxn').value,A=mv('#ma',n),B=mv('#mb',n),op=$('#mxo').value;let r;
if(op=='add')r=A.map((x,i)=>x.map((y,j)=>y+B[i][j]));else if(op=='mul')r=mm(A,B);else if(op=='detA')r=det(A);else if(op=='detB')r=det(B);else r=mt(op=='trA'?A:B);
$('#mxr').innerHTML=Array.isArray(r)?'<table>'+r.map(x=>'<tr>'+x.map(y=>`<td>${num(y)}</td>`).join('')+'</tr>').join('')+'</table>':`${op=='detA'?'det(A)':'det(B)'} = ${num(r)}`};
$('#mx').oninput=e=>{if(e.target.id=='mxn'){mxg(+e.target.value)}mxc()};
mxg(2);mxc();

const UN={Length:{m:1,km:1000,cm:.01,mm:.001,mi:1609.344,yd:.9144,ft:.3048,in:.0254},Mass:{kg:1,g:.001,mg:1e-6,mcg:1e-9,t:1000,lb:.45359237,oz:.028349523125},Volume:{mL:1,L:1000,tsp:4.92892,tbsp:14.7868,'fl oz':29.5735,cup:236.588},'Data Storage':{bit:.125,B:1,KB:1024,MB:1048576,GB:1073741824,TB:1099511627776},Speed:{'m/s':1,'km/h':1/3.6,mph:.44704,kn:.514444},Temperature:{'°C':0,'°F':0,K:0}};
const unf=()=>{const c=$('#uc').value,f=$('#uf').value,t=$('#ut').value,v=parseFloat($('#uv').value);
if(isNaN(v)){$('#ur').textContent='';return}
let r;if(c=='Temperature'){const k=f=='°C'?v+273.15:f=='°F'?(v-32)*5/9+273.15:v;r=t=='°C'?k-273.15:t=='°F'?(k-273.15)*9/5+32:k}else r=v*UN[c][f]/UN[c][t];
$('#ur').textContent=`${v} ${f} = ${num(r)} ${t}`};
const unc=()=>{const u=Object.keys(UN[$('#uc').value]),h=u.map(x=>`<option>${x}</option>`).join('');$('#uf').innerHTML=h;$('#ut').innerHTML=h;$('#ut').selectedIndex=1;unf()};
$('#uc').innerHTML=Object.keys(UN).map(x=>`<option>${x}</option>`).join('');
$('#uc').onchange=unc;$('#uv').oninput=$('#uf').onchange=$('#ut').onchange=unf;unc();

const NR={n:'',u:3,g:''};
let G=ls.get('gwa',{s:'ph',r:[{...NR}]});
const gc=()=>{const ph=G.s=='ph',lo=ph?1:0,hi=ph?5:4;let U=0,P=0;
G.r.forEach(x=>{const u=+x.u,g=parseFloat(x.g);if(u>0&&g>=lo&&g<=hi){U+=u;P+=u*g}});
$('#gout').textContent=U?`${ph?'GWA':'GPA'}: ${(P/U).toFixed(ph?3:2)}\nTotal units counted: ${U}`:'Enter units and grades to compute.';ls.set('gwa',G)};
const gr=()=>{const ph=G.s=='ph';$('#gs').value=G.s;
$('#grows').innerHTML=G.r.map((x,i)=>`<div class="sub"><input data-i="${i}" data-k="n" placeholder="Subject" aria-label="Subject" value="${esc(x.n)}"><input data-i="${i}" data-k="u" type="number" min="0" step="0.5" placeholder="Units" aria-label="Units" value="${esc(x.u)}"><input data-i="${i}" data-k="g" type="number" step="0.01" min="${ph?1:0}" max="${ph?5:4}" placeholder="${ph?'1.00–5.00':'0.00–4.00'}" aria-label="Grade" value="${esc(x.g)}"><button data-d="${i}" aria-label="Remove subject">Remove</button></div>`).join('');gc()};
$('#gwa').oninput=e=>{const i=e.target.dataset.i;if(i!==undefined){G.r[i][e.target.dataset.k]=e.target.value;gc()}};
$('#gwa').onclick=e=>{const d=e.target.dataset.d,id=e.target.id;
if(d!==undefined){G.r.splice(d,1);if(!G.r.length)G.r.push({...NR});gr()}
else if(id=='gadd'){G.r.push({...NR});gr()}
else if(id=='gclr'){G.r=[{...NR}];gr()}};
$('#gs').onchange=()=>{G.s=$('#gs').value;G.r.forEach(x=>x.g='');gr()};
gr();

const M={focus:25,short:5,long:15};
let mode='focus',left=1500,end=0,tick=null,ac=null,P=ls.get('pomo',{d:'',n:0});
if(P.d!=new Date().toDateString())P={d:new Date().toDateString(),n:0};
const pd=()=>{const m=String(Math.floor(left/60)).padStart(2,'0'),s=String(left%60).padStart(2,'0');$('#ptime').textContent=m+':'+s;document.title=tick?`${m}:${s} RDosio School`:'RDosio School Toolkit';$('#pcount').textContent=`Focus sessions completed today: ${P.n}`};
const beep=()=>{if(!ac)return;[0,.3,.6].forEach(t=>{const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+t;o.frequency.value=880;o.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(.25,s);g.gain.setValueAtTime(0,s+.2);o.start(s);o.stop(s+.25)})};
const pstop=()=>{clearInterval(tick);tick=null;$('#pgo').textContent='Start'};
const pset=m=>{pstop();mode=m;left=M[m]*60;$$('#pm [data-m]').forEach(b=>b.classList.toggle('on',b.dataset.m==m));pd()};
$('#pm').onclick=e=>{const t=e.target;
if(t.dataset.m)pset(t.dataset.m);
else if(t.id=='prst')pset(mode);
else if(t.id=='pgo'){
if(tick){pstop();pd();return}
try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}
end=Date.now()+left*1000;t.textContent='Pause';
tick=setInterval(()=>{left=Math.max(0,Math.round((end-Date.now())/1000));
if(!left){const f=mode=='focus';if(f){P.n++;ls.set('pomo',P);plog()}beep();pset(f?(P.n%4?'short':'long'):'focus');return}
pd()},250);pd()}};
pset('focus');

let D=ls.get('decks',{}),cur=ls.get('deck',''),ci=0,fl=false;
const fr=()=>{const names=Object.keys(D);if(!D[cur])cur=names[0]||'';
$('#fd').innerHTML=names.map(n=>`<option${n==cur?' selected':''}>${esc(n)}</option>`).join('');
const c=D[cur]||[];if(ci>=c.length)ci=0;const k=c[ci];
$('#fc').textContent=k?(fl?k[1]:k[0]):'Create a deck, then add cards.';
$('#fc').classList.toggle('back',fl&&!!k);
$('#fi').textContent=k?`Card ${ci+1} of ${c.length}. ${fl?'Answer':'Question'} shown. Click the card to flip.`:''};
$('#fcs').onclick=e=>{const id=e.target.id,c=D[cur]||[];
if(id=='fnd'){const n=$('#fn').value.trim();if(n&&!D[n]){D[n]=[];cur=n;ci=0;fl=false;$('#fn').value=''}}
else if(id=='fadd'){const q=$('#fq').value.trim(),a=$('#fa').value.trim();if(cur&&q&&a){c.push([q,a]);$('#fq').value=$('#fa').value='';ci=c.length-1;fl=false}}
else if(id=='fc')fl=!fl;
else if(id=='fnx'&&c.length){ci=(ci+1)%c.length;fl=false}
else if(id=='fpv'&&c.length){ci=(ci-1+c.length)%c.length;fl=false}
else if(id=='fsh'){for(let i=c.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[c[i],c[j]]=[c[j],c[i]]}ci=0;fl=false}
else if(id=='fdc'&&c.length){c.splice(ci,1);ci=0;fl=false}
else if(id=='fdd'&&cur&&confirm('Delete deck "'+cur+'"?')){delete D[cur];cur='';ci=0;fl=false}
else return;
ls.set('decks',D);ls.set('deck',cur);fr();qzd()};
$('#fd').onchange=()=>{cur=$('#fd').value;ci=0;fl=false;ls.set('deck',cur);fr()};
fr();

const au=s=>s.split('\n').map(x=>x.trim()).filter(Boolean).map(x=>{const[l,...f]=x.split(',');return{l:l.trim(),f:f.join(',').trim()}});
const ini=f=>f.split(/\s+/).filter(Boolean).map(x=>x.split('-').map(y=>y[0].toUpperCase()+'.').join('-')).join(' ');
const nm=x=>x.f?`${x.l}, ${x.f}`:x.l,nr=x=>x.f?`${x.f} ${x.l}`:x.l;
const AU={
apa:a=>{const n=a.map(x=>x.f?`${x.l}, ${ini(x.f)}`:x.l);return n.length<2?n[0]||'':n.slice(0,-1).join(', ')+', & '+n.at(-1)},
mla:a=>a.length<2?a[0]?nm(a[0]):'':a.length==2?nm(a[0])+', and '+nr(a[1]):nm(a[0])+', et al.',
chi:a=>{if(a.length<2)return a[0]?nm(a[0]):'';const r=a.slice(1).map(nr);return nm(a[0])+', '+(r.length>1?r.slice(0,-1).join(', ')+', and '+r.at(-1):'and '+r[0])}};
const e=s=>s?(/[.?!]$/.test(s.replace(/<\/?i>/g,''))?s:s+'.'):'',I=x=>x?`<i>${x}</i>`:'',Q=x=>x?`“${/[.?!]$/.test(x)?x:x+'.'}”`:'',j=a=>a.filter(Boolean).join(' '),c=(...a)=>a.filter(Boolean).join(', ');
const cf=()=>{const g=i=>$('#c'+i).value.trim(),s=g('s'),t=g('t'),a=au($('#ca').value),y=g('y'),ti=esc(g('ti')),so=esc(g('so')),pu=esc(g('pu')),v=esc(g('v')),is=esc(g('is')),pg=esc(g('pg')),u=esc(g('u')),at=AU[s](a.map(x=>({l:esc(x.l),f:esc(x.f)})));
$$('#cit [data-for]').forEach(l=>l.hidden=!l.dataset.for.includes(t));
let r;
if(s=='apa'){const d=`(${y||'n.d.'}).`;
r=t=='book'?j([e(at),d,e(I(ti)),e(pu),u]):t=='journal'?j([e(at),d,e(ti),e(I(so)+(v?', '+I(v):'')+(is?`(${is})`:'')+(pg?', '+pg:'')),u]):j([e(at),d,e(I(ti)),e(so),u])}
else if(s=='mla')r=t=='book'?j([e(at),e(I(ti)),e(c(pu,y))]):t=='journal'?j([e(at),Q(ti),e(c(I(so),v&&'vol. '+v,is&&'no. '+is,y,pg&&'pp. '+pg,u))]):j([e(at),Q(ti),e(c(I(so),pu,y,u))]);
else r=t=='book'?j([e(at),e(I(ti)),e(c(pu,y))]):t=='journal'?j([e(at),Q(ti),e(I(so)+(v?' '+v:'')+(is?', no. '+is:'')+(y?` (${y})`:'')+(pg?': '+pg:'')),e(u)]):j([e(at),Q(ti),e(so),e(y),e(u)]);
$('#cout').innerHTML=r};
$('#cit').oninput=cf;cf();
$('#ccp').onclick=()=>{const b=$('#ccp');navigator.clipboard&&navigator.clipboard.writeText($('#cout').textContent).then(()=>{b.textContent='Copied';setTimeout(()=>b.textContent='Copy citation',1200)})};

const EL={};
'H,Hydrogen,1.008,1;He,Helium,4.0026,2;Li,Lithium,6.94,3;Be,Beryllium,9.0122,4;B,Boron,10.81,5;C,Carbon,12.011,6;N,Nitrogen,14.007,7;O,Oxygen,15.999,8;F,Fluorine,18.998,9;Ne,Neon,20.18,10;Na,Sodium,22.99,11;Mg,Magnesium,24.305,12;Al,Aluminium,26.982,13;Si,Silicon,28.085,14;P,Phosphorus,30.974,15;S,Sulfur,32.06,16;Cl,Chlorine,35.45,17;Ar,Argon,39.948,18;K,Potassium,39.098,19;Ca,Calcium,40.078,20;Ti,Titanium,47.867,22;Cr,Chromium,51.996,24;Mn,Manganese,54.938,25;Fe,Iron,55.845,26;Co,Cobalt,58.933,27;Ni,Nickel,58.693,28;Cu,Copper,63.546,29;Zn,Zinc,65.38,30;Br,Bromine,79.904,35;Ag,Silver,107.87,47;Sn,Tin,118.71,50;I,Iodine,126.9,53;Ba,Barium,137.33,56;W,Tungsten,183.84,74;Pt,Platinum,195.08,78;Au,Gold,196.97,79;Hg,Mercury,200.59,80;Pb,Lead,207.2,82;U,Uranium,238.03,92'.split(';').forEach(s=>{const[x,n,m,z]=s.split(',');EL[x]={n,m:+m,z:+z}});
const parseF=s=>{const st=[{}],re=/([A-Z][a-z]?)(\d*)|(\()|\)(\d*)|(.)/g;let m;
while(m=re.exec(s)){if(m[5])return null;
if(m[3])st.push({});
else if(m[1]!==undefined){if(!EL[m[1]])return null;const o=st.at(-1);o[m[1]]=(o[m[1]]||0)+(+m[2]||1)}
else{if(st.length<2)return null;const o=st.pop(),k=+m[4]||1,p=st.at(-1);for(const x in o)p[x]=(p[x]||0)+o[x]*k}}
return st.length==1?st[0]:null};
const mmc=()=>{const s=$('#mf').value.replace(/\s/g,''),o=$('#mo');
if(!s){o.textContent='';return}
const p=parseF(s);
if(!p||!Object.keys(p).length){o.textContent='Unrecognized formula. Use element symbols with capital letters, for example Ca(OH)2 or C6H12O6. Only the elements listed below are supported.';return}
let T=0;const L=Object.entries(p).map(([x,n])=>{const w=EL[x].m*n;T+=w;return `${x} × ${n} = ${w.toFixed(3)}`});
o.textContent=L.join('\n')+`\nMolar mass = ${T.toFixed(3)} g/mol`};
$('#mf').oninput=mmc;mmc();
const eg=()=>{const q=$('#eq').value.trim().toLowerCase();
$('#els').innerHTML=Object.entries(EL).filter(([x,d])=>!q||x.toLowerCase()==q||d.n.toLowerCase().includes(q)||String(d.z)==q).map(([x,d])=>`<div class="el"><small>${d.z}</small><b>${x}</b>${d.n}<br>${d.m}</div>`).join('')||'No matching element in this list.'};
$('#eq').oninput=eg;eg();

const OF={VI:(V,I)=>({R:V/I,P:V*I}),VR:(V,R)=>({I:V/R,P:V*V/R}),VP:(V,P)=>({I:P/V,R:V*V/P}),IR:(I,R)=>({V:I*R,P:I*I*R}),IP:(I,P)=>({V:P/I,R:P/I/I}),RP:(R,P)=>({V:Math.sqrt(P*R),I:Math.sqrt(P/R)})};
const ohm=()=>{const o=$('#oo'),k=['V','I','R','P'].filter(x=>$('#o'+x).value!=='').slice(0,2);
if(k.length<2){o.textContent='Fill in any two of V, I, R and P.';return}
const a=k.map(x=>+$('#o'+x).value),r=OF[k.join('')](...a),all={...r,[k[0]]:a[0],[k[1]]:a[1]};
o.textContent=`Using ${k[0]} and ${k[1]}\nV = ${num(all.V)} V\nI = ${num(all.I)} A\nR = ${num(all.R)} Ω\nP = ${num(all.P)} W`+([all.V,all.I,all.R,all.P].every(isFinite)?'':'\nSome values are undefined. Check for zeros or negative power.')};
['V','I','R','P'].forEach(x=>$('#o'+x).oninput=ohm);ohm();
const sp=()=>{const r=$('#rs').value.split(/[\s,]+/).map(parseFloat).filter(x=>x>0);
$('#rso').textContent=r.length?`Series: ${num(r.reduce((a,b)=>a+b))} Ω\nParallel: ${num(1/r.reduce((a,b)=>a+1/b,0))} Ω`:''};
$('#rs').oninput=sp;sp();

const st=()=>{const d=$('#stx').value.split(/[\s,;]+/).filter(Boolean).map(Number),o=$('#sto');
if(!d.length||d.some(isNaN)){o.textContent=d.length?'Use numbers only.':'';return}
const n=d.length,s=[...d].sort((a,b)=>a-b),sum=d.reduce((a,b)=>a+b),mean=sum/n,ss=d.reduce((a,x)=>a+(x-mean)**2,0),cnt={};
const q=p=>{const i=(n-1)*p,l=Math.floor(i);return s[l]+(s[Math.min(l+1,n-1)]-s[l])*(i-l)};
d.forEach(x=>cnt[x]=(cnt[x]||0)+1);
const mx=Math.max(...Object.values(cnt)),mode=mx>1?Object.keys(cnt).filter(k=>cnt[k]==mx).join(', '):'none';
o.textContent=[`Count: ${n}`,`Sum: ${num(sum)}`,`Mean: ${num(mean)}`,`Median: ${num(q(.5))}`,`Mode: ${mode}`,`Min / Max: ${num(s[0])} / ${num(s[n-1])}`,`Range: ${num(s[n-1]-s[0])}`,`Q1 / Q3: ${num(q(.25))} / ${num(q(.75))}`,`Population variance: ${num(ss/n)}`,`Population SD: ${num(Math.sqrt(ss/n))}`,n>1?`Sample variance: ${num(ss/(n-1))}\nSample SD: ${num(Math.sqrt(ss/(n-1)))}`:'Sample SD needs 2 or more values'].join('\n')};
$('#stx').oninput=st;st();

const kin=()=>{const [u,a,t]=['ku','ka','kt'].map(i=>+$('#'+i).value);
$('#ko').textContent=`Final velocity v = u + at = ${num(u+a*t)} m/s\nDisplacement s = ut + ½at² = ${num(u*t+a*t*t/2)} m\nAverage velocity = ${num(u+a*t/2)} m/s`};
const prj=()=>{const [v,a,g]=['pv','pa','pg'].map(i=>+$('#'+i).value),r=a*Math.PI/180,o=$('#po');
if(!(g>0)||!(v>=0)){o.textContent='Speed must be 0 or more and g must be above 0.';return}
o.textContent=`Time of flight: ${num(2*v*Math.sin(r)/g)} s\nRange: ${num(v*v*Math.sin(2*r)/g)} m\nMaximum height: ${num((v*Math.sin(r))**2/(2*g))} m\nHorizontal speed: ${num(v*Math.cos(r))} m/s`};
$('#ph').oninput=()=>{kin();prj()};kin();prj();

const fin=()=>{const f=x=>x.toLocaleString(undefined,{maximumFractionDigits:2}),
[p,r,y,n]=['fp','fr','fy','fcn'].map(i=>+$('#'+i).value),[L,R,m]=['la','lr','lm'].map(i=>+$('#'+i).value);
if(n>0){const A=p*(1+r/100/n)**(n*y);$('#fo').textContent=`Final amount: ${f(A)}\nInterest earned: ${f(A-p)}`}else $('#fo').textContent='Compounds per year must be above 0.';
if(m>0){const k=R/1200,pay=k?L*k/(1-(1+k)**-m):L/m;$('#lo').textContent=`Monthly payment: ${f(pay)}\nTotal paid: ${f(pay*m)}\nTotal interest: ${f(pay*m-L)}`}else $('#lo').textContent='Months must be above 0.'};
$('#fin').oninput=fin;fin();

const syl=w=>{w=w.toLowerCase().replace(/[^a-z]/g,'');if(!w)return 0;if(w.length<4)return 1;const m=w.replace(/e$/,'').match(/[aeiouy]+/g);return Math.max(1,m?m.length:1)};
const wr=()=>{const t=$('#wx').value,w=t.match(/[\p{L}\p{N}'’-]+/gu)||[],o=$('#wo');
if(!w.length){o.textContent='';return}
const s=Math.max(1,(t.match(/[.!?]+(\s|$)/g)||[]).length),sy=w.reduce((a,x)=>a+syl(x),0),fre=206.835-1.015*w.length/s-84.6*sy/w.length;
o.textContent=`Words: ${w.length}\nCharacters: ${t.length} (${t.replace(/\s/g,'').length} without spaces)\nSentences: ${s}\nParagraphs: ${t.split(/\n\s*\n/).filter(x=>x.trim()).length}\nReading time: ${Math.max(1,Math.round(w.length/200))} min\nSpeaking time: ${Math.max(1,Math.round(w.length/130))} min\nFlesch reading ease: ${fre.toFixed(1)} (English text; higher is easier)`};
$('#wx').oninput=wr;wr();

const hx=(r,g,b)=>'#'+[r,g,b].map(x=>Math.round(x).toString(16).padStart(2,'0')).join('');
const rgb2hsl=(r,g,b)=>{r/=255;g/=255;b/=255;const M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m,l=(M+m)/2,s=d?d/(1-Math.abs(2*l-1)):0;let h=d?M==r?((g-b)/d)%6:M==g?(b-r)/d+2:(r-g)/d+4:0;return[(h*60+360)%360,s*100,l*100]};
const hsl2rgb=(h,s,l)=>{s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,9-k(n),1));return[f(0)*255,f(8)*255,f(4)*255]};
const colUp=(r,g,b,from)=>{const[h,s,l]=rgb2hsl(r,g,b),R=Math.round;
if(from!='cp')$('#cp').value=hx(r,g,b);
if(from!='chx')$('#chx').value=hx(r,g,b);
if(from!='crg')$('#crg').value=`rgb(${R(r)}, ${R(g)}, ${R(b)})`;
if(from!='chs')$('#chs').value=`hsl(${R(h)}, ${R(s)}%, ${R(l)}%)`};
const nums=s=>s.match(/\d+(\.\d+)?/g);
$('#cp').oninput=e=>{const v=e.target.value;colUp(...[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)),'cp')};
$('#chx').oninput=e=>{let v=e.target.value.trim().replace('#','');if(v.length==3)v=[...v].map(x=>x+x).join('');if(/^[0-9a-f]{6}$/i.test(v))colUp(...[0,2,4].map(i=>parseInt(v.slice(i,i+2),16)),'chx')};
$('#crg').oninput=e=>{const m=nums(e.target.value);if(m&&m.length>=3&&m.slice(0,3).every(x=>+x<=255))colUp(+m[0],+m[1],+m[2],'crg')};
$('#chs').oninput=e=>{const m=nums(e.target.value);if(m&&m.length>=3&&+m[0]<=360&&+m[1]<=100&&+m[2]<=100)colUp(...hsl2rgb(+m[0],+m[1],+m[2]),'chs')};
colUp(37,99,168,'');

const jj=n=>{try{$('#jo').textContent=JSON.stringify(JSON.parse($('#jx').value),null,n)}catch(x){$('#jo').textContent='Invalid JSON: '+x.message}};
$('#jf').onclick=()=>jj(2);$('#jm').onclick=()=>jj(0);jj(2);

const EN={b64e:s=>btoa(String.fromCharCode(...new TextEncoder().encode(s))),b64d:s=>new TextDecoder().decode(Uint8Array.from(atob(s.trim()),c=>c.charCodeAt(0))),ue:s=>encodeURIComponent(s),ud:s=>decodeURIComponent(s)};
$('#enc').onclick=e=>{const k=e.target.dataset.e;if(!k)return;try{$('#eo').textContent=EN[k]($('#ex').value)}catch{$('#eo').textContent='Could not convert. Check that the input matches the chosen operation.'}};

const fac=n=>{if(n==1)return '1';const r=[];for(let p=2;p*p<=n;p++){let k=0;while(n%p==0){n/=p;k++}if(k)r.push(k>1?`${p}^${k}`:p)}if(n>1)r.push(n);return r.join(' × ')};
const gcd=(x,y)=>y?gcd(y,x%y):x;
const nt=()=>{const a=+$('#na').value,b=+$('#nb').value,o=$('#no'),ok=x=>Number.isInteger(x)&&x>=1&&x<=1e12,pr=n=>n>1&&fac(n)==String(n)?' (prime)':'';
if(!ok(a)||!ok(b)){o.textContent='Enter whole numbers from 1 to 1,000,000,000,000.';return}
const g=gcd(a,b);
o.textContent=`${a} = ${fac(a)}${pr(a)}\n${b} = ${fac(b)}${pr(b)}\nGCD = ${g}\nLCM = ${(BigInt(a)/BigInt(g)*BigInt(b)).toString()}`};
$('#nt').oninput=nt;nt();

const fgf=()=>{const [c,w,t]=['fgc','fgw','fgt'].map(i=>+$('#'+i).value),o=$('#fgo');
if(!(w>0&&w<=100)){o.textContent='Final exam weight must be between 0 and 100.';return}
const r=(t-c*(1-w/100))/(w/100);
o.textContent=`Score needed on the final: ${num(+r.toFixed(2))}%`+(r>100?'\nThis is above 100%, so the target is out of reach without extra credit.':r<=0?'\nYou already reach this target even with a score of 0.':'')};
$('#fg').oninput=fgf;fgf();

const be=()=>{const [f,p,v]=['bf','bp','bv'].map(i=>+$('#'+i).value),o=$('#beo'),cm=p-v;
if(!(p>0)||!(cm>0)){o.textContent='Price must be above the variable cost per unit.';return}
const u=f/cm;o.textContent=`Contribution margin: ${num(cm)} per unit (${num(+(cm/p*100).toFixed(2))}% of price)\nBreak-even units: ${num(+u.toFixed(2))} (round up to ${Math.ceil(u)})\nBreak-even revenue: ${num(Math.ceil(u)*p)}`};
$('#be').oninput=be;be();

const sol=()=>{const [n,v]=['sn','sv'].map(i=>+$('#'+i).value);
$('#sm').textContent=v>0?`Molarity = ${num(n/v)} M`:'Volume must be above 0.';
const [m1,v1,m2]=['d1','dv','d2'].map(i=>+$('#'+i).value);
$('#dr').textContent=m2>0?`V₂ = M₁V₁ / M₂ = ${num(m1*v1/m2)} (same unit as V₁)\nSolvent to add = ${num(m1*v1/m2-v1)}`:'M₂ must be above 0.';
const x=+$('#phv').value,o=$('#pho');let pH=x;
if($('#phm').value=='h'){if(!(x>0)){o.textContent='[H⁺] must be above 0.';return}pH=-Math.log10(x)}
o.textContent=`pH = ${num(+pH.toFixed(4))}\npOH = ${num(+(14-pH).toFixed(4))}\n[H⁺] = ${(10**-pH).toExponential(3)} M\n[OH⁻] = ${(10**-(14-pH)).toExponential(3)} M\n${pH<7?'Acidic':pH>7?'Basic':'Neutral'} at 25 °C`};
$('#sol').oninput=sol;sol();

const gas=()=>{const R=.082057,v=['gp','gv','gn','gt'].map(i=>$('#'+i).value),m=v.map((x,i)=>x===''?i:-1).filter(i=>i>=0),o=$('#go');
if(m.length!=1){o.textContent='Leave exactly one of P, V, n and T empty to solve for it.';return}
const [P,V,n,T]=v.map(x=>+x),r=[()=>n*R*T/V,()=>n*R*T/P,()=>P*V/(R*T),()=>P*V/(n*R)][m[0]]();
o.textContent=`${['P (atm)','V (L)','n (mol)','T (K)'][m[0]]} = ${num(+r.toPrecision(6))}\nUses PV = nRT with R = 0.082057 L·atm/(mol·K)`};
$('#gas').oninput=gas;gas();

const pp=s=>{const t=s.replace(/\s/g,'').replace(/\*/g,'').replace(/-/g,'+-').split('+').filter(Boolean),m={};
if(!t.length)return null;
for(const x of t){const r=x.match(/^(-?)(\d*\.?\d*)(x(?:\^(\d+))?)?$/);if(!r||(!r[2]&&!r[3]))return null;
const c=(r[2]===''?1:+r[2])*(r[1]?-1:1),k=r[3]?(r[4]===undefined?1:+r[4]):0;m[k]=(m[k]||0)+c}
return m};
const ps=m=>{const k=Object.keys(m).map(Number).sort((a,b)=>b-a).filter(x=>Math.abs(m[x])>1e-12);
if(!k.length)return '0';
return k.map((x,i)=>{const c=m[x],a=+Math.abs(c).toFixed(6),body=(a==1&&x?'':a)+(x?'x'+(x>1?'^'+x:''):'');return (i?(c<0?' − ':' + '):(c<0?'−':''))+body}).join('')};
const pv=(m,x)=>Object.entries(m).reduce((s,[k,c])=>s+c*x**k,0);
const cal=()=>{const m=pp($('#cpf').value),o=$('#cpo');
if(!m){o.textContent='Use terms like 3x^2 - 2x + 5 with whole-number powers of 0 or more.';return}
const d={},F={};
for(const k in m){const n=+k;if(n>0)d[n-1]=(d[n-1]||0)+m[k]*n;F[n+1]=m[k]/(n+1)}
const x=+$('#cpx').value,a=+$('#cpa').value,b=+$('#cpb').value,r=v=>num(+v.toFixed(8));
o.textContent=`f(x) = ${ps(m)}\nf′(x) = ${ps(d)}\n∫ f(x) dx = ${ps(F)} + C\n\nf(${x}) = ${r(pv(m,x))}\nf′(${x}) = ${r(pv(d,x))}\nDefinite integral from ${a} to ${b} = ${r(pv(F,b)-pv(F,a))}`};
$('#cal').oninput=cal;cal();

let NQ=null,ND=false,NS=ls.get('drill',{r:0,t:0});
const NB={2:'binary',10:'decimal',16:'hexadecimal'},rnd=n=>Math.floor(Math.random()*n);
const nsc=()=>{$('#nds').textContent=`Score: ${NS.r} of ${NS.t} correct`};
const ndq=fo=>{const n=1+rnd(255),[f,t]=[[10,2],[10,16],[2,10],[16,10]][rnd(4)];
NQ=n.toString(t).toUpperCase();ND=false;
$('#ndq').textContent=`Convert ${n.toString(f).toUpperCase()} (${NB[f]}) to ${NB[t]}.`;
$('#nda').value='';$('#ndf').textContent='';if(fo)$('#nda').focus()};
const ndk=()=>{const z=s=>s.replace(/^0+(?=.)/,''),a=z($('#nda').value.trim().toUpperCase());
if(!a||ND)return;ND=true;const ok=a==z(NQ);NS.t++;if(ok)NS.r++;ls.set('drill',NS);
$('#ndf').textContent=ok?'Correct.':`Not quite. The answer is ${NQ}.`;nsc()};
$('#nd').onclick=e=>{const id=e.target.id;
if(id=='ndc')ndk();else if(id=='ndn')ndq(true);else if(id=='ndr'){NS={r:0,t:0};ls.set('drill',NS);nsc()}};
$('#nda').onkeydown=e=>{if(e.key=='Enter')ndk()};
ndq(false);nsc();

let TK=ls.get('tasks',[]);
const tkr=()=>{const T=new Date();T.setHours(0,0,0,0);
TK.sort((a,b)=>(+!!a.x-+!!b.x)||((a.d||'9')>(b.d||'9')?1:(a.d||'9')<(b.d||'9')?-1:0));
$('#tkl').innerHTML=TK.length?TK.map((k,i)=>{const dl=k.d?Math.round((new Date(k.d+'T00:00')-T)/864e5):null,
s=dl===null?'':k.x?k.d:dl<0?`${-dl} day${dl==-1?'':'s'} overdue`:dl==0?'due today':`${dl} day${dl==1?'':'s'} left`;
return `<div class="tk${k.x?' done':''}"><label><input type="checkbox" data-t="${i}"${k.x?' checked':''}>${esc(k.n)}</label><span>${s}</span><button data-r="${i}" aria-label="Remove task">Remove</button></div>`}).join(''):'<p class="hint">No tasks yet. Add one above.</p>'};
$('#tk').onclick=e=>{const t=e.target;
if(t.id=='tka'){const n=$('#tkn').value.trim();if(!n)return;TK.push({n,d:$('#tkd').value,x:false});$('#tkn').value='';$('#tkd').value=''}
else if(t.dataset.r!==undefined)TK.splice(t.dataset.r,1);
else if(t.dataset.t!==undefined)TK[t.dataset.t].x=t.checked;
else return;
ls.set('tasks',TK);tkr();wkr()};
tkr();

let ZQ=null;
const qzd=()=>{const v=$('#qzd').value,n=Object.keys(D);
$('#qzd').innerHTML=n.map(x=>`<option>${esc(x)}</option>`).join('');
$('#qzd').value=D[v]?v:(D[cur]?cur:n[0]||'')};
const shuf=a=>[...a].sort(()=>Math.random()-.5);
const qzn=()=>{const z=ZQ;
if(z.i>=z.c.length){$('#qzq').textContent=`Quiz finished: ${z.r} of ${z.c.length} correct.`;$('#qzo').innerHTML='';$('#qzp').textContent='Press Start quiz to try again.';ZQ=null;return}
const k=z.c[z.i],opts=shuf([k[1],...shuf(z.c.filter(x=>x!==k&&x[1]!==k[1]).map(x=>x[1])).slice(0,3)]);
z.a=k[1];z.w=false;
$('#qzq').textContent=k[0];
$('#qzo').innerHTML=opts.map(o=>`<button data-o="${esc(o)}">${esc(o)}</button>`).join('');
$('#qzp').textContent=`Question ${z.i+1} of ${z.c.length}`};
$('#qz').onclick=e=>{const t=e.target;
if(t.id=='qzs'){const dk=D[$('#qzd').value]||[];
if(dk.length<2){$('#qzq').textContent='Add at least 2 cards to a deck in Flashcard Deck Maker, then start the quiz.';$('#qzo').innerHTML='';ZQ=null;return}
ZQ={c:shuf(dk),i:0,r:0};qzn()}
else if(t.dataset.o!==undefined&&ZQ&&!ZQ.w){const z=ZQ,ok=t.dataset.o==z.a;z.w=true;if(ok)z.r++;
t.classList.add(ok?'ok':'no');
if(!ok)$$('#qzo button').forEach(b=>{if(b.dataset.o==z.a)b.classList.add('ok')});
setTimeout(()=>{z.i++;if(ZQ===z)qzn()},1000)}};
qzd();

const DY=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
let PL=ls.get('plan',{});
const pl=()=>{let h='<table><thead><tr><th>Time</th>'+DY.map(d=>`<th>${d}</th>`).join('')+'</tr></thead><tbody>';
for(let t=6;t<=21;t++)h+=`<tr><th>${t%12||12} ${t<12?'am':'pm'}</th>`+DY.map((d,i)=>`<td><input data-p="${i}-${t}" aria-label="${d} ${t%12||12} ${t<12?'am':'pm'}" value="${esc(PL[i+'-'+t]||'')}"></td>`).join('')+'</tr>';
$('#plg').innerHTML=h+'</tbody></table>'};
$('#plan').oninput=e=>{const k=e.target.dataset.p;if(!k)return;if(e.target.value)PL[k]=e.target.value;else delete PL[k];ls.set('plan',PL)};
$('#plan').onclick=e=>{const id=e.target.id;
if(id=='plp'){document.body.dataset.print='plan';window.print()}
else if(id=='plc'&&confirm('Clear the whole timetable?')){PL={};ls.set('plan',PL);pl()}};
window.onafterprint=()=>{delete document.body.dataset.print};
pl();

const gj=(A,B)=>{const n=A.length,M=A.map((r,i)=>[...r,...B[i]]);let d=1;
for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(M[r][c])>Math.abs(M[p][c]))p=r;
if(Math.abs(M[p][c])<1e-12)return{d:0};
if(p!=c){[M[p],M[c]]=[M[c],M[p]];d=-d}
const v=M[c][c];d*=v;M[c]=M[c].map(x=>x/v);
for(let r=0;r<n;r++)if(r!=c){const f=M[r][c];M[r]=M[r].map((x,k)=>x-f*M[c][k])}}
return{d,X:M.map(r=>r.slice(n))}};
const LD={2:[2,1,5,1,-1,1],3:[2,1,-1,8,-3,-1,2,-11,-2,1,2,-3]};
const lgb=n=>{const g=$('#lsg');g.style.setProperty('--n',n+1);g.innerHTML=LD[n].map(v=>`<input type="number" step="any" value="${v}" aria-label="Coefficient">`).join('')};
const lin=()=>{const n=+$('#lsn').value,v=[...$('#lsg').children].map(i=>+i.value||0),A=[],b=[],o=$('#lso');
for(let r=0;r<n;r++){A.push(v.slice(r*(n+1),r*(n+1)+n));b.push([v[r*(n+1)+n]])}
const s=gj(A,b);
if(!s.X){o.textContent='det(A) = 0, so there is no unique solution and A has no inverse.';return}
const inv=gj(A,A.map((_,i)=>A.map((_,j)=>+(i==j)))).X;
o.innerHTML='xyz'.slice(0,n).split('').map((c,i)=>`${c} = ${num(+s.X[i][0].toFixed(8))}`).join('\n')+`\ndet(A) = ${num(+s.d.toFixed(8))}\nInverse of A:<table>${inv.map(r=>'<tr>'+r.map(x=>`<td>${num(+x.toFixed(6))}</td>`).join('')+'</tr>').join('')}</table>`};
$('#lin').oninput=e=>{if(e.target.id=='lsn')lgb(+e.target.value);lin()};
lgb(2);lin();

const cl=x=>Math.abs(x)<1e-12?0:x;
const tr=()=>{const v=+$('#trv').value,deg=$('#tru').value=='d',r=deg?v*Math.PI/180:v,s=cl(Math.sin(r)),c=cl(Math.cos(r)),f=x=>num(+x.toPrecision(10));
$('#tro').textContent=`${f(v)} ${deg?'degrees':'radians'} = ${deg?f(r)+' radians':f(v*180/Math.PI)+' degrees'}\nsin = ${f(s)}\ncos = ${f(c)}\ntan = ${c?f(s/c):'undefined'}`};
$('#trv').oninput=$('#tru').oninput=tr;tr();
const TA=[0,30,45,60,90,120,135,150,180,210,225,240,270,300,315,330,360],TR=['0','π/6','π/4','π/3','π/2','2π/3','3π/4','5π/6','π','7π/6','5π/4','4π/3','3π/2','5π/3','7π/4','11π/6','2π'];
const TS={0:'0',30:'1/2',45:'√2/2',60:'√3/2',90:'1'},TC={0:'1',30:'√3/2',45:'√2/2',60:'1/2',90:'0'},TT={0:'0',30:'√3/3',45:'1',60:'√3',90:'undefined'};
const sg=x=>Math.abs(x)<1e-9?0:Math.sign(x);
const tex=(m,ref,s)=>{const v=m[ref];return v=='0'||v=='undefined'||s>=0?v:'−'+v};
$('#trt tbody').innerHTML=TA.map((a,i)=>{const ref=a<=90?a:a<=180?180-a:a<=270?a-180:360-a,r=a*Math.PI/180,s=sg(Math.sin(r)),c=sg(Math.cos(r));
return `<tr><td>${a}°</td><td>${TR[i]}</td><td>${tex(TS,ref,s)}</td><td>${tex(TC,ref,c)}</td><td>${tex(TT,ref,s*c)}</td></tr>`}).join('');

let ip=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ip=e;$('#inst').hidden=false});
$('#inst').onclick=async()=>{if(!ip)return;ip.prompt();await ip.userChoice;ip=null;$('#inst').hidden=true};
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});

const nsd=()=>{const [D,H,Q]=['nsd1','nsd2','nsd3'].map(i=>+$('#'+i).value);
$('#nsdo').textContent=D>0&&H>0&&Q>0?`Give ${num(+(D/H*Q).toFixed(3))} (tablets, or mL for a liquid)`:'Enter positive numbers in all three fields.';
const [m,w]=['nsw1','nsw2'].map(i=>+$('#'+i).value),c=+$('#nsw3').value;
$('#nswo').textContent=m>0&&w>0?`Dose = ${num(+(m*w).toFixed(3))} mg`+(c>0?`\nVolume = ${num(+(m*w/c).toFixed(3))} mL`:''):'Enter the dose per kg and the weight.'};
$('#nsdose').oninput=nsd;nsd();

const nsv=()=>{const V=+$('#nsvv').value,t=(+$('#nsvh').value||0)*60+(+$('#nsvm').value||0),f=+$('#nsvf').value,o=$('#nsvo');
if(!(V>0&&t>0)){o.textContent='Enter the volume and a time above 0.';return}
const r=V/(t/60),g=V*f/t;
o.textContent=`Pump rate = ${num(+r.toFixed(1))} mL/hr\nGravity drip = ${num(+g.toFixed(1))} gtt/min (about ${Math.round(g)} drops per minute)`};
$('#nsiv').oninput=nsv;nsv();

let bu='m';
const nsb=()=>{const u=$('#nsbu').value,hF=$('#nsbh'),wF=$('#nsbw');
if(u!=bu){const h=+hF.value,w=+wF.value;
if(u=='i'){hF.value=+(h/2.54).toFixed(1);wF.value=+(w*2.20462).toFixed(1)}else{hF.value=+(h*2.54).toFixed(1);wF.value=+(w/2.20462).toFixed(1)}
bu=u}
const h=+hF.value*(u=='i'?2.54:1),w=+wF.value/(u=='i'?2.20462:1),o=$('#nsbo');
if(!(h>0&&w>0)){o.textContent='Enter height and weight.';return}
const b=w/(h/100)**2;
o.textContent=`BMI = ${b.toFixed(1)} kg/m² (${b<18.5?'underweight':b<25?'normal weight':b<30?'overweight':'obesity'})\nBSA (Mosteller) = ${Math.sqrt(h*w/3600).toFixed(2)} m²\nHeight = ${num(+h.toFixed(1))} cm, weight = ${num(+w.toFixed(1))} kg`};
$('#nsbmi').oninput=nsb;nsb();

const nsm=()=>{const S=+$('#nsms').value,D=+$('#nsmd').value,o=$('#nsmo');
if(!(S>0&&D>0&&S>D)){o.textContent='Enter systolic and diastolic pressures, with systolic higher.';return}
const c=S>180||D>120?'Hypertensive crisis range':S>=140||D>=90?'Stage 2 hypertension range':S>=130||D>=80?'Stage 1 hypertension range':S>=120?'Elevated':'Normal';
o.textContent=`MAP = (SBP + 2 × DBP) / 3 = ${num(+((S+2*D)/3).toFixed(1))} mmHg\nPulse pressure = ${S-D} mmHg\nAdult BP category (AHA): ${c}`};
$('#nsvit').oninput=nsm;nsm();

const nsg=()=>{const [e,v,m]=['nsge','nsgv','nsgm'].map(i=>+$('#'+i).value),t=e+v+m;
$('#nsgo').textContent=`GCS = ${t} (E${e} V${v} M${m})\n${t>=13?'Mild':t>=9?'Moderate':'Severe'} impairment (mild 13–15, moderate 9–12, severe 3–8)`};
$('#nsgcs').oninput=nsg;nsg();

const abg=()=>{const [p,c,b]=['nsph','nspc','nshc'].map(i=>parseFloat($('#'+i).value)),o=$('#nsao');
if([p,c,b].some(isNaN)){o.textContent='Enter pH, PaCO₂ and HCO₃⁻.';return}
const ra=c>45,rl=c<35,ma=b<22,ml=b>26;let t;
if(p<7.35)t=ra&&ma?'Mixed respiratory and metabolic acidosis':ra?`Respiratory acidosis, ${ml?'partially compensated':'uncompensated'}`:ma?`Metabolic acidosis, ${rl?'partially compensated':'uncompensated'}`:'Acidemia with normal PaCO₂ and HCO₃⁻. Recheck the values.';
else if(p>7.45)t=rl&&ml?'Mixed respiratory and metabolic alkalosis':rl?`Respiratory alkalosis, ${ma?'partially compensated':'uncompensated'}`:ml?`Metabolic alkalosis, ${ra?'partially compensated':'uncompensated'}`:'Alkalemia with normal PaCO₂ and HCO₃⁻. Recheck the values.';
else if(!ra&&!rl&&!ma&&!ml)t='Normal acid–base status';
else if(p<7.4)t=ra?'Respiratory acidosis, fully compensated':ma?'Metabolic acidosis, fully compensated':'Normal pH with abnormal values. Possible mixed disorder.';
else t=rl?'Respiratory alkalosis, fully compensated':ml?'Metabolic alkalosis, fully compensated':'Normal pH with abnormal values. Possible mixed disorder.';
o.textContent=`${t}\n\nReference: pH 7.35–7.45, PaCO₂ 35–45 mmHg, HCO₃⁻ 22–26 mEq/L`};
$('#nsabg').oninput=abg;abg();

let IO=ls.get('io',[]);
const ior=()=>{const s=t=>IO.filter(x=>x.t==t).reduce((a,x)=>a+x.a,0),i=s('i'),o=s('o');
$('#nsil').innerHTML=IO.map((x,k)=>`<div class="tk"><span class="nm">${x.t=='i'?'Intake':'Output'}: ${esc(x.n||'(no label)')}</span><span>${num(x.a)} mL</span><button data-ir="${k}" aria-label="Remove entry">Remove</button></div>`).join('');
$('#nsis').textContent=IO.length?`Total intake: ${num(i)} mL\nTotal output: ${num(o)} mL\nNet balance: ${i-o>0?'+':''}${num(i-o)} mL`:''};
$('#nsio').onclick=e=>{const t=e.target;
if(t.id=='nsiadd'){const a=+$('#nsia').value;if(!(a>0))return;IO.push({t:$('#nsit').value,n:$('#nsin').value.trim(),a});$('#nsin').value=$('#nsia').value=''}
else if(t.dataset.ir!==undefined)IO.splice(t.dataset.ir,1);
else if(t.id=='nsic'){if(!IO.length||!confirm('Clear all entries?'))return;IO=[]}
else return;
ls.set('io',IO);ior()};
ior();

const sbar=()=>{$('#nsso').textContent=['Situation','Background','Assessment','Recommendation'].map((n,i)=>{const v=$('#nss'+(i+1)).value.trim();return v?`${n[0]}: ${v}`:''}).filter(Boolean).join('\n')};
$('#nssbar').oninput=sbar;sbar();
$('#nssc').onclick=()=>{const b=$('#nssc');navigator.clipboard&&navigator.clipboard.writeText($('#nsso').textContent).then(()=>{b.textContent='Copied';setTimeout(()=>b.textContent='Copy handoff',1200)})};

const LB=[['Sodium (Na⁺)','135–145 mEq/L'],['Potassium (K⁺)','3.5–5.0 mEq/L'],['Chloride (Cl⁻)','98–106 mEq/L'],['Bicarbonate (HCO₃⁻)','22–29 mEq/L'],['BUN','7–20 mg/dL'],['Creatinine','0.6–1.3 mg/dL'],['Glucose, fasting','70–99 mg/dL'],['Calcium, total','8.5–10.2 mg/dL'],['Magnesium','1.7–2.2 mg/dL'],['Phosphate','2.5–4.5 mg/dL'],['WBC','4,500–11,000 cells/µL'],['Hemoglobin, male','13.2–16.6 g/dL'],['Hemoglobin, female','11.6–15.0 g/dL'],['Hematocrit, male','38.3–48.6%'],['Hematocrit, female','35.5–44.9%'],['Platelets','150,000–450,000 cells/µL'],['INR (not on anticoagulant)','0.8–1.2'],['PT','11–13.5 seconds'],['aPTT','25–35 seconds'],['HbA1c','Below 5.7%'],['Albumin','3.5–5.0 g/dL'],['Total bilirubin','0.1–1.2 mg/dL'],['AST','8–48 U/L'],['ALT','7–55 U/L'],['Arterial pH','7.35–7.45'],['PaCO₂','35–45 mmHg'],['PaO₂','80–100 mmHg'],['Arterial HCO₃⁻','22–26 mEq/L'],['Lactate','0.5–2.0 mmol/L']];
const AB=[['AC','Before meals'],['ADL','Activities of daily living'],['BID','Twice a day'],['BP','Blood pressure'],['CBC','Complete blood count'],['CHF','Congestive heart failure'],['COPD','Chronic obstructive pulmonary disease'],['CVA','Cerebrovascular accident (stroke)'],['DM','Diabetes mellitus'],['DNR','Do not resuscitate'],['DVT','Deep vein thrombosis'],['Dx','Diagnosis'],['ECG / EKG','Electrocardiogram'],['GCS','Glasgow Coma Scale'],['HTN','Hypertension'],['Hx','History'],['I&O','Intake and output'],['IM','Intramuscular'],['IV','Intravenous'],['LOC','Level of consciousness'],['MI','Myocardial infarction'],['NG','Nasogastric'],['NKDA','No known drug allergies'],['NPO','Nothing by mouth'],['OOB','Out of bed'],['PC','After meals'],['PERRLA','Pupils equal, round, reactive to light and accommodation'],['PO','By mouth'],['PRN','As needed'],['QID','Four times a day'],['RR','Respiratory rate'],['SBAR','Situation, background, assessment, recommendation'],['SC / subcut','Subcutaneous'],['SOB','Shortness of breath'],['SpO₂','Peripheral oxygen saturation'],['STAT','Immediately'],['TID','Three times a day'],['UTI','Urinary tract infection'],['WNL','Within normal limits']];
const tbl=(id,inp,L)=>{const q=$(inp).value.trim().toLowerCase(),r=L.filter(x=>x.join(' ').toLowerCase().includes(q));
$(id).innerHTML=r.length?r.map(x=>`<tr><td>${esc(x[0])}</td><td>${esc(x[1])}</td></tr>`).join(''):'<tr><td colspan="2">No match</td></tr>'};
$('#nslq').oninput=()=>tbl('#nsll','#nslq',LB);$('#nsaq').oninput=()=>tbl('#nsal','#nsaq',AB);
tbl('#nsll','#nslq',LB);tbl('#nsal','#nsaq',AB);

const tcf=()=>{const n=+$('#tcb').value,v=+$('#tcv').value,o=$('#tco'),lo=-(2**(n-1)),hi=2**(n-1)-1,g=s=>s.replace(/(.{4})(?=.)/g,'$1 ');
if(!Number.isInteger(v))o.textContent='Enter a whole number.';
else if(v<lo||v>hi)o.textContent=`${v} does not fit in ${n} bits. The signed range is ${lo.toLocaleString()} to ${hi.toLocaleString()}.`;
else{const u=((v%2**n)+2**n)%2**n;o.textContent=`${n}-bit binary: ${g(u.toString(2).padStart(n,'0'))}\nHex: ${u.toString(16).toUpperCase().padStart(n/4,'0')}\n`+(v<0?`By hand: write ${-v} in binary, invert every bit, then add 1.`:'A non-negative number is the same as plain binary.')}
const s=$('#tcr').value.replace(/\s/g,''),r=$('#tcro');
r.textContent=!s?'':!/^[01]{1,32}$/.test(s)?'Use only 0 and 1 (up to 32 bits).':`As unsigned: ${parseInt(s,2)}\nAs signed two's complement (${s.length} bits): ${s[0]=='1'?parseInt(s,2)-2**s.length:parseInt(s,2)}`};
$('#tc').oninput=tcf;tcf();

let SA=[],ST=null;
const srd=(a,h,s)=>{$('#srtb').innerHTML=a.map((v,i)=>`<span style="height:${v}%"${h.includes(i)?' class="h"':s.includes(i)?' class="s"':''}></span>`).join('')};
const srn=()=>{clearInterval(ST);SA=Array.from({length:+$('#srtn').value},()=>5+rnd(95));srd(SA,[],[]);$('#srti').textContent=''};
const srf=(k,a)=>{a=[...a];const F=[],p=(h=[])=>F.push([[...a],h]);
if(k=='bubble'){for(let i=0;i<a.length;i++)for(let j=0;j<a.length-1-i;j++){p([j,j+1]);if(a[j]>a[j+1]){[a[j],a[j+1]]=[a[j+1],a[j]];p([j,j+1])}}}
else if(k=='selection'){for(let i=0;i<a.length;i++){let m=i;for(let j=i+1;j<a.length;j++){p([m,j]);if(a[j]<a[m])m=j}if(m!=i){[a[i],a[m]]=[a[m],a[i]];p([i,m])}}}
else if(k=='insertion'){for(let i=1;i<a.length;i++){let j=i;while(j>0&&a[j-1]>a[j]){p([j-1,j]);[a[j-1],a[j]]=[a[j],a[j-1]];j--;p([j,j+1])}}}
else if(k=='merge'){const ms=(l,r)=>{if(r-l<2)return;const m=(l+r)>>1;ms(l,m);ms(m,r);const L=a.slice(l,m),R=a.slice(m,r);let i=0,j=0,q=l;while(i<L.length||j<R.length){a[q]=j>=R.length||(i<L.length&&L[i]<=R[j])?L[i++]:R[j++];p([q]);q++}};ms(0,a.length)}
else{const qs=(l,r)=>{if(l>=r)return;const pv=a[r];let i=l;for(let j=l;j<r;j++){p([j,r]);if(a[j]<pv){[a[i],a[j]]=[a[j],a[i]];p([i,j]);i++}}[a[i],a[r]]=[a[r],a[i]];p([i,r]);qs(l,i-1);qs(i+1,r)};qs(0,a.length-1)}
F.push([[...a],[]]);return F};
const srg=()=>{clearInterval(ST);const F=srf($('#srta').value,SA),tot=40000/+$('#srts').value,iv=Math.max(16,Math.min(600,tot/F.length)),st=Math.max(1,Math.round(iv*F.length/tot));let i=0;
$('#srti').textContent=`${F.length} steps recorded. Red bars are being compared or moved.`;
ST=setInterval(()=>{i=Math.min(F.length-1,i+st);const [a,h]=F[i],done=i==F.length-1;srd(a,h,done?a.map((_,k)=>k):[]);if(done)clearInterval(ST)},iv)};
$('#srtg').onclick=srg;$('#srtr').onclick=srn;$('#srtn').oninput=srn;$('#srta').onchange=()=>{clearInterval(ST);srd(SA,[],[])};
srn();

const snt=()=>{const m=$('#snip').value.trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/),p=+$('#snpx').value,o=$('#sno');
if(!m||m.slice(1).some(x=>+x>255)||!Number.isInteger(p)||p<0||p>32){o.textContent='Enter a valid IPv4 address and a prefix length from 0 to 32.';return}
const ip=m.slice(1).reduce((a,x)=>a*256+ +x,0),mask=p?(0xFFFFFFFF<<(32-p))>>>0:0,net=(ip&mask)>>>0,bc=(net|(~mask>>>0))>>>0,q=n=>[n>>>24,n>>>16&255,n>>>8&255,n&255].join('.'),two=p>=31;
o.textContent=`Network: ${q(net)}/${p}\nSubnet mask: ${q(mask)}\nWildcard mask: ${q(~mask>>>0)}\nBroadcast: ${q(bc)}\nFirst host: ${two?q(net):q(net+1)}\nLast host: ${two?q(bc):q(bc-1)}\nUsable hosts: ${(p==32?1:p==31?2:2**(32-p)-2).toLocaleString()}`};
$('#snet').oninput=snt;snt();

const PR={a:1,b:-3,c:2};
const compile=s=>{const t=s.toLowerCase().match(/asin|acos|atan|sin|cos|tan|sqrt|abs|ln|log|exp|pi|[a-z]|\d*\.?\d+|\S/g)||[],F={sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan,sqrt:Math.sqrt,abs:Math.abs,ln:Math.log,log:Math.log10,exp:Math.exp},K={pi:Math.PI,e:Math.E};let i=0;
const bad=()=>{throw new Error('parse')};
const E=()=>{let a=T();while(t[i]=='+'||t[i]=='-'){const o=t[i++],b=T(),l=a;a=o=='+'?x=>l(x)+b(x):x=>l(x)-b(x)}return a};
const T=()=>{let a=U();while(t[i]=='*'||t[i]=='/'||/^[a-z(\d.]/.test(t[i]||'')){const o=t[i]=='/'?'/':'*';if(t[i]=='*'||t[i]=='/')i++;const b=U(),l=a;a=o=='*'?x=>l(x)*b(x):x=>l(x)/b(x)}return a};
const U=()=>{if(t[i]=='-'){i++;const a=U();return x=>-a(x)}if(t[i]=='+'){i++;return U()}return P()};
const P=()=>{const a=A();if(t[i]=='^'){i++;const b=U();return x=>Math.pow(a(x),b(x))}return a};
const A=()=>{const k=t[i++];if(k===undefined)bad();
if(/^[\d.]/.test(k)){const v=parseFloat(k);if(isNaN(v))bad();return()=>v}
if(k=='('){const a=E();if(t[i++]!=')')bad();return a}
if(k=='x')return x=>x;
if(k=='a'||k=='b'||k=='c')return()=>PR[k];
if(Object.hasOwn(K,k)){const v=K[k];return()=>v}
if(Object.hasOwn(F,k)){if(t[i++]!='(')bad();const a=E(),f=F[k];if(t[i++]!=')')bad();return x=>f(a(x))}
bad()};
const f=E();if(i<t.length)bad();return f};
const plt=()=>{['a','b','c'].forEach(k=>{PR[k]=+$('#pg'+k).value;$('#pg'+k+'v').textContent=PR[k]});
const c=$('#pcv'),g=c.getContext&&c.getContext('2d');if(!g)return;
const dpr=window.devicePixelRatio||1,W=c.clientWidth||600,H=320;c.width=Math.round(W*dpr);c.height=H*dpr;g.setTransform(dpr,0,0,dpr,0,0);
const k=getComputedStyle($('#plot')),col=v=>k.getPropertyValue(v).trim(),xa=+$('#pxa').value,xb=+$('#pxb').value,e=$('#pe'),fs=[];e.textContent='';
for(const [id,cl] of [['#pf1','--rule'],['#pf2','--cc']]){const s=$(id).value.trim();if(!s)continue;try{fs.push([compile(s),col(cl)])}catch{e.textContent='Could not read one of the functions. Check the notes below the graph.';return}}
if(!(xb>xa)){e.textContent='"x to" must be larger than "x from".';return}
const N=Math.max(2,Math.round(W)),xs=Array.from({length:N+1},(_,i)=>xa+(xb-xa)*i/N),ys=fs.map(([f])=>xs.map(f));
const all=ys.flat().filter(v=>isFinite(v)&&Math.abs(v)<1e6).sort((a,b)=>a-b);
let lo=all.length?all[0]:-1,hi=all.length?all[all.length-1]:1;
if(all.length&&hi-lo>1e3){lo=all[Math.floor(all.length*.02)];hi=all[Math.floor(all.length*.98)]}
if(hi-lo<1e-9){lo-=1;hi+=1}
const pd=(hi-lo)*.08;lo-=pd;hi+=pd;
const X=x=>(x-xa)/(xb-xa)*W,Y=y=>H-(y-lo)/(hi-lo)*H,stp=r=>{const s=r/5,p=10**Math.floor(Math.log10(s)),m=s/p;return p*(m<1.5?1:m<3.5?2:m<7.5?5:10)};
g.font='11px system-ui,sans-serif';g.fillStyle=col('--mut');g.strokeStyle=col('--bd');g.lineWidth=1;
const sx=stp(xb-xa),sy=stp(hi-lo);g.beginPath();
for(let x=Math.ceil(xa/sx)*sx;x<=xb;x+=sx){g.moveTo(X(x),0);g.lineTo(X(x),H);g.fillText(+x.toPrecision(6),X(x)+2,H-3)}
for(let y=Math.ceil(lo/sy)*sy;y<=hi;y+=sy){g.moveTo(0,Y(y));g.lineTo(W,Y(y));g.fillText(+y.toPrecision(6),2,Y(y)-2)}
g.stroke();
g.strokeStyle=col('--fg');g.lineWidth=1.5;g.beginPath();
if(xa<0&&xb>0){g.moveTo(X(0),0);g.lineTo(X(0),H)}
if(lo<0&&hi>0){g.moveTo(0,Y(0));g.lineTo(W,Y(0))}
g.stroke();g.lineWidth=2.2;
ys.forEach((a,i)=>{g.strokeStyle=fs[i][1];g.beginPath();let pen=false,py=0;
a.forEach((y,j)=>{if(!isFinite(y)){pen=false;return}const px=X(xs[j]),qy=Y(y);if(pen&&Math.abs(qy-py)<H*2)g.lineTo(px,qy);else g.moveTo(px,qy);pen=true;py=qy});g.stroke()})};
$('#plot').oninput=plt;window.addEventListener('resize',plt);$('#theme').addEventListener('click',()=>setTimeout(plt,0));
if(window.ResizeObserver)new ResizeObserver(plt).observe($('#pcv'));
plt();

const reg=()=>{const o=$('#rgo'),P=$('#rgd').value.split('\n').map(l=>l.split(/[\s,;]+/).filter(Boolean).map(Number)).filter(r=>r.length>=2);
if(P.length<2||P.some(r=>isNaN(r[0])||isNaN(r[1]))){o.textContent='Enter at least 2 lines, each with an x value and a y value.';return}
const n=P.length,mx=P.reduce((a,r)=>a+r[0],0)/n,my=P.reduce((a,r)=>a+r[1],0)/n,sxx=P.reduce((a,r)=>a+(r[0]-mx)**2,0),syy=P.reduce((a,r)=>a+(r[1]-my)**2,0),sxy=P.reduce((a,r)=>a+(r[0]-mx)*(r[1]-my),0);
if(!sxx){o.textContent='All x values are the same, so no line can be fitted.';return}
const b=sxy/sxx,a=my-b*mx,r=syy?sxy/Math.sqrt(sxx*syy):1,x=$('#rgp').value,f=v=>num(+v.toFixed(6));
o.textContent=`n = ${n}\nLine: y = ${f(a)} ${b<0?'−':'+'} ${f(Math.abs(b))}x\nSlope = ${f(b)}, intercept = ${f(a)}\nr = ${f(r)}, R² = ${f(r*r)}`+(x!==''&&!isNaN(+x)?`\nPrediction at x = ${x}: y = ${f(a+b*+x)}`:'')};
$('#reg').oninput=reg;reg();

const erf=x=>{const s=Math.sign(x);x=Math.abs(x);const t=1/(1+.3275911*x);return s*(1-((((1.061405429*t-1.453152027)*t+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x))};
const cdf=z=>.5*(1+erf(z/Math.SQRT2));
const zsf=()=>{const m=+$('#zsm').value,s=+$('#zss').value,x=$('#zsx').value,y=$('#zsy').value,o=$('#zso');
if(!(s>0)||x===''){o.textContent='Enter the mean, a standard deviation above 0, and a value x.';return}
const z=(+x-m)/s,p=cdf(z),pc=v=>num(+(v*100).toFixed(2))+'%';
let t=`z = (x − μ) / σ = ${num(+z.toFixed(4))}\nP(X < ${x}) = ${pc(p)}\nP(X > ${x}) = ${pc(1-p)}`;
if(y!==''){const z2=(+y-m)/s;t+=`\nP(${Math.min(+x,+y)} < X < ${Math.max(+x,+y)}) = ${pc(Math.abs(cdf(z2)-p))}`}
o.textContent=t};
$('#zsc').oninput=zsf;zsf();

const gg=(a,b)=>b?gg(b,a%b):Math.abs(a);
const fk=(n,d=1)=>{const g=gg(n,d)||1,s=d<0?-1:1;return[s*n/g,s*d/g]};
const fadd=(a,b)=>fk(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),fsub=(a,b)=>fadd(a,[-b[0],b[1]]),fmul=(a,b)=>fk(a[0]*b[0],a[1]*b[1]),fdiv=(a,b)=>fk(a[0]*b[1],a[1]*b[0]);
const pg=s=>{const st=[{}],re=/([A-Z][a-z]?)(\d*)|(\()|\)(\d*)|(.)/g;let m;
while(m=re.exec(s)){if(m[5])return null;
if(m[3])st.push({});
else if(m[1]!==undefined){const o=st.at(-1);o[m[1]]=(o[m[1]]||0)+(+m[2]||1)}
else{if(st.length<2)return null;const o=st.pop(),k=+m[4]||1,p=st.at(-1);for(const x in o)p[x]=(p[x]||0)+o[x]*k}}
return st.length==1?st[0]:null};
const bal=()=>{const o=$('#cbo'),parts=$('#cbi').value.replace(/<?[-=]+>|→|=/g,'->').split('->');
if(parts.length!=2){o.textContent='Write the equation with one arrow, like H2 + O2 -> H2O.';return}
const sp=x=>x.split('+').map(t=>t.trim().replace(/^\d+\s*/,'')).filter(Boolean),re=sp(parts[0]),pr=sp(parts[1]),sps=[...re,...pr],ps=sps.map(pg);
if(!re.length||!pr.length||ps.some(p=>!p||!Object.keys(p).length)){o.textContent='Could not read a formula. Use element symbols with correct capitals, such as Fe2O3 or Ca(OH)2.';return}
const els=[...new Set(ps.flatMap(p=>Object.keys(p)))],n=sps.length,M=els.map(e=>ps.map((p,j)=>fk((p[e]||0)*(j<re.length?1:-1))));
let r=0;const piv=[];
for(let c=0;c<n&&r<M.length;c++){const p=M.findIndex((row,i)=>i>=r&&row[c][0]!=0);if(p<0)continue;
[M[r],M[p]]=[M[p],M[r]];const v=M[r][c];M[r]=M[r].map(x=>fdiv(x,v));
for(let i=0;i<M.length;i++)if(i!=r&&M[i][c][0]!=0){const f=M[i][c];M[i]=M[i].map((x,k)=>fsub(x,fmul(f,M[r][k])))}
piv.push(c);r++}
const free=[...Array(n).keys()].filter(c=>!piv.includes(c));
if(free.length!=1){o.textContent='This equation could not be balanced to a single answer. Check the formulas.';return}
const x=Array(n).fill([0,1]);x[free[0]]=[1,1];
piv.forEach((c,i)=>{x[c]=fk(-M[i][free[0]][0],M[i][free[0]][1])});
const L=x.reduce((a,v)=>a/gg(a,v[1])*v[1],1);let k=x.map(v=>v[0]*L/v[1]);
if(k.every(v=>v<=0))k=k.map(v=>-v);
if(k.some(v=>!(v>0)||!Number.isInteger(v))){o.textContent='No valid set of positive whole-number coefficients exists. Check the formulas.';return}
const G=k.reduce((a,b)=>gg(a,b));k=k.map(v=>v/G);
const f=(a,b)=>a.map((s,i)=>(k[b+i]>1?k[b+i]+' ':'')+s).join(' + ');
o.textContent=`${f(re,0)} → ${f(pr,re.length)}`};
$('#cbal').oninput=bal;bal();

const dpf=()=>{const C=+$('#dpc').value,S=+$('#dps').value,L=Math.round(+$('#dpl').value),m=$('#dpm').value,o=$('#dpo');
if(!(C>0&&S>=0&&S<C&&L>=1&&L<=40)){o.innerHTML='<div class="out">Enter a cost above 0, a salvage value below the cost, and a life of 1 to 40 years.</div>';return}
let bv=C,acc=0,h='<div class="scroll"><table><thead><tr><th>Year</th><th>Depreciation</th><th>Accumulated</th><th>Book value</th></tr></thead><tbody>';
const f=x=>x.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});
for(let y=1;y<=L;y++){const d=m=='sl'?(C-S)/L:y==L?bv-S:Math.min(bv*2/L,bv-S);bv-=d;acc+=d;h+=`<tr><td>${y}</td><td>${f(d)}</td><td>${f(acc)}</td><td>${f(bv)}</td></tr>`}
o.innerHTML=h+'</tbody></table></div>'};
$('#dep').oninput=dpf;dpf();

const TX={upper:s=>s.toUpperCase(),lower:s=>s.toLowerCase(),title:s=>s.toLowerCase().replace(/(^|[\s("“-])(\p{L})/gu,(m,a,b)=>a+b.toUpperCase()),sentence:s=>s.toLowerCase().replace(/(^\s*|[.!?]\s+)(\p{L})/gu,(m,a,b)=>a+b.toUpperCase()),clean:s=>s.replace(/[ \t]+/g,' ').replace(/ ?\n ?/g,'\n').trim()};
const txf=()=>{const w=($('#txi').value.toLowerCase().match(/[\p{L}'’]+/gu)||[]).filter(x=>x.length>2),c={};w.forEach(x=>c[x]=(c[x]||0)+1);
$('#txf').textContent=w.length?'Most used words (3+ letters)\n'+Object.entries(c).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,10).map(([k,v])=>`${k}: ${v}`).join('\n'):''};
$('#txt').oninput=txf;
$('#txt').onclick=e=>{const k=e.target.dataset.t;
if(k&&Object.hasOwn(TX,k))$('#txo').textContent=TX[k]($('#txi').value);
else if(e.target.id=='txc'){const b=e.target;navigator.clipboard&&navigator.clipboard.writeText($('#txo').textContent).then(()=>{b.textContent='Copied';setTimeout(()=>b.textContent='Copy result',1200)})}};
txf();

const pcs=()=>{const n=i=>+$('#'+i).value,f=x=>num(+x.toFixed(4));
$('#pc1o').textContent=f(n('pc1a')/100*n('pc1b'));
$('#pc2o').textContent=n('pc2b')?f(n('pc2a')/n('pc2b')*100)+'%':'Y cannot be 0.';
$('#pc3o').textContent=n('pc3a')?`${f(Math.abs((n('pc3b')-n('pc3a'))/n('pc3a'))*100)}% ${n('pc3b')>=n('pc3a')?'increase':'decrease'}`:'The starting value cannot be 0.'};
$('#pcal').oninput=pcs;pcs();

const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const t0=new Date(),t30=new Date();t30.setDate(t30.getDate()+30);
$('#dta').value=ymd(t0);$('#dtb').value=ymd(t30);$('#dtd').value=ymd(t0);
const dtf=()=>{const a=new Date($('#dta').value+'T00:00'),b=new Date($('#dtb').value+'T00:00'),o=$('#dto');
if(isNaN(a)||isNaN(b))o.textContent='Pick two dates.';
else{const n=Math.round((b-a)/864e5),m=Math.abs(n);o.textContent=`${m} day${m==1?'':'s'} ${n<0?'earlier':'later'} (${num(+(m/7).toFixed(1))} weeks)`}
const s=new Date($('#dtd').value+'T00:00'),k=+$('#dtn').value;
$('#dte').textContent=isNaN(s)?'Pick a start date.':(s.setDate(s.getDate()+(Number.isInteger(k)?k:0)),s.toLocaleDateString(undefined,{weekday:'long',year:'numeric',month:'long',day:'numeric'}))};
$('#dtc').oninput=dtf;dtf();

const stk=()=>{const L=ls.get('pomoLog',{}),g=d=>+(L&&L[ymd(d)])||0,T=new Date(),days=[...Array(7)].map((_,i)=>{const d=new Date(T);d.setDate(T.getDate()-6+i);return[d,g(d)]}),mx=Math.max(1,...days.map(x=>x[1]));
let s=0;const d=new Date(T);if(!g(d))d.setDate(d.getDate()-1);while(g(d)>0){s++;d.setDate(d.getDate()-1)}
const tot=Object.values(L||{}).reduce((a,b)=>a+(+b||0),0),wk=days.reduce((a,x)=>a+x[1],0);
$('#sstb').innerHTML=days.map(([d,n])=>`<div><small>${n}</small><span style="height:${Math.round(n/mx*70)}%"></span><small>${d.toLocaleDateString(undefined,{weekday:'short'})}</small></div>`).join('');
$('#ssto').textContent=`Current streak: ${s} day${s==1?'':'s'}\nFocus sessions in the last 7 days: ${wk}\nAll-time sessions: ${tot} (about ${num(+(tot*25/60).toFixed(1))} hours of focus)`};
const plog=()=>{const L=ls.get('pomoLog',{}),k=ymd(new Date());L[k]=(+L[k]||0)+1;ls.set('pomoLog',L);stk()};
$('#sstad').onclick=plog;stk();

let BB=ls.get('bib',[]);if(!Array.isArray(BB))BB=[];
const safe=h=>{const t=document.createElement('template');t.innerHTML=String(h);const o=document.createElement('span');
const w=(n,p)=>n.childNodes.forEach(c=>{if(c.nodeType==3)p.append(c.textContent);else if(c.nodeName=='I'){const i=document.createElement('i');w(c,i);p.append(i)}else w(c,p)});
w(t.content,o);return o};
const bbr=()=>{const L=$('#bil');L.textContent='';BB.sort((a,b)=>safe(a).textContent.localeCompare(safe(b).textContent));
BB.forEach((h,i)=>{const d=document.createElement('div'),s=document.createElement('span'),b=document.createElement('button');d.className='tk';s.className='nm';s.append(safe(h));b.dataset.br=i;b.textContent='Remove';b.setAttribute('aria-label','Remove source');d.append(s,b);L.append(d)});
if(!BB.length){const p=document.createElement('p');p.className='hint';p.textContent='No sources yet. Build a citation, then press Add to bibliography.';L.append(p)}};
$('#cadd').onclick=()=>{const h=$('#cout').innerHTML.trim();if(h&&!BB.includes(h)){BB.push(h);ls.set('bib',BB);bbr()}};
$('#bib').onclick=e=>{const t=e.target;
if(t.dataset.br!==undefined)BB.splice(t.dataset.br,1);
else if(t.id=='bibc'){navigator.clipboard&&navigator.clipboard.writeText(BB.map(h=>safe(h).textContent).join('\n\n'));return}
else if(t.id=='bibx'){if(!BB.length||!confirm('Clear the whole bibliography?'))return;BB=[]}
else return;
ls.set('bib',BB);bbr()};
bbr();

let RQ=null,RD=false,RS=ls.get('rxdrill',{r:0,t:0});
const pick=a=>a[rnd(a.length)];
const rsc=()=>{$('#nsrs').textContent=`Score: ${RS.r} of ${RS.t} correct`};
const rxn=fo=>{const k=rnd(4);let q,a;
if(k==0){const h=pick([25,50,100,250]),n=pick([.5,1,1.5,2,3]);q=`Ordered: ${h*n} mg. Available: ${h} mg tablets. How many tablets do you give?`;a=n}
else if(k==1){const c=pick([10,25,50,100]),v=pick([.5,1,1.5,2,2.5,4]);q=`Ordered: ${c*v} mg. Available: ${c} mg/mL. How many mL do you give?`;a=v}
else if(k==2){const d=pick([2,5,10,15]),w=pick([8,12,20,25,40]);q=`Ordered: ${d} mg/kg. The patient weighs ${w} kg. What is the dose in mg?`;a=d*w}
else{const V=pick([250,500,1000]),h=pick([2,4,5,8,10]);q=`Infuse ${V} mL over ${h} hours by pump. What is the rate in mL/hr? Round to the nearest tenth.`;a=V/h}
RQ=a;RD=false;$('#nsrq').textContent=q;$('#nsra').value='';$('#nsrf').textContent='';if(fo)$('#nsra').focus()};
const rxk=()=>{const x=parseFloat($('#nsra').value);if(isNaN(x)||RD)return;RD=true;const ok=Math.abs(x-RQ)<=.06;RS.t++;if(ok)RS.r++;ls.set('rxdrill',RS);
$('#nsrf').textContent=ok?'Correct.':`Not quite. The answer is ${num(+RQ.toFixed(2))}.`;rsc()};
$('#nsrx').onclick=e=>{const id=e.target.id;if(id=='nsrc')rxk();else if(id=='nsrn')rxn(true);else if(id=='nsrr'){RS={r:0,t:0};ls.set('rxdrill',RS);rsc()}};
$('#nsra').onkeydown=e=>{if(e.key=='Enter')rxk()};
rxn(false);rsc();

const BK=['gwa','decks','deck','pomo','pomoLog','drill','rxdrill','tasks','plan','io','bib','fav','filter','uctrain','ucdrill','ptdrill','ui','collapsed','recent'];
$('#bkx').onclick=()=>{const o={};BK.forEach(k=>{const v=ls.get(k,null);if(v!==null)o[k]=v});
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(o,null,1)],{type:'application/json'}));a.download='rdosio-school-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
$('#bkn').textContent='Backup downloaded. Keep the file somewhere safe.'};
$('#bkm').onclick=()=>$('#bki').click();
$('#bki').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();
r.onload=()=>{try{const o=JSON.parse(r.result);if(!o||typeof o!='object'||Array.isArray(o))throw 0;let n=0;BK.forEach(k=>{if(Object.hasOwn(o,k)){ls.set(k,o[k]);n++}});if(!n)throw 0;
$('#bkn').textContent=`Restored ${n} saved items. Reloading.`;setTimeout(()=>location.reload(),800)}catch{$('#bkn').textContent='That file is not a valid backup from this site.'}};
r.readAsText(f)};

addEventListener('keydown',e=>{if(e.key=='/'&&!/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)){e.preventDefault();$('#srch').focus()}});
$('#srch').onkeydown=e=>{if(e.key=='Escape'){e.target.value='';ap()}};

const ncf=()=>{const o=$('#nco');let f;
try{f=compile($('#ncf').value)}catch{o.textContent='Could not read f(x). Use x, + − * / ^, parentheses and functions like sin, sqrt and ln.';return}
const x=+$('#ncx').value,a=+$('#nca').value,b=+$('#ncb').value,r=v=>Number.isFinite(v)?(Math.abs(v)<1e-9?'0':num(+v.toPrecision(8))):'undefined',h=1e-5*Math.max(1,Math.abs(x)),k=1e-3*Math.max(1,Math.abs(x));
const L=[`f(${x}) = ${r(f(x))}`,`f′(${x}) ≈ ${r((f(x+h)-f(x-h))/(2*h))}`,`f″(${x}) ≈ ${r((f(x+k)-2*f(x)+f(x-k))/(k*k))}`],l=f(x-1e-7),m=f(x+1e-7);
L.push(Number.isFinite(l)&&Number.isFinite(m)&&Math.abs(l-m)<1e-4*(1+Math.abs(l))?`Limit as x → ${x} ≈ ${r((l+m)/2)}`:`Limit as x → ${x}: the left side (${r(l)}) and right side (${r(m)}) do not agree`);
const n=2000,hh=(b-a)/n;let s=f(a)+f(b);for(let i=1;i<n;i++)s+=f(a+i*hh)*(i%2?4:2);
L.push(`∫ f(x) dx from ${a} to ${b} ≈ ${Number.isFinite(s)?r(s*hh/3):'undefined (f is undefined somewhere in this range)'}`);
let z=x;for(let i=0;i<60;i++){const fz=f(z),dz=(f(z+1e-6)-f(z-1e-6))/2e-6;if(!Number.isFinite(fz)||!dz||!Number.isFinite(dz))break;const nz=z-fz/dz;if(Math.abs(nz-z)<1e-12){z=nz;break}z=nz}
L.push(Math.abs(f(z))<1e-7?`Root found by Newton's method from x = ${x}: x ≈ ${r(z)}`:`No root found by Newton's method from x = ${x}`);
o.textContent=L.join('\n')};
$('#ncal').oninput=ncf;ncf();

const nsp=()=>{const v=+$('#nspa').value,u=$('#nspu').value,o=$('#nspo');
if($('#nspa').value===''||!(v>=0)){o.textContent='Enter an age.';return}
const days=u=='d'?v:u=='m'?v*30.4375:v*365.25,y=days/365.25,lw=`below ${70+2*Math.floor(y)} mmHg`;let g,hr,rr,lo;
if(days<28){g='Neonate';hr='100–205';rr='30–53';lo='below 60 mmHg'}
else if(y<1){g='Infant';hr='100–190';rr='30–53';lo='below 70 mmHg'}
else if(y<3){g='Toddler';hr='98–140';rr='22–37';lo=lw}
else if(y<6){g='Preschool';hr='80–120';rr='20–28';lo=lw}
else if(y<12){g='School age';hr='75–118';rr='18–25';lo=y<10?lw:'below 90 mmHg'}
else if(y<16){g='Adolescent';hr='60–100';rr='12–20';lo='below 90 mmHg'}
else{g='Age 16 or older (adult ranges)';hr='60–100';rr='12–20';lo='below 90 mmHg'}
o.textContent=`${g}\nHeart rate, awake: ${hr} beats/min\nRespiratory rate: ${rr} breaths/min\nLow systolic BP: ${lo}`};
const nsw=()=>{const w=+$('#nspw').value,o=$('#nspf');
if(!(w>0)){o.textContent='Enter a weight above 0.';return}
const r=w<=10?4*w:w<=20?40+2*(w-10):60+(w-20);
o.textContent=`Maintenance rate = ${num(+r.toFixed(1))} mL/hr\nPer 24 hours = ${num(Math.round(r*24))} mL`};
$('#nsped').oninput=()=>{nsp();nsw()};nsp();nsw();

const csvp=(t,d)=>{const R=[];let row=[],c='',q=false;
for(let i=0;i<t.length;i++){const x=t[i];
if(q){if(x=='"'){if(t[i+1]=='"'){c+='"';i++}else q=false}else c+=x}
else if(x=='"'&&!c)q=true;
else if(x==d){row.push(c);c=''}
else if(x=='\n'||x=='\r'){if(x=='\r'&&t[i+1]=='\n')i++;row.push(c);R.push(row);row=[];c=''}
else c+=x}
if(c||row.length){row.push(c);R.push(row)}
return R};
$('#fex').onclick=()=>{const c=D[cur]||[];if(!c.length){$('#fi').textContent='Add some cards before exporting.';return}
const q=s=>'"'+String(s).replace(/"/g,'""')+'"',csv='front,back\r\n'+c.map(k=>q(k[0])+','+q(k[1])).join('\r\n'),a=document.createElement('a');
a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv'}));a.download=(cur.replace(/[^\w\- ]+/g,'').trim()||'deck')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
$('#fim').onclick=()=>$('#fif').click();
$('#fif').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();
r.onload=()=>{const t=String(r.result).replace(/^\ufeff/,''),d=(t.split(/\r?\n/)[0]||'').includes('\t')?'\t':',';
let cards=csvp(t,d).map(x=>[(x[0]||'').trim().slice(0,500),(x[1]||'').trim().slice(0,500)]).filter(x=>x[0]&&x[1]);
if(cards.length&&cards[0][0].toLowerCase()=='front'&&cards[0][1].toLowerCase()=='back')cards.shift();
cards=cards.slice(0,2000);
if(!cards.length){$('#fi').textContent='No cards found. Use one card per line: front, back. Put quotes around text that contains commas.';return}
const n=f.name.replace(/\.[^.]+$/,'').slice(0,40)||'Imported';let nm=n,i=2;while(D[nm])nm=`${n} (${i++})`;
D[nm]=cards;cur=nm;ci=0;fl=false;ls.set('decks',D);ls.set('deck',cur);fr();qzd();
$('#fi').textContent=`Imported ${cards.length} cards into "${nm}".`};
r.readAsText(f);e.target.value=''};

let UT=null,UL=false,US=ls.get('uctrain',{r:0,t:0});
const ucv=(a,fn)=>{const ref=a<=90?a:a<=180?180-a:a<=270?a-180:360-a,r=a*Math.PI/180,s=sg(Math.sin(r)),c=sg(Math.cos(r));return fn=='sin'?tex(TS,ref,s):fn=='cos'?tex(TC,ref,c):tex(TT,ref,s*c)};
const ucs=()=>{$('#ucts').textContent=`Score: ${US.r} of ${US.t} correct`};
const ucn=()=>{const i=rnd(16),a=TA[i],fn=pick(['sin','cos','tan']),
pool=fn=='tan'?['0','1','−1','√3/3','−√3/3','√3','−√3','undefined']:['0','1','−1','1/2','−1/2','√2/2','−√2/2','√3/2','−√3/2'],
ans=ucv(a,fn),opts=shuf([ans,...shuf(pool.filter(x=>x!=ans)).slice(0,3)]);
UT=ans;UL=false;$('#uctq').textContent=`${fn}(${rnd(2)?a+'°':TR[i]}) = ?`;
$('#ucto').innerHTML=opts.map(o=>`<button data-o="${esc(o)}">${esc(o)}</button>`).join('')};
$('#uct').onclick=e=>{const t=e.target;
if(t.id=='uctr'){US={r:0,t:0};ls.set('uctrain',US);ucs();return}
if(t.dataset.o===undefined||UL)return;
UL=true;const ok=t.dataset.o==UT;US.t++;if(ok)US.r++;ls.set('uctrain',US);
t.classList.add(ok?'ok':'no');
if(!ok)$$('#ucto button').forEach(b=>{if(b.dataset.o==UT)b.classList.add('ok')});
ucs();setTimeout(ucn,ok?700:1500)};
ucn();ucs();

const vcf=()=>{const g=p=>[1,2,3].map(i=>+$('#'+p+i).value),A=g('vca'),B=g('vcb'),f=x=>num(+x.toFixed(6)),v=a=>'('+a.map(f).join(', ')+')',
dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),mA=Math.sqrt(dot(A,A)),mB=Math.sqrt(dot(B,B)),d=dot(A,B),
cr=[A[1]*B[2]-A[2]*B[1],A[2]*B[0]-A[0]*B[2],A[0]*B[1]-A[1]*B[0]];
const L=[`A + B = ${v(A.map((x,i)=>x+B[i]))}`,`A − B = ${v(A.map((x,i)=>x-B[i]))}`,`A · B = ${f(d)}`,`A × B = ${v(cr)}`,`|A| = ${f(mA)}, |B| = ${f(mB)}`];
L.push(mA&&mB?`Angle between A and B = ${f(Math.acos(Math.max(-1,Math.min(1,d/(mA*mB))))*180/Math.PI)}°`:'Angle between A and B is undefined when a vector is zero');
if(mA)L.push(`Unit vector of A = ${v(A.map(x=>x/mA))}`);
if(mB)L.push(`Projection of A onto B = ${v(B.map(x=>x*d/(mB*mB)))}`);
$('#veco').textContent=L.join('\n')};
const eig=()=>{const [a,b,c,d]=['eia','eib','eic','eid'].map(i=>+$('#'+i).value),o=$('#eio'),T=a+d,D=a*d-b*c,disc=T*T/4-D,f=x=>num(+x.toFixed(6));
if(disc<-1e-12){o.textContent=`Trace = ${f(T)}, determinant = ${f(D)}\nComplex eigenvalues: ${f(T/2)} ± ${f(Math.sqrt(-disc))}i`;return}
const s=Math.sqrt(Math.max(0,disc)),E=[T/2+s,T/2-s];
const vec=l=>{const v=Math.abs(b)>1e-12?[b,l-a]:Math.abs(c)>1e-12?[l-d,c]:(Math.abs(l-a)<1e-12?[1,0]:[0,1]),m=Math.hypot(...v)||1;return `(${f(v[0]/m)}, ${f(v[1]/m)})`};
o.textContent=`Trace = ${f(T)}, determinant = ${f(D)}\nλ₁ = ${f(E[0])}, unit eigenvector ≈ ${vec(E[0])}\nλ₂ = ${f(E[1])}, unit eigenvector ≈ ${vec(E[1])}`+(s<1e-9?'\nThe eigenvalue is repeated.':'')};
$('#vec').oninput=()=>{vcf();eig()};vcf();eig();

const UC2=[['km','m',1000,[1.5,2,3,4.2,7.5]],['m','cm',100,[1.2,2.5,3,.75]],['cm','m',.01,[45,120,250,8]],['kg','g',1000,[.5,2.5,3,.25]],['g','kg',.001,[250,1500,40,3200]],['h','min',60,[1.5,2,.25,3.5]],['min','s',60,[2,5,.5,12]],['h','s',3600,[.5,2,1.5]],['km/h','m/s',1/3.6,[18,36,54,72,90]],['m/s','km/h',3.6,[5,10,15,20,25]],['L','mL',1000,[.5,2,3.2]],['mL','L',.001,[250,1500,50]],['kJ','J',1000,[2.5,4,.6]],['W','kW',.001,[1500,250,4000]],['MHz','Hz',1e6,[2.4,100]]];
let UD=0,UU='',UK=false,UR=ls.get('ucdrill',{r:0,t:0});
const udn=fo=>{const [f,t,k,vs]=pick(UC2),v=pick(vs);UD=v*k;UU=t;UK=false;$('#ucdq').textContent=`Convert ${v} ${f} to ${t}.`;$('#ucda').value='';$('#ucdf').textContent='';if(fo)$('#ucda').focus()};
const udc=()=>{const x=parseFloat($('#ucda').value);if(isNaN(x)||UK)return;UK=true;
const ok=Math.abs(x-UD)<=Math.max(1e-9,Math.abs(UD)*.005);UR.t++;if(ok)UR.r++;ls.set('ucdrill',UR);
$('#ucdf').textContent=ok?'Correct.':`Not quite. The answer is ${num(+UD.toPrecision(6))} ${UU}.`;uds()};
const uds=()=>{$('#ucds').textContent=`Score: ${UR.r} of ${UR.t} correct`};
$('#ucd').onclick=e=>{const id=e.target.id;if(id=='ucdc')udc();else if(id=='ucdn')udn(true);else if(id=='ucdr'){UR={r:0,t:0};ls.set('ucdrill',UR);uds()}};
$('#ucda').onkeydown=e=>{if(e.key=='Enter')udc()};
udn(false);uds();

const adp=()=>{const g=i=>$('#'+i).value.trim(),L=[],add=(h,b)=>{if(b)L.push(h+'\n'+b)},p=g('adpp'),r=g('adpr'),e=g('adpe'),I=g('adpi').split('\n').filter(Boolean),R=g('adpt').split('\n').filter(Boolean);
add('ASSESSMENT',g('adpa'));
add('NURSING DIAGNOSIS',p?`${p}${r?' related to '+r:''}${e?' as evidenced by '+e:''}`:'');
add('PLANNING (GOAL)',g('adpg'));
add('INTERVENTIONS AND RATIONALE',I.map((x,i)=>`${i+1}. ${x}`+(R[i]?`\n   Rationale: ${R[i]}`:'')).join('\n')+R.slice(I.length).map(x=>`\n   Rationale: ${x}`).join(''));
add('EVALUATION',g('adpv'));return L.join('\n\n')};
$('#adpie').oninput=e=>{const t=e.target;if(t.tagName=='TEXTAREA'&&t.scrollHeight){t.style.height='auto';t.style.height=t.scrollHeight+'px'}};
$('#adpie').onclick=e=>{const id=e.target.id;
if(id=='adpx'){document.body.dataset.print='care';window.print()}
else if(id=='adpc'){const b=e.target;navigator.clipboard&&navigator.clipboard.writeText(adp()).then(()=>{b.textContent='Copied';setTimeout(()=>b.textContent='Copy as text',1200)})}
else if(id=='adpz'){if(!adp()||!confirm('Clear the care plan form?'))return;$$('#adpie textarea,#adpie input').forEach(x=>{x.value='';x.style.height=''})}};

let PDA=null,PDL=false,PDS=ls.get('ptdrill',{r:0,t:0});
const pds=()=>{$('#ptds').textContent=`Score: ${PDS.r} of ${PDS.t} correct`};
const ptn=()=>{const K=Object.keys(EL),k=pick(K),e=EL[k],ty=rnd(4);let q,ans,pool;
if(ty==0){q=`What is the symbol for ${e.n}?`;ans=k;pool=K}
else if(ty==1){q=`Which element has the symbol ${k}?`;ans=e.n;pool=K.map(x=>EL[x].n)}
else if(ty==2){q=`What is the atomic number of ${e.n}?`;ans=String(e.z);pool=K.map(x=>String(EL[x].z))}
else{q=`Which element has atomic number ${e.z}?`;ans=e.n;pool=K.map(x=>EL[x].n)}
PDA=ans;PDL=false;$('#ptdq').textContent=q;
$('#ptdo').innerHTML=shuf([ans,...shuf(pool.filter(x=>x!=ans)).slice(0,3)]).map(o=>`<button data-o="${esc(o)}">${esc(o)}</button>`).join('')};
$('#ptd').onclick=e=>{const t=e.target;
if(t.id=='ptdr'){PDS={r:0,t:0};ls.set('ptdrill',PDS);pds();return}
if(t.dataset.o===undefined||PDL)return;
PDL=true;const ok=t.dataset.o==PDA;PDS.t++;if(ok)PDS.r++;ls.set('ptdrill',PDS);
t.classList.add(ok?'ok':'no');
if(!ok)$$('#ptdo button').forEach(b=>{if(b.dataset.o==PDA)b.classList.add('ok')});
pds();setTimeout(ptn,ok?700:1500)};
ptn();pds();

const lgm=x=>{const c=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,.1208650973866179e-2,-.5395239384953e-5];let y=x,t=x+5.5;t-=(x+.5)*Math.log(t);let s=1.000000000190015;for(const k of c)s+=k/++y;return -t+Math.log(2.5066282746310005*s/x)};
const bcf=(a,b,x)=>{const T=1e-30,qab=a+b,qap=a+1,qam=a-1;let c=1,d=1-qab*x/qap;if(Math.abs(d)<T)d=T;d=1/d;let h=d;
for(let m=1;m<=300;m++){const m2=2*m;let aa=m*(b-m)*x/((qam+m2)*(a+m2));d=1+aa*d;if(Math.abs(d)<T)d=T;c=1+aa/c;if(Math.abs(c)<T)c=T;d=1/d;h*=d*c;
aa=-(a+m)*(qab+m)*x/((a+m2)*(qap+m2));d=1+aa*d;if(Math.abs(d)<T)d=T;c=1+aa/c;if(Math.abs(c)<T)c=T;d=1/d;const del=d*c;h*=del;if(Math.abs(del-1)<3e-14)break}
return h};
const ib=(x,a,b)=>{if(x<=0)return 0;if(x>=1)return 1;const bt=Math.exp(lgm(a+b)-lgm(a)-lgm(b)+a*Math.log(x)+b*Math.log(1-x));return x<(a+1)/(a+b+2)?bt*bcf(a,b,x)/a:1-bt*bcf(b,a,1-x)/b};
const tcdf=(t,v)=>{const p=.5*ib(v/(v+t*t),v/2,.5);return t>0?1-p:p};
const tcrit=(p,v)=>{let lo=0,hi=1000;for(let i=0;i<200;i++){const m=(lo+hi)/2;if(tcdf(m,v)<p)lo=m;else hi=m}return(lo+hi)/2};
const tsf=()=>{const d=$('#tsd').value.split(/[\s,;]+/).filter(Boolean).map(Number),o=$('#tso');
if(d.length<2||d.some(isNaN)){o.textContent='Enter at least 2 numbers.';return}
const n=d.length,m=d.reduce((a,b)=>a+b)/n,sd=Math.sqrt(d.reduce((a,x)=>a+(x-m)**2,0)/(n-1)),se=sd/Math.sqrt(n),mu=+$('#tsm').value,v=n-1,lv=+$('#tsl').value,pc=Math.round(lv*100);
if(!(sd>0)){o.textContent='All values are the same, so the standard deviation is 0 and the t-test cannot be computed.';return}
const t=(m-mu)/se,p=ib(v/(v+t*t),v/2,.5),tc=tcrit((1+lv)/2,v),f=x=>num(+x.toPrecision(6)),al=+(1-lv).toFixed(2);
o.textContent=`n = ${n}, mean = ${f(m)}, SD = ${f(sd)}, SE = ${f(se)}\nt = (mean − μ₀) / SE = ${f(t)} with df = ${v}\nTwo-tailed p-value = ${p<1e-4?'< 0.0001':f(p)}\n${p<al?`p < ${al}: reject H₀ at the ${pc}% level`:`p ≥ ${al}: fail to reject H₀ at the ${pc}% level`}\n${pc}% confidence interval for the mean: ${f(m-tc*se)} to ${f(m+tc*se)} (t* = ${f(tc)})`};
$('#ttst').oninput=tsf;tsf();

const wkr=()=>{const L=$('#wkl');L.textContent='';const T=new Date();T.setHours(0,0,0,0);
const add=(h,items)=>{if(!items.length)return;const b=document.createElement('div'),t=document.createElement('b');b.className='wkd';t.textContent=h;b.append(t);items.forEach(k=>{const p=document.createElement('div');p.textContent=k.n;b.append(p)});L.append(b)};
const open=TK.filter(k=>!k.x&&typeof k.d=='string'&&k.d),today=ymd(T);
add('Overdue',open.filter(k=>k.d<today));
for(let i=0;i<7;i++){const d=new Date(T);d.setDate(T.getDate()+i);add(i==0?'Today':i==1?'Tomorrow':d.toLocaleDateString(undefined,{weekday:'long',month:'short',day:'numeric'}),open.filter(k=>k.d==ymd(d)))}
if(!L.children.length){const p=document.createElement('p');p.className='hint';p.textContent='Nothing due in the next 7 days.';L.append(p)}};
wkr();
