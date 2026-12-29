"""Génère le relief de Cordée : hauteurs (terrain.js) et sols éclairés (sol-*.jpg)."""
import numpy as np, numba as nb, base64, json, sys
from scipy.ndimage import map_coordinates, gaussian_filter
from PIL import Image
rng=np.random.default_rng(11)
HALF=12.0; INN=3.2; CZ=0.9           # demi-largeur du monde, carré détaillé, centre z du carré détaillé
LAT=[rng.random((256,256)) for _ in range(12)]
def noise(x,y,k):
    return map_coordinates(LAT[k%12],[(y*1.0+17.3*k)%256,(x*1.0+9.1*k)%256],order=3 if x.size<3e6 else 1,mode='grid-wrap')*2-1
def fbm(x,y,o,k=0):
    s=0;a=.5
    for i in range(o): s=s+a*noise(x*2**i,y*2**i,k+i);a*=.5
    return s
def ridged(x,y,o,k=0):
    s=0;a=.5;w=1
    for i in range(o):
        n=(1-np.abs(noise(x*2**i,y*2**i,k+i))*1.4).clip(0,1)**2; s=s+a*n*w; w=(n*1.6).clip(0,1);a*=.5
    return s
def base(X,Z):
    wx=X+.35*fbm(X*.9,Z*.9,4,1);wz=Z+.35*fbm(X*.9+40,Z*.9+7,4,2)
    def peak(cx,cz,H,R,rot,sh=1.25):
        dx,dz=wx-cx,wz-cz;r=np.hypot(dx,dz)+1e-6;t=np.arctan2(dz,dx)-rot
        d=r*(1+.30*np.abs(np.sin(2*t))**.8)
        return H*np.maximum(0,1-d/R)**sh
    h=.95+.25*ridged(X*.35+3,Z*.35,5,3)
    P=[(0,0,3.75,4.6,.55,1.5),(-4.6,-3.4,2.5,3.8,.2,1.3),(4.4,-4.2,2.75,3.9,1.0,1.35),(8.2,-2.2,2.2,3.6,.3,1.2),(-8.6,-1.2,2.2,3.7,.8,1.2),(1.2,-8.2,2.7,4.2,.4,1.2),(-6,-9,2.7,4.2,.1,1.2),(7.5,-9,2.8,4.4,.7,1.2),(-9.5,5,1.5,4,.5,1.1),(9.8,4.5,1.6,4,.2,1.1),(-3.2,-.9,1.25,2.5,.9,1.2),(3.0,-.9,1.3,2.4,.1,1.2)]
    m=0
    for p in P: m=np.maximum(m,peak(*p))+.12*np.minimum(m,peak(*p))
    rr=ridged(X*.8,Z*.8,7,5)
    return h+m*(.80+.32*rr)+.16*rr*np.clip(m,0,1)
@nb.njit(cache=True)
def erode(h,n,seed,cell):
    N=h.shape[0];np.random.seed(seed)
    for _ in range(n):
        x=np.random.random()*(N-3)+1;y=np.random.random()*(N-3)+1;dx=dy=0.;v=1.;w=1.;s=0.
        for it in range(70):
            i=int(x);j=int(y);u=x-i;q=y-j
            a=h[j,i];b=h[j,i+1];c=h[j+1,i];d=h[j+1,i+1]
            gx=(b-a)*(1-q)+(d-c)*q;gy=(c-a)*(1-u)+(d-b)*u;H=a*(1-u)*(1-q)+b*u*(1-q)+c*(1-u)*q+d*u*q
            dx=dx*.08-gx*.92;dy=dy*.08-gy*.92;l=(dx*dx+dy*dy)**.5
            if l<1e-9:break
            dx/=l;dy/=l;x+=dx;y+=dy
            if x<1 or y<1 or x>=N-2 or y>=N-2:break
            i2=int(x);j2=int(y);u2=x-i2;q2=y-j2
            H2=h[j2,i2]*(1-u2)*(1-q2)+h[j2,i2+1]*u2*(1-q2)+h[j2+1,i2]*(1-u2)*q2+h[j2+1,i2+1]*u2*q2
            dh=H2-H;cap=max(-dh,.002*cell)*v*w*5
            if dh>0 or s>cap:
                e=min(dh,s) if dh>0 else (s-cap)*.25
                s-=e;h[j,i]+=e*(1-u)*(1-q);h[j,i+1]+=e*u*(1-q);h[j+1,i]+=e*(1-u)*q;h[j+1,i+1]+=e*u*q
            else:
                e=min((cap-s)*.28,-dh)
                s+=e
                for jj in range(-1,3):
                    for ii in range(-1,3):
                        a1=j+jj;b1=i+ii
                        if 0<=a1<N and 0<=b1<N:
                            ww=max(0.,1.8-((ii-u)**2+(jj-q)**2)**.5)/9.3
                            h[a1,b1]-=e*ww
            v=min(3.,max(.1,v*v+(-dh)/cell*1.2)**.5);w*=.985
