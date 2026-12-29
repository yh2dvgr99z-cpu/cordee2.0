// La montagne : relief et lumière précalculés par outils/relief.py, brume, sentier et caméra en direct.
{
const V=(x,y,z)=>new THREE.Vector3(x,y,z),lerp=(a,b,t)=>a+(b-a)*t,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const raw=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Uint16Array(u.buffer)};
const T=self.TERRAIN,M=T.M,H=raw(T.h),HALF=12,ax=i=>{const t=i/(M-1)*2-1;return HALF*(.26*t+.74*t**5)};
const AX=Array.from({length:M},(_,i)=>ax(i));
const cell=x=>{let a=0,b=M-1;while(b-a>1){const m=a+b>>1;AX[m]>x?b=m:a=m}return [a,(x-AX[a])/(AX[a+1]-AX[a])]};
const ground=(x,z)=>{const [i,u]=cell(x),[j,v]=cell(z),h=(a,b)=>H[b*M+a]/1e4;return lerp(lerp(h(i,j),h(i+1,j),u),lerp(h(i,j+1),h(i+1,j+1),u),v)};
const trail=T.trail.map(p=>V(p[0],Math.max(p[1],ground(p[0],p[2]))+.012,p[2]));
const pt=t=>{const k=Math.max(0,Math.min(trail.length-1.001,t*24)),i=Math.floor(k);return trail[i].clone().lerp(trail[i+1],k-i)};
const FOG=`uniform float time;uniform vec3 sun;uniform vec3 mood;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return .5*ns(p)+.25*ns(p*2.1+3.)+.13*ns(p*4.3+7.)+.07*ns(p*8.7)+.04*ns(p*17.);}
vec3 air(vec3 d){float s=max(dot(d,sun),0.);float y=max(d.y,0.);
 vec3 c=mix(vec3(.93,.72,.58),vec3(.50,.62,.76),smoothstep(0.,.24,y));c=mix(c,vec3(.20,.35,.56),smoothstep(.16,.75,y));
 return c+vec3(1.,.62,.30)*(pow(s,6.)*.22+pow(s,60.)*.35);}
// mood : x nuit, y aube, z tempête
vec3 grade(vec3 c){float g=dot(c,vec3(.3,.59,.11));c=mix(c,mix(vec3(g),c,.30)*vec3(.27,.38,.62)+vec3(.0,.008,.03),mood.x);
 c=mix(c,mix(vec3(g),c,.75)*vec3(1.04,.90,1.10)+vec3(.03,.0,.05),mood.y);return mix(c,mix(vec3(g),c,.35)*vec3(.62,.70,.78)+vec3(.02,.03,.04),mood.z);}`;
