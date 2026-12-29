// Les 6 camps et leurs 48 niveaux : chaque générateur renvoie {q: énoncé, a: réponse, t: méthode}
{
let rnd=Math.random;const r=(a,b)=>a+Math.floor(rnd()*(b-a+1)),pick=a=>a[r(0,a.length-1)],R=x=>+x.toFixed(6);
const f=n=>String(R(n)).replace('.',',').replace('-','−'),p=n=>n<0?`(${f(n)})`:f(n),fr=(a,b)=>`<span class="fr"><i>${a}</i><i>${b}</i></span>`;
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a),val=a=>Array.isArray(a)?a[0]/a[1]:a;
const show=a=>{if(!Array.isArray(a))return f(a);const g=gcd(...a);return a[1]/g===1?f(a[0]/g):fr(f(a[0]/g),a[1]/g)};
const Q=(q,a,t)=>({q,a,t}),mul=(a,b,t)=>Q(`${a} × ${b}`,a*b,t);
const split=(a,b)=>{const d=Math.floor(a/10)*10,u=a%10;return u&&d?`${a} × ${b} = ${d} × ${b} + ${u} × ${b} = ${d*b} + ${u*b}`:`${a} fois ${b}, à connaître par cœur`};
const table=l=>()=>{const a=pick(l),b=r(2,10),s=`${a} × ${b} = ${a} × ${b-1} + ${a} = ${a*(b-1)} + ${a}`;return r(0,1)?mul(a,b,s):mul(b,a,s)};
const add2=(a,b)=>Q(`${a} + ${b}`,a+b,`Ajoute ${b-b%10}, puis ${b%10} : ${a} → ${a+b-b%10} → ${a+b}`);
const sub2=(a,b)=>Q(`${a} − ${b}`,a-b,`Enlève ${b-b%10}, puis ${b%10} : ${a} → ${a-b+b%10} → ${a-b}`);
// [nom, secondes par question, générateur, touches en plus]
const Z=[
['Vallée','CP et CE1',[
['Ajouter jusqu\'à 10',12,()=>{const a=r(1,8),b=r(1,10-a);return Q(`${a} + ${b}`,a+b,`Pars de ${Math.max(a,b)} et avance de ${Math.min(a,b)}`)}],
['Compléter à 10',12,()=>{const a=r(1,9);return Q(`${a} + ? = 10`,10-a,`Va de ${a} à 10 : il manque ${10-a}`)}],
['Enlever jusqu\'à 10',12,()=>{const a=r(3,10),b=r(1,a-1);return Q(`${a} − ${b}`,a-b,`Vérifie : ${a-b} + ${b} = ${a}`)}],
['Doubles et moitiés',12,()=>{const a=r(2,15);return r(0,1)?Q(`Double de ${a}`,2*a,`${a} + ${a} = ${2*a}`):Q(`Moitié de ${2*a}`,a,`${a} + ${a} = ${2*a}`)}],
['Passer la dizaine',12,()=>{const a=r(5,9),b=r(11-a,9);return Q(`${a} + ${b}`,a+b,`${a} + ${10-a} = 10, puis encore ${b-10+a}`)}],
['Enlever jusqu\'à 20',14,()=>{const a=r(11,18),b=r(a-9,9);return Q(`${a} − ${b}`,a-b,`Enlève ${a-10} pour arriver à 10, puis ${b-a+10}`)}],
['Les dizaines',12,()=>{const a=r(1,6)*10+pick([0,0,r(1,9)]),b=r(1,3)*10;return Q(`${a} + ${b}`,a+b,'Seul le chiffre des dizaines change')}],
['Deux chiffres plus un',14,()=>{const a=r(1,8)*10+r(3,9),b=r(10-a%10,9);return Q(`${a} + ${b}`,a+b,`Va à ${a-a%10+10}, puis ajoute ${b-10+a%10}`)}]]],
['Forêt','CE2 et CM1',[
['Tables de 2, 5 et 10',9,table([2,5,10])],['Tables de 3 et 4',9,table([3,4])],['Tables de 6 à 9',10,table([6,7,8,9])],
['Ajouter 2 chiffres',15,()=>add2(r(12,69),r(11,49))],
['Enlever 2 chiffres',16,()=>{const b=r(11,49);return sub2(r(b+11,99),b)}],
['Diviser',10,()=>{const a=r(2,9),b=r(2,10);return Q(`${a*b} ÷ ${a}`,b,`Car ${a} × ${b} = ${a*b}`)}],
['Fois 10, fois 100',9,()=>{const a=r(2,99),k=pick([10,100]);return mul(a,k,`Chaque chiffre prend une valeur ${k} fois plus grande`)}],
['Compléter à 100',12,()=>{const a=r(11,89),d=Math.ceil(a/10)*10;return Q(`${a} + ? = 100`,100-a,`${a} → ${d} (${d-a}), puis → 100 (${100-d})`)}]]],
['Alpage','CM2 et 6e',[
['Fois 9, fois 11',14,()=>{const a=r(12,45),k=pick([9,11]);return mul(a,k,`${a} × 10 ${k>10?'+':'−'} ${a} = ${a*10} ${k>10?'+':'−'} ${a}`)}],
['Fois 5, 25 et 50',15,()=>{const [k,m,d]=pick([[5,10,2],[50,100,2],[25,100,4]]),a=r(3,16)*(k===25?4:2);return mul(a,k,`${a} × ${m} ÷ ${d} = ${a*m} ÷ ${d}`)}],
['Ajouter des décimaux',15,()=>{const a=r(11,89)/10,b=r(11,89)/10;return Q(`${f(a)} + ${f(b)}`,R(a+b),`En dixièmes : ${R(a*10)} + ${R(b*10)} = ${R(a*10+b*10)}`)},','],
['Enlever des décimaux',16,()=>{const b=r(11,49),a=r(b+5,99);return Q(`${f(a/10)} − ${f(b/10)}`,R((a-b)/10),`En dixièmes : ${a} − ${b} = ${a-b}`)},','],
['Diviser par 10, 100',10,()=>{const a=r(12,980),k=pick([10,100]);return Q(`${a} ÷ ${k}`,R(a/k),`Chaque chiffre glisse de ${k===10?'un rang':'deux rangs'} vers la droite`)},','],
['2 chiffres fois 1',16,()=>{const a=r(13,89),b=r(3,9);return mul(a,b,split(a,b))}],
['Priorités',14,()=>{const a=r(3,20),b=r(3,9),c=r(3,9);return r(0,1)?Q(`${a} + ${b} × ${c}`,a+b*c,`D'abord ${b} × ${c} = ${b*c}`):Q(`(${a} + ${b}) × ${c}`,(a+b)*c,`D'abord la parenthèse : ${a+b}`)}],
['Fraction d\'un nombre',15,()=>{const d=pick([2,3,4,5,10]),n=d===2?1:r(1,d-1),k=r(2,12);return Q(`${fr(n,d)} de ${d*k}`,n*k,`${d*k} ÷ ${d} = ${k}, puis × ${n}`)}]]],
['Rocher','5e, 4e et 3e',[
['Nombres relatifs',12,()=>{const a=r(-15,12)||-3,b=-r(2,15);return r(0,1)?Q(`${f(a)} + ${p(b)}`,a+b,`Ajouter ${f(b)}, c'est enlever ${-b}`):Q(`${f(a)} − ${p(b)}`,a-b,`Enlever ${f(b)}, c'est ajouter ${-b}`)},'-'],
['Produits de relatifs',11,()=>{const a=-r(2,9),b=pick([-1,1])*r(2,9);return Q(`${f(a)} × ${p(b)}`,a*b,b<0?'Deux signes moins : résultat positif':'Un seul signe moins : résultat négatif')},'-'],
['Pourcentages',14,()=>{const k=pick([10,20,25,50,75,5]),n=r(2,15)*20;return Q(`${k} % de ${n}`,n*k/100,k===5?`10 % font ${n/10}, prends la moitié`:k%25?`10 % font ${n/10}, puis × ${k/10}`:`25 % font ${n/4}, puis × ${k/25}`)}],
['Carrés parfaits',10,()=>{const a=r(4,15);return Q(`${a}<sup>2</sup>`,a*a,`${a} × ${a}`)}],
['Équations',18,()=>{const a=r(2,9),x=r(-6,9),b=r(1,15);return Q(`${a}x + ${b} = ${f(a*x+b)}`,x,`${a}x = ${f(a*x)}, puis divise par ${a}`)},'-'],
['Ajouter des fractions',22,()=>{const d=r(2,6),k=r(2,3),D=d*k,a=r(1,d-1),b=r(1,D-1);return Q(`${fr(a,d)} + ${fr(b,D)}`,[a*k+b,D],`Même dénominateur : ${fr(a*k,D)} + ${fr(b,D)}`)},'/'],
['Puissances',13,()=>{const b=pick([2,2,3,5,10]),n=r(2,{2:8,3:4,5:3,10:5}[b]);return Q(`${b}<sup>${n}</sup>`,b**n,`${Array(n).fill(b).join(' × ')}`)}],
['Multiplier des fractions',20,()=>{const a=r(1,7),b=r(2,8),c=r(1,7),d=r(2,8);return Q(`${fr(a,b)} × ${fr(c,d)}`,[a*c,b*d],`En haut ${a} × ${c}, en bas ${b} × ${d}`)},'/']]],
['Glacier','Lycée',[
['Hausses et baisses',18,()=>{const k=pick([10,20,25,50]),n=r(2,15)*20,s=pick([1,-1]);return Q(`${n} ${s>0?'augmenté':'diminué'} de ${k} %`,n+s*n*k/100,`Multiplie par ${f(1+s*k/100)}`)}],
['Racines carrées',11,()=>{const a=r(4,20);return Q(`√${a*a}`,a,`Car ${a} × ${a} = ${a*a}`)}],
['Images',20,()=>{const b=r(2,6),c=r(1,9),x=r(-5,6);return Q(`f(x) = x<sup>2</sup> − ${b}x + ${c}<span>f(${f(x)}) = ?</span>`,x*x-b*x+c,`${p(x)}<sup>2</sup> − ${b} × ${p(x)} + ${c} = ${x*x} ${x<0?'+':'−'} ${Math.abs(b*x)} + ${c}`)},'-'],
['Identités remarquables',18,()=>{const a=r(2,9)*10,b=r(1,4);return Q(`${a-b} × ${a+b}`,a*a-b*b,`(${a} − ${b})(${a} + ${b}) = ${a*a} − ${b*b}`)}],
['Nombre dérivé',22,()=>{const a=r(1,5),b=r(2,9),x=r(-3,5);return Q(`f(x) = ${a>1?a:''}x<sup>2</sup> + ${b}x<span>f ′(${f(x)}) = ?</span>`,2*a*x+b,`f ′(x) = ${2*a}x + ${b}`)},'-'],
['Suites',20,()=>{const u=r(1,9);if(r(0,1)){const q=r(-5,9)||3,n=r(5,12);return Q(`Suite arithmétique<span>u<sub>0</sub> = ${u}, r = ${f(q)}, u<sub>${n}</sub> = ?</span>`,u+n*q,`u<sub>0</sub> + ${n}r = ${u} + ${n} × ${p(q)}`)}const q=r(2,3),n=r(2,4);return Q(`Suite géométrique<span>u<sub>0</sub> = ${u}, q = ${q}, u<sub>${n}</sub> = ?</span>`,u*q**n,`u<sub>0</sub> × q<sup>${n}</sup> = ${u} × ${q**n}`)},'-'],
['Exposants négatifs',16,()=>{const b=r(2,5),n=r(1,b===2?5:b===3?3:2);return Q(`${b}<sup>−${n}</sup>`,[1,b**n],`C'est l'inverse de ${b}<sup>${n}</sup> = ${b**n}`)},'/'],
['Logarithmes',16,()=>{const n=r(2,6),k=r(-3,6),z=r(0,2);return z===0?Q(`ln(e<sup>${f(k)}</sup>)`,k,'ln et exponentielle s\'annulent'):z===1?Q(`log(${10**n})`,n,`Car 10<sup>${n}</sup> = ${10**n}`):Q(`e<sup>ln(${n})</sup> + ln(1)`,n,'ln(1) = 0')},'-']]],
['Sommet','Expert',[
['Additions à 3 chiffres',18,()=>{const a=r(120,899),b=r(120,899);return Q(`${a} + ${b}`,a+b,`Centaines puis le reste : ${a} → ${a+b-b%100} → ${a+b}`)}],
['3 chiffres fois 1',25,()=>{const a=r(112,989),b=r(3,9),c=a-a%100;return mul(a,b,`${c} × ${b} + ${a%100} × ${b} = ${c*b} + ${a%100*b}`)}],
['Carrés à 2 chiffres',28,()=>{const a=r(21,99),e=(a%10>5?10-a%10:a%10)||0,lo=a-e,hi=a+e;return Q(`${a}<sup>2</sup>`,a*a,e?`${lo} × ${hi} + ${e}<sup>2</sup> = ${lo*hi} + ${e*e}`:`(${a/10} × ${a/10}) × 100`)}],
['Restes de division',22,()=>{const d=r(6,13),n=r(80,400);return Q(`Reste de ${n} ÷ ${d}`,n%d,`${d} × ${Math.floor(n/d)} = ${n-n%d}`)}],
['Racines cubiques',20,()=>{const a=r(4,25);return Q(`<span><sup>3</sup>√${a**3}</span>`,a,`${a} × ${a} × ${a} = ${a**3}`)}],
['Chaînes',28,()=>{const a=r(12,29),b=r(3,6),c=r(15,60),d=r(2,4);return Q(`(${a} × ${b} − ${c}) × ${d}`,(a*b-c)*d,`${a*b} − ${c} = ${a*b-c}, puis × ${d}`)},'-'],
['2 chiffres fois 2',35,()=>{const a=r(13,59),b=r(12,49),d=b-b%10;return mul(a,b,b%10?`${a} × ${d} + ${a} × ${b%10} = ${a*d} + ${a*(b%10)}`:`${a} × ${b/10} × 10`)}],
['Le toit du monde',35,()=>pick(Z[5][2].slice(1,7))[2]()  ,'-']]]];
// Au-delà du Sommet : huit épreuves dont les nombres grandissent avec le palier k (1, 2, 3…)
const cap=Math.min,dg=n=>r(10**(n-1)*(n>1?1.2:2)|0,10**n-1),sp=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'\u00a0');
const B=[
['Grandes additions',k=>18+3*cap(k,6),k=>{const n=cap(7,3+(k+1>>1)),a=Array.from({length:cap(5,2+(k>>1))},()=>dg(n));return Q(a.map(sp).join(' + '),a.reduce((x,y)=>x+y),`Additionne tranche par tranche, en commençant par les plus grands chiffres. ${sp(a[0])} + ${sp(a[1])} = ${sp(a[0]+a[1])}`)}],
['Grandes soustractions',k=>16+3*cap(k,6),k=>{const n=cap(8,3+k);let a=dg(n),b=dg(n);if(a<b)[a,b]=[b,a];const u=10**(n-1),c=Math.floor(b/u)*u;return Q(`${sp(a)} − ${sp(b)}`,a-b,`Enlève ${sp(c)}, puis ${sp(b-c)} : ${sp(a)} → ${sp(a-c)} → ${sp(a-b)}`)}],
['Grands produits',k=>32+6*cap(k,6),k=>{const a=k<2?r(61,99):dg(k<6?3:4),b=k<4?r(k<2?51:13,99):dg(3),e=b%10,d=b-e;return Q(`${sp(a)} × ${sp(b)}`,a*b,`${sp(a)} × ${d} + ${sp(a)} × ${e} = ${sp(a*d)} + ${sp(a*e)}`)}],
['Doubles produits',k=>28+4*cap(k,6),k=>{const M=cap(200,14+10*k),a=r(6,M),b=r(6,M),c=r(6,M),d=r(6,M),s=r(0,1);return Q(`${a} × ${b} ${s?'+':'−'} ${c} × ${d}`,a*b+(s?1:-1)*c*d,`${sp(a*b)} ${s?'+':'−'} ${sp(c*d)}`)},'-'],
['Puissances',k=>26+4*cap(k,6),k=>{const n=k<2?3:r(3,cap(5,2+k)),a=r(n>3?3:5,cap([0,0,0,99,40,20][n],n>3?6+2*k:12+4*k));return Q(`${a}<sup>${n}</sup>`,a**n,`${a}<sup>2</sup> = ${sp(a*a)}, puis multiplie encore par ${a}, ${n-2} fois`)}],
['Grandes racines',k=>22+3*cap(k,6),k=>{const a=r(21,cap(999,50+40*k)),d=Math.floor(a/10)*10;return Q(`√${sp(a*a)}`,a,`Entre ${d} et ${d+10} ; le dernier chiffre, ${a*a%10}, te guide`)}],
['Grands restes',k=>24+4*cap(k,6),k=>{const d=r(7,cap(97,13+7*k)),n=r(300,cap(99999,600*k));return Q(`Reste de ${sp(n)} ÷ ${d}`,n%d,`${d} × ${sp(Math.floor(n/d))} = ${sp(n-n%d)}`)}],
['Au-dessus des nuages',k=>30+5*cap(k,6),k=>B[r(0,6)][2](k),'-']];
// Évaluation : 5 compétences essentielles par camp, [niveau visé, condition pour ne garder que les questions exigeantes]
// n = nombres de l'énoncé, a = réponse
const u=x=>x%10,E=[
[[1,()=>true,()=>{const a=r(11,18);return Q(`${a} + ? = 20`,20-a,`Va de ${a} à 20 : il manque ${20-a}`)}],[3,n=>n[0]>13],[4,(n,a)=>a>12],[5,(n,a)=>a>4&&n[1]>5],[7,(n,a)=>a>40&&n[1]>5]],
[[2,(n,a)=>a>=42&&a%10],[3,n=>u(n[0])+u(n[1])>10&&n[1]>25],[4,n=>u(n[0])<u(n[1])&&n[1]>25],[5,(n,a)=>n[1]>5&&a>5&&a<10],[7,n=>u(n[0])&&n[0]<70]],
[[1,n=>n.includes(25)&&n[0]>20],[3,n=>n[1]<n[3]],[5,n=>n[0]>35&&n[1]>5&&u(n[0])>2],[6,(n,a)=>a>50],[7,n=>n[0]>1&&n[2]>20]],
[[0,(n,a)=>a&&n[0]>4&&n[1]>6],[2,n=>n[0]%25&&n[0]>5&&n[1]>=120,()=>{const k=pick([15,30,35,40,60]),n=r(6,18)*20;return Q(`${k} % de ${n}`,n*k/100,`10 % font ${n/10}, donc ${k} % font ${f(k/10)} × ${n/10}`)}],[4,(n,a)=>a<-1||a>5],[5,n=>n[0]>1&&n[2]>1],[6,(n,a)=>a>=64&&a%10]],
[[0,n=>n[1]!==10&&n[0]>100],[2,(n,a)=>n[n.length-1]>2],[4,n=>n[n.length-1]>1],[5,(n,a)=>a>20],[7,()=>true]],
[[1,n=>n[1]>5],[2,(n,a)=>u(n[0])>2&&u(n[0])<9],[3,()=>true],[5,(n,a)=>a>50],[6,n=>n[0]>30&&n[1]>20&&u(n[1])>2]]];
const evalq=(z,i)=>{const [l,ok,g]=E[z][i],L=Z[z][2][l];let q,k=0;do q=(g||L[2])();while(k++<400&&!ok((q.q.replace(/<sup>2<\/sup>|<\/?[^>]+>/g,' ').match(/\d+/g)||[]).map(Number),val(q.a)));return {...q,k:L[3]||'',l,nom:L[0],s:Math.round(L[1]*2.5)}};
const camp=t=>t<6?Z[t][1]:'Hors programme';
// niveau l du palier t ; n est le numéro d'ascension, qui raccourcit le temps
const lvl=(t,l,n=1)=>{if(t<6){const [a,b,c,d]=Z[t][2][l];return [a,Math.max(5,Math.round(b*Math.max(.6,.9**(n-1)))),c,d]}const k=t-5,b=B[l];return [b[0]+(k>1?' '+k:''),b[1](k),()=>b[2](k),b[3]]};
const seed=s=>{if(s===null){rnd=Math.random;return}rnd=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
self.NIVEAUX={Z,f,val,show,r,lvl,camp,seed,evalq};
}