@nb.njit(parallel=True,cache=True)
def shadow(h,sx,sy,sz,cell):
    N=h.shape[0];o=np.ones_like(h);L=(sx*sx+sz*sz)**.5;ux=sx/L;uz=sz/L;sl=sy/L;mx=h.max()
    for j in nb.prange(N):
        for i in range(N):
            r=1.;t=1.5;H=h[j,i]+.3*cell
            while True:
                x=i+ux*t;y=j+uz*t
                if x<0 or y<0 or x>=N-1 or y>=N-1:break
                a=int(x);b=int(y);u=x-a;q=y-b
                g=h[b,a]*(1-u)*(1-q)+h[b,a+1]*u*(1-q)+h[b+1,a]*(1-u)*q+h[b+1,a+1]*u*q
                ry=H+t*cell*sl
                if ry>mx:break
                r=min(r,.5+(ry-g)/(t*cell)*22)
                if r<=0:r=0.;break
                t*=1.0+.012;t+=.7
            o[j,i]=max(0.,r)
    return o
@nb.njit(parallel=True,cache=True)
def sky(h,cell,far):
    N=h.shape[0];o=np.zeros_like(h);D=16
    for j in nb.prange(N):
        for i in range(N):
            s=0.
            for k in range(D):
                a=6.28318*k/D;c=np.cos(a);d=np.sin(a);m=0.;t=1.5
                while t<far:
                    x=int(i+c*t);y=int(j+d*t)
                    if x<0 or y<0 or x>=N or y>=N:break
                    m=max(m,(h[y,x]-h[j,i])/(t*cell));t*=1.35
                s+=1-m/(1+m*m)**.5
            o[j,i]=s/D
    return o
S=np.array([-.80,.40,.52]);S/=np.linalg.norm(S)
@nb.njit(parallel=True,cache=True)
def crowns(X,Z,f):
    # distance à l'arbre le plus proche : des houppiers ronds, sans trame
    o=np.empty_like(X)
    for j in nb.prange(X.shape[0]):
        for i in range(X.shape[1]):
            x=X[j,i]*f;z=Z[j,i]*f;a=np.floor(x);b=np.floor(z);m=9.
            for p in range(-1,2):
                for q in range(-1,2):
                    c=a+p;d=b+q;s=np.sin(c*127.1+d*311.7)*43758.5453;t=np.sin(c*269.5+d*183.3)*43758.5453
                    m=min(m,(c+s-np.floor(s)-x)**2+(d+t-np.floor(t)-z)**2)
            o[j,i]=min(1.,m**.5)
    return o
def sm(a,b,x): t=((x-a)/(b-a)).clip(0,1);return t*t*(3-2*t)
def mix(a,b,t): return a*(1-t[...,None])+b*t[...,None]
def grid(x0,x1,z0,z1,n): return np.meshgrid(np.linspace(x0,x1,n),np.linspace(z0,z1,n))
def at(h,x0,x1,z0,z1,X,Z,order=3):
    n=h.shape[0];return map_coordinates(h,[(Z-z0)/(z1-z0)*(n-1),(X-x0)/(x1-x0)*(n-1)],order=order,mode='nearest')
