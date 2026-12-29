// Recalcule les réponses des exercices et les égalités des leçons.
const fs=require('fs'),vm=require('vm'),path=require('path');global.self=global;
for(const x of['niveaux','lecons'])vm.runInThisContext(fs.readFileSync(path.join(__dirname,'..',x+'.js'),'utf8'));
const N=NIVEAUX,err=new Set;let n=0,calc=0,eg=0;
const js=q=>q.replace(/<span class="fr"><i>(\d+)<\/i><i>(\d+)<\/i><\/span>/g,'($1/$2)').replace(/<sup>3<\/sup>√(\d+)/,'Math.cbrt($1)').replace(/<sup>(.*?)<\/sup>/g,'**($1)').replace(/<[^>]+>/g,'').replace(' de ','*').replace(/\s/g,'').replace(/,/g,'.').replace(/−/g,'-').replace(/×/g,'*').replace(/÷/g,'/').replace(/%/,'/100').replace(/√(\d+)/,'Math.sqrt($1)').replace(/Reste\*?(?:de)?(\d+)\/(\d+)/,'$1%$2');
const voir=(q,k,nom)=>{const v=N.val(q.a);n++;if(!isFinite(v)||v<0&&!k.includes('-')||/NaN|undefined/.test(q.q+q.t))err.add(nom+' '+q.q+' -> '+v);const s=js(q.q);if(/^(Math\.(sqrt|cbrt))?[-\d.+*/()%]+$/.test(s)){calc++;if(Math.abs(eval(s)-v)>1e-6)err.add('faux : '+q.q+' -> '+v)}};
for(let t=0;t<20;t++)for(let l=0;l<8;l++){const L=N.lvl(t,l);for(let i=0;i<500;i++)voir(L[2](),L[3]||'',t+'-'+l)}
for(let z=0;z<6;z++)for(let i=0;i<5;i++)for(let j=0;j<200;j++){const q=N.evalq(z,i);voir(q,q.k,'éval '+z+'-'+i)}
if(LECONS.length!==56||LECONS.some(l=>l.length!==6))err.add('leçon manquante ou incomplète');
LECONS.forEach((l,i)=>{for(const s of l.slice(1)){const t=s.replace(/<span class="fr"><i>(\d+)<\/i><i>(\d+)<\/i><\/span>/g,'($1/$2)').replace(/<sup>(\d)<\/sup>/g,'**$1').replace(/<[^>]+>/g,' ').replace(/(\d)[ \u00a0](?=\d{3}(\D|$))/g,'$1').replace(/(\d),(\d)/g,'$1.$2').replace(/−/g,'-').replace(/×/g,'*').replace(/÷/g,'/');
 for(const m of t.matchAll(/([-\d.+*/() ]*\d\)? ?[-+*/][-\d.+*/() ]*) = ([\d./()]+)/g)){eg++;if(Math.abs(eval(m[1].replace(/^[^\d(-]+/,''))-eval(m[2].replace(/\.$/,'')))>1e-6)err.add('leçon '+i+' : '+m[0])}}});
console.log(`${n} questions tirées, ${calc} recalculées, ${eg} égalités de leçons`);[...err].slice(0,20).forEach(e=>console.log('ERREUR',e));process.exit(err.size?1:0);
