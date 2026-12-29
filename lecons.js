// Une leçon courte par type d'exercice : [schéma, idée, exemple, étape, étape, étape]
// 48 niveaux dans l'ordre des camps, puis les 8 épreuves hors programme.
{
const f=n=>String(+(+n).toFixed(4)).replace('.',',').replace('-','−').replace(/^(−?\d+)(\d{3})$/,'$1\u00a0$2'),fr=(a,b)=>`<span class="fr"><i>${a}</i><i>${b}</i></span>`;
const svg=(h,s,t)=>`<svg class="sch" viewBox="0 0 340 ${h}" role="img" aria-label="${t}">${s}</svg>`,tx=(x,y,t,c='')=>`<text x="${x}" y="${y}" text-anchor="middle" class="${c}">${t}</text>`;
const O='#ff6a2b',W='#ffffff',G='#ffffff26';
// bonds sur une droite (schématique : les écarts ne sont pas à l'échelle)
const line=(p,lab)=>{const s=[...p].sort((a,b)=>a-b),X=v=>40+260*s.indexOf(v)/(s.length-1);return svg(98,`<path d="M12 66H328" stroke="${W}" stroke-width="2" opacity=".5"/>`+p.slice(1).map((v,i)=>{const a=X(p[i]),b=X(v),d=v-p[i],m=(a+b)/2,k=Math.sign(b-a);return `<path d="M${a} 58Q${m} 6 ${b} 58" fill="none" stroke="${O}" stroke-width="3"/><path d="M${b-k*10} 50L${b} 58L${b-k*0.5} 45" fill="none" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`+tx(m,20,lab||(d>0?'+ ':'− ')+f(Math.abs(d)),'o')}).join('')+p.map(v=>`<circle cx="${X(v)}" cy="66" r="6" fill="${W}"/>`+tx(X(v),91,f(v))).join(''),'Bonds : '+p.map(f).join(', '))};
const dots=(r,c,n=r*c)=>{const g=Math.min(28,300/c),x0=170-(c-1)*g/2;let s='';for(let i=0;i<r*c;i++)s+=`<circle cx="${x0+i%c*g}" cy="${16+Math.floor(i/c)*g}" r="${g*.34}" fill="${i<n?O:'none'}" stroke="${i<n?O:W}" stroke-width="2"/>`;return svg(12+r*g+4,s,`${r} rangées de ${c}`)};
// aire découpée : chaque morceau montre son produit
const area=(A,B)=>{const pr=v=>{const t=v.reduce((a,b)=>a+b),q=v.map(x=>Math.max(.28,x/t)),u=q.reduce((a,b)=>a+b);return q.map(x=>x/u)},wa=pr(A),hb=pr(B),sq=A.length+B.length<3,H=B.length>1?104:sq?96:62;let s='',x=sq?122:60;A.forEach((a,i)=>{const w=sq?96:wa[i]*250;let y=26;s+=tx(x+w/2,18,f(a));B.forEach((b,j)=>{const h=hb[j]*H;s+=`<rect x="${x+1.5}" y="${y+1.5}" width="${w-3}" height="${h-3}" rx="6" fill="${[O,'#ff9a6c','#ffb894','#ffd6c2'][i+2*j]}"/>`+tx(x+w/2,y+h/2+6,f(a*b),'b');if(!i)s+=tx(sq?98:34,y+h/2+6,f(b));y+=h});x+=w});return svg(H+30,s,`Rectangle ${A.join(' plus ')} sur ${B.join(' plus ')}`)};
const bars=(...L)=>svg(L.length*46+4,L.map(([n,d],j)=>{const w=270/d;return tx(26,j*46+28,`${n}/${d}`)+Array.from({length:d},(_,i)=>`<rect x="${58+i*w+1.5}" y="${j*46+6}" width="${w-3}" height="34" rx="5" fill="${i<n?O:G}"/>`).join('')}).join(''),L.map(l=>l.join(' sur ')).join(' et '));
const tape=(P,t)=>{const pc=P.map(v=>/%/.test(v)?parseFloat(v)*3:300/P.length);let x=20;return svg(84,`<path d="M20 34V26H320V34" fill="none" stroke="${W}" stroke-width="2"/>`+tx(170,19,t)+P.map((v,i)=>{const w=pc[i],a=x;x+=w;return `<rect x="${a+1.5}" y="42" width="${w-3}" height="36" rx="6" fill="${v===P[0]?O:G}"/>`+tx(a+w/2,66,v,v===P[0]?'b':'')}).join(''),P.join(' et ')+' pour '+t)};
const cross=(a,b,c,d)=>{let s='';const w=250/d,h=96/b;for(let i=0;i<b;i++)for(let j=0;j<d;j++)s+=`<rect x="${60+j*w+1.5}" y="${4+i*h+1.5}" width="${w-3}" height="${h-3}" rx="5" fill="${i<a&&j<c?O:G}"/>`;return svg(104,s,`${a*c} cases sur ${b*d}`)};
const place=(H,...R)=>svg(26+R.length*32,H.map((h,i)=>tx(20+300/H.length*(i+.5),16,h,'s')).join('')+R.map((r,j)=>`<rect x="20" y="${25+j*32}" width="300" height="28" rx="6" fill="${j?O:G}"/>`+r.map((v,i)=>tx(20+300/H.length*(i+.5),45+j*32,v,j?'b':'')).join('')).join(''),R.map(r=>r.join('')).join(' devient '));
const curve=()=>svg(112,`<path d="M40 14Q150 178 270 14" fill="none" stroke="${W}" stroke-width="3"/><path d="M168 108L286 16" stroke="${O}" stroke-width="3"/><circle cx="222" cy="66" r="6" fill="${O}"/>`+tx(292,62,'pente','o'),'Courbe et sa tangente');
const L=[
// Vallée
[line([6,9]),"Ajouter, c'est avancer. Pars du plus grand nombre : tu fais moins de pas.",'3 + 6','Le plus grand est 6, on part de là.','On avance de 3 : 7, 8, 9.','3 + 6 = 9'],
[dots(2,5,7),'Certains nombres sont amis pour faire 10 : 1 et 9, 2 et 8, 3 et 7, 4 et 6, 5 et 5.','7 + ? = 10','7 cases sont remplies.','Il reste 3 cases vides.','7 + 3 = 10'],
[line([9,5]),"Enlever, c'est reculer.",'9 − 4','On part de 9.','On recule de 4 : 8, 7, 6, 5.','9 − 4 = 5, et on vérifie : 5 + 4 = 9'],
[dots(2,6),"Le double, c'est deux fois le nombre. La moitié, c'est le chemin inverse.",'Double de 6','Deux rangées de 6.','6 + 6 = 12','Donc la moitié de 12 est 6.'],
[line([8,10,13]),"Pour passer la dizaine, arrête-toi d'abord à 10.",'8 + 5','De 8 à 10, il faut 2.','On a pris 2 sur 5, il reste 3.','10 + 3 = 13'],
[line([14,10,8]),"Pour descendre, passe aussi par 10.",'14 − 6',"On enlève 4 pour arriver à 10.",'Il reste 2 à enlever, car 4 + 2 = 6','10 − 2 = 8'],
[line([34,44,54]),'Quand on ajoute des dizaines, le chiffre des unités ne bouge pas.','34 + 20','20, ce sont 2 dizaines.','3 dizaines et 2 dizaines font 5 dizaines.','34 + 20 = 54'],
[line([47,50,55]),"Va jusqu'à la dizaine suivante, puis ajoute le reste.",'47 + 8','De 47 à 50, il faut 3.','Il reste 5, car 8 − 3 = 5','50 + 5 = 55'],
// Forêt
[dots(3,5),"Multiplier, c'est ajouter plusieurs fois le même nombre.",'3 × 5','3 rangées de 5 : 5 + 5 + 5 = 15',"L'ordre ne change rien : 5 × 3 = 15",'Astuce : fois 5, c\'est la moitié de fois 10. Fois 2, c\'est le double.'],
[dots(4,7),"Fois 4, c'est le double du double. Fois 3, c'est le double plus une fois.",'4 × 7','Le double de 7 : 2 × 7 = 14','Encore le double : 2 × 14 = 28','Et pour 3 × 7 : 14 + 7 = 21'],
[area([5,2],[8]),"Si tu oublies une table, coupe-la en deux morceaux faciles.",'7 × 8','7 fois 8, c\'est 5 fois 8 et 2 fois 8.','5 × 8 = 40 et 2 × 8 = 16','40 + 16 = 56'],
[line([47,77,85]),"Ajoute d'abord les dizaines, puis les unités.",'47 + 38','47 + 30 = 77','77 + 8 = 85','47 + 38 = 85'],
[line([83,53,46]),"Enlève d'abord les dizaines, puis les unités.",'83 − 37','83 − 30 = 53','53 − 7 = 46','83 − 37 = 46'],
[dots(4,6),"Diviser, c'est partager en parts égales. C'est une multiplication à l'envers.",'24 ÷ 4','On cherche : 4 fois combien font 24 ?','4 × 6 = 24','24 ÷ 4 = 6'],
[place(['Centaines','Dizaines','Unités'],['','3','7'],['3','7','0']),'Fois 10, chaque chiffre avance d\'un rang. Fois 100, de deux rangs.','37 × 10','Les 7 unités deviennent 7 dizaines, les 3 dizaines 3 centaines.','37 × 10 = 370','37 × 100 = 3 700'],
[line([37,40,100]),"Pour aller jusqu'à 100, passe par la dizaine suivante.",'37 + ? = 100','De 37 à 40, il faut 3.','De 40 à 100, il faut 60.','3 + 60 = 63'],
// Alpage
[line([340,310,306]),"Fois 9, c'est fois 10 moins une fois. Fois 11, c'est fois 10 plus une fois.",'34 × 9','34 × 10 = 340','340 − 34 = 306','Et pour 34 × 11 : 340 + 34 = 374'],
[tape(['25','25','25','25'],'100'),'25, 50 et 5 se cachent dans 100 et 10 : multiplie par 100, puis divise par 4.','36 × 25',"Quatre fois 25 font 100, donc on groupe par 4.",'36 ÷ 4 = 9','9 × 100 = 900'],
[line([4.7,6.7,7.5]),"Avec les décimaux, ajoute les entiers, puis les dixièmes.",'4,7 + 2,8','4,7 + 2 = 6,7','6,7 + 0,8 = 7,5','7 dixièmes et 8 dixièmes font 15 dixièmes, soit 1,5.'],
[line([7.4,5.4,4.6]),'Même méthode pour enlever : les entiers, puis les dixièmes.','7,4 − 2,8','7,4 − 2 = 5,4','5,4 − 0,8 = 4,6','Astuce : en dixièmes, 74 − 28 = 46'],
[place(['Centaines','Dizaines','Unités','Dixièmes'],['4','8','5',''],['','4','8,','5']),'Divisé par 10, chaque chiffre recule d\'un rang. Par 100, de deux rangs.','485 ÷ 10','Les 5 unités deviennent 5 dixièmes.','485 ÷ 10 = 48,5','485 ÷ 100 = 4,85'],
[area([40,7],[6]),'Coupe le grand nombre en dizaines et unités.','47 × 6','40 × 6 = 240','7 × 6 = 42','240 + 42 = 282'],
[tape(['8','8','8','8','8','8','7'],'?'),"Les parenthèses d'abord, puis les multiplications, et enfin les additions.",'7 + 8 × 6',"On ne commence pas par 7 + 8.",'8 × 6 = 48','7 + 48 = 55'],
[bars([3,4]),"Le chiffre du bas dit en combien on coupe, celui du haut combien on en prend.",`${fr(3,4)} de 20`,'On coupe 20 en 4 : 20 ÷ 4 = 5','On prend 3 parts : 3 × 5 = 15',`${fr(3,4)} de 20 font 15.`],
// Rocher
[line([5,8]),"Un nombre négatif est comme une dette. Enlever une dette, c'est gagner.",'5 − (−3)','Enlever −3 revient à ajouter 3.','5 + 3 = 8','Et 5 + (−3), c\'est 5 − 3 = 2'],
['',"Pour multiplier, calcule sans les signes, puis compte les signes moins.",'−6 × (−4)','6 × 4 = 24','Deux signes moins : le résultat est positif, 24.','Un seul signe moins : −6 × 4 donne −24.'],
[bars([3,10]),'10 %, c\'est un dixième. À partir de là, tu trouves presque tout.','30 % de 240','10 % de 240 : 240 ÷ 10 = 24','30 %, c\'est 3 fois plus : 3 × 24 = 72','À retenir : 50 % est la moitié, 25 % le quart, 5 % la moitié de 10 %.'],
[area([10,3],[13]),"Le carré d'un nombre, c'est ce nombre multiplié par lui-même.",'13<sup>2</sup>','13 × 13, qu\'on coupe en 10 × 13 et 3 × 13','130 + 39 = 169','Apprends par cœur les carrés jusqu\'à 15 : ils servent partout.'],
[tape(['x','x','x','7'],'22'),"Résoudre, c'est trouver x. Défais les opérations une à une, des deux côtés.",'3x + 7 = 22','On enlève 7 : 3x = 22 − 7 = 15','On divise par 3 : 15 ÷ 3 = 5','x = 5, et on vérifie : 3 × 5 + 7 = 22'],
[bars([3,4],[1,8]),'On n\'ajoute que des parts de même taille : mets le même dénominateur.',`${fr(3,4)} + ${fr(1,8)}`,`Un quart, c'est deux huitièmes : ${fr(3,4)} = ${fr(6,8)}`,`${fr(6,8)} + ${fr(1,8)} = ${fr(7,8)}`,'Le dénominateur ne s\'ajoute jamais. Ici, tu écris 7/8.'],
[line([2,4,8,16,32],'× 2'),"Une puissance, c'est le même nombre multiplié plusieurs fois.",'2<sup>5</sup>','5 fois le facteur 2 : 2 × 2 × 2 × 2 × 2','2, 4, 8, 16, 32','Attention : 2<sup>5</sup> n\'est pas 2 × 5.'],
[cross(2,3,4,5),'Pour multiplier : haut fois haut, bas fois bas. Pas besoin du même dénominateur.',`${fr(2,3)} × ${fr(4,5)}`,'En haut : 2 × 4 = 8','En bas : 3 × 5 = 15',`Résultat : ${fr(8,15)}`],
// Glacier
[tape(['85 %','15 %'],'100 %'),"Augmenter ou diminuer d'un pourcentage, c'est multiplier par un seul nombre.",'240 diminué de 15 %','Il reste 85 %, donc on multiplie par 0,85.','10 % font 24 et 5 % font 12, soit 24 + 12 = 36','240 − 36 = 204'],
[area([14],[14]),"La racine carrée est le chemin inverse du carré : le côté du carré quand on connaît l'aire.",'√196','On cherche un nombre qui, multiplié par lui-même, donne 196.','10 × 10 = 100 et 15 × 15 = 225, donc c\'est entre les deux.','14 × 14 = 196, donc √196 = 14'],
['',"f(−2) veut dire : remplace chaque x par −2, avec des parenthèses.",'f(x) = x<sup>2</sup> − 3x + 1, f(−2)\u00a0=\u00a0?','(−2)<sup>2</sup> = 4, toujours positif','−3 × (−2) = 6','4 + 6 + 1 = 11'],
['',"Deux nombres à égale distance d'un nombre rond : (a − b)(a + b) = a<sup>2</sup> − b<sup>2</sup>.",'29 × 31','29, c\'est 30 − 1, et 31, c\'est 30 + 1.','30<sup>2</sup> = 900 et 1<sup>2</sup> = 1','900 − 1 = 899'],
[curve(),"Le nombre dérivé est la pente de la courbe en un point. x<sup>2</sup> devient 2x, et bx devient b.",'f(x) = 3x<sup>2</sup> + 5x, f\u00a0′(2)\u00a0=\u00a0?','3x<sup>2</sup> devient 6x, et 5x devient 5.','f ′(x) = 6x + 5','f ′(2) : 6 × 2 + 5 = 17'],
[line([4,7,10,13]),'Arithmétique : on ajoute r à chaque pas. Géométrique : on multiplie par q à chaque pas.','u<sub>0</sub> = 4, r = 3, u<sub>10</sub> = ?','De u<sub>0</sub> à u<sub>10</sub>, il y a 10 pas.','4 + 10 × 3 = 34','Géométrique, avec u<sub>0</sub> = 5 et q = 2 : u<sub>4</sub> vaut 5 × 16 = 80'],
['',"Un exposant négatif donne l'inverse, pas un nombre négatif.",'2<sup>−3</sup>','On calcule 2<sup>3</sup> : 2 × 2 × 2 = 8',`On prend l'inverse : ${fr(1,8)}`,'Tu peux écrire 1/8 ou 0,125.'],
['',"Le logarithme répond à la question : quel est l'exposant ? ln va avec e, log va avec 10.",'log(1000)','10 puissance combien donne 1000 ?','10 × 10 × 10 = 1000, donc log(1000) = 3','De même ln(e<sup>5</sup>) = 5, et ln(1) = 0'],
// Sommet
[line([347,847,927,933]),'Ajoute par tranches : centaines, dizaines, unités. Garde un seul total en tête.','347 + 586','347 + 500 = 847','847 + 80 = 927','927 + 6 = 933'],
[area([300,47],[6]),"Commence par les centaines : le plus gros morceau d'abord.",'347 × 6','300 × 6 = 1800','47 × 6 = 282','1800 + 282 = 2082'],
['',"Pour un carré, décale d'autant des deux côtés jusqu'à un nombre rond, puis ajoute le carré du décalage.",'67<sup>2</sup>','On décale de 3 : 64 et 70.','64 × 70 = 4480','4480 + 9 = 4489, car 3 × 3 = 9'],
['',"Le reste, c'est ce qui dépasse du plus grand multiple possible. Il est toujours plus petit que le diviseur.",'Reste de 200 ÷ 7','On enlève des gros paquets : 200 − 140 = 60, car 7 × 20 = 140','Dans 60, il y a 7 × 8 = 56','60 − 56 = 4, le reste est 4.'],
['',"Regarde le dernier chiffre : 3 et 7 s'échangent, 2 et 8 aussi, les autres ne changent pas.",'<sup>3</sup>√4913','4913 finit par 3, donc la racine finit par 7.','10 × 10 × 10 = 1000 et 20 × 20 × 20 = 8000 : elle est entre 10 et 20.','C\'est 17.'],
['',"Dans une chaîne, écris mentalement un seul résultat à la fois et oublie les précédents.",'(16 × 4 − 24) × 3','16 × 4 = 64','64 − 24 = 40','40 × 3 = 120'],
[area([40,7],[30,8]),'Coupe les deux nombres : quatre petits produits à additionner.','47 × 38','47 × 30 = 1410','47 × 8 = 376','1410 + 376 = 1786'],
['',"Ici, tout est mélangé. Avant de calculer, reconnais le type de question, puis choisis ta méthode.",'52<sup>2</sup>','Un carré ? On décale de 2 : 50 et 54.','50 × 54 = 2700','2700 + 4 = 2704'],
// Hors programme
[line([4380,6380,6980,7030]),"Même avec de grands nombres : par tranches, en commençant par la gauche.",'4 380 + 2 650','4380 + 2000 = 6380','6380 + 600 = 6980','6980 + 50 = 7030'],
[line([8240,5240,4740,4670]),'Enlève tranche par tranche, de la gauche vers la droite.','8 240 − 3 570','8240 − 3000 = 5240','5240 − 500 = 4740','4740 − 70 = 4670'],
[area([80,4],[60,3]),"Coupe les deux nombres et garde le total au fur et à mesure.",'84 × 63','84 × 60 = 5040','84 × 3 = 252','5040 + 252 = 5292'],
['',"Calcule le premier produit et retiens-le bien avant de passer au second.",'16 × 15 + 21 × 21','16 × 15 = 240','21 × 21 = 441','240 + 441 = 681'],
['',"Passe par le carré, puis multiplie encore, en coupant en morceaux.",'12<sup>3</sup>','12 × 12 = 144','144 × 10 = 1440 et 144 × 2 = 288','1440 + 288 = 1728'],
['',"Encadre entre deux dizaines, puis sers-toi du dernier chiffre.",'√1 296','30 × 30 = 900 et 40 × 40 = 1600 : entre 30 et 40.','1 296 finit par 6 : la racine finit par 4 ou 6.','35 × 35 = 1225, donc c\'est au-dessus : 36.'],
['',"Enlève d'abord un gros multiple facile, puis recommence avec ce qui reste.",'Reste de 391 ÷ 16','16 × 20 = 320 et 391 − 320 = 71','16 × 4 = 64','71 − 64 = 7, le reste est 7.'],
['',"Toutes les épreuves se mélangent. Reste calme : une étape à la fois, et vérifie le dernier chiffre.",'48 × 52','48, c\'est 50 − 2, et 52, c\'est 50 + 2.','50 × 50 = 2500 et 2 × 2 = 4','2500 − 4 = 2496']];
self.LECONS=L;
}