def shade(X,Z,h,cell,sh,fine):
    gy,gx=np.gradient(h,cell);sl=np.hypot(gx,gy)
    n1,n2,n3=fbm(X*3,Z*3,5,4),fbm(X*14,Z*14,4,6),noise(X*70,Z*70,8)
    # forêt : couronnes en relief
    fo=sm(2.05,1.75,h+.28*n1)*sm(1.15,.75,sl)*sm(-.25,.05,n1+.4*n2+.12)
    f=38 if fine else 26
    cr=crowns(X,Z,f*2.0)*1.1
    h2=h+fo*(.012 if fine else .02)*(1-cr)
    curv=gaussian_filter(h,.05/cell)-h
    snow=sm(2.05,2.85,h+.30*n1+.10*n2+curv*5)*sm(2.0,1.15,sl-.22*n2-.35*sm(3.1,4.2,h)-curv*9)
    # rocher : strates et fissures, gommés sous la neige
    st=noise(X*1.5+h*3,h*26+n1*2.5,3)*.6+noise(X*6,h*70+n1*4,7)*.4
    rk=ridged(X*7,Z*7,5 if fine else 4,2)
    h2=h2+(1-snow)*(1-fo)*sm(.45,1.0,sl)*(.030*rk+.006*st)+snow*.0016*n2
    gy,gx=np.gradient(h2,cell);L=1/np.sqrt(1+gx*gx+gy*gy);N=np.stack([-gx*L,L,-gy*L],-1)
    rock=np.array([.150,.135,.125])*(1+.5*st+.35*n2+.15*n3)[...,None]
    rock=mix(rock,np.array([.20,.145,.10])*(1+.4*n2)[...,None],sm(0,.5,n1)*.6)
    grass=mix(np.array([.085,.095,.030]),np.array([.12,.105,.045]),sm(1.5,2.5,h+.5*n1))*(1+.3*n2+.15*n3)[...,None]
    scree=np.array([.21,.19,.17])*(1+.25*n3+.3*n2)[...,None]
    g=sm(1.05,.65,sl+.3*n2)*sm(2.75,2.2,h+.4*n1);c=mix(rock,scree,sm(1.0,.6,sl)*.8);c=mix(c,grass,g)
    c=mix(c,np.array([.016,.032,.017])*(1.5-cr*.9)[...,None],fo)
    c=mix(c,np.array([.80,.82,.86]),snow)
    nd=(N@S).clip(0,1)
    sun=np.array([1.0,.62,.36])*4.1; amb=np.array([.30,.47,.86])*.80; bn=np.array([.55,.38,.30])*.16
    ao,s=sh; ao=ao**1.4*(1-.45*fo*cr)
    L=sun*(nd*s)[...,None]+amb*(ao*(.55+.45*N[...,1]))[...,None]+bn*(ao*(1-N[...,1]*.5))[...,None]
    c=c*L*.92
    c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14)
    c=np.where(c<.0031308,c*12.92,1.055*np.maximum(c,1e-6)**(1/2.4)-.055)
    return (c.clip(0,1)*255).astype(np.uint8),fo,snow
