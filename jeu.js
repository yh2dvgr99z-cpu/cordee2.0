{
const {Z,f,val,show,r,lvl,camp,seed,evalq}=self.NIVEAUX,$=i=>document.getElementById(i),N=10,KEY='cordee-v1';
let S={st:{},sp:{},inf:{},dj:{},op:{},ev:null,vu:{},lec:true,n:1,max:1,z:0,chrono:true,son:true,days:0,last:''};
// ne garde d'une sauvegarde que ce qui a la bonne forme (elle peut venir d'un code collé)
const clean=o=>{const D=S,num=(v,a,b,d)=>Number.isInteger(v)&&v>=a&&v<=b?v:d,map=(m,re,b)=>Object.fromEntries(Object.entries(m&&typeof m==='object'?m:{}).filter(([k,v])=>re.test(k)&&Number.isInteger(v)&&v>=0&&v<=b));if(!o||typeof o!=='object')return D;
 const max=num(o.max,1,9999,1),lv=['expert',...Z.map(z=>z[1])];return {st:map(o.st,/^(\d{1,4}:)?[0-5]-[0-7]$/,3),sp:map(o.sp,/^\d{1,4}$/,999),inf:map(o.inf,/^\d{1,4}$/,99999),op:map(o.op,/^\d{1,4}:[0-5]$/,7),vu:map(o.vu,/^\d{1,2}$/,1),dj:o.dj&&/^\d{4}-\d{1,2}-\d{1,2}$/.test(o.dj.d)?{d:o.dj.d,s:num(o.dj.s,0,10,0)}:{},ev:lv.includes(o.ev)?o.ev:null,max,n:num(o.n,1,max,1),z:num(o.z,0,5,0),days:num(o.days,0,99999,0),last:/^\d{4}-\d{1,2}-\d{1,2}$/.test(o.last)?o.last:'',chrono:o.chrono!==false,son:o.son!==false,lec:o.lec!==false}};
try{S=clean(JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{}
const unlock=()=>{while(S.st[(S.max>1?S.max+':':'')+'5-7'])S.max++};unlock(); // sommet déjà atteint : l'ascension suivante est ouverte
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
let buf=[],G=null,view='home',busy=0,sel=null,setOpen='';
const MOOD=['Soleil couchant','Nuit étoilée','Aube','Tempête'],mood=n=>MOOD[(n-1)%4],tier=()=>S.z+S.n-1,day=(d=new Date())=>`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;
const I={gear:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M5.300 18.700l2.100-2.100M16.600 7.400l2.100-2.100"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',del:'<path d="M9 5h11a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H9l-6-7zM12 9.500l5 5M17 9.500l-5 5"/>',watch:'<circle cx="12" cy="13.500" r="7.500"/><path d="M12 9.500v4l2.500 1.500M9.500 2.500h5M12 2.500V6"/>',compass:'<circle cx="12" cy="12" r="9.300"/><path d="M15.800 8.200l-2.300 5.300-5.300 2.300 2.300-5.300z"/>',down:'<path d="M6 9.500l6 6 6-6"/>',inf:'<path d="M12 12c-2-2.700-3.800-4-5.800-4a4 4 0 0 0 0 8c2 0 3.800-1.300 5.800-4s3.800-4 5.800-4a4 4 0 0 1 0 8c-2 0-3.800-1.300-5.800-4z"/>',cal:'<rect x="4" y="5.500" width="16" height="15" rx="2.500"/><path d="M4 10.500h16M8.500 3v4M15.500 3v4"/>',book:'<path d="M12 6.500C10 5 7 4.500 3.500 4.500v14c3.500 0 6.500.5 8.500 2 2-1.500 5-2 8.500-2v-14C17 4.500 14 5 12 6.500zM12 6.500v14"/>',up:'<path d="M12 19V5M6 11l6-6 6 6"/>',heart:'<path d="M12 20S4 15 4 9.300A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 8 2.300C20 15 12 20 12 20z"/>',lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'};
const ic=(n,c='')=>`<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const star=on=>`<svg class="s ${on?'on':''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500l2.900 6.200 6.800.8-5 4.600 1.400 6.700L12 17.400l-6.100 3.400 1.400-6.700-5-4.600 6.800-.8z"/></svg>`,stars=n=>[1,2,3].map(i=>star(i<=n)).join('');
const lid=(t,l)=>Math.min(t,6)*8+l,kk=(z,l,n)=>(n>1?n+':':'')+z+'-'+l,got=(z,l,n=S.n)=>S.st[kk(z,l,n)]||0,open=(z,l)=>!l||got(z,l-1)>0||got(z,l)>0||l<=(S.op[S.n+':'+z]||0),plur=(n,w)=>`${n} ${w}${n>1?'s':''}`,m=n=>String(n).replace(/(\d)(\d{3})$/,'$1\u00a0$2')+'\u00a0m';
const at=()=>view==='home'?S.z+(sel??0)/8:G.m==='test'?G.z+(G.tz+G.te)/5:G.m==='inf'?Math.min(6,G.z+G.ok/24):G.z+(G.m==='jour'?G.n/N:G.m==='sprint'?Math.min(1,G.ok/20):(G.l+Math.min(1,G.ok/N))/8);
// sons
let ac;const snd=(...ns)=>{if(!S.son)return;try{ac=ac||new AudioContext;ns.forEach(([h,d,v=.07],i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.085;o.type='triangle';o.frequency.value=h;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)})}catch{}};
// scène
let gl=false;try{gl=Scene.init($('cv'))}catch(e){console.error(e)}
const side=z=>z%2?'':'l';
$('pins').innerHTML=Z.map((z,i)=>`<button data-z="${i}" class="${side(i)}"><i></i>${z[0]}</button>`).join('')+'<div id="me"></div>';
const pins=[...document.querySelectorAll('#pins button')];
if(gl)Scene.after=()=>{const h=view==='home';$('pins').hidden=false;
 pins.forEach((b,i)=>{b.style.display=h?'':'none';if(!h)return;const [x,y]=Scene.project(i),L=b.className.includes('l');b.style.transform=L?`translate(${x+22}px,${y-22}px) translateX(-100%)`:`translate(${x-22}px,${y-22}px)`});
 const e=$('me');e.style.display=h?'none':'';if(!h){const [x,y]=Scene.project(at());e.style.transform=`translate(${x}px,${y}px)`}};
let was='',md=0;
// installation, hors connexion : seulement sur son propre site, pas dans une page intégrée
const web=self===top&&'serviceWorker' in navigator&&isSecureContext,solo=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;let invite=null;
if(web){navigator.serviceWorker.register('sw.js').catch(()=>{});addEventListener('beforeinstallprompt',e=>{e.preventDefault();invite=e});addEventListener('appinstalled',()=>{invite=null});navigator.storage?.persist?.().catch(()=>{})}
let from=null;const dlg=h=>{from=from||document.activeElement;$('dlg')?.remove();const d=document.createElement('div');d.id='dlg';d.innerHTML=`<div role="dialog" aria-modal="true" aria-labelledby="dt">${h}<button id="shut">Fermer</button></div>`;document.body.append(d);d.querySelector('button').focus()},shut=()=>{$('dlg')?.remove();$(from?.id)?.focus();from=null},say=t=>{$('ds').textContent=t};
const code=()=>'CORDEE1.'+btoa(JSON.stringify(S).replace(/[^\x00-\x7f]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0')));
const sauve=()=>dlg(`<h2 id="dt">Ta progression</h2><p>Elle est gardée sur cet appareil. Pour la mettre à l'abri ou continuer ailleurs, copie ce code.</p><button class="go" id="copy">Copier mon code</button><p>Tu as déjà un code ? Colle-le ici. Il remplacera la progression de cet appareil.</p><textarea id="code" aria-label="Code de sauvegarde" autocomplete="off" spellcheck="false"></textarea><button id="rest">Restaurer ce code</button><p id="ds" role="status"></p>`);
async function copy(){try{await navigator.clipboard.writeText(code());say('Code copié. Colle-le dans une note ou un message.')}catch{const t=$('code');t.value=code();t.focus();t.select();say('Copie le code affiché ci-dessus.')}}
function restore(){try{const t=$('code').value.trim();if(!t.startsWith('CORDEE1.'))throw 0;const o=JSON.parse(atob(t.slice(8)));if(!o||typeof o.st!=='object'||!o.st)throw 0;S=clean(o);unlock();save();sel=null;setOpen='';was='';draw();$('code').value='';say('Progression restaurée.')}catch{say("Ce code n'est pas valide. Vérifie que tu l'as copié en entier.")}}
async function inst(){if(invite){const i=invite;invite=null;i.prompt();return}const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;dlg(`<h2 id="dt">Installer Cordée</h2><p>${ios?"Dans Safari, touche le bouton Partager, puis « Sur l'écran d'accueil ».":"Ouvre le menu de ton navigateur, puis choisis « Installer l'application » ou « Ajouter à l'écran d'accueil »."}</p><p>Le jeu s'ouvrira en plein écran et marchera sans connexion.</p>${ios?"<p>Si tu as déjà joué ici, copie d'abord ton code de sauvegarde : l'application installée peut repartir de zéro.</p>":''}`)}
function layout(){const W=innerWidth,H=innerHeight,wide=W>=900,cut=wide?0:view==='home'?Math.max(176,H-522):view==='play'&&G.lec?Math.max(120,Math.round(H*.2)):view==='play'?Math.max(150,Math.round(H-Math.min(66,Math.max(50,H*.084))*4-260)):Math.round(H*.34);
 document.documentElement.style.setProperty('--cut',cut+'px');
 if(!gl){if(wide)$('pins').hidden=true;pins.forEach((b,i)=>{b.style.display=view==='home'?'':'none';b.style.transform=`translate(${i%2?W*.52:W*.08}px,${cut-50-i*(cut-110)/5}px)`});$('me').style.display='none';return}
 const mo=view==='home'?S.n:G.as;if(md!==mo){md=mo;Scene.mood((mo-1)%4)}
 wide?Scene.frame(0,60,W-440,H-60):view==='home'?Scene.frame(8,58,W-16,cut-84):Scene.frame(0,56,W,cut-56);
 const k=view+at();if(k!==was){Scene.go(at(),view==='home',!was);was=k}}
function draw(){
 document.body.className=view;const el=$('panel'),top=$('top');
 if(view==='home'){
  const z=S.z,t=tier(),L=[...Array(8)].map((_,l)=>lvl(t,l,S.n)),dj=S.dj.d===day();if(sel===null){sel=L.findIndex((_,l)=>open(z,l)&&!got(z,l));if(sel<0)sel=7}
  const tot=Object.values(S.st).reduce((a,b)=>a+b,0),here=L.reduce((a,_,l)=>a+got(z,l),0),X=l=>6.25+l*12.5,Y=l=>88-l*8.2-(l%2?4:0),pts=[...Array(8)].map((_,l)=>`${X(l)},${Y(l)}`);
  top.innerHTML=`<h1><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M2 27L13 7l5 8.500 3-4L30 27z" fill="#fff"/><path d="M13 7l5 8.500-3.500 3L13 16l-2 3-2.600-3.700z" fill="#ff6a2b"/></svg>Cordée</h1><span class="tot" aria-label="${tot} étoiles">${star(1)}${tot}</span><button class="round" id="gear" aria-label="Réglages" aria-expanded="${setOpen==='set'}">${ic('gear')}</button>${setOpen==='set'?`<div id="set"><label for="chrono">Temps limité<input type="checkbox" id="chrono" ${S.chrono?'checked':''}></label><label for="son">Sons<input type="checkbox" id="son" ${S.son?'checked':''}></label><label for="lec">Leçons automatiques<input type="checkbox" id="lec" ${S.lec?'checked':''}></label><button id="sauve">Sauvegarder ou transférer</button>${web&&!solo?'<button id="inst">Installer l\'application</button>':''}</div>`:setOpen==='asc'?`<div id="set" class="asc">${Array.from({length:S.max},(_,i)=>S.max-i).map(n=>`<button data-n="${n}" class="${n===S.n?'on':''}"><b>Ascension ${n}</b><small>${mood(n)}, ${plur(Object.entries(S.st).reduce((a,[k,v])=>a+((k.includes(':')?+k.split(':')[0]:1)===n?v:0),0),'étoile')} sur 144</small></button>`).join('')}<p>${ic('lock')}<span><b>Ascension ${S.max+1}</b><small>${mood(S.max+1)}. Termine le camp Sommet de l'ascension ${S.max} pour l'ouvrir.</small></span></p></div>`:''}`;
  pins.forEach((b,i)=>{b.className=side(i)+(i===z?' on':'');b.setAttribute('aria-pressed',i===z)});
  el.innerHTML=`<div class="head"><div><h2>${Z[z][0]}</h2><p>${camp(t)}, ${m(Scene.alt(z))}</p></div><div class="r"><button id="asc" aria-expanded="${setOpen==='asc'}">Ascension ${S.n}${ic('down')}</button><p>${here} sur 24 étoiles</p></div></div>
  <div class="prof"><svg class="p" viewBox="0 0 100 122" preserveAspectRatio="none" aria-hidden="true"><path d="M0 122V96L${pts.join(' ')} 100,24V122z" fill="#ffffff0d"/><path d="M${pts.join('L')}" fill="none" stroke="#ffffff50" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>
  ${L.map((v,l)=>`<button class="lvl ${open(z,l)?'open':''} ${got(z,l)?'done':''} ${l===sel?'on':''}" id="l${l}" data-l="${l}" style="left:${X(l)}%;top:${Y(l)+4}px" aria-label="Niveau ${l+1}, ${v[0]}, ${open(z,l)?got(z,l)+' étoiles sur 3':'verrouillé'}" aria-pressed="${l===sel}"><b>${l+1}</b><span class="dots">${[1,2,3].map(i=>`<i class="${i<=got(z,l)?'on':''}"></i>`).join('')}</span></button>`).join('')}</div>
  <div class="pick"><div><strong>${L[sel][0]}</strong><span>${open(z,sel)?`Niveau ${sel+1}${S.chrono?`, ${L[sel][1]} s par question`:', sans chrono'}`:`Réussis le niveau ${sel} pour l'ouvrir`}</span></div><div class="st" style="flex:none">${stars(got(z,sel))}</div></div>
  <div class="duo"><button id="lecon" ${open(z,sel)?'':'disabled'}>${ic('book')}Leçon</button><button class="go" id="play" ${open(z,sel)?'':'disabled style="opacity:.45"'}>${open(z,sel)?ic('up')+'Grimper':ic('lock')+'Verrouillé'}</button></div>
  <button id="test" class="${S.ev?'':'new'}">${ic('compass')}<span><b>Évaluer mon niveau</b><small>${S.ev?'Dernier résultat : '+S.ev:'5 questions par niveau scolaire'}</small></span></button>
  <div class="two"><button id="inf">${ic('inf')}Sans fin<small>${S.inf[t]?'+'+m(S.inf[t]*25):'À battre'}</small></button><button id="sprint">${ic('watch')}Sprint<small>${S.sp[t]?'Record '+S.sp[t]:'60 s'}</small></button><button id="jour" ${dj?'disabled':''}>${ic('cal')}Défi du jour<small>${dj?S.dj.s+' sur 10':S.days>1?S.days+' jours':'À faire'}</small></button></div>`;
  layout();return}
 if(view==='end'){const e=G.e;top.innerHTML='';if(e.up)return summit(el);if(e.sc)return result(el);
  el.innerHTML=`<div class="end">${G.m==='lv'?`<div class="st" role="img" aria-label="${e.s} étoiles sur 3">${stars(e.s)}</div>`:''}<h2>${e.h}</h2><p>${e.p}</p></div>
  <div class="acts">${G.m==='lv'&&e.s&&G.l<7?`<button class="go" id="next">${ic('up')}Niveau suivant</button>`:''}${G.m==='test'||G.m==='jour'?'':`<button id="again" class="${e.s&&G.l<7?'':'go'}">Rejouer</button>`}<button id="home" class="${G.m==='test'||G.m==='jour'?'go':''}">${G.m==='test'?'Aller au camp':'Retour à la carte'}</button></div>
  ${G.bad.length?`<div><h3>À revoir</h3><ul>${G.bad.map(q=>`<li>${line(q)}<small>${q.t}</small></li>`).join('')}</ul></div>`:''}`;layout();return}
 if(G.lec){const {id,i,n}=G.lec,[sch,idea,ex,...st]=LECONS[id];
  top.innerHTML=`<button class="round" id="quit" aria-label="Quitter">${ic('x')}</button><div class="segs" role="img" aria-label="Étape ${i+1} sur 3">${[0,1,2].map(j=>`<i class="${j<=i?'on':''}"></i>`).join('')}</div><button id="pass">Passer</button>`;
  el.innerHTML=`<div class="lec"><div><h2>${G.t>6?n.replace(/ \d+$/,''):n}</h2><p>${idea}</p></div>${sch}<div class="ex"><div class="q"><span>${ex}</span></div><ol>${st.map((s,j)=>`<li class="${j<=i?'':'off'}" ${j<=i?'':'aria-hidden="true"'}>${s}</li>`).join('')}</ol></div><button class="go" id="more">${i<2?'Étape suivante':ic('up')+"J'ai compris, à moi"}</button></div>`;
  $('more').focus({preventScroll:true});layout();return}
 const q=G.cur,k=G.m,n=q.q.replace(/<[^>]+>/g,'').length,cls=n>22?'xl':n>17?'l':n>9?'m':'';
 top.innerHTML=`<button class="round" id="quit" aria-label="Quitter">${ic('x')}</button>${k==='test'?`<div class="segs" role="img" aria-label="Question ${Math.min(5,G.tz+G.te+1)} sur 5">${[0,1,2,3,4].map(i=>{const v=G.res.slice(G.z*5)[i];return `<i class="${v===1?'on':v===0?'ko':''}"></i>`}).join('')}</div><span class="tot">${camp(G.z)}</span>`:k==='lv'||k==='jour'?`<div class="segs" role="img" aria-label="${G.ok} bonnes réponses sur ${N}">${[...Array(N)].map((_,i)=>`<i class="${k==='jour'?G.res[i]===1?'on':G.res[i]===0?'ko':'':i<G.ok?'on':''}"></i>`).join('')}</div>${k==='jour'?'<span class="tot">Défi du jour</span>':hearts()}`:`<div class="segs"></div>${k==='inf'?`<span class="tot">${plur(G.ok,'point')}</span>${hearts()}`:`<span class="tot">${k==='sprint'?`${G.ok} ${G.ok>1?'bonnes réponses':'bonne réponse'}`:''}</span>`}`}`;
 if(G.pass){snd([523,.2],[659,.2],[784,.4]);el.innerHTML=`<div class="fix" role="status"><div class="end"><h2>${camp(G.z)} : acquis</h2><p>${G.tz} sur 5. On monte d'un cran.</p></div><button class="go" id="cont">${ic('up')}Niveau suivant : ${camp(G.z+1)}</button></div>`;$('cont').focus({preventScroll:true});layout();return}
 el.innerHTML=`<div class="alt"><b id="alt">${k==='inf'?'+'+m(G.ok*25):m(Scene.alt(at()))}</b>${k==='test'&&!G.fix?'<button id="skip">Je ne sais pas</button>':''}<span ${k==='test'&&!G.fix?'hidden':''}>${k==='inf'?G.cur.nom:Z[G.z][0]+(k==='lv'?', niveau '+(G.l+1):'')}</span></div>
 ${G.max?`<div class="bar"><i id="tb" style="transform:scaleX(${G.left/G.max})"></i></div>`:''}
 ${G.fix?`<div class="fix" role="status"><p class="m1">${G.fix}</p><div class="q ${cls||'m'}">${line(q)}</div><p class="t">${q.t}</p><button class="go" id="cont">Continuer</button></div>`:
 `<div class="q ${cls}">${ask(q)}</div>
 <div class="keys">${['7','8','9','⌫','4','5','6','-','1','2','3',',','/','0'].map(c=>`<button data-k="${c}" class="${/\d/.test(c)?'':'x'}" ${'-,/'.includes(c)&&!q.k.includes(c)?'disabled':''} aria-label="${{'⌫':'Effacer','-':'Moins',',':'Virgule','/':'Barre de fraction'}[c]||c}">${c==='-'?'−':c==='⌫'?ic('del'):c}</button>`).join('')}<button class="go" id="okk" data-k="ok">OK</button></div>`}`;
 if(G.fix)$('cont').focus({preventScroll:true});layout()}
const txt=()=>G.in.replace('-','−'),box=()=>`<span id="ans" aria-live="polite">${txt()}</span>`;
const eq=q=>/\dx \+/.test(q.q)&&!q.q.includes('f(x)')&&!q.q.includes('′');
const ask=q=>q.q.includes('+ ? =')||q.q.includes('= ?')?q.q.replace('?',box()):eq(q)?`<span>${q.q}</span><span>x = ${box()}</span>`:`<span>${q.q}\u00a0=</span> ${box()}`;
const line=q=>{const a=show(q.a);return q.q.includes('+ ? =')||q.q.includes('= ?')?q.q.replace('?',`<u>${a}</u>`):eq(q)?`${q.q}, x = ${a}`:`<span>${q.q} = ${a}</span>`};
const hearts=()=>`<div class="lives" role="img" aria-label="${plur(3-G.err,'vie')}">${[0,1,2].map(i=>ic('heart',i<3-G.err?'':'off')).join('')}</div>`;
function summit(el){const n=G.as+1;el.innerHTML=`<div class="end"><div class="st" role="img" aria-label="${G.e.s} étoiles sur 3">${stars(G.e.s)}</div><h2>Sommet atteint !</h2><p>Tu es à ${m(Scene.alt(6))}. L'ascension ${n} s'ouvre : chaque camp monte d'un cran, et le Sommet cache huit épreuves encore plus dures.</p></div><div class="acts"><button class="go" id="up">${ic('up')}Ascension ${n}, ${mood(n).toLowerCase()}</button><button id="home">Retour à la carte</button></div>`;layout()}
function result(el){const e=G.e,z=S.z,L=lvl(tier(),e.l,S.n);el.innerHTML=`<div class="end"><p>Ton niveau</p><h2>${e.top?'Expert':camp(z)}</h2></div>
 <div class="res">${Z.map((c,i)=>`<div class="${i<e.sc.length?'':'no'}"><span>${c[1]}</span><span class="b">${[0,1,2,3,4].map(j=>`<i class="${j<(e.sc[i]||0)?'on':''}"></i>`).join('')}</span><span>${i<e.sc.length?e.sc[i]+' sur 5':''}</span></div>`).join('')}</div>
 <p class="t">${e.top?"Tu as tout réussi : l'ascension 2 est ouverte, avec des épreuves hors programme.":z||e.l?`On t'emmène directement au camp ${Z[z][0]}, niveau ${e.l+1} : ${L[0].toLowerCase()}. Tout ce qui est avant est déjà ouvert.`:`On commence au camp ${Z[z][0]}, niveau 1, pour poser de bonnes bases.`}</p>
 <div class="acts"><button class="go" id="ici">${ic('up')}Commencer à mon niveau</button><button id="home">Voir la carte</button></div>
 ${G.bad.length?`<div><h3>À revoir</h3><ul>${G.bad.map(q=>`<li>${line(q)}<small>${q.t}</small></li>`).join('')}</ul></div>`:''}`;layout()}
function gen(z,l){const L=lvl(z,l);let q,i=0;do q=L[2]();while(G.seen.includes(q.q)&&i++<30);q.k=L[3]||'';q.nom=L[0];q.s=L[1];G.seen.push(q.q);if(G.seen.length>9)G.seen.shift();return q}
function start(k,z,l=0,force){buf=[];G={m:k,z,l,t:z+(k==='test'?0:S.n-1),as:k==='test'?1:S.n,res:[],ok:0,err:0,n:0,tt:0,seen:[],bad:[],redo:[],in:'',fix:'',left:0,max:0,tz:0,te:0,sc:[],miss:[],pass:0};if(k==='sprint')G.left=G.max=60;setOpen='';view='play';const id=lid(G.t,l);if(k==='lv'&&(force||S.lec&&!S.vu[id]&&!S.st[kk(z,l,G.as)])){G.lec={id,i:0,n:lvl(G.t,l,G.as)[0]};draw();$('panel').scrollTop=0}else next()}
function learnt(){S.vu[G.lec.id]=1;save();G.lec=null;next()}
function more(){if(G.lec.i<2){G.lec.i++;snd([660,.12,.04]);draw()}else learnt()}
function next(){
 G.in='';G.fix='';const left=N-G.ok;
 if(G.m==='lv')G.cur=G.redo.length&&(left<=G.redo.length||Math.random()<.25)?G.redo.shift():gen(G.t,G.l);
 else if(G.m==='sprint'){let hi=0;while(hi<7&&got(G.z,hi))hi++;G.cur=gen(G.t,r(0,hi))}
 else if(G.m==='inf'){const i=G.ok/3|0,j=Math.max(0,i-r(0,2));G.cur=gen(G.t+(j>>3),j%8)}
 else if(G.m==='jour'){const [y,mo,d]=day().split('-').map(Number);seed((y*400+mo*32+d)*1009+G.t*97+G.n*7919);G.cur=gen(G.t,Math.min(7,r(0,1)+(G.n*.75|0)));seed(null)}
 else G.cur=evalq(G.z,G.tz+G.te);
 if(G.m==='lv'&&S.chrono)G.left=G.max=lvl(G.t,G.l,G.as)[1];if(G.m==='inf'||G.m==='test'&&S.chrono)G.left=G.max=Math.round(G.cur.s*(G.m==='inf'?1.5:1));draw()}
function parse(s){s=s.replace(',','.');if(!/^-?(\d+\.?\d*|\.\d+)(\/\d+)?$/.test(s))return NaN;const [a,b]=s.split('/');return b===undefined?+a:a/b}
function climb(a,b){const e=$('alt'),t0=performance.now(),go=()=>{const k=Math.min(1,(performance.now()-t0)/330);if(!e.isConnected)return;e.textContent=(G.m==='inf'?'+':'')+m(Math.round(a+(b-a)*k));if(k<1)requestAnimationFrame(go)};go()}
function answer(late){
 if(busy||G.fix||G.pass)return;const v=parse(G.in);if(!late&&isNaN(v))return;
 const right=!late&&Math.abs(v-val(G.cur.a))<1e-7;const alt0=Scene.alt(at());G.n++;G.res.push(+right);
 if(right){const a=G.m==='inf'?G.ok*25:alt0;G.ok++;if(G.m==='test')G.tz++;busy=1;$('ans').classList.add('ok');snd([523,.16],[784,.3]);
  document.querySelectorAll('.segs i')[(G.m==='jour'?G.n:G.ok)-1]?.classList.add('on');climb(a,G.m==='inf'?G.ok*25:Scene.alt(at()));layout();setTimeout(()=>{busy=0;const b=buf;buf=[];if(view==='play'){step();if(view==='play')b.forEach(key)}},320);return}
 G.err++;G.te++;if(G.m==='test')G.miss.push(G.cur.l);if(!G.bad.some(q=>q.q===G.cur.q))G.bad.push(G.cur);G.redo.push(G.cur);snd([196,.22],[147,.4]);
 G.fix=late==='skip'?'Voici la réponse':late?'Temps écoulé':`${txt()}, ce n'est pas ça`;draw()}
function step(){
 if(G.m==='lv'){if(G.err>=3)return end(0);if(G.ok>=N)return end(1)}
 if(G.m==='inf'&&G.err>=3)return end(1);if(G.m==='jour'&&G.n>=N)return end(1);
 if(G.m==='sprint'&&G.left<=0)return end(1);
 if(G.m==='test'){if(G.pass){G.pass=0;G.z++;G.tz=G.te=0;G.miss=[]}else if(G.tz+G.te>=5){G.sc.push(G.tz);if(G.tz<4||G.z===5)return end(1);G.pass=1;return draw()}}
 next()}
function end(win){
 const d=new Date(),k=day,y=new Date(d);y.setDate(d.getDate()-1);
 if(S.last!==k(d)){S.days=S.last===k(y)?S.days+1:1;S.last=k(d)}
 const mean=f(Math.round(G.tt/Math.max(1,G.n)*10)/10)+' s par question';
 if(G.m==='lv'){const lim=lvl(G.t,G.l,G.as)[1],s=!win?0:G.err?G.err>1?1:2:G.tt/G.n<lim*.5||!S.chrono?3:2,key=kk(G.z,G.l,G.as);S.st[key]=Math.max(S.st[key]||0,s);
  G.e={s,h:win?['','Passage franchi','Belle ascension','Ascension parfaite'][s]:'Tu as glissé',p:win?`Tu es à ${m(Scene.alt(at()))}. ${plur(G.err,'erreur')}, ${mean}.${s===2&&!G.err?` Sous ${f(lim*.5)} s, tu gagnes la troisième étoile.`:''}`:`${plur(G.ok,'bonne')} ${G.ok>1?'réponses':'réponse'} sur ${N}. Relis les corrections, puis repars.`};if(win&&G.z===5&&G.l===7&&S.max===G.as){S.max++;G.e.up=1}}
 else if(G.m==='inf'){const o=S.inf[G.t]||0;S.inf[G.t]=Math.max(o,G.ok);G.e={s:0,h:`+${m(G.ok*25)}`,p:`${plur(G.ok,'point')}. ${G.ok>o?'Nouveau record !':`Record à battre : ${o}.`}`}}
 else if(G.m==='jour'){S.dj={d:day(),s:G.ok};G.e={s:0,h:`${G.ok} sur 10`,p:`Défi du jour terminé${S.days>1?`, ${S.days} jours de suite`:''}. Un nouveau t'attend demain.`}}
 else if(G.m==='sprint'){const o=S.sp[G.t]||0;S.sp[G.t]=Math.max(o,G.ok);G.e={s:0,h:`${G.ok} en 60 s`,p:G.ok>o?'Nouveau record !':`Record à battre : ${o}`}}
 else{const top=G.tz>=4,l=top?0:Math.min(...G.miss);S.z=G.z;S.n=top?2:1;if(top)S.max=Math.max(S.max,2);S.ev=top?'expert':camp(G.z);
  for(let i=0;i<=G.z;i++)S.op['1:'+i]=Math.max(S.op['1:'+i]||0,i<G.z||top?7:l);G.e={sc:G.sc,top,l}}
 if(win&&G.m!=='test')snd([523,.2],[659,.2],[784,.2],[1047,.6]);save();view='end';draw();$('panel').scrollTop=0}
function key(k){if(view!=='play')return;if(G.lec){if(k==='ok')more();return}if(G.pass){if(k==='ok')step();return}if(busy){buf.push(k);return}if(G.fix){if(k==='ok')step();return}
 if(k==='ok')return answer();
 if(k==='⌫')G.in=G.in.slice(0,-1);else if(G.in.length<9&&(/\d/.test(k)||G.cur.k.includes(k)&&(k==='-'?!G.in:!G.in.includes(k)))){G.in+=k;snd([880,.05,.018])}
 $('ans').textContent=txt()}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(setOpen&&!e.target.closest('#set,#gear,#asc,#dlg')){setOpen='';if(!b)return draw()}if(!b||b.disabled)return;const d=b.dataset;
 if(d.k)key(d.k);else if(d.l){sel=+d.l;draw();$('l'+d.l).focus({preventScroll:true})}else if(d.n){S.n=+d.n;setOpen='';sel=null;save();draw()}else if(d.z){S.z=+d.z;sel=null;save();draw()}
 else({gear(){setOpen=setOpen==='set'?'':'set';draw();$('gear').focus()},asc(){setOpen=setOpen==='asc'?'':'asc';draw();$('asc').focus()},inf(){start('inf',S.z)},jour(){start('jour',S.z)},up(){S.n=S.max;S.z=5;sel=null;save();view='home';draw()},play(){start('lv',S.z,sel)},sprint(){start('sprint',S.z)},test(){start('test',0)},cont:step,again(){start(G.m,G.z,G.l)},next(){start('lv',G.z,G.l+1)},quit(){view='home';sel=null;draw()},home(){view='home';sel=G.m==='test'?G.e.l:null;draw()},sauve,copy,rest:restore,inst,shut,pass:learnt,more,lecon(){start('lv',S.z,sel,true)},skip(){answer('skip')},ici(){sel=G.e.l;start('lv',S.z,sel)}})[b.id]?.()});
document.addEventListener('change',e=>{if(e.target.id==='chrono'||e.target.id==='son'||e.target.id==='lec'){S[e.target.id]=e.target.checked;save();draw();$(e.target.id)?.focus()}});
addEventListener('keydown',e=>{if($('dlg')){if(e.key==='Escape')shut();else if(e.key==='Tab'){const f=[...$('dlg').querySelectorAll('button,textarea')],a=f.indexOf(document.activeElement);if(e.shiftKey?a<=0:a===f.length-1){e.preventDefault();f[e.shiftKey?f.length-1:0].focus()}}return}if(e.key==='Escape'&&setOpen){setOpen='';return draw()}if(view!=='play'||e.ctrlKey||e.metaKey||e.altKey||e.target.id==='quit'&&e.key==='Enter')return;
 const k={Enter:'ok',Backspace:'⌫','.':',','−':'-'}[e.key]||e.key;if(k==='ok'&&e.repeat)return;if(/^(\d|ok|⌫|-|,|\/)$/.test(k)){e.preventDefault();key(k)}});
let t0=performance.now();setInterval(()=>{const t=performance.now(),d=Math.min(.25,(t-t0)/1000);t0=t;if(view!=='play'||busy||G.fix||G.pass||G.lec)return;G.tt+=d;if(!G.max)return;
 G.left-=d;const b=$('tb');if(b)b.style.transform=`scaleX(${Math.max(0,G.left/G.max)})`;if(G.left<=0)G.m==='sprint'?end(1):answer(true)},100);
addEventListener('resize',()=>{if(gl)Scene.size();layout()});
const hot=window.claude?.hot;hot?.snapshot?.(()=>({G,view}));
const boot=d=>{if((d?.G?.cur||d?.G?.lec)&&d.view){G=d.G;view=d.view}draw()};
hot?.ready?hot.ready(boot):boot(hot?.data);
}