self.Scene={ok:false,alt:t=>Math.round(pt(t).y*1000),init(cv){
 let R;try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'})}catch{return false}
 const S=new THREE.Scene,cam=new THREE.PerspectiveCamera(38,1,.02,60),U={time:{value:0},sun:{value:V(...T.sun)},mood:{value:V(0,0,0)}};
 let dirty=1,W=1,Hh=1,box=[0,0,1,1],need=2;
 const tex=u=>new THREE.TextureLoader().load(u,t=>{t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());need--;dirty=1;if(!need){cv.classList.add('on');this.ready?.()}});
 // relief
 const pos=new Float32Array(M*M*3),idx=new Uint32Array((M-1)*(M-1)*6);let k=0;
 for(let j=0;j<M;j++)for(let i=0;i<M;i++){pos[k++]=AX[i];pos[k++]=H[j*M+i]/1e4;pos[k++]=AX[j]}k=0;
 for(let j=0;j<M-1;j++)for(let i=0;i<M-1;i++){const a=j*M+i,b=a+1,c=a+M,d=c+1;idx.set([a,c,b,b,c,d],k);k+=6}
 const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setIndex(new THREE.BufferAttribute(idx,1));
 const land=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{...U,far:{value:tex('sol-large.jpg')},near:{value:tex('sol-pres.jpg')}},
 vertexShader:'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
 fragmentShader:FOG+`varying vec3 w;uniform sampler2D far,near;
 void main(){vec2 a=(w.xz+12.)/24.,b=(w.xz-vec2(0.,${T.cz.toFixed(2)})+${T.inn.toFixed(2)})/${(T.inn*2).toFixed(2)};
 vec3 c=texture2D(far,vec2(a.x,1.-a.y)).rgb,n=texture2D(near,vec2(b.x,1.-b.y)).rgb;
 vec2 e=min(b,1.-b);c=mix(c,n,smoothstep(0.,.05,min(e.x,e.y)));
 vec3 v=w-cameraPosition;float d=length(v);v/=d;
 float q=1.-smoothstep(1.,3.5,d);if(q>0.){vec2 p=w.xz+w.y*.6;float r=ns(p*190.)*.5+ns(p*410.+w.y*200.)*.35+ns(p*900.)*.15;c*=1.+q*(r-.5)*.55;}
 float dn=.030*exp(-1.1*max(min(w.y,cameraPosition.y)-1.,0.));
 float f=1.-exp(-d*(.014+dn*2.2));
 float m=fb(w.xz*.55+vec2(time*.012,time*.004));float top=1.02+m*.75;
 float fog=smoothstep(top,top-.42,w.y)*smoothstep(1.8,6.,d)*.9;
 vec3 s=air(normalize(vec3(v.x,.03,v.z)));
 c=mix(c,s*vec3(.92,.96,1.04),clamp(f,0.,1.));c=mix(c,mix(s,vec3(.97,.90,.86),.45),fog);
 c=mix(c,s,smoothstep(8.5,11.8,max(abs(w.x),abs(w.z)))*smoothstep(4.,9.,d));c=mix(c,s*.92,mood.z*(1.-exp(-d*.11)));
 gl_FragColor=vec4(grade(c),1.);}`}));S.add(land);
 // ciel et cirrus
 const dome=new THREE.Mesh(new THREE.SphereGeometry(40,48,24),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:U,
 vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}',
 fragmentShader:FOG+`varying vec3 d;void main(){vec3 v=normalize(d);vec3 c=air(v);
 vec2 p=v.xz/(max(v.y,0.)+.12);p+=vec2(time*.004,0.);float n=fb(vec2(p.x*.7+p.y*.5,p.y*1.9-p.x*.3)+fb(p*1.3)*1.3);
 float a=smoothstep(.46,.80,n)*smoothstep(.02,.22,v.y);c=mix(c,vec3(1.,.86,.76)+vec3(.12,.05,0.)*max(dot(v,sun),0.),a*.75);c=mix(c,vec3(.74,.72,.72)*(.65+.7*fb(p*1.6+n)),mood.z*.92*smoothstep(.02,.22,v.y));c=mix(c,vec3(.80,.76,.74),mood.z*(1.-smoothstep(.02,.22,v.y))*.8);c=grade(c);
 if(mood.x>0.){vec3 q=v*70.;vec3 i=floor(q);float h=hs(i.xy+i.z*17.3);vec3 o=fract(q)-.5;float st=step(.965,h)*smoothstep(.22,.0,length(o))*(.45+.55*fract(h*91.));
 c+=vec3(.85,.92,1.)*st*mood.x*smoothstep(.02,.2,v.y)*(1.-a*.8);}
 gl_FragColor=vec4(c,1.);}`}));dome.frustumCulled=false;dome.renderOrder=-1;S.add(dome);
 // conifères
 const tr=raw(T.trees),n=tr.length/4,mk=(y,h,r)=>{const c=new THREE.ConeGeometry(r,h,6,1,true);c.translate(0,y+h/2,0);return c.toNonIndexed()};
 const cs=[mk(.12,.45,.23),mk(.38,.40,.17),mk(.62,.38,.11)],tp=new Float32Array(cs.reduce((s,c)=>s+c.attributes.position.array.length,0));let o=0;
 cs.forEach(c=>{tp.set(c.attributes.position.array,o);o+=c.attributes.position.array.length});
 const tg=new THREE.InstancedBufferGeometry;tg.setAttribute('position',new THREE.BufferAttribute(tp,3));
 const at=new Float32Array(n*4);for(let i=0;i<n;i++){const x=tr[i*4]/2500-12,z=tr[i*4+2]/2500-12;at.set([x,ground(x,z)-.002,z,tr[i*4+3]/1e4*.034],i*4)}
 tg.setAttribute('at',new THREE.InstancedBufferAttribute(at,4));tg.instanceCount=n;
 const trees=new THREE.Mesh(tg,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:U,
 vertexShader:'attribute vec4 at;varying vec3 w;varying vec3 l;varying float r;void main(){l=position;r=fract(at.x*91.7+at.z*37.3);w=position*at.w*vec3(1.,1.15+r*.4,1.)+at.xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
 fragmentShader:FOG+`varying vec3 w;varying vec3 l;varying float r;void main(){vec3 k=normalize(vec3(l.x,.12,l.z));float s=max(dot(k,sun),0.);
 vec3 c=mix(vec3(.055,.10,.085),vec3(.36,.33,.13),s*s*(.45+.55*l.y))*(.75+.5*r)*(.55+.6*l.y);vec3 v=w-cameraPosition;float d=length(v);
 c=mix(c,air(normalize(vec3(v.x,.03,v.z))),1.-exp(-d*.045));gl_FragColor=vec4(grade(c),1.);}`}));trees.frustumCulled=false;S.add(trees);
 // sentier : épaisseur constante à l'écran, parcouru en orange
 const N=trail.length,curve=new THREE.CatmullRomCurve3(trail),tb=new THREE.TubeGeometry(curve,N*3,1,6),pr={value:0},px={value:.002};
 const cp=new Float32Array(tb.attributes.position.count*3);
 for(let i=0;i<=N*3;i++){const c=curve.getPointAt(i/(N*3));for(let j=0;j<=6;j++)cp.set([c.x,c.y,c.z],(i*7+j)*3)}
 tb.setAttribute('mid',new THREE.BufferAttribute(cp,3));const len=curve.getLengths(400),L=len[400];
 const path=new THREE.Mesh(tb,new THREE.ShaderMaterial({transparent:true,uniforms:{pr,px,len:{value:L}},
 vertexShader:'attribute vec3 mid;varying float u;uniform float px;void main(){u=uv.x;vec4 v=viewMatrix*vec4(mid+normal*px*length(mid-cameraPosition),1.);v.z*=.992;v.xy*=.992;gl_Position=projectionMatrix*v;}',
 fragmentShader:'varying float u;uniform float pr,len;void main(){float d=step(.42,fract(u*len/.05));if(u<pr)gl_FragColor=vec4(1.,.36,.12,1.);else gl_FragColor=vec4(1.,1.,1.,.85*d);}'}));S.add(path);
 const toU=t=>{const p=pt(t);let b=0,m=9;for(let i=0;i<=400;i++){const d=curve.getPoint(i/400).distanceToSquared(p);if(d<m)m=d,b=i}return len[b]/L};
 // neige de la tempête
 const sn=new Float32Array(1500*3).map(()=>Math.random()),sg=new THREE.BufferGeometry;sg.setAttribute('position',new THREE.BufferAttribute(sn,3));
 const snow=new THREE.Points(sg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...U,pr:{value:1}},
 vertexShader:'uniform float time,pr;varying float a;void main(){vec3 b=vec3(1.6,1.2,1.6),o=position*b+vec3(time*.09,-time*.13,sin(time*.4+position.x*9.)*.03);vec3 p=mod(o-cameraPosition,b)-b*.5;vec4 v=viewMatrix*vec4(p+cameraPosition,1.);a=smoothstep(.03,.15,-v.z);gl_Position=projectionMatrix*v;gl_PointSize=pr*clamp(2.6/-v.z,2.5,9.);}',
 fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,1.,1.,a*.75*smoothstep(.5,.15,d));}'}));snow.frustumCulled=false;snow.visible=false;S.add(snow);
 // caméra
 const want={p:V(0,2,8),q:V(0,2.4,0),s:1.9},cur={p:V(-2,3.2,11),q:V(0,2,0),s:2.4},top=trail[N-1];let spd=1.3,uu=0,home=true,tgt=0;
 const O=self.Scene;O.ok=true;
 O.go=(t,isHome,snap)=>{home=isHome;tgt=t;uu=toU(t);
  if(home){want.p.set(.55,2.75,8.3);want.q.set(0,2.62,0);want.s=2.35}
  else{const p=pt(t),a=pt(Math.min(6,t+.5)),dx=p.x-top.x,dz=p.z-top.z+.25,l=Math.hypot(dx,dz)||1,A=Math.atan2(dx,dz)*.75+(a.x>p.x?-.42:.42);
   const D=1.55;want.p.set(p.x+Math.sin(A)*D,p.y+.42,p.z+Math.cos(A)*D);want.q.copy(p).lerp(a,.35);want.q.y+=.10;want.s=.62;
   for(let i=0;i<=8;i++){const u=i/8*.85,x=lerp(want.p.x,p.x,u),z=lerp(want.p.z,p.z,u),y=lerp(want.p.y,p.y,u),need=ground(x,z)+.13*(1-u)+.02;if(y<need)want.p.y+=(need-y)/(1-u)}}
  spd=1.5;dirty=1;if(snap||calm){cur.p.copy(want.p);cur.q.copy(want.q);cur.s=want.s;pr.value=uu}};
 O.mood=i=>{U.mood.value.set(+(i===1),+(i===2),+(i===3));snow.visible=i===3&&!calm;snow.material.uniforms.pr.value=Math.min(devicePixelRatio||1,2);dirty=1};
 O.frame=(x,y,w,h)=>{box=[x,y,w,h];dirty=1};
 O.size=()=>{W=cv.clientWidth||1;Hh=cv.clientHeight||1;R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.setSize(W,Hh,false);dirty=1};
 const v=V();O.project=(t)=>{v.copy(pt(t)).project(cam);return [(v.x+1)/2*W,(1-v.y)/2*Hh,v.z<1]};
 let last=performance.now(),tm=0,acc=0;
 const render=dt=>{const k=1-Math.exp(-dt*spd*1.7);cur.p.lerp(want.p,k);cur.q.lerp(want.q,k);cur.s=lerp(cur.s,want.s,k);pr.value=lerp(pr.value,uu,1-Math.exp(-dt*3));
  const [bx,by,bw,bh]=box,dist=cur.p.distanceTo(cur.q);
  const half=Math.max(cur.s*(home?.93:.8),cur.s*(home?.80:1)*bh/bw);
  cam.position.copy(cur.p);if(home&&!calm)cam.position.x+=Math.sin(tm*.12)*.28;
  cam.position.y=Math.max(cam.position.y,ground(cam.position.x,cam.position.z)+.1);
  cam.aspect=W/Hh;cam.fov=2*Math.atan(half*Hh/bh/dist)*180/Math.PI;px.value=(home?1.5:2.2)*2*Math.tan(cam.fov*Math.PI/360)/Hh;
  cam.setViewOffset(W,Hh,W/2-bx-bw/2,Hh/2-by-bh/2,W,Hh);cam.lookAt(cur.q);U.time.value=tm;R.render(S,cam);O.after?.()};
 const loop=t=>{requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000);acc+=dt;last=t;if(document.hidden)return;
  const mv=cur.p.distanceTo(want.p)>.002||Math.abs(pr.value-uu)>.0005;if(!mv&&!dirty&&(calm||acc<.032))return;if(!calm)tm+=acc;dirty=0;render(acc);acc=0};
 O.shot=()=>{cur.p.copy(want.p);cur.q.copy(want.q);cur.s=want.s;pr.value=uu;render(0)};
 O.size();requestAnimationFrame(loop);return true}};
}