n=1200
X,Z=grid(-HALF,HALF,-HALF,HALF,n);H=base(X,Z);erode(H,500000,3,2*HALF/n);H=np.maximum(H,.9);H=gaussian_filter(H,.5)
q=1600;zone=(-INN,INN,CZ-INN,CZ+INN);x2,z2=grid(*zone,q);hi=at(H,-HALF,HALF,-HALF,HALF,x2,z2);b0=hi.copy()
hi+=.05*(ridged(x2*3.2,z2*3.2,6,7)-.45)*sm(1.3,2.4,hi)
erode(hi,900000,5,2*INN/q);hi=gaussian_filter(hi,.6)
ed=np.minimum(INN-np.abs(x2),INN-np.abs(z2-CZ));hi=b0+(hi-b0)*sm(0,.5,ed)
# réinjecte le détail dans la carte générale
c=2*HALF/(n-1);ins=(np.abs(X)<INN)&(np.abs(Z-CZ)<INN);H[ins]=at(hi,*zone,X[ins],Z[ins],1)
print('sommet',hi.max(),flush=True)
shO=[sky(H,c,200),shadow(H,*S,c)]
def bake(zone,size,h,fine):
    A,B=grid(*zone,size);hh=at(h,*zone,A,B);W=(-HALF,HALF,-HALF,HALF)
    if fine: 
        m=1600;a,b=grid(*zone,m);hm=at(h,*zone,a,b);cm=(zone[1]-zone[0])/(m-1)
        s=[at(sky(hm,cm,60),*zone,A,B,1)*.6+at(shO[0],*W,A,B,1)*.4,np.minimum(at(shadow(hm,*S,cm),*zone,A,B,1),at(shO[1],*W,A,B,1)*2.2)]
    else: s=[at(v,*zone,A,B,1) for v in shO]
    return shade(A,B,hh,(zone[1]-zone[0])/(size-1),s,fine)
I1,_,_=bake((-HALF,HALF,-HALF,HALF),2048,H,False);Image.fromarray(I1).save('../sol-large.jpg',quality=84)
I2,fo,_=bake(zone,3072,hi,True);Image.fromarray(I2).save('../sol-pres.jpg',quality=82)
# maillage resserré au centre
M=421;t=np.linspace(-1,1,M);ax=HALF*(.26*t+.74*t**5);az=ax.copy()
gx,gz=np.meshgrid(ax,az);G=at(H,-HALF,HALF,-HALF,HALF,gx,gz,1);ins=(np.abs(gx)<INN)&(np.abs(gz-CZ)<INN);G[ins]=at(gaussian_filter(hi,1.2),*zone,gx[ins],gz[ins],1)
# sentier : camps aux altitudes voulues sur la face sud
def ht(x,z):return float(at(hi,*zone,np.array([x]),np.array([z]),1)[0])
k=np.unravel_index(hi.argmax(),hi.shape);px,pz=x2[k],z2[k]
alts=[1.35,1.75,2.25,2.85,3.45,4.0]; ang=[-.24,.34,-.34,.36,-.30,.25];C=[]
for a,g in zip(alts,ang):
    r=.05
    while ht(px+np.sin(g)*r,pz+np.cos(g)*r)>a and r<3.7:r+=.01
    C.append((px+np.sin(g)*r,pz+np.cos(g)*r))
C.append((px,pz));tr=[]
for i in range(6):
    (a,b),(d,e)=C[i],C[i+1]
    for s in range(24):
        u=s/24;w=np.sin(u*np.pi)*.05*np.sin(u*17+i);x,z=a+(d-a)*u+w,b+(e-b)*u+w;tr.append([round(x,4),round(ht(x,z),4),round(z,4)])
tr.append([round(px,4),round(float(hi.max()),4),round(pz,4)])
# arbres le long de la partie basse
T=[];u=rng.random((60000,2))
for a,b in u:
    x=-2.6+5.2*a;z=.6+3.3*b;j=int((z-zone[2])/(2*INN)*3071);i=int((x+INN)/(2*INN)*3071)
    if fo[j,i]>.55 and len(T)<9000:T+=[[x,ht(x,z),z,.6+.8*rng.random()]]
enc=lambda a:base64.b64encode(a.astype('<u2').tobytes()).decode()
print('camps',[(round(a,2),round(b,2)) for a,b in C],'arbres',len(T))
T=np.array(T);T[:,:3]=(T[:,:3]+12)*2500;T[:,3]*=10000
open('../terrain.js','w').write('// Fichier généré par outils/relief.py\nself.TERRAIN='+json.dumps(dict(M=M,inn=INN,cz=CZ,sun=[round(float(v),4) for v in S],trail=tr))+';\nTERRAIN.h="'+enc(G*10000)+'";\nTERRAIN.trees="'+enc(T)+'";\n')
