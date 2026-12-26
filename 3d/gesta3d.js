/* Kalura 3D v3: figuras estilizadas (base MakeHuman CC0 remodelada), ropa con geometría propia, pelo peinado,
   manos y pies apoyados por cinemática inversa y una demo animada por ejercicio.
   Usa el THREE global (r158). API: Gesta3D.mount(el,perfil,tier) · setPose(clave) · playDemo(el,ejercicio,perfil?,tier?) · stopDemo() · setDemoSpeed(0..2) · demoFor(nombre)
   Generado desde gesta/3d/fuente (ver LEEME.md). */
(function(){
'use strict';
const T=window.THREE;if(!T)return;
const BASE=window.GESTA3D_BASE||(document.currentScript&&document.currentScript.src?new URL('./',document.currentScript.src).href:'./3d/');
const SKIN=['#f3cfba','#e0ae8f','#bd8564','#8a5a41','#59392b'];
const HAIRC=['#1d1413','#4a2a1b','#8a5530','#d3a765','#b9b4ae','#8c2f1f'];
const EYEC=['#6b3f22','#2f7fae','#4f8a45','#7d8890','#2a1812'],SUITC=['#22346b','#7a1f3d','#1f5a4a','#3a2418','#c2557a','#5b3d8a'];
const OUTFIT={titan:['#a32c22','#33211a'],acrobata:['#e88aa5','#33211a'],sierpe:['#2f7d78','#1f2b2a'],errante:['#e07a2e','#33211a'],asceta:['#efe4d6','#6b4a36']};
const TOPC=['#e88aa5','#7a1f17','#2f7d78','#e07a2e','#efe4d6','#22346b','#1d1512','#f2c14e'];
const TOPS=['top','camiseta','tirantes','sin','maillot'],BOTS=['mallas','cortos'];
const coarse=matchMedia('(pointer:coarse)').matches;
const files={};
function fetchBin(name){if(!files[name]){const src=(window.GESTA3D_FILES&&window.GESTA3D_FILES[name])||BASE+name;files[name]=fetch(src).then(r=>{if(!r.ok)throw new Error(name+' '+r.status);return r.arrayBuffer()});files[name].catch(()=>{delete files[name]})}return files[name]}
function parse(buf){const hl=new DataView(buf).getUint32(4,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,hl))),o=8+hl;
 const C={'<u2':Uint16Array,'|u1':Uint8Array,'|i1':Int8Array,'<i2':Int16Array};H.get=n=>{const [f,c,d]=H.b[n];return new C[d](buf,o+f,c)};return H}
function bodyParams(p){const h=(+p.h||170)/100,w=+p.w||65,bmi=w/(h*h);
 const mus=p.mus!=null&&p.mus!==''?Math.max(0,Math.min(1,+p.mus)):({titan:.85,acrobata:.5,sierpe:.3,errante:.35,asceta:.4}[p.cls]??.4);
 return {peso:Math.max(-1,Math.min(1.25,(bmi-21.5)/(bmi>21.5?11:4.5))),musc:mus,h}}
/* Catmull-Clark genérico: pos + atributos por vértice (lineales) + pesos top-4 */
function subdiv(nv,P,Q,A,na,WI,WW){
 const nf=Q.length/4,em=new Map(),EA=[],EB=[],E1=[],E2=[],FE=new Uint32Array(nf*4);
 for(let f=0;f<nf;f++)for(let k=0;k<4;k++){const a=Q[f*4+k],b=Q[f*4+(k+1)%4];if(a===b){FE[f*4+k]=0xffffffff;continue}
  const key=a<b?a*nv+b:b*nv+a;let e=em.get(key);if(e===undefined){e=EA.length;em.set(key,e);EA.push(a);EB.push(b);E1.push(f);E2.push(-1)}else E2[e]=f;FE[f*4+k]=e}
 const ne=EA.length,N=nv+ne+nf,fo=nv+ne,R=new Float32Array(N*3),B=new Float32Array(N*na);
 const cnt=new Uint8Array(nf);
 for(let f=0;f<nf;f++){let n=0;for(let k=0;k<4;k++){if(k===3&&Q[f*4+3]===Q[f*4+2])continue;n++;const v=Q[f*4+k];for(let c=0;c<3;c++)R[(fo+f)*3+c]+=P[v*3+c];for(let c=0;c<na;c++)B[(fo+f)*na+c]+=A[v*na+c]}
  cnt[f]=n;for(let c=0;c<3;c++)R[(fo+f)*3+c]/=n;for(let c=0;c<na;c++)B[(fo+f)*na+c]/=n}
 const Fs=new Float32Array(nv*3),Rs=new Float32Array(nv*3),Bs=new Float32Array(nv*3),bc=new Uint8Array(nv),vf=new Uint16Array(nv),ve=new Uint16Array(nv);
 for(let e=0;e<ne;e++){const a=EA[e],b=EB[e],f=E1[e],g=E2[e],o=nv+e;for(let c=0;c<na;c++)B[o*na+c]=(A[a*na+c]+A[b*na+c])/2;ve[a]++;ve[b]++;
  for(let c=0;c<3;c++){const m=(P[a*3+c]+P[b*3+c])/2;Rs[a*3+c]+=m;Rs[b*3+c]+=m;R[o*3+c]=g>=0?(2*m+R[(fo+f)*3+c]+R[(fo+g)*3+c])/4:m;if(g<0){Bs[a*3+c]+=P[b*3+c];Bs[b*3+c]+=P[a*3+c]}}
  if(g<0){bc[a]++;bc[b]++}}
 for(let f=0;f<nf;f++)for(let k=0;k<cnt[f];k++){const v=Q[f*4+k];vf[v]++;for(let c=0;c<3;c++)Fs[v*3+c]+=R[(fo+f)*3+c]}
 for(let v=0;v<nv;v++){const n=vf[v];for(let c=0;c<na;c++)B[v*na+c]=A[v*na+c];for(let c=0;c<3;c++){const i=v*3+c;R[i]=!n?P[i]:bc[v]>1?.75*P[i]+.25*Bs[i]/bc[v]:(Fs[i]/n+2*Rs[i]/ve[v]+(n-3)*P[i])/n}}
 const Q2=new Uint32Array(nf*16);let q=0;
 for(let f=0;f<nf;f++){const n=cnt[f];for(let k=0;k<n;k++){const a=Q[f*4+k];let e1=FE[f*4+k],e0=FE[f*4+(k+n-1)%n];if(n===3&&k===2)e1=FE[f*4+3]!==0xffffffff?FE[f*4+3]:e1;if(n===3&&k===0)e0=FE[f*4+3]!==0xffffffff?FE[f*4+3]:e0;
  Q2[q++]=a;Q2[q++]=nv+e1;Q2[q++]=fo+f;Q2[q++]=nv+e0}}
 let I2=null,W2=null;
 if(WI){I2=new Uint16Array(N*4);W2=new Float32Array(N*4);I2.set(WI.subarray(0,nv*4));W2.set(WW.subarray(0,nv*4));const acc=new Map();
  const mix=(o,L,n)=>{acc.clear();for(let i=0;i<n;i++)for(let k=0;k<4;k++){const w=WW[L[i]*4+k];if(w>0){const b=WI[L[i]*4+k];acc.set(b,(acc.get(b)||0)+w)}}
   const s=[...acc].sort((x,y)=>y[1]-x[1]),w5=s.length>4?Math.min(s[4][1],s[0][1]*.8):0,r=s.slice(0,4).map(x=>[x[0],Math.max(0,x[1]-w5)]);let t=0;for(const x of r)t+=x[1];r.forEach((x,k)=>{I2[o*4+k]=x[0];W2[o*4+k]=x[1]/t})};
  const L=[0,0,0,0];for(let e=0;e<ne;e++){L[0]=EA[e];L[1]=EB[e];mix(nv+e,L,2)}
  for(let f=0;f<nf;f++){for(let k=0;k<4;k++)L[k]=Q[f*4+k];mix(fo+f,L,cnt[f])}}
 return {nv:N,P:R,Q:q===Q2.length?Q2:Q2.slice(0,q),A:B,WI:I2,WW:W2}}
function normals(nv,P,I){const N=new Float32Array(nv*3);for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const o of[a,b,c]){N[o]+=x;N[o+1]+=y;N[o+2]+=z}}
 for(let i=0;i<nv*3;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l}return N}
function tris(Q){const T=new Uint32Array(Q.length/4*6);for(let f=0,o=0;f<Q.length;f+=4){T[o++]=Q[f];T[o++]=Q[f+1];T[o++]=Q[f+2];T[o++]=Q[f];T[o++]=Q[f+2];T[o++]=Q[f+3]}return T}
/* ---------- equipo: piezas ajustadas al cuerpo a partir de campos de distancia (se ejecuta en el Worker) ---------- */
function eqJoints(H,mw){const mk=Object.keys(H.m),j={};H.bones.forEach(b=>{j[b.n]=b.x.map((v,c)=>v+mk.reduce((s,k,i)=>s+(mw[k]||0)*b.d[i][c],0))});return j}
/* posición a lo largo de un hueso: t en metros desde A, longitud y ángulo alrededor (0 = hacia fuera) */
function eqLimb(A,B,out){const u=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],l=Math.hypot(...u);u.forEach((v,c)=>u[c]=v/l);const d=out[0]*u[0]+out[1]*u[1]+out[2]*u[2],e=[out[0]-u[0]*d,out[1]-u[1]*d,out[2]-u[2]*d],m=Math.hypot(...e);e.forEach((v,c)=>e[c]=v/m);const w=[u[1]*e[2]-u[2]*e[1],u[2]*e[0]-u[0]*e[2],u[0]*e[1]-u[1]*e[0]];
 return p=>{const q=[p[0]-A[0],p[1]-A[1],p[2]-A[2]],t=q[0]*u[0]+q[1]*u[1]+q[2]*u[2],x=q[0]*e[0]+q[1]*e[1]+q[2]*e[2],y=q[0]*w[0]+q[1]*w[1]+q[2]*w[2];return {t,l,a:Math.atan2(y,x),r:Math.hypot(x,y)}}}
function equipo(S,N,H,o){const nv=S.nv,P=S.P,B=S.A,na=S.na,tier=o.eq,fem=H.sex==='f',J=eqJoints(H,o.mw),out={},hip=J['pelvis.L'][1],cin=hip+(fem?.085:.075);
 const pt=i=>[P[i*3],P[i*3+1],P[i*3+2]],aw=i=>B[i*na+14],F_=fn=>{const F=new Float32Array(nv);for(let i=0;i<nv;i++)F[i]=Math.max(-.05,Math.min(.05,fn(i)));return F};
 const limbs={};for(const [s,g] of [['L',1],['R',-1]])limbs[s]={ante:eqLimb(J['lowerarm01.'+s],J['wrist.'+s],[g*.7,.7,0]),brazo:eqLimb(J['upperarm01.'+s],J['lowerarm01.'+s],[g*.7,.7,0]),muslo:eqLimb(J['upperleg01.'+s],J['lowerleg01.'+s],[g,0,0]),espinilla:eqLimb(J['lowerleg01.'+s],J['foot.'+s],[0,0,1])};
 const L=(i,k)=>limbs[P[i*3]>=0?'L':'R'][k](pt(i));
 const coord=(g,f)=>{const n=g.pos.length/3,c=new Float32Array(n*2);for(let i=0;i<n;i++){const q=f([g.pos[i*3],g.pos[i*3+1],g.pos[i*3+2]]);c[i*2]=q[0];c[i*2+1]=q[1]}g.c=c;return g};
 const limbC=k=>p=>{const q=limbs[p[0]>=0?'L':'R'][k](p);return [q.a,q.t/q.l]};
 const arm=i=>(aw(i)-.6)*.12;
 /* torso */
 const kt=tier===2?'camiseta':'tirantes',tf={...(H.tf[kt]||H.tf.tirantes)};{const yn=H.tf.yn;tf.yf=yn-(tier?.105:.150);tf.yb=yn-.062;tf.w=fem?.066:.074}
 const manos=i=>Math.abs(P[i*3])>.34;const Fh=tier===2?o.cam:topSm(S,na,topField(S,na,tf,H.tf),H.tf.yA),low=tier===3?cin-.035:tier===2?hip-.075:hip-.055,yb=i=>P[i*3+1]-low-(tier===3?.018*sstep(.10,0,Math.abs(P[i*3]))*-1:0),pierna=i=>P[i*3+1]<hip-.02?Math.min(.05,.05):.05;
 const Fc=F_(i=>Math.min(Fh[i]*(tier===3?1:1),yb(i),pierna(i),tier===2?.05:-aw(i)*.10+.06,.36-Math.abs(P[i*3])+(tier===2?.2:0)));out.F=Fc;
 const x=i=>P[i*3],y=i=>P[i*3+1],z=i=>P[i*3+2],zc=J['spine02'][2],ych=J['spine01'][1];
 const El=new Float32Array(nv).fill(1),liso=[];for(let f=0;f<S.Q.length;f+=4)for(let k=0;k<4;k++){const a=S.Q[f+k],b=S.Q[f+(k+1)%4],l=Math.hypot(P[a*3]-P[b*3],P[a*3+1]-P[b*3+1],P[a*3+2]-P[b*3+2]);if(l<El[a])El[a]=l;if(l<El[b])El[b]=l}
 for(const g of[1,-1]){let m=1,c=null;for(let i=0;i<nv;i++){const q=x(i)*g;if(q>.045&&q<.17&&z(i)>zc+.05&&y(i)>J['spine02'][1]-.06&&y(i)<J['neck01'][1]-.13&&El[i]<m){m=El[i];c=i}}if(c!=null)liso.push([...pt(c),.044])}
 out.torso=coord(garment(S,N,Fc,tier===3?{liso,base:.0135,it:170,min:.0010,post:i=>{const f=sstep(-.02,.05,z(i)-zc),yy=y(i)-cin;let h=.004*sstep(.0,.02,Fc[i])*-1+.007;h+=f*.0065*Math.exp(-((x(i)/.016)**2))*sstep(-.02,.08,yy);h+=.0035*sstep(.150,.134,yy)*sstep(.0,.02,Fc[i]);return h}}
  :tier===2?{liso,base:.0095,it:110,min:.0010,post:()=>.0045,flare:i=>.007*aw(i)*sstep(.06,0,Fc[i])+.012*sstep(cin,low,y(i))}
  :tier===1?{liso,base:.0105,it:120,min:.0010,post:()=>.0050,flare:i=>.006*sstep(cin,low,y(i))}
  :{liso,base:.0088,it:90,min:.0010,post:()=>.0040,flare:i=>{const q=sstep(cin+.04,low,y(i)),a=Math.atan2(z(i),x(i));return .014*q+q*(.004*Math.sin(a*9+y(i)*11)+.0025*Math.sin(a*15+1))}}),p=>[Math.atan2(p[0],p[2]-zc),p[1]-cin]);
 /* cinturón */
 {const F=F_(i=>aw(i)>.3||manos(i)?-.05:Math.min(.024-Math.abs(y(i)-cin+.004),.05));out.cinto=coord(garment(S,N,F,{base:tier===3?.0245:tier===2?.0215:.0185,it:30,min:tier===3?.022:.0165}),p=>[Math.atan2(p[0],p[2]-zc),p[1]-cin])}
 /* antebrazo */
 {const a=tier?.20:.42,b=tier?.90:.97,F=F_(i=>{const q=L(i,'ante');return Math.min(arm(i),(q.t-a*q.l)-(tier>=2?.030*Math.cos(q.a)*-1+.012:0),b*q.l-q.t)});
  out.ante=coord(garment(S,N,F,{base:tier?.0085:.0050,it:tier?10:2,min:tier?.0070:.0042,flare:i=>{if(!tier)return 0;const q=L(i,'ante');return .010*sstep(.5,.15,q.t/q.l)+.004*sstep(.78,.92,q.t/q.l)},post:tier===3?i=>{const q=L(i,'ante');return .004*Math.exp(-((q.a/.16)**2))*sstep(0,.02,F[i])}:null}),limbC('ante'))}
 /* espinilla */
 {const a=tier?.10:.30,b=tier?.86:.88,F=F_(i=>{if(y(i)>hip-.2||aw(i)>.2||manos(i))return -.05;const q=L(i,'espinilla');return Math.min((q.t-a*q.l)+(tier>=2?.045*Math.max(0,Math.cos(q.a))-.012:0),b*q.l-q.t+(tier>=2?.012*Math.cos(q.a):0))});
  out.pierna=coord(garment(S,N,F,{base:tier?.0088:.0070,it:tier?12:4,min:tier?.0072:.0062,flare:i=>{if(!tier)return 0;const q=L(i,'espinilla');return .008*sstep(.35,.05,q.t/q.l)+.009*sstep(.72,.88,q.t/q.l)},post:tier>=2?i=>{const q=L(i,'espinilla');return .0065*Math.exp(-((q.a/.22)**2))*sstep(0,.02,F[i])}:null}),limbC('espinilla'))}
 if(tier>=1){/* faldón: tiras de cuero o escarcelas de placas */
  const F=F_(i=>{if(aw(i)>.2||manos(i))return -.05;const q=L(i,'muslo'),af=q.a*(P[i*3]>=0?1:-1),lado=(tier===3?1.12:1.42)-Math.abs(af-(tier===3?.62:.25)),yt=cin-.012-y(i),fin=(tier===3?.40:.34)*q.l-q.t;let f=Math.min(lado*Math.max(.05,q.r)*1,yt,fin+(tier===3?-.10*Math.max(0,Math.abs(af-.5)-.35)*.5:0));if(tier<3){const w=.52,u=q.a/w,fr=Math.abs(u-Math.round(u))*w*Math.max(.05,q.r);f=Math.min(f,.5*w*Math.max(.05,q.r)-fr-.0025)}return f});
  if(tier!==2)out.falda=coord(garment(S,N,F,{base:tier===3?.0215:.0170,it:tier===3?26:6,min:tier===3?.018:.0135,flare:i=>{const q=L(i,'muslo');return .016*sstep(0,.38,q.t/q.l)},post:tier===3?i=>{return .003*sstep(0,.012,F[i])}:null}),limbC('muslo'))}
 if(tier===3){/* rodillera */
  const F=F_(i=>{if(y(i)>hip-.2||aw(i)>.2||manos(i))return -.05;const s=x(i)>=0?'L':'R',K=J['lowerleg01.'+s],d=Math.hypot(x(i)-K[0],(y(i)-K[1]-.012)*.9,z(i)-K[2]-.075);return .078-d});
  out.rodilla=coord(garment(S,N,F,{base:.0175,it:20,min:.015,post:i=>{const s=x(i)>=0?'L':'R',K=J['lowerleg01.'+s];return .010*Math.exp(-(((x(i)-K[0])**2+(y(i)-K[1]-.012)**2)/.0009))}}),limbC('espinilla'))}
 /* radio del hombro, para las hombreras rígidas */
 out.R={};for(const [s,g] of [['L',1],['R',-1]]){const c=J['upperarm01.'+s],d=[g*.80,.60,0];let r=.06;for(let i=0;i<nv;i++){const v=[P[i*3]-c[0],P[i*3+1]-c[1],P[i*3+2]-c[2]],l=Math.hypot(...v);if(l<.16&&(v[0]*d[0]+v[1]*d[1])/l>.8)r=Math.max(r,l)}out.R[s]=r}
 out.J=J;out.cin=cin;return out}
/* ---------- geometría (se ejecuta en un Web Worker) ---------- */
function sstep(a,b,x){const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
function deq(q,r){const o=new Float32Array(q.length);for(let i=0;i<q.length;i++){const c=i%3;o[i]=r[0][c]+q[i]/65535*(r[1][c]-r[0][c])}return o}
/* recorta la piel por la curva de nivel 0 de su campo y le da borde con grosor */
function field(S,F,n1=9,n2=5){// campo suave y con escala de distancia real (m)
 const nv=S.nv,P=S.P,Q=S.Q,A=new Float32Array(nv),D=new Float32Array(nv),G=new Float32Array(nv);let R=F;
 for(let t=0;t<n1;t++){A.fill(0);D.fill(0);for(let f=0;f<Q.length;f+=4)for(let k=0;k<4;k++){const a=Q[f+k],b=Q[f+(k+1)%4];A[a]+=R[b];D[a]++;A[b]+=R[a];D[b]++}const M=new Float32Array(nv);for(let i=0;i<nv;i++)M[i]=D[i]?R[i]*.4+.6*A[i]/D[i]:R[i];R=M}
 D.fill(0);for(let f=0;f<Q.length;f+=4)for(let k=0;k<4;k++){const a=Q[f+k],b=Q[f+(k+1)%4],l=Math.hypot(P[a*3]-P[b*3],P[a*3+1]-P[b*3+1],P[a*3+2]-P[b*3+2])||1,g=Math.abs(R[a]-R[b])/l;G[a]+=g*g;G[b]+=g*g;D[a]++;D[b]++}
 const sm=(X,n)=>{for(let t=0;t<n;t++){A.fill(0);D.fill(0);for(let f=0;f<Q.length;f+=4)for(let k=0;k<4;k++){const a=Q[f+k],b=Q[f+(k+1)%4];A[a]+=X[b];D[a]++;A[b]+=X[a];D[b]++}for(let i=0;i<nv;i++)if(D[i])X[i]=X[i]*.4+.6*A[i]/D[i]}};
 for(let i=0;i<nv;i++)G[i]=Math.sqrt(2*G[i]/(D[i]||1));sm(G,8);for(let i=0;i<nv;i++)R[i]=Math.max(-.03,Math.min(.03,R[i]/Math.max(.35,G[i])));sm(R,n2);return R}
/* escotes y sisas calculados sobre la malla fina (la gruesa los dejaba dentados) */
function smn(a,b,k){const h=Math.max(0,Math.min(1,.5+.5*(b-a)/k));return b*(1-h)+a*h-k*h*(1-h)}
// axila muy suave; tirantes casi sin suavizar para que no se estrechen
function topSm(S,na,F,yA){const a=field(S,F,10,8),b=field(S,F,3,3);for(let i=0;i<a.length;i++){const w=sstep(yA+.02,yA+.08,S.A[i*na+16]);a[i]+=(b[i]-a[i])*w}return a}
function topField(S,na,t,g){const nv=S.nv,B=S.A,F=new Float32Array(nv);for(let i=0;i<nv;i++){const j=i*na,x=Math.abs(B[j+15]),y=B[j+16],z=B[j+17],wa=B[j+14],d=g.yA-y;
  const e=t.xs-x+(d>0?2.2*d**1.15:0)-.14*sstep(.15,.85,wa)*sstep(-.02,.05,d),f=sstep(-.03,.05,z-g.nz),yt=y-(g.yn-.075),n=-smn(t.w+(yt>-.02?.55*(yt+.02)**2/(yt+.05):0)-x,y-(t.yf*f+t.yb*(1-f))-3.2*x*x,.045);
  F[i]=Math.max(-.06,Math.min(.06,smn(smn(smn(e,n,.012),y-t.yh,.01),g.yn-y,.01)))}return F}
function garment(S,N,F,o){const nv=S.nv,P=S.P,Q=S.Q,keep=new Uint8Array(nv);for(let f=0;f<Q.length;f+=4)if(F[Q[f]]>0||F[Q[f+1]]>0||F[Q[f+2]]>0||F[Q[f+3]]>0)keep[Q[f]]=keep[Q[f+1]]=keep[Q[f+2]]=keep[Q[f+3]]=1;
 for(let r=0;r<3;r++){const k0=keep.slice();for(let f=0;f<Q.length;f+=4)if(k0[Q[f]]||k0[Q[f+1]]||k0[Q[f+2]]||k0[Q[f+3]])keep[Q[f]]=keep[Q[f+1]]=keep[Q[f+2]]=keep[Q[f+3]]=1}
 {const M=N.slice(),c=new Float32Array(nv*3);for(let t=0;t<8;t++){c.fill(0);for(let f=0;f<Q.length;f+=4){if(!keep[Q[f]])continue;let x=0,y=0,z=0;for(let k=0;k<4;k++){const j=Q[f+k]*3;x+=M[j];y+=M[j+1];z+=M[j+2]}for(let k=0;k<4;k++){const j=Q[f+k]*3;c[j]+=x;c[j+1]+=y;c[j+2]+=z}}for(let i=0;i<nv;i++){const j=i*3,l=Math.hypot(c[j],c[j+1],c[j+2]);if(l>1e-6)for(let q=0;q<3;q++)M[j+q]=c[j+q]/l}}N=M}
 const X=new Float32Array(nv*3);const base=o.base;for(let i=0;i<nv;i++)if(keep[i]){const f=base+(o.flare?o.flare(i):0);for(let c=0;c<3;c++)X[i*3+c]=P[i*3+c]+N[i*3+c]*f}
 if(o.it){// tela tensada: suaviza y no deja que entre en el cuerpo
  const deg=new Float32Array(nv),E=[];for(let f=0;f<Q.length;f+=4)for(let k=0;k<4;k++){const a=Q[f+k],b=Q[f+(k+1)%4];if(a<b&&keep[a]&&keep[b]){E.push(a,b);deg[a]++;deg[b]++}}
  const A=new Float32Array(nv*3),mn=o.min||base*.7;for(let t=0;t<o.it;t++){A.fill(0);for(let e=0;e<E.length;e+=2){const a=E[e]*3,b=E[e+1]*3;for(let c=0;c<3;c++){A[a+c]+=X[b+c];A[b+c]+=X[a+c]}}
   for(let i=0;i<nv;i++)if(deg[i]>3){const j=i*3;let h=0,w=0;for(let c=0;c<3;c++)w+=.5*(A[j+c]/deg[i]-X[j+c])*N[j+c];for(let c=0;c<3;c++){X[j+c]+=w*N[j+c];h+=(X[j+c]-P[j+c])*N[j+c]}if(h<mn)for(let c=0;c<3;c++)X[j+c]+=N[j+c]*(mn-h)}}
  // donde la malla es muy densa el suavizado apenas avanza y quedaría un bulto: se rellena con una membrana
  if(o.it>30){const L=new Float32Array(nv),nb={};for(let e=0;e<E.length;e+=2){const a=E[e],b=E[e+1],l=Math.hypot(X[a*3]-X[b*3],X[a*3+1]-X[b*3+1],X[a*3+2]-X[b*3+2]);L[a]+=l;L[b]+=l}
   const ls=[];for(let i=0;i<nv;i++)if(deg[i]>3){L[i]/=deg[i];ls.push(L[i])}ls.sort((a,b)=>a-b);const md=ls[ls.length>>1]*.72;let D=new Uint8Array(nv);for(let i=0;i<nv;i++)if(deg[i]>3&&L[i]<md&&F[i]>.012)D[i]=1;
   for(let r=0;r<5;r++){const D0=D.slice();for(let e=0;e<E.length;e+=2){const a=E[e],b=E[e+1];if(D0[a]&&F[b]>.01)D[b]=1;if(D0[b]&&F[a]>.01)D[a]=1}}
   for(let e=0;e<E.length;e+=2){const a=E[e],b=E[e+1];if(D[a])(nb[a]=nb[a]||[]).push(b);if(D[b])(nb[b]=nb[b]||[]).push(a)}
   const ks=Object.keys(nb);for(let t=0;t<70;t++)for(const k of ks){const j=k*3,v=nb[k];let w=0,h=0;for(let c=0;c<3;c++){let m=0;for(const q of v)m+=X[q*3+c];w+=(m/v.length-X[j+c])*N[j+c]}for(let c=0;c<3;c++){X[j+c]+=w*N[j+c];h+=(X[j+c]-P[j+c])*N[j+c]}if(h<mn*.6)for(let c=0;c<3;c++)X[j+c]+=N[j+c]*(mn*.6-h)}}}
 if(o.liso)for(const c0 of o.liso){/* zona muy densa: se rehace como una membrana tersa entre lo que la rodea */
  const m=new Map();for(let i=0;i<nv;i++)if(keep[i]&&Math.hypot(P[i*3]-c0[0],P[i*3+1]-c0[1],P[i*3+2]-c0[2])<c0[3])m.set(i,new Set());for(let f=0;f<Q.length;f+=4)for(let k=0;k<4;k++){const a=Q[f+k],b=Q[f+(k+1)%4];if(m.has(a))m.get(a).add(b);if(m.has(b))m.get(b).add(a)}
  const L=[...m].map(([i,s])=>[i,[...s]]);for(let t=0;t<500;t++)for(const [i,s] of L)for(let c=0;c<3;c++){let q=0;for(const j of s)q+=X[j*3+c];X[i*3+c]=q/s.length}
  for(const [i] of L){const d=Math.hypot(P[i*3]-c0[0],P[i*3+1]-c0[1],P[i*3+2]-c0[2])/c0[3];X[i*3+2]+=.0022*(1-d*d)}}
 if(o.post)for(let i=0;i<nv;i++)if(keep[i]){const h=o.post(i);for(let c=0;c<3;c++)X[i*3+c]+=N[i*3+c]*h}
 const pos=[],fld=[],ao=[],si=[],sw=[],inn=[],map=new Int32Array(nv).fill(-1),em=new Map(),I=[];
 const vtx=i=>{if(map[i]<0){map[i]=pos.length/3;pos.push(X[i*3],X[i*3+1],X[i*3+2]);inn.push(P[i*3]+N[i*3]*.0004,P[i*3+1]+N[i*3+1]*.0004,P[i*3+2]+N[i*3+2]*.0004);fld.push(F[i]);ao.push(S.A[i*S.na+3]);for(let k=0;k<4;k++){si.push(S.WI[i*4+k]);sw.push(S.WW[i*4+k])}}return map[i]};
 const cut=(a,b)=>{if(a>b){const t=a;a=b;b=t}const key=a*nv+b;let v=em.get(key);if(v===undefined){const t=F[a]/(F[a]-F[b]);v=pos.length/3;em.set(key,v);const l=(M,n)=>M[a*3+n]*(1-t)+M[b*3+n]*t;pos.push(l(X,0),l(X,1),l(X,2));for(let c=0;c<3;c++)inn.push(l(P,c)+l(N,c)*.0004);fld.push(0);ao.push(S.A[a*S.na+3]*(1-t)+S.A[b*S.na+3]*t);{const m={};for(let k=0;k<4;k++){const p=S.WI[a*4+k],q=S.WI[b*4+k];m[p]=(m[p]||0)+S.WW[a*4+k]*(1-t);m[q]=(m[q]||0)+S.WW[b*4+k]*t}const L=Object.entries(m).sort((x,y)=>y[1]-x[1]).slice(0,4);let q=0;for(const l of L)q+=l[1];for(let k=0;k<4;k++){si.push(L[k]?+L[k][0]:0);sw.push(L[k]?L[k][1]/q:0)}}}return v};
 const rim=[];
 const tri=(a,b,c)=>{const v=[a,b,c],s=v.map(i=>F[i]>0),n=s[0]+s[1]+s[2];if(!n)return;if(n===3){I.push(vtx(a),vtx(b),vtx(c));return}
  if(n===1){const k=s.indexOf(true),p=v[k],q=v[(k+1)%3],r=v[(k+2)%3],x=cut(p,q),y=cut(p,r);I.push(vtx(p),x,y);rim.push(x,y)}
  else{const k=s.indexOf(false),p=v[k],q=v[(k+1)%3],r=v[(k+2)%3],x=cut(p,q),y=cut(p,r);I.push(x,vtx(q),vtx(r),x,vtx(r),y);rim.push(y,x)}};
 for(let f=0;f<Q.length;f+=4){if(!(keep[Q[f]]&&keep[Q[f+1]]&&keep[Q[f+2]]&&keep[Q[f+3]]))continue;tri(Q[f],Q[f+1],Q[f+2]);tri(Q[f],Q[f+2],Q[f+3])}
 // borde: alisa el contorno del corte y dale la vuelta hacia la piel
 {const nb={};for(let e=0;e<rim.length;e+=2){(nb[rim[e]]??=[]).push(rim[e+1]);(nb[rim[e+1]]??=[]).push(rim[e])}const ks=Object.keys(nb).filter(k=>nb[k].length===2).map(Number);const up=ks.map(k=>{const v=[0,1,2].map(c=>pos[k*3+c]-inn[k*3+c]),l=Math.hypot(...v)||1;return v.map(x=>x/l)});
  for(let t=0;t<16;t++)for(const M of[pos,inn]){const d=ks.map(k=>{const [a,b]=nb[k];return [0,1,2].map(c=>(M[a*3+c]+M[b*3+c])/2-M[k*3+c])});ks.forEach((k,i)=>{const u=up[i],w=d[i][0]*u[0]+d[i][1]*u[1]+d[i][2]*u[2];for(let c=0;c<3;c++)M[k*3+c]+=(d[i][c]-w*u[c]*.25)*.55})}
  ks.forEach((k,i)=>{const u=up[i];let h=0;for(let c=0;c<3;c++)h+=(pos[k*3+c]-inn[k*3+c])*u[c];if(h<.0034)for(let c=0;c<3;c++)pos[k*3+c]+=u[c]*(.0034-h)})}
 // los vértices pegados al borde se recolocan para que no queden triángulos doblados
 {const n0=pos.length/3,rs=new Uint8Array(n0),mv=[],nb=new Map();for(const i of rim)rs[i]=1;for(let i=0;i<n0;i++)if(!rs[i]&&fld[i]<.012){nb.set(i,new Set());mv.push(i)}
  for(let e=0;e<I.length;e+=3)for(let k=0;k<3;k++){const a=I[e+k],s=nb.get(a);if(s){s.add(I[e+(k+1)%3]);s.add(I[e+(k+2)%3])}}
  for(let t=0;t<8;t++)for(const M of[pos,inn])for(const i of mv){const s=nb.get(i);let x=0,y=0,z=0;for(const j of s){x+=M[j*3];y+=M[j*3+1];z+=M[j*3+2]}const l=s.size||1;M[i*3]+=(x/l-M[i*3])*.6;M[i*3+1]+=(y/l-M[i*3+1])*.6;M[i*3+2]+=(z/l-M[i*3+2])*.6}}
 // pesos suaves: si cada vértice sigue a huesos algo distintos, el borde se riza al mover el brazo
 {let B=0;for(const b of si)B=Math.max(B,b+1);const n0=pos.length/3;let W=new Float32Array(n0*B);const dg=new Uint16Array(n0);for(let i=0;i<n0;i++)for(let k=0;k<4;k++)W[i*B+si[i*4+k]]+=sw[i*4+k];
  for(let e=0;e<I.length;e++)dg[I[e]]+=2;for(let t=0;t<2;t++){const D=new Float32Array(n0*B);for(let e=0;e<I.length;e+=3){const a=I[e]*B,b=I[e+1]*B,c=I[e+2]*B;for(let k=0;k<B;k++){const x=W[a+k],y=W[b+k],z=W[c+k],s=x+y+z;if(s){D[a+k]+=s-x;D[b+k]+=s-y;D[c+k]+=s-z}}}
   for(let i=0;i<n0;i++){const g=1/(dg[i]||1);for(let k=0;k<B;k++){const j=i*B+k;W[j]+=.6*(D[j]*g-W[j])}}}
  for(let i=0;i<n0;i++){const L=[];for(let k=0;k<B;k++)if(W[i*B+k]>.002)L.push([W[i*B+k],k]);L.sort((x,y)=>y[0]-x[0]);const w5=L.length>4?Math.min(L[4][0],L[0][0]*.8):0;let q=0;for(let k=0;k<4&&k<L.length;k++){L[k][0]=Math.max(0,L[k][0]-w5);q+=L[k][0]}for(let k=0;k<4;k++){si[i*4+k]=L[k]?L[k][1]:0;sw[i*4+k]=L[k]?L[k][0]/q:0}}}
 // distancia real al borde, para ribetes y costuras uniformes
 {const R=[...new Set(rim)],n0=pos.length/3,c=.02,H=new Map(),kk=(x,y,z)=>Math.floor(x/c)*73856093^Math.floor(y/c)*19349663^Math.floor(z/c)*83492791;const sg=[];for(let e=0;e<rim.length;e+=2){const a=rim[e]*3,b=rim[e+1]*3;const k=kk((pos[a]+pos[b])/2,(pos[a+1]+pos[b+1])/2,(pos[a+2]+pos[b+2])/2);(H.get(k)||H.set(k,[]).get(k)).push(a,b)}
  for(let i=0;i<n0;i++){if(fld[i]>.034)continue;const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2];let m=c;for(let p=-1;p<2;p++)for(let q=-1;q<2;q++)for(let r=-1;r<2;r++){const L=H.get(kk(x+p*c,y+q*c,z+r*c));if(L)for(let e=0;e<L.length;e+=2){const a=L[e],b=L[e+1],ux=pos[b]-pos[a],uy=pos[b+1]-pos[a+1],uz=pos[b+2]-pos[a+2],vx=x-pos[a],vy=y-pos[a+1],vz=z-pos[a+2],t=Math.max(0,Math.min(1,(ux*vx+uy*vy+uz*vz)/(ux*ux+uy*uy+uz*uz||1)));m=Math.min(m,Math.hypot(vx-ux*t,vy-uy*t,vz-uz*t))}}fld[i]=m}}
 const nb=pos.length/3,po=new Float32Array(pos),nor=normals(nb,po,I),r2=new Map();
 const dup=(i,k)=>{const key=i*3+k;let v=r2.get(key);if(v===undefined){v=pos.length/3;r2.set(key,v);const j=i*3;const t=k===0?0:k===1?.45:1;const e=[0,1,2].map(c=>inn[j+c]-po[j+c]),el=Math.hypot(...e)||1,nd=Math.min(.010,Math.max(.002,el))/el;for(let c=0;c<3;c++)pos.push(po[j+c]+e[c]*nd*t);fld.push(-.001*k);ao.push(ao[i]*(k===2?.5:1));for(let q=0;q<4;q++){si.push(si[i*4+q]);sw.push(sw[i*4+q])}}return v};
 for(let e=0;e<rim.length;e+=2){const a=rim[e],b=rim[e+1];for(let k=0;k<2;k++){const a0=dup(a,k),b0=dup(b,k),a1=dup(a,k+1),b1=dup(b,k+1);I.push(b0,a0,a1,b0,a1,b1)}}
 const p2=new Float32Array(pos),n2=normals(pos.length/3,p2,I);n2.set(nor.subarray(0,nb*3));
 return {pos:p2,nor:n2,f:new Float32Array(fld),ao:new Float32Array(ao),si:new Uint16Array(si),sw:new Float32Array(sw),idx:new Uint32Array(I)}}
/* pasa la piel a vértices con coordenadas de textura: duplica sólo los de las costuras */
function conUV(g,Q2,Q,fu,hid){const map=new Map(),v=[],uv=[],I=[];const get=(p,a,b)=>{const k=p*16777216*4+(Math.round(a*4095)*4096+Math.round(b*4095));let i=map.get(k);if(i===undefined){i=v.length;map.set(k,i);v.push(p);uv.push(a,b)}return i};
 let q=0;for(let f=0;f<Q.length/4;f++){const n=Q[f*4+3]===Q[f*4+2]?3:4,U=[];let cx=0,cy=0;for(let k=0;k<n;k++){const a=fu[f*8+k*2]/65535,b=fu[f*8+k*2+1]/65535;U.push([a,b]);cx+=a/n;cy+=b/n}
  for(let k=0;k<n;k++){const a=U[k],b=U[(k+1)%n],c=U[(k+n-1)%n],p=[Q2[q],Q2[q+1],Q2[q+2],Q2[q+3]];q+=4;if(p.every(hid))continue;
   const i0=get(p[0],a[0],a[1]),i1=get(p[1],(a[0]+b[0])/2,(a[1]+b[1])/2),i2=get(p[2],cx,cy),i3=get(p[3],(a[0]+c[0])/2,(a[1]+c[1])/2);I.push(i0,i1,i2,i0,i2,i3)}}
 const pick=(A,w)=>{const R=new A.constructor(v.length*w);for(let i=0;i<v.length;i++)for(let c=0;c<w;c++)R[i*w+c]=A[v[i]*w+c];return R};
 return {pos:pick(g.pos,3),nor:pick(g.nor,3),m1:g.m1&&pick(g.m1,4),sc:g.sc&&pick(g.sc,1),si:pick(g.si,4),sw:pick(g.sw,4),uv:new Float32Array(uv),v:new Uint32Array(v),idx:new Uint32Array(I)}}
function buildGeo(H,o){const n=H.n,q=H.get('p'),P=deq(q,H.pr),P0=P.slice(),names=H.bones.map(b=>b.n);
 for(const k in H.m){const w=o.mw[k];if(!w)continue;const d=H.get('m_'+k),s=w*H.m[k];for(let i=0;i<n*3;i++)P[i]+=d[i]*s}
 const g=k=>k?H.get('g_'+k):null,ft=g(o.eq===2?'camiseta':o.top),fb=g(o.bot),fp=g('pie'),na=o.na=18,A=new Float32Array(n*na),L=H.get('a_lip'),Bl=H.get('a_blush'),Li=H.get('a_lid'),Ao=H.get('a_ao'),hk=(o.extra||[]).find(k=>k.startsWith('pelo_')),Sc=H.b[hk?'scalp_'+hk.slice(5):'']?H.get('scalp_'+hk.slice(5)):H.get('a_scalp');
 for(let i=0;i<n;i++){const j=i*na;A[j]=L[i]/255;A[j+1]=Bl[i]/255;A[j+2]=Li[i]/255;A[j+3]=Ao[i]/255;A[j+4]=Sc[i]/127;A[j+5]=ft?ft[i]*.04/127:-.04;A[j+6]=fb?fb[i]*.04/127:-.04;A[j+7]=fp[i]*.04/127;A[j+15]=P0[i*3];A[j+16]=P0[i*3+1];A[j+17]=P0[i*3+2]}
 {const bi=H.get('bi'),bd=H.get('bd');for(let k=0;k<bi.length;k++)for(let c=0;c<3;c++)A[bi[k]*na+11+c]=bd[k*3+c]*H.blink}
 const w8=H.get('sw'),WW=new Float32Array(n*4),WI=new Uint16Array(H.get('si'));for(let i=0;i<n*4;i++)WW[i]=w8[i]/255;
 {const arm=names.map(x=>/^(upperarm|lowerarm|wrist)/.test(x)?1:0);for(let i=0;i<n;i++){let s=0;for(let k=0;k<4;k++)s+=arm[WI[i*4+k]]*WW[i*4+k];A[i*na+14]=s}}
 const S=subdiv(n,P,H.get('q'),A,na,WI,WW);S.na=na;const B=S.A,nv=S.nv,Tb=tris(S.Q),N=normals(nv,S.P,Tb);
 const col=k=>{const F=new Float32Array(nv);for(let i=0;i<nv;i++)F[i]=B[i*na+k];return F};
 const out={},TT=ft&&H.tf&&H.tf[o.top],Ft=TT?topSm(S,na,topField(S,na,TT,H.tf),H.tf.yA):field(S,col(5)),Fb=field(S,col(6)),Fp=field(S,col(7)),cr=H.cr;
 const armW=i=>B[i*na+14];
 if(o.eq!=null){if(o.eq===2)o.cam=field(S,col(5));const E=equipo(S,N,H,o);for(let i=0;i<nv;i++)Ft[i]=Math.max(Ft[i],E.F[i]);delete E.F;out.eq=E}
 if(ft&&o.top){const y=i=>S.P[i*3+1],hb=H.hip;out.top=garment(S,N,Ft,o.top==='camiseta'?{base:.0075,it:16,min:.0062,flare:i=>.010*armW(i)*sstep(.05,.0,Ft[i])+(()=>{const q=sstep(hb+.24,hb-.02,y(i)),a=Math.atan2(S.P[i*3+2],S.P[i*3]);return .012*q+q*(.0045*Math.sin(a*8+y(i)*9)+.0028*Math.sin(a*13+2+y(i)*15))})()}:o.top==='tirantes'?{base:.0072,it:40,min:.0050,flare:i=>(o.bot==='cortos'?.0175:.007)*sstep(hb+.16,hb-.01,y(i))}:o.top==='maillot'?{base:.0046,it:6,min:.0036}:{base:.0062,it:40,min:.0052})}
 if((ft||o.eq!=null)&&fb)for(let i=0;i<nv;i++)if(o.eq==null||S.P[i*3+1]>out.eq.cin-.02)Fb[i]=Math.min(Fb[i],.018-Ft[i]);// debajo de la prenda de arriba no hace falta
 if(fb)out.bot=garment(S,N,Fb,o.bot==='cortos'?{base:o.top==='tirantes'||o.top==='camiseta'?.0026:.0046,it:5,min:o.top==='tirantes'||o.top==='camiseta'?.0018:.0036,flare:i=>{const x=S.P[i*3],y=S.P[i*3+1],z=S.P[i*3+2],a=Math.atan2(z,Math.abs(x)-.095),q=sstep(cr+.045,cr-.12,y);return .015*q+q*q*(.0055*Math.sin(a*5+(x>0?.6:2.1)+y*6)+.003*Math.sin(a*9+1.3+y*11))}}:o.top&&o.top!=='top'?{base:.0016,it:3,min:.0012}:{base:.0032,it:3,min:.0024});
 const T2=[];const hid=i=>Math.max(Ft[i],Fb[i],Fp[i])>.013;for(let t=0;t<Tb.length;t+=3)if(!(hid(Tb[t])&&hid(Tb[t+1])&&hid(Tb[t+2])))T2.push(Tb[t],Tb[t+1],Tb[t+2]);
 const m1=new Uint8Array(nv*4),sc=new Float32Array(nv);for(let i=0;i<nv;i++){const j=i*na;for(let k=0;k<4;k++)m1[i*4+k]=Math.max(0,Math.min(255,B[j+k]*255));sc[i]=B[j+4]}
 const bli=[],bld=[];for(let i=0;i<nv;i++){const j=i*na+11;if(Math.abs(B[j])+Math.abs(B[j+1])+Math.abs(B[j+2])>2e-5){bli.push(i);bld.push(B[j],B[j+1],B[j+2])}}
 out.piel=conUV({pos:S.P,nor:N,m1,sc,si:S.WI,sw:S.WW},S.Q,H.get('q'),H.get('fu'),hid);{const v=out.piel.v,mp=new Map(bli.map((x,k)=>[x,k])),I=[],D=[];for(let i=0;i<v.length;i++){const k=mp.get(v[i]);if(k!==undefined){I.push(i);D.push(bld[k*3],bld[k*3+1],bld[k*3+2])}}out.blink={i:new Uint32Array(I),d:new Float32Array(D)}}
 // muestras de contacto (para apoyar en el suelo) en reposo
 const cs=[];for(let i=0;i<n;i+=9)cs.push(i);out.smp={p:new Float32Array(cs.length*3),si:new Uint16Array(cs.length*4),sw:new Float32Array(cs.length*4)};cs.forEach((i,k)=>{for(let c=0;c<3;c++)out.smp.p[k*3+c]=P[i*3+c];for(let c=0;c<4;c++){out.smp.si[k*4+c]=WI[i*4+c];out.smp.sw[k*4+c]=WW[i*4+c]}});
 // piezas sueltas
 out.x={};for(const k of o.extra){if(!H.x[k])continue;let p=deq(H.get(`x_${k}_p`),H.x[k].r),Qx=H.get(`x_${k}_q`),w=null,ii=null;if(H.b[`x_${k}_si`]){ii=new Uint16Array(H.get(`x_${k}_si`));const a=H.get(`x_${k}_sw`);w=new Float32Array(a.length);for(let i=0;i<a.length;i++)w[i]=a[i]/255}
  const e={};if(H.b[`x_${k}_v`]){const u=H.get(`x_${k}_v`),t=H.get(`x_${k}_n`);e.uv=new Float32Array(u.length);for(let i=0;i<u.length;i++)e.uv[i]=u[i]/65535;e.nor=new Float32Array(t.length);for(let i=0;i<t.length;i++)e.nor[i]=t[i]/127;if(H.b[`x_${k}_b`]){const b=H.get(`x_${k}_b`);e.b=new Float32Array(b.length);for(let i=0;i<b.length;i++)e.b[i]=b[i]*H.lashb}}
  else if(H.b[`x_${k}_f`]){const t=H.get(`x_${k}_n`),nn=new Float32Array(t.length);for(let i=0;i<t.length;i++)nn[i]=t[i]/127;const R=subdiv(p.length/3,p,Qx,nn,3,ii,w),g=conUV({pos:R.P,nor:R.A,si:R.WI,sw:R.WW},R.Q,Qx,H.get(`x_${k}_f`),()=>false);delete g.v;out.x[k]=g;continue}
  else if(!/^zapato/.test(k)){const R=subdiv(p.length/3,p,Qx,new Float32Array(0),0,ii,w);p=R.P;Qx=R.Q;ii=R.WI;w=R.WW}else{const u=H.get(`x_${k}_u`);e.u=new Float32Array(u.length);for(let i=0;i<u.length;i++)e.u[i]=u[i]/8192}
  const ix=tris(Qx);out.x[k]={pos:p,nor:e.nor||normals(p.length/3,p,ix),idx:ix,si:ii,sw:w,...e}}
 return out}
let WK=null,WKN=0;const WKP=new Map();
function bufs(o,L=[]){for(const k in o){const v=o[k];if(!v)continue;if(ArrayBuffer.isView(v)){if(!L.includes(v.buffer))L.push(v.buffer)}else if(typeof v==='object')bufs(v,L)}return L}
function getWorker(){if(WK!==null)return WK;try{const src=[parse,subdiv,normals,tris,sstep,deq,field,smn,topSm,topField,garment,conUV,eqJoints,eqLimb,equipo,buildGeo,bufs].map(f=>f.toString()).join('\n')+"\nonmessage=e=>{const {id,buf,o}=e.data;try{const A=buildGeo(parse(buf),o);postMessage({id,A},bufs(A))}catch(err){postMessage({id,err:String(err&&err.stack||err)})}}";
  WK=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})));WK.onmessage=e=>{const p=WKP.get(e.data.id);if(!p)return;WKP.delete(e.data.id);e.data.err?p[1](new Error(e.data.err)):p[0](e.data.A)};
  WK.onerror=e=>{e.preventDefault&&e.preventDefault();const w=WK;WK=false;for(const [k,p] of WKP){WKP.delete(k);p[2]()}try{w.terminate()}catch(_){}}}catch(e){WK=false}return WK}
function geoJob(buf,o){const w=getWorker(),sync=async()=>{await new Promise(r=>setTimeout(r,0));return buildGeo(parse(buf),o)};if(!w)return sync();return new Promise((ok,ko)=>{const id=++WKN;WKP.set(id,[ok,ko,()=>sync().then(ok,ko)]);w.postMessage({id,buf:buf.slice(0),o})})}
/* ---------- materiales ---------- */
const lin=c=>new T.Color(c);/* ColorManagement ya convierte sRGB a lineal */
const PARS_WRAP=T.ShaderChunk.lights_physical_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;',`vec3 irradiance = dotNL * directLight.color;
	float ndl = dot( geometryNormal, directLight.direction );
	vec3 wrapIrr = clamp( ( vec3( ndl ) + WRAPC ) / ( 1. + WRAPC ), 0., 1. ); wrapIrr *= wrapIrr; wrapIrr = mix( vec3( dotNL ), wrapIrr, .75 ) * directLight.color;`)
 .replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );','reflectedLight.directDiffuse += wrapIrr * BRDF_Lambert( material.diffuseColor );');
function patch(m,key,o){m.onBeforeCompile=s=>{Object.assign(s.uniforms,o.u||{});let v=s.vertexShader,f=s.fragmentShader;
  v=v.replace('#include <common>','#include <common>\n'+(o.vp||'')).replace('#include <begin_vertex>','#include <begin_vertex>\n'+(o.vb||''));
  if(o.pv)v=v.replace('#include <project_vertex>','#include <project_vertex>\n'+o.pv);
  f=f.replace('#include <common>','#include <common>\n#define WRAPC '+(o.wrap||'vec3(.0)')+'\n'+(o.fp||'')).replace('#include <map_fragment>',o.col||'').replace('#include <lights_physical_pars_fragment>',PARS_WRAP);
  if(o.rough)f=f.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+o.rough);
  if(o.nor)f=f.replace('#include <normal_fragment_maps>',o.nor);
  f=f.replace('#include <aomap_fragment>','#include <aomap_fragment>\n'+(o.end||''));s.vertexShader=v;s.fragmentShader=f};m.customProgramCacheKey=()=>'k3-'+key;return m}
const NOISE=`float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
/* texturas: van por fetchBin para que funcionen también incrustadas */
const TXC={};
/* iOS borra los ImageBitmap cuando reinicia su proceso gráfico: se guarda el fichero para rehacerlos en webglcontextrestored */
const bmp=B=>createImageBitmap(B,{premultiplyAlpha:'none',colorSpaceConversion:'none'}).catch(()=>createImageBitmap(B));
function tex(n,srgb){return TXC[n]||(TXC[n]=fetchBin(n).then(b=>{const B=new Blob([b],{type:'image/webp'});return bmp(B).then(im=>[im,B])}).then(([im,B])=>{const t=new T.Texture(im);t.userData.re=()=>bmp(B).then(n=>{t.image=n;t.needsUpdate=true;S.dirty=1});t.flipY=false;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=coarse?4:8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;t.userData.keep=1;return t}))}
async function texSet(sex,hs){const [musc,piel,det,ojo,ceja,pest,pelo]=await Promise.all([tex('musc.webp'),tex(`piel_${sex}.webp`,1),tex(`det_${sex}.webp`),tex('ojo.webp',1),tex(`ceja_${sex}.webp`),tex('pest.webp'),hs==='rapado'?null:tex(hs==='corto'?(sex==='f'?'pelo_largo.webp':'pelo_corto_m.webp'):`pelo_${hs}.webp`)]);return {musc,piel,det,ojo,ceja,pest,pelo}}
const UVP='varying vec2 vUv2;',UVB='vUv2=vec2(uv.x,1.-uv.y);';
/* relieve a partir de un mapa de normales sin tangentes guardadas */
const BUMP=`vec3 det(vec3 N,vec3 P,vec2 u,vec2 t){vec3 q0=dFdx(P),q1=dFdy(P);vec2 s0=dFdx(u),s1=dFdy(u);vec3 a=cross(q1,N),b=cross(N,q0);vec3 Tt=a*s0.x+b*s1.x,Bb=a*s0.y+b*s1.y;float d=max(dot(Tt,Tt),dot(Bb,Bb));float k=d==0.?0.:inversesqrt(d);return normalize(N+(Tt*t.x+Bb*t.y)*k);}`;
/* cuánto se marca la musculatura: sube con el músculo y baja con la grasa */
function muscK(p){const fem=p.sex!=='m',mu=p.mus==null?.4:+p.mus,b=(+p.w||65)/Math.pow((+p.h||170)/100,2);const lean=1-Math.min(1,Math.max(0,(b-(fem?21.5:24)-mu*5)/8));return (fem?.22:.38)+(fem?.5:.75)*mu*lean-(1-lean)*(fem?.14:.22)}
function skinMat(p,TX){const fem=p.sex!=='m',sk=lin(SKIN[p.skin]||SKIN[1]),dark=(+p.skin||0)/4;const av=fem?[.65,.40,.27]:[.70,.41,.27];
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.5,specularIntensity:.62,sheen:.18,sheenRoughness:.45,sheenColor:sk.clone().lerp(new T.Color('#ff9a7a'),.4)});
 return patch(m,'piel4',{wrap:'vec3(.24,.10,.06)',u:{skinC:{value:sk},hairC:{value:hairLin(p)},hv:{value:p.hs==='rapado'?1:0},dk:{value:dark},tP:{value:TX.piel},tD:{value:TX.det},tM:{value:TX.musc},mk:{value:muscK(p)},avg:{value:new T.Vector3(...av)}},
  vp:'attribute vec4 aM;attribute float aS;varying vec4 vM;varying float vS;varying vec3 vR;'+UVP,vb:'vM=aM;vS=aS;vR=position;'+UVB,
  fp:NOISE+BUMP+UVP+'varying vec4 vM;varying float vS;varying vec3 vR;uniform vec3 skinC,hairC,avg;uniform float hv,dk;uniform sampler2D tP,tD,tM;uniform float mk;float gA,gL;vec3 gD,gM;',
  col:`{vec3 tx=texture2D(tP,vUv2).rgb;gD=texture2D(tD,vUv2).rgb;vec3 r=tx/avg;r=pow(max(r,vec3(.001)),vec3(mix(1.,.8,dk)));vec3 c=skinC*vec3(1.,1.,1.03)*r;gL=smoothstep(.25,.7,vM.r);
  float sc=hv>.5?smoothstep(-.35,.75,vS+(gD.b-.5)*1.2):smoothstep(-.12,.5,vS);c=mix(c,hairC*(.25+.9*gD.b)+c*(hv>.5?.12:.03),sc*(hv>.5?.55:.93));gM=texture2D(tM,vUv2).rgb;float cv=(gM.b-.5)*mk;c*=1.+cv*vec3(.45,.6,.65);gA=vM.a*clamp(1.+min(0.,cv)*1.1,.4,1.);gL*=1.-sc;diffuseColor.rgb=c;}`,
  rough:'roughnessFactor=mix(clamp(.50+(gD.b-.5)*.5,.3,.75),.36,gL);',
  nor:'#include <normal_fragment_maps>\n{vec2 t=(gD.rg-.5)*2.;float fade=1.-smoothstep(.6,3.5,length(vViewPosition));normal=det(normal,-vViewPosition,vUv2,vec2(t.x,-t.y)*mix(.10,.27,fade)+vec2(gM.r-.5,.5-gM.g)*2.*mk);}',
  end:'{vec3 oc=pow(vec3(gA),vec3(.75,1.05,1.15));reflectedLight.indirectDiffuse*=mix(vec3(.30,.18,.15),vec3(1.),oc);reflectedLight.indirectSpecular*=gA*gA;reflectedLight.directSpecular*=mix(.3,1.,gA);reflectedLight.directDiffuse*=mix(vec3(.75,.6,.55),vec3(1.),oc);}'})}
function cardMat(p,t,k){const c=lin(HAIRC[p.hc]||HAIRC[0]).lerp(new T.Color('#120b09'),k==='pest'?.9:.45);
 return patch(new T.MeshStandardMaterial({color:c,roughness:.75,side:T.DoubleSide,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),k,{u:{tP:{value:t}},vp:UVP,vb:UVB,fp:UVP+'uniform sampler2D tP;',col:'{vec4 q=texture2D(tP,vUv2);diffuseColor.a=q.g;if(q.g<.02)discard;}'})}
function clothMat(c,kind,c2){const sat=kind==='maillot';const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:sat?.44:kind==='mallas'?.66:.86,sheen:sat?.45:.32,sheenRoughness:sat?.35:.55,sheenColor:lin(c).lerp(new T.Color(1,1,1),sat?.35:.18),side:T.DoubleSide,specularIntensity:sat?.9:.45});
 return patch(m,'tela-'+kind,{wrap:'vec3(.12)',u:{cA:{value:lin(c)},cB:{value:lin(c2)}},vp:'attribute float aF,aO;varying float vF,vO;varying vec3 vR,vRN;',vb:'vF=aF;vO=aO;vR=position;vRN=normal;',
  fp:NOISE+`varying float vF,vO;varying vec3 vR,vRN;uniform vec3 cA,cB;float gK;
  /* arrugas de la tela: pliegues alargados con cresta */
  float sn(vec3 p){return vn(p)*.62+vn(p*1.9+7.3)*.28+vn(p*3.7+1.7)*.10;}
  float fold(vec3 p){vec3 w=vec3(vn(p*4.+3.),vn(p*4.+17.),vn(p*4.+41.))-.5;p+=w*.16;float a=sn(vec3(p.x*13.+p.y*4.,p.y*5.,p.z*13.)),b=sn(vec3(p.x*7.+p.y*9.,p.y*17.-p.x*8.,p.z*7.)+9.);return a+b*.55*smoothstep(.3,.8,vn(p*5.+5.));}
  float sw(float d,float w){return smoothstep(w,w*.55,abs(d));}`,
  col:`{vec3 c=cA;gK=0.;float kn=vn(vR*vec3(700.,900.,700.));c*=.95+.09*kn;float ax=abs(vR.x);
  ${kind==='maillot'?`float t=0.;if(vRN.z>-.35){float yy=vR.y;float fr=smoothstep(.12,.42,vRN.z);t=max(t,sw(ax-(.012+.55*pow(max(0.,yy-1.055),1.35)*3.2),.0045)*step(1.06,yy));t=max(t,sw(ax-(.026+.55*pow(max(0.,yy-1.05),1.25)*2.9),.0026)*step(1.075,yy));t=max(t,sw(ax-(.118-.9*(1.10-yy)*(1.10-yy)*6.),.004)*step(.86,yy)*step(yy,1.10));t=max(t,sw(ax-(.100-.9*(1.09-yy)*(1.09-yy)*8.),.0024)*step(.88,yy)*step(yy,1.09));t*=fr;}
  float e=smoothstep(.0075,.006,vF);t=max(t,e*.9);gK=t;c=mix(c,cB,t);`
  :kind==='mallas'?`float s=sw(vRN.z+.10+.10*sin(vR.y*7.),.10)*smoothstep(.25,.75,abs(vRN.x));c=mix(c,cB,s*.85);c=mix(c,cA*1.35+.02,smoothstep(.036,.0345,vF)*step(.9,vR.y)*.0);c=mix(c,cA*.62,sw(vF-.0065,.0011)*.8);`
  :kind==='cortos'?`c=mix(c,cB,sw(vRN.z,.24)*smoothstep(.6,.85,abs(vRN.x))*step(vR.y,1.2)*.9);c=mix(c,cA*.6,sw(vF-.008,.0011)*.8);`
  :(kind==='top'||kind==='tirantes')?`c=mix(c,cA*.68,smoothstep(.0075,.0065,vF)*.75);`
  :`c=mix(c,cB,smoothstep(.0052,.0042,vF)*.9);c=mix(c,cA*.7,sw(vF-.0125,.0009)*.7);`}
  diffuseColor.rgb=c*(gl_FrontFacing?1.:.45);}`,
  nor:`{const float A=${({cortos:'.034',camiseta:'.026',tirantes:'.013',mallas:'.0028',top:'.0035',maillot:'.0012'})[kind]||'.002'};float h=fold(vR)*A+vn(vR*vec3(1500.,900.,1500.))*.00006*(1.-smoothstep(.6,1.8,length(vViewPosition)));vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition),a=cross(q1,normal),b=cross(normal,q0);float d=dot(q0,a);normal=normalize(abs(d)*normal-sign(d)*(dFdx(h)*a+dFdy(h)*b));}`,
  rough:sat?'roughnessFactor=mix(roughnessFactor,.25,gK);':'',
  end:'{float o=mix(.72,1.,vO);reflectedLight.indirectDiffuse*=o;reflectedLight.indirectSpecular*=o;reflectedLight.directDiffuse*=mix(.88,1.,vO);}'})}
/* tinte menos saturado que el botón del editor, para que parezca pelo */
function hairLin(p){const c=lin(HAIRC[p.hc]||HAIRC[0]),l=c.r*.3+c.g*.59+c.b*.11;return c.lerp(new T.Color(l*1.15,l,l*.85),.28)}
function hairMat(p,t,cut=-9,soft=1){const c=hairLin(p);const m=new T.MeshPhysicalMaterial({color:c,roughness:.5,specularIntensity:.35,side:T.DoubleSide,alphaToCoverage:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.ZeroFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor});
 /* el pelo se dibuja unos milímetros por delante para que el nacimiento lo recorte su transparencia y no la piel */
 return patch(m,'pelo4',{pv:'{vec4 q=projectionMatrix*vec4(mvPosition.xyz*(1.-.004/length(mvPosition.xyz)),1.);gl_Position.z=q.z/q.w*gl_Position.w;}',wrap:'vec3(.2)',u:{cA:{value:c},cY:{value:cut},cS:{value:soft},tP:{value:t}},vp:UVP+'varying vec3 vNn;varying float vY;',vb:UVB+'{vec3 nn=normal;\n#ifdef USE_SKINNING\nnn=(skinMatrix*vec4(normal,0.)).xyz;\n#endif\nvNn=normalMatrix*nn;vY=position.y;}',
  fp:NOISE+BUMP+UVP+'varying vec3 vNn;uniform vec3 cA;uniform float cY,cS;varying float vY;uniform sampler2D tP;float gS;',
  col:`{vec4 q=texture2D(tP,vUv2);float a=q.g;vec2 ts=vec2(textureSize(tP,0));vec2 dx=dFdx(vUv2*ts),dy=dFdy(vUv2*ts);float mip=max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy))));a*=1.+mip*.28;a=smoothstep(.12,.72,a);{float u=vUv2.x;a*=smoothstep(0.,.010*cS,vY-cY-cS*(.016*vn(vec3(u*260.,1.,0.))+.012*vn(vec3(u*60.,5.,0.))));}if(a<.04)discard;diffuseColor.a=a;gS=q.r;diffuseColor.rgb=cA*(.18+1.55*gS*gS+.25*gS)+cA*cA*.5*gS;}`,
  nor:`{normal=normalize(vNn);float g0=texture2D(tP,vUv2).r;vec2 h=vec2(dFdx(g0),dFdy(g0));vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec3 a=cross(q1,normal),b=cross(normal,q0);float d=dot(q0,a);normal=normalize(abs(d)*normal-sign(d)*(h.x*a+h.y*b)*.0008);}`,
  end:`{vec3 V=normalize(vViewPosition),q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vUv2),s1=dFdy(vUv2);vec3 tt=normalize(-q0*s1.x+q1*s0.x+vec3(1e-6));tt=normalize(tt-normal*dot(tt,normal));reflectedLight.directSpecular*=.15;
  for(int i=0;i<NUM_DIR_LIGHTS;i++){vec3 L=directionalLights[i].direction,Hh=normalize(L+V);float a=dot(normalize(tt+normal*(gS-.5)*.5),Hh),b=dot(normalize(tt+normal*(.18+(gS-.5)*.4)),Hh),nl=smoothstep(-.1,.6,dot(normal,L));reflectedLight.directSpecular+=directionalLights[i].color*nl*(vec3(.018)*pow(sqrt(max(0.,1.-a*a)),90.)+(cA*.9+.01)*pow(sqrt(max(0.,1.-b*b)),18.)*gS*.55);}
  reflectedLight.indirectSpecular*=.4*gS;reflectedLight.indirectDiffuse*=.5+.7*gS;}`})}
function eyeMat(p,t){const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.10,specularIntensity:.7,clearcoat:1,clearcoatRoughness:.02});const ic=lin(EYEC[p.eye]||EYEC[0]);
 return patch(m,'ojo4',{wrap:'vec3(.25,.15,.12)',u:{iC:{value:ic},tP:{value:t}},vp:'varying vec3 vL;',vb:'vL=normalize(position);',fp:'varying vec3 vL;uniform vec3 iC;uniform sampler2D tP;',
  col:`{float r=acos(clamp(vL.z,-1.,1.));const float R=.49;vec2 d=normalize(vL.xy+1e-6);float rr=r/R;vec2 u=.5+vec2(d.x,-d.y)*min(r,1.2)*.398;vec3 x=texture2D(tP,u).rgb;float l=dot(x,vec3(.35,.5,.15));
  vec3 ic=mix(vec3(dot(iC,vec3(.3,.6,.1))),iC,.62);vec3 ir=ic*(.18+l*3.6)+x*.25;ir*=smoothstep(.26,.36,rr);ir=mix(ir,ic*.10,smoothstep(.80,1.,rr)*.8);vec3 w=x*vec3(1.25,1.22,1.2);
  vec3 c=mix(ir,w,smoothstep(.95,1.06,rr));c*=mix(1.,.45,smoothstep(.10,.55,vL.y));c*=mix(1.,.6,smoothstep(.45,.9,abs(vL.x)));diffuseColor.rgb=c;}`,end:'{vec2 q=vL.xy-vec2(-.13,.17);float w=smoothstep(.085,.065,max(abs(q.x)*1.15,abs(q.y)));w+=.35*smoothstep(.05,.03,length(vL.xy-vec2(.16,-.14)));reflectedLight.directSpecular+=vec3(.75)*w;}'})}
function shoeMat(c,slip){return patch(new T.MeshPhysicalMaterial({color:0xffffff,roughness:slip?.42:.72,sheen:.4,side:T.DoubleSide}),'zapa'+(slip?1:0),{wrap:'vec3(.1)',u:{cA:{value:lin(c)}},vp:'attribute vec2 aU;varying vec2 vU;varying vec3 vR;',vb:'vU=aU;vR=position;',fp:NOISE+'varying vec2 vU;varying vec3 vR;uniform vec3 cA;',
  col:slip?`{vec3 c=vec3(.86,.84,.84)*(.95+.07*vn(vR*500.));diffuseColor.rgb=c*(gl_FrontFacing?1.:.5);}`:`{vec3 c=vec3(.86,.845,.83)*(.92+.12*vn(vR*vec3(520.,700.,520.)));float a=abs(vU.x-.5)*2.,v=(vU.y-.1)/.8;
  float sd=smoothstep(.17,.20,a)*(1.-smoothstep(.60,.63,a));float l=v-(.12+1.15*(a-.17));c=mix(c,cA,sd*smoothstep(.055,.045,abs(l)));c=mix(c,cA,sd*smoothstep(.055,.045,abs(l-.20))*step(a,.52));
  c=mix(c,cA,smoothstep(.80,.82,a)*smoothstep(.02,.04,v));c=mix(c,vec3(.93,.92,.91),smoothstep(.17,.15,a)*smoothstep(.36,.34,v)*step(0.,v));c*=1.-.35*smoothstep(.012,.0,abs(v-.35))*step(a,.16);c=mix(c,cA*.8,smoothstep(.95,.97,v));diffuseColor.rgb=c*(gl_FrontFacing?1.:.5);}`})}
/* ---------- equipo ganado: materiales y piezas rígidas ---------- */
/* brillo de las runas y reloj de efectos, compartidos por todas las piezas */
const GU={gl:{value:.55},tm:{value:0}};
const GLOW={titan:'#ff5a2c',acrobata:'#ff6fa3',sierpe:'#35e0c4',errante:'#ffa42e',asceta:'#9fb6ff'};
const glowOf=p=>GLOW[p.cls]||GLOW.asceta;
/* kind: lino | venda | cuero | malla | placa. sc: metros por unidad de coordenada (ángulo, altura) */
function gearMat(kind,o){const met=kind==='malla'||kind==='placa';
 const m=new T.MeshPhysicalMaterial({color:0xffffff,metalness:met?1:0,roughness:kind==='placa'?.30:kind==='malla'?.42:kind==='cuero'?.50:.88,side:T.DoubleSide,specularIntensity:kind==='cuero'?.7:.4,envMapIntensity:kind==='malla'?1.05:met?1.35:1});
 if(kind==='placa'){m.clearcoat=.35;m.clearcoatRoughness=.2}
 return patch(m,'eq-'+kind+(o.runa||'')+(o.pecho?'p':'')+(o.lam?o.lam[1]:''),{wrap:met?'vec3(0.)':'vec3(.10)',u:{cA:{value:lin(o.a)},cB:{value:lin(o.b)},cG:{value:lin(o.g||'#fff')},sc:{value:new T.Vector2(...(o.sc||[.14,1]))},gl:GU.gl,tm:GU.tm},
  vp:'attribute float aF,aO;attribute vec2 aC;varying float vF,vO;varying vec2 vC;varying vec3 vR;',vb:'vF=aF;vO=aO;vC=aC;vR=position;',
  fp:NOISE+`varying float vF,vO;varying vec2 vC;varying vec3 vR;uniform vec3 cA,cB,cG;uniform vec2 sc;uniform float gl,tm;float gT,gR,gH,gRn;
  float bd(float d,float w){return smoothstep(w,w*.6,abs(d));}
  float seg(vec2 p,vec2 a,vec2 b){p-=a;b-=a;return length(p-b*clamp(dot(p,b)/dot(b,b),0.,1.));}
  float runa(vec2 p,float k){p=abs(p.x)<.5?p:vec2(9.);float d=seg(p,vec2(0.,-.42),vec2(0.,.42));float a=fract(k*.37),b=fract(k*.61);d=min(d,seg(p,vec2(0.,.42-.2*a),vec2(.26,.12-.2*a)));d=min(d,b>.5?seg(p,vec2(0.,-.05),vec2(-.26,-.30)):seg(p,vec2(0.,.05),vec2(.26,-.22)));if(a>.5)d=min(d,seg(p,vec2(-.22,.32),vec2(0.,.12)));return d;}`,
  col:`{vec2 q=vC*sc;vec3 c=cA;gT=0.;gR=0.;gH=0.;float ax=abs(vR.x),lv=length(vViewPosition),fd=1.-smoothstep(2.2,5.,lv),fw=max(length(vec2(length(dFdx(vR)),length(dFdy(vR))))*.7,.0003),fh=1.-smoothstep(.00035,.0010,fw);
  ${kind==='lino'||kind==='venda'?`float wv=vn(vR*vec3(900.,240.,900.))*.5+vn(vR*vec3(240.,900.,240.))*.5;c*=.80+.36*wv;c*=.90+.2*vn(vR*9.);`:''}
  ${kind==='lino'?`gT=smoothstep(.0085,.0078,vF);c=mix(c,cB*(.8+.3*wv),gT);c=mix(c,cA*.55,bd(vF-.0105,.0009)*step(.5,fract((vR.x+vR.y+vR.z)*90.)));
   if(vR.z>0.&&vC.y>.06&&vF>.004){float yy=(vR.y)/.034,fy=fract(yy)-.5;float ab=smoothstep(.0052,.0040,ax);c=mix(c,vec3(.10,.06,.04),ab*.8);gH-=ab*.002;float x=vR.x/.017;float cr=min(abs(fy-x*.5),abs(fy+x*.5));float cd=smoothstep(.10,.07,cr)*step(abs(x),1.);c=mix(c,cB*.75,cd);gH+=cd*.0016;float oj=length(vec2((ax-.018),fy*.034*0.+(abs(fy)-.5)*.034));c=mix(c,vec3(.32,.2,.1),smoothstep(.0045,.0035,oj));}`:''}
  ${kind==='venda'?`float s=fract(vC.y*8.+vC.x*.16);float br=smoothstep(0.,.10,s);c*=mix(.62,1.,br);gH=.0016*s;c=mix(c,cB,.0);`:''}
  ${kind==='cuero'?`float n1=vn(vR*55.),n2=vn(vR*230.);c*=.62+.5*n1+.22*n2;gH=.00055*n2+.0011*smoothstep(.35,.75,vn(vR*vec3(130.,90.,130.)));c=mix(c,cB*(.7+.4*n1),smoothstep(.0078,.0070,vF));
   float st=bd(vF-.0112,.0011);float ds=step(.38,fract((vR.x*.8+vR.y+vR.z*.7)*95.));c=mix(c,vec3(.62,.47,.30),st*ds*fd);gH+=st*ds*.0007-bd(vF-.0074,.001)*.0009;c*=1.+.35*smoothstep(.004,.0,vF);
   ${o.pecho?`float yy=vR.y;for(int i=0;i<2;i++){float sg=i==0?1.:-1.;float d=abs(vC.x*sg-.78+.10*sin(yy*7.));float e=smoothstep(.028,.020,d);if(i==0||i==1){c=mix(c,c*.55,bd(d-.030,.012));gH+=e*.0014;}}
    for(int i=0;i<3;i++){float y0=.035+float(i)*.062;float d=abs(vC.y-y0-.0);float in_=step(abs(vC.x),.80);float e=smoothstep(.0125,.0112,d)*in_;c=mix(c,cB*(.75+.35*n1),e);gH+=e*.0026;float sb=bd(d-.0085,.0009)*step(.4,fract(vC.x*20.));c=mix(c,vec3(.62,.47,.30),sb*in_*fd);
     vec2 bu=vec2(vR.x,vC.y-y0);float bx=max(abs(bu.x)-.013,abs(bu.y)-.016),rg=smoothstep(.0045,.0035,abs(bx));if(vR.z>0.){c=mix(c,vec3(.80,.58,.28),rg);gT=max(gT,rg);gH+=rg*.002;}}`:''}`:''}
  ${kind==='malla'?`vec2 u=q/vec2(.0120,.0100);float row=floor(u.y);u.x+=.5*mod(row,2.);vec2 f=vec2(fract(u.x)-.5,fract(u.y)-.5);float r=length(f*vec2(1.,1.12)),rg=smoothstep(.17,.05,abs(r-.40)),rr=length(vec2(fract(u.x+.5)-.5,f.y-.78));rg=max(rg,smoothstep(.17,.05,abs(rr-.42))*.8);float k=1.-smoothstep(.10,.32,max(fwidth(q.x)/.0120,fwidth(q.y)/.0100));
   c*=mix(.62,.22+.95*rg,k);gR=mix(.10,0.,k);{float lj=vn(vec3(u*vec2(.5,1.),1.))*.5+vn(vec3(u*.21,4.))*.5;c*=mix(.82+.28*lj,1.,k);}gH=rg*.0009*k*k;c*=.86+.25*vn(vR*14.);float e=smoothstep(.0085,.0075,vF);c=mix(c,cB,e);gT=e;gH+=e*.001;`:''}
  ${kind==='placa'?`float n=vn(vR*18.),n2=vn(vR*vec3(420.,60.,420.));c*=.78+.24*n;gR=.10*n+.09*n2;c*=mix(.55,1.,smoothstep(.45,.95,vO));
   float e=smoothstep(.0084+fw,.0084-fw,vF);gT=e;gH=(e*.0016-bd(vF-.0098,.0012)*.0012)*fh;c=mix(c,cB*(.85+.25*n),e);
   ${o.lam?`{float u=(vC.y-(${o.lam[0].toFixed(3)}))/${o.lam[1].toFixed(3)};float ins=smoothstep(${(o.lam[2]).toFixed(3)},${(o.lam[2]+.004).toFixed(3)},vC.y)*(1.-smoothstep(${(o.lam[3]-.004).toFixed(3)},${o.lam[3].toFixed(3)},vC.y));float fr=fract(u);float w=max(.05,fwidth(u)*1.5);float l=smoothstep(w,0.,fr)+smoothstep(1.-w*.4,1.,fr);c*=1.-.62*l*ins;c*=1.+.10*smoothstep(.25,.05,abs(fr-.2))*ins;gH+=-(fr)*.0030*ins*fh;}`:''}${o.runa===1?`{float y0=.215,h=.026;vec2 p=vec2(q.x/h,(vC.y-y0-.10*vR.x*vR.x*6.)/h);float id=floor(p.x+.5);float w=step(abs(id),3.)*step(0.,vR.z);p.x-=id;p.x/=.8;float d=runa(p,id+11.);float bdn=bd(vC.y-y0-.60*vR.x*vR.x-.021,.0024)+bd(vC.y-y0-.60*vR.x*vR.x+.021,.0024);bdn*=step(abs(vC.x),1.1)*step(0.,vR.z);c=mix(c,cB,bdn);gT=max(gT,bdn);gH+=bdn*.001*fh;gR-=.0;float g=smoothstep(.10,.05,d)*w;c*=1.-g*.9;gRn=g+.35*smoothstep(.36,.05,d)*w;}
    {vec2 p=vec2(vR.x,vC.y-.285);float d=abs(p.x)*1.35+abs(p.y);float o1=bd(d-.040,.0045)*step(0.,vR.z);c=mix(c,cB,o1);gT=max(gT,o1);gH+=o1*.0014*fh;float g=smoothstep(.026,.018,d)*step(0.,vR.z);c*=1.-g*.85;gRn=max(gRn,g*(1.1-.5*d/.026)+.3*smoothstep(.05,.02,d)*step(0.,vR.z));}`:''}
   ${o.runa===2?`{float h=o_h;vec2 p=vec2(vC.x/.62,(vC.y-.5)/.105);float id=floor(p.y+.5);float w=step(abs(id),2.)*step(fwidth(vC.x),.2);p.y-=id;p.y/=.8;float d=runa(p*vec2(1.,1.),id+5.);float g=smoothstep(.10,.05,d)*w;c*=1.-g*.9;gRn=g+.35*smoothstep(.36,.05,d)*w;}`.replace('float h=o_h;',''):''}`:''}
  diffuseColor.rgb=c;if(!gl_FrontFacing){diffuseColor.rgb=${kind==='lino'||kind==='venda'?'c*.45':'vec3(.13,.07,.04)'};gT=0.;gRn=0.;}}`.replace('gT=0.;gR=0.;','gT=0.;gR=0.;gRn=0.;'),
  rough:kind==='placa'?'roughnessFactor=mix(clamp(roughnessFactor+gR-.08,.16,.6),.24,gT);':kind==='malla'?'roughnessFactor=mix(roughnessFactor+gR,.5,gT*(cB.r>cB.b*1.5?0.:0.));':kind==='cuero'?'roughnessFactor=mix(roughnessFactor,.3,gT);':'',
  nor:`{${met?'if(!gl_FrontFacing){metalnessFactor=0.;roughnessFactor=.9;}':''}float h=gH;${kind==='lino'?'h+=.010*(vn(vec3(vR.x*14.+vR.y*5.,vR.y*6.,vR.z*14.))+.5*vn(vec3(vR.x*30.,vR.y*11.,vR.z*30.)));':''}${kind==='placa'?'h+=.0006*vn(vR*32.);':''}vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition),a=cross(q1,normal),b=cross(normal,q0);float d=dot(q0,a);vec3 gg=sign(d)*(dFdx(h)*a+dFdy(h)*b)/max(abs(d),1e-9);float gq=length(gg);gg*=min(1.,.75/max(gq,1e-6))*(1.-.6*smoothstep(3.,9.,length(vViewPosition)));normal=normalize(normal-gg);}`,
  end:`{float o=mix(.55,1.,vO);reflectedLight.indirectDiffuse*=o;reflectedLight.indirectSpecular*=o;${met?'{vec3 rv=reflect(-normalize(vViewPosition),normal);float k=smoothstep(-.35,.55,rv.y+.25*rv.x);reflectedLight.indirectSpecular*=mix(.42,1.4,k*k*(3.-2.*k));}':''}totalEmissiveRadiance+=cG*gRn*gl*(1.6+.35*sin(tm*2.2+vR.y*9.));}`})}
/* hombreras: láminas curvas que siguen al brazo a medias */
function lama(r,th0,th1,ph,n,thick,o={}){/* casquete: th desde el eje exterior, ph medio ancho */
 const U=26,V=n||10,pos=[],aF=[],aC=[],I=[];const L=(th1-th0)*r;
 for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){const v=j/V,u=i/U*2-1,th=th0+(th1-th0)*v,pw=ph*(1-(o.pt||.25)*v*v),a=u*pw,rr=r*(1+(o.fl||0)*v*v)+ (o.br||0)*Math.exp(-((u/.12)**2));
   /* th=0 arriba, crece hacia fuera y abajo; a gira hacia delante/atrás */
   const x=Math.sin(th)*Math.cos(a),y=Math.cos(th),z=Math.sin(a)*(.62+.38*Math.sin(Math.max(.0,Math.min(1.57,th+.6))));pos.push(x*rr,y*rr,z*rr*(o.dz||1));
   aF.push(Math.min((1-Math.abs(u))*pw*r*.8,v*L+(o.top?1:0),(1-v)*L));aC.push(a,v)}
 for(let j=0;j<V;j++)for(let i=0;i<U;i++){const a=j*(U+1)+i,b=a+U+1;I.push(a,a+1,b,a+1,b+1,b)}
 /* canto con grosor */
 const N=pos.length/3,g0=new T.BufferGeometry();g0.setAttribute('position',new T.Float32BufferAttribute(pos,3));g0.setIndex(I);g0.computeVertexNormals();const nn=g0.attributes.normal.array;
 const rim=[];for(let i=0;i<=U;i++)rim.push(i);for(let j=1;j<=V;j++)rim.push(j*(U+1)+U);for(let i=U-1;i>=0;i--)rim.push(V*(U+1)+i);for(let j=V-1;j>0;j--)rim.push(j*(U+1));
 const base=pos.length/3;const nor=Array.from(nn);rim.forEach(k=>{for(const t of[0,1]){for(let c=0;c<3;c++)pos.push(pos[k*3+c]-nn[k*3+c]*thick*t);aF.push(0);aC.push(aC[k*2],aC[k*2+1]);nor.push(0,0,0)}});
 const M=rim.length;for(let k=0;k<M;k++){const a=base+k*2,b=base+((k+1)%M)*2,p=rim[k];const cx=[0,1,2].map(c=>pos[a*3+c]-pos[(Math.floor(V/2)*(U+1)+U/2)*3+c]);const l=Math.hypot(...cx)||1;for(const v of[a,a+1])for(let c=0;c<3;c++)nor[v*3+c]=cx[c]/l;I.push(a,a+1,b,b,a+1,b+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('aF',new T.Float32BufferAttribute(aF,1));g.setAttribute('aO',new T.Float32BufferAttribute(new Array(pos.length/3).fill(1),1));g.setAttribute('aC',new T.Float32BufferAttribute(aC,2));g.setIndex(I);return g}
function mirrorX(g){const h=g.clone();for(const k of['position','normal']){const a=h.attributes[k];for(let i=0;i<a.count;i++)a.setX(i,-a.getX(i))}const I=Array.from(h.index.array);for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}h.setIndex(I);return h}
const lumC=c=>{const k=lin(c);return .3*k.r+.6*k.g+.1*k.b};
const EQC=[{},{a:'#6a3d22',b:'#3a2013'},{a:'#a9adb3',b:'#4a2c1c'},{a:'#b9bec8',b:'#e0a94a'}];
function addEquipo(grp,p,E,add,B,J,col){const t=E.t,G=E.g,g=glowOf(p),fa=(a,n)=>new T.BufferAttribute(a,n);
 const pz=(k,m)=>{const q=G[k];if(!q||!q.pos.length)return;return add(q,m,{aF:fa(q.f,1),aO:fa(q.ao,1),aC:fa(q.c,2)})};
 const tor=[.15,1],bra=[.045,.25],pie=[.055,.38];const cinto=()=>gearMat('cuero',{a:'#4a2917',b:'#2c170d'});
 if(t===0){pz('torso',gearMat('lino',{a:'#e6d8bf',b:lumC(col)>.45?'#9c7a55':col,sc:tor}));pz('cinto',gearMat('cuero',{a:'#6b4126',b:'#3b2114'}));const v=gearMat('venda',{a:'#e9dcc6',b:col});pz('ante',v);pz('pierna',v)}
 else if(t===1){const c=gearMat('cuero',{a:'#7a4727',b:'#3a2013',pecho:1}),d=gearMat('cuero',{a:'#5e361f',b:'#33200f'});pz('torso',c);pz('ante',d);pz('pierna',d);pz('falda',d);pz('cinto',cinto())}
 else if(t===2){pz('torso',gearMat('malla',{a:'#aeb3bb',b:'#5a3520',sc:tor}));const pl=gearMat('placa',{a:'#7f868f',b:'#b98a4a',g});pz('ante',pl);pz('pierna',pl);pz('cinto',cinto())}
 else{const a='#c9ced8',b='#e6ad48';pz('torso',gearMat('placa',{a,b,g,runa:1,sc:tor,lam:[-.05,.046,-.04,.134]}));const pl=gearMat('placa',{a,b,g}),fl=gearMat('placa',{a,b,g,lam:[0,.115,-.2,.9]}),r2=gearMat('placa',{a,b,g,runa:2,sc:bra});pz('ante',r2);pz('pierna',r2);pz('falda',fl);pz('rodilla',pl);pz('cinto',cinto())}
 const U=grp.userData;U.hom=[];
 if(t>0){const m=t===1?gearMat('cuero',{a:'#6d3f23',b:'#33200f'}):gearMat('placa',t===2?{a:'#8a919b',b:'#b98a4a',g}:{a:'#c9ced8',b:'#e6ad48',g});m.userData.eq=1;
  const R=((G.R.L+G.R.R)/2)*(t===1?.97:1)+(t===3?.010:.007),D=t===1?[[R,-.45,1.0,1.45,{dz:1.05}],[R*.97,.80,1.5,1.35,{dz:1.05}]]:t===2?[[R*1.04,-.55,1.0,1.5,{br:.004,dz:1.06}],[R*1.0,.80,1.45,1.4,{dz:1.06}],[R*.965,1.25,1.85,1.3,{dz:1.06}]]:[[R*1.13,-.75,.90,1.55,{br:.010,fl:.07,dz:1.08,pt:.12}],[R*1.07,.66,1.30,1.5,{br:.006,fl:.05,dz:1.08,pt:.12}],[R*1.02,1.08,1.68,1.42,{br:.004,fl:.05,dz:1.08,pt:.14}],[R*.98,1.46,2.05,1.32,{fl:.05,dz:1.08,pt:.18}]];
  const gs=D.map(([r,a,b,ph,o])=>lama(r,a,b,ph,8,.004,o));
  for(const [s,sg] of [['L',1],['R',-1]]){const h=new T.Group(),bn=B['upperarm01.'+s];gs.forEach(q=>{const me=new T.Mesh(sg>0?q:mirrorX(q),m);me.castShadow=me.receiveShadow=true;me.frustumCulled=false;h.add(me)});
   if(t===3){const gm=new T.Mesh(new T.SphereGeometry(.013,18,12),new T.MeshPhysicalMaterial({color:lin(g).multiplyScalar(.35),emissive:lin(g),emissiveIntensity:.5,roughness:.1,clearcoat:1}));gm.position.set(sg*Math.sin(.32)*R*1.17,Math.cos(.32)*R*1.17,0);gm.userData.gema=1;h.add(gm);(U.gemas||=[]).push(gm.material)}
   h.position.copy(bn.position);h.position.x-=sg*.012;h.position.y-=.012;bn.parent.add(h);U.hom.push([h,bn])}}
 if(t===1){}
 /* hebilla */
 {const zc=J['spine02'],c=G.cin;let z=0;const q=G.cinto.pos;for(let i=0;i<q.length;i+=3)if(Math.abs(q[i])<.02&&Math.abs(q[i+1]-c)<.015)z=Math.max(z,q[i+2]);
  const mt=new T.MeshPhysicalMaterial({color:lin(t===3?'#e6ad48':t===2?'#b9bdc4':'#b98a4a'),metalness:1,roughness:.28,envMapIntensity:1.3}),h=new T.Group();
  if(t===3){const d=new T.Mesh(new T.CylinderGeometry(.030,.034,.010,6),mt);d.rotation.x=Math.PI/2;h.add(d);const gm=new T.Mesh(new T.SphereGeometry(.014,20,12),new T.MeshPhysicalMaterial({color:lin(g).multiplyScalar(.35),emissive:lin(g),emissiveIntensity:.5,roughness:.1,clearcoat:1}));gm.scale.z=.5;gm.position.z=.007;h.add(gm);(U.gemas||=[]).push(gm.material)}
  else{const sh=new T.Shape();const rr=(s,w,hh,r)=>{s.moveTo(-w+r,-hh);s.lineTo(w-r,-hh);s.quadraticCurveTo(w,-hh,w,-hh+r);s.lineTo(w,hh-r);s.quadraticCurveTo(w,hh,w-r,hh);s.lineTo(-w+r,hh);s.quadraticCurveTo(-w,hh,-w,hh-r);s.lineTo(-w,-hh+r);s.quadraticCurveTo(-w,-hh,-w+r,-hh)};rr(sh,.024,.027,.006);const ho=new T.Path();rr(ho,.016,.018,.004);sh.holes.push(ho);const e=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.004,bevelSize:.0015,bevelThickness:.0015,bevelSegments:2,curveSegments:6}),mt);h.add(e);const pi=new T.Mesh(new T.CylinderGeometry(.0022,.0022,.026,8),mt);pi.rotation.z=Math.PI/2;pi.position.set(.008,0,.006);h.add(pi)}
  h.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false}});const R0=J['spine05']||J['pelvis.L'],bb=B['spine05'];h.position.set(-R0[0],c-.004-R0[1],z+.001-R0[2]);bb.add(h)}}
/* ---------- capa: tela simulada con puntos (Verlet) que choca con el cuerpo ---------- */
const CW=13,CH=18,CS=2;/* puntos de ancho y alto; subdivisión al dibujar */
function capaMat(c,c2,g){return patch(new T.MeshPhysicalMaterial({color:0xffffff,roughness:.78,sheen:.5,sheenRoughness:.5,sheenColor:lin(c).lerp(new T.Color(1,1,1),.25),side:T.DoubleSide,specularIntensity:.35}),'capa',{wrap:'vec3(.12)',u:{cA:{value:lin(c)},cB:{value:lin(c2)},cG:{value:lin(g)},gl:GU.gl},vp:UVP,vb:'vUv2=uv;',fp:NOISE+UVP+'uniform vec3 cA,cB,cG;uniform float gl;float gE;float sgc(vec2 p,vec2 a,vec2 b){p-=a;b-=a;return length(p-b*clamp(dot(p,b)/dot(b,b),0.,1.));}',
 col:`{vec2 u=vUv2;vec3 c=cA*(.82+.22*vn(vec3(u*vec2(420.,900.),1.))+.12*vn(vec3(u*9.,3.)));gE=0.;float e=min(min(u.x,1.-u.x)*.55,(1.-u.y)*1.05);c=mix(c,cA*.45,smoothstep(.034,.032,e));float b=smoothstep(.030,.028,e)*smoothstep(.010,.012,e);c=mix(c,cB,b);
  if(gl_FrontFacing==false){c=cA*.42*(.85+.2*vn(vec3(u*vec2(300.,600.),1.)));}
  else{vec2 p=(u-vec2(.5,.46))*vec2(.55,1.05)/.115;float r=length(p);float d=abs(r-.92);d=min(d,abs(r-.80)+.02);d=min(d,sgc(p,vec2(0.,-.62),vec2(0.,.62)));d=min(d,sgc(vec2(abs(p.x),p.y),vec2(0.,-.62),vec2(.42,-.14)));d=min(d,sgc(vec2(abs(p.x),p.y),vec2(.42,-.14),vec2(0.,.22)));float m=smoothstep(.055,.035,d);c=mix(c,cB,m);gE=m;}
  diffuseColor.rgb=c;}`,end:'totalEmissiveRadiance+=cG*gE*max(0.,gl-.6)*.8;'})}
function addCapa(grp,p,E,B,J,col){const t=E.t,U=grp.userData,pos=E.g.torso.pos,yn=J.neck01[1],oY=yn-.055,lev=[];
 /* la espalda se cubre con esferas apoyadas en la superficie real (cuerpo, ropa y equipo) */
 const G=E.g,src=[E.piel,E.bot,G.torso,G.cinto,G.falda].filter(Boolean).map(g=>g.pos),bn=['spine01','spine02','spine03','spine04','spine05'],r0=.075;
 const zAt=(x0,y0)=>{let z=1e9;for(const q of src)for(let i=0;i<q.length;i+=3)if(q[i+2]<z&&Math.abs(q[i+1]-y0)<.026&&Math.abs(q[i]-x0)<.032)z=q[i+2];return z};
 for(let y=yn-.085;y>J['pelvis.L'][1]-.10;y-=.058){let bb=bn[0],m=9;for(const n of bn){const d=Math.abs(J[n][1]-y);if(d<m){m=d;bb=n}}for(let i=-2;i<=2;i++){const x=i*.072,z=zAt(x,y);if(z<1e8)lev.push({b:bb,c:[x-J[bb][0],y-J[bb][1],z+r0-.004-J[bb][2]],r:r0+.012,w:0,v:i?0:1})}}
 const grosor=(a,b,t0,t1,L)=>{const u=[0,1,2].map(c=>J[b][c]-J[a][c]),l=Math.hypot(...u);let m=0;for(const q of L)for(let i=0;i<q.length;i+=3){if(q[i]<0)continue;const v=[0,1,2].map(c=>q[i+c]-J[a][c]),t=(v[0]*u[0]+v[1]*u[1]+v[2]*u[2])/l/l;if(t<t0||t>t1||v[2]>u[2]*t)continue;const d=Math.hypot(...v.map((x,c)=>x-u[c]*t));if(d<.2)m=Math.max(m,d)}return m};
 const mus=Math.max(.085,Math.min(.15,grosor('upperleg01.L','lowerleg01.L',.25,.6,[E.piel.pos,...(G.falda?[G.falda.pos]:[])])))+.008,gem=Math.max(.06,Math.min(.12,grosor('lowerleg01.L','foot.L',.1,.8,[G.pierna.pos])))+.008;
 const an=[];for(let i=0;i<CW;i++){const x=(i/(CW-1)*2-1)*(U.sex==='f'?.138:.166),y=oY+.012-.55*x*x;let z=1e9;for(let k=0;k<pos.length;k+=3)if(Math.abs(pos[k]-x)<.02&&Math.abs(pos[k+1]-y)<.022)z=Math.min(z,pos[k+2]);an.push([x,y,z])}
 for(let i=0;i<CW;i++)if(an[i][2]>1e8)an[i][2]=(an[i<CW/2?i+1:i-1]||an[6])[2];for(let q=0;q<4;q++)for(let i=1;i<CW-1;i++)an[i][2]=(an[i-1][2]+an[i][2]*2+an[i+1][2])/4;an.forEach(a=>a[2]-=.010);
 const len=(oY-J['lowerleg01.L'][1])*(t===3?1.30:1.02),nx=(CW-1)*CS+1,ny=(CH-1)*CS+1,g=new T.BufferGeometry(),uv=new Float32Array(nx*ny*2),I=[];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){uv[(j*nx+i)*2]=i/(nx-1);uv[(j*nx+i)*2+1]=j/(ny-1)}for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i;I.push(a,a+1,a+nx,a+1,a+nx+1,a+nx)}
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(nx*ny*3),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(nx*ny*3),3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(I);
 const m=new T.Mesh(g,capaMat(col,t===3?'#c98f35':'#e9ddc8',glowOf(p)));m.frustumCulled=false;m.castShadow=m.receiveShadow=true;grp.add(m);
 /* vuelta de tela que tapa la unión con los hombros */
 const col3=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(an.map(a=>new T.Vector3(a[0]-J.spine01[0],a[1]-J.spine01[1]+.002,a[2]-J.spine01[2]+.003))),40,.0125,10,false),new T.MeshPhysicalMaterial({color:lin(col).multiplyScalar(.8),roughness:.8,sheen:.4}));col3.castShadow=true;col3.frustumCulled=false;B.spine01.add(col3);
 const hb=[];for(const s of[0,CW-1]){const h=new T.Mesh(new T.SphereGeometry(.017,20,14),new T.MeshPhysicalMaterial({color:lin(t===3?'#e6ad48':'#b9bdc4'),metalness:1,roughness:.25}));h.position.set(an[s][0]-J.spine01[0],an[s][1]-J.spine01[1]+.003,an[s][2]-J.spine01[2]+.004);h.frustumCulled=false;B.spine01.add(h);hb.push(h)}
 /* longitudes en reposo: se abre hacia abajo */
 const n=CW*CH,C=[],w=j=>1.12+(t===3?1.5:1.15)*(j/(CH-1))**.8,x0=an.map(a=>a[0]),Rp=(i,j)=>[x0[i]*w(j),-len*j/(CH-1)],L=(a,b,c,d,k)=>{const P=Rp(a,b),Q=Rp(c,d);C.push(a+b*CW,c+d*CW,Math.hypot(P[0]-Q[0],P[1]-Q[1]),k)};
 for(let j=0;j<CH;j++)for(let i=0;i<CW;i++){if(i<CW-1)L(i,j,i+1,j,1);if(j<CH-1)L(i,j,i,j+1,1);if(i<CW-1&&j<CH-1){L(i,j,i+1,j+1,.5);L(i+1,j,i,j+1,.5)}if(i<CW-2)L(i,j,i+2,j,.12);if(j<CH-2)L(i,j,i,j+2,.25)}
 U.capa={m,mus,gem,ex:[col3,...hb],an:an.map(a=>[a[0]-J.spine01[0],a[1]-J.spine01[1],a[2]-J.spine01[2]]),lev,C:new Float32Array(C),x:new Float32Array(n*3),o:new Float32Array(n*3),len,nx,ny,Rp,on:0,t:0}}
const capM=new T.Matrix4(),cv=new T.Vector3(),ca=new T.Vector3(),cb=new T.Vector3();
function capaTick(h,t){const U=h.userData,c=U.capa;if(!c)return;h.updateMatrixWorld(true);const B=U.B,W=B.spine01.matrixWorld,k=h.scale.x,up=cv.setFromMatrixColumn(W,1).normalize().y;
 const vis=!!(!S.demo||S.demo.d.capa||S.capaOn)&&up>.5&&['L','R'].every(s=>B['foot.'+s].matrixWorld.elements[13]<B.root.matrixWorld.elements[13]-.2*k);c.m.visible=vis;c.ex.forEach(e=>e.visible=vis);if(!vis){c.on=0;return}
 const X=c.x,O=c.o,n=CW*CH;let steps=Math.min(3,Math.max(1,Math.round((t-c.t)/16.7)));if(!c.on||S.snapHair||t<c.t||t-c.t>1500){/* arranque: cae desde el hombro ya colocada */
  const bk=ca.set(0,0,-1).transformDirection(h.matrixWorld).clone(),sx=cb.set(1,0,0).transformDirection(h.matrixWorld).clone();for(let i=0;i<CW;i++){cv.set(...c.an[i]).applyMatrix4(W);const hp={b:'spine05'},P0=new T.Vector3().setFromMatrixPosition(W),P1=new T.Vector3().setFromMatrixPosition(B[hp.b].matrixWorld),ej=P1.sub(P0),lt=ej.length()*1.25;ej.normalize();const tz=new T.Vector3().setFromMatrixColumn(W,2).normalize().negate();
   for(let j=0;j<CH;j++){const q=(j*CW+i)*3,r=c.Rp(i,j),dx=(r[0]*.62-c.an[i][0]*.62)*k,D=-r[1]*k,a=Math.min(D,lt),b=D-a,pl=(.03*Math.sin(i*1.9+.6)*Math.min(1,j/5)+.06*Math.min(1,j/3))*k;X[q]=cv.x+sx.x*dx+ej.x*a+tz.x*pl+bk.x*b*.55;X[q+1]=Math.max(.02,cv.y+ej.y*a+tz.y*pl-b*.83);X[q+2]=cv.z+sx.z*dx+ej.z*a+tz.z*pl+bk.z*b*.55}}O.set(X);c.on=1;steps=S.snapHair?70:26}
 c.t=t;
 const cap=[];for(const l of c.lev){const M=B[l.b].matrixWorld;ca.set(l.c[0]-l.w,l.c[1],l.c[2]).applyMatrix4(M);cb.set(l.c[0]+l.w,l.c[1],l.c[2]).applyMatrix4(M);cap.push(ca.x,ca.y,ca.z,cb.x,cb.y,cb.z,l.r*k)}
 for(const s of['L','R']){const a=ca.setFromMatrixPosition(B['upperleg01.'+s].matrixWorld),b=cb.setFromMatrixPosition(B['lowerleg01.'+s].matrixWorld);cap.push(a.x,a.y,a.z,b.x,b.y,b.z,c.mus*k);const f=cv.setFromMatrixPosition(B['foot.'+s].matrixWorld);cap.push(b.x,b.y,b.z,f.x,f.y,f.z,c.gem*k)
  ;const e=ca.setFromMatrixPosition(B['upperarm01.'+s].matrixWorld),q=cb.setFromMatrixPosition(B['lowerarm01.'+s].matrixWorld);cap.push(e.x,e.y,e.z,q.x,q.y,q.z,.055*k)}
 const wd=S.viento||0,wx=(S.vientoDir||[0,0,-1]),an=[];for(let i=0;i<CW;i++){cv.set(...c.an[i]).applyMatrix4(W);an.push(cv.x,cv.y,cv.z)}
 const C=c.C;let ke=0;for(let s=0;s<steps;s++){const tt=t/1000+s*.0167;ke=0;for(let j=1;j<CH;j++)for(let i=0;i<CW;i++){const q=(j*CW+i)*3,g=wd*(.55+.45*Math.sin(tt*2.3+i*.35)+.35*Math.sin(tt*5.1+j*.55+i*.8));for(let a=0;a<3;a++){const v=(X[q+a]-O[q+a])*.965;O[q+a]=X[q+a];X[q+a]+=v+(a===1?-.0026*k:0)+wx[a]*g*.0022*k;ke+=v*v}}
  for(let i=0;i<CW*3;i++){O[i]=X[i];X[i]=an[i]}
  for(let it=0;it<7;it++){for(let e=0;e<C.length;e+=4){const a=C[e]*3,b=C[e+1]*3,dx=X[b]-X[a],dy=X[b+1]-X[a+1],dz=X[b+2]-X[a+2],l=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6,r=C[e+2]*k,f=(l-r)/l*C[e+3]*.5;const pa=C[e]<CW,pb=C[e+1]<CW;if(pa&&pb)continue;const wa=pa?0:pb?2:1,wb=pb?0:pa?2:1;X[a]+=dx*f*wa;X[a+1]+=dy*f*wa;X[a+2]+=dz*f*wa;X[b]-=dx*f*wb;X[b+1]-=dy*f*wb;X[b+2]-=dz*f*wb}
   if(it%2===0)for(let i=CW;i<n;i++){const q=i*3;for(let e=0;e<cap.length;e+=7){const ax=cap[e],ay=cap[e+1],az=cap[e+2],ux=cap[e+3]-ax,uy=cap[e+4]-ay,uz=cap[e+5]-az,vx=X[q]-ax,vy=X[q+1]-ay,vz=X[q+2]-az,tt2=Math.max(0,Math.min(1,(ux*vx+uy*vy+uz*vz)/(ux*ux+uy*uy+uz*uz||1))),dx=vx-ux*tt2,dy=vy-uy*tt2,dz=vz-uz*tt2,d=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6,r=cap[e+6];if(d<r){const f=(r-d)/d;X[q]+=dx*f;X[q+1]+=dy*f;X[q+2]+=dz*f;O[q]+=(X[q]-O[q])*.25;O[q+1]+=(X[q+1]-O[q+1])*.25;O[q+2]+=(X[q+2]-O[q+2])*.25}}if(X[q+1]<.012)X[q+1]=.012}}}
 S.capaV=ke/n>2e-8*k;
 /* superficie suave (Catmull-Rom) en el espacio del personaje */
 capM.copy(h.matrixWorld).invert();const e=capM.elements,{nx,ny}=c,Pp=c.m.geometry.attributes.position.array,Y=c.y||(c.y=new Float32Array(n*3));for(let i=0;i<n;i++){const q=i*3,x=X[q],y=X[q+1],z=X[q+2];Y[q]=e[0]*x+e[4]*y+e[8]*z+e[12];Y[q+1]=e[1]*x+e[5]*y+e[9]*z+e[13];Y[q+2]=e[2]*x+e[6]*y+e[10]*z+e[14]}
 const cl=(v,a)=>v<0?0:v>a?a:v,mid=(a,b,d,f)=>(-a+9*b+9*d-f)/16;for(let j=0;j<CH;j++)for(let i=0;i<nx;i++){const i0=i>>1,o=(j*2*nx+i)*3;for(let a=0;a<3;a++)Pp[o+a]=i&1?mid(Y[(j*CW+cl(i0-1,CW-1))*3+a],Y[(j*CW+i0)*3+a],Y[(j*CW+i0+1)*3+a],Y[(j*CW+cl(i0+2,CW-1))*3+a]):Y[(j*CW+i0)*3+a]}
 for(let j=1;j<ny;j+=2)for(let i=0;i<nx;i++){const r=q=>(cl(q,ny-1)*nx+i)*3,A0=r(j-3<0?0:j-3),A1=r(j-1),A2=r(j+1),A3=r(j+3>ny-1?ny-1:j+3),o=r(j);for(let a=0;a<3;a++)Pp[o+a]=mid(Pp[A0+a],Pp[A1+a],Pp[A2+a],Pp[A3+a])}
 const Nn=c.m.geometry.attributes.normal.array;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=(j*nx+cl(i-1,nx-1))*3,b=(j*nx+cl(i+1,nx-1))*3,d=(cl(j-1,ny-1)*nx+i)*3,f=(cl(j+1,ny-1)*nx+i)*3,ux=Pp[b]-Pp[a],uy=Pp[b+1]-Pp[a+1],uz=Pp[b+2]-Pp[a+2],vx=Pp[f]-Pp[d],vy=Pp[f+1]-Pp[d+1],vz=Pp[f+2]-Pp[d+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,l=Math.hypot(x,y,z)||1,o=(j*nx+i)*3;Nn[o]=x/l;Nn[o+1]=y/l;Nn[o+2]=z/l}
 c.m.geometry.attributes.position.needsUpdate=c.m.geometry.attributes.normal.needsUpdate=true}
const eqOf=p=>p.eq==null||p.eq===''||p.eq===false?null:Math.max(0,Math.min(3,Math.floor(+p.eq)||0));
function botaMat(t){return patch(new T.MeshPhysicalMaterial({color:0xffffff,roughness:t>1?.42:.55,metalness:t>2?.85:0,side:T.DoubleSide}),'bota'+(t>2?3:1),{wrap:'vec3(.08)',u:{cA:{value:lin(t>2?'#aeb4bf':t>1?'#3a2519':'#5a3420')}},vp:'attribute vec2 aU;varying vec2 vU;varying vec3 vR;',vb:'vU=aU;vR=position;',fp:NOISE+'varying vec2 vU;varying vec3 vR;uniform vec3 cA;',
  col:'{float v=(vU.y-.1)/.8,a=abs(vU.x-.5)*2.;vec3 c=cA*(.7+.45*vn(vR*60.)+.15*vn(vR*260.));c*=1.-.5*smoothstep(.02,.0,abs(fract(v*3.)-.5)*.33);c=mix(c,cA*.5,smoothstep(.93,.95,v)+smoothstep(.80,.82,a)*.6);diffuseColor.rgb=c*(gl_FrontFacing?1.:.5);}'})}
/* ---------- montaje del personaje ---------- */
function skinGeo(g,at){const b=new T.BufferGeometry();b.setAttribute('position',new T.BufferAttribute(g.pos,3));b.setAttribute('normal',new T.BufferAttribute(g.nor,3));b.setIndex(new T.BufferAttribute(g.idx,1));
 if(g.si){b.setAttribute('skinIndex',new T.BufferAttribute(g.si,4));b.setAttribute('skinWeight',new T.BufferAttribute(g.sw,4))}for(const k in at||{})b.setAttribute(k,at[k]);return b}
const HX=1/1.0;
async function buildHero(p,tier){
 const sex=p.sex==='m'?'m':'f',fem=sex==='f',buf=await fetchBin(`heroe_${sex}2.bin`),H=parse(buf),bp=bodyParams(p);
 let top=TOPS.includes(p.top)?p.top:(fem?'top':'camiseta');if(fem&&top==='sin')top='top';const bot=BOTS.includes(p.bot)?p.bot:(fem?'mallas':'cortos');
 const hs=['corto','largo','recogido','rapado'].includes(p.hs)?p.hs:'corto',eq=eqOf(p),slip=eq==null&&top==='maillot';
 const mw={'peso+':Math.max(0,bp.peso)*1.55,'peso-':Math.max(0,-bp.peso)*1.35,'musc+':Math.max(0,bp.musc*2-1)*(fem?1.1:1.3),'musc-':Math.max(0,1-bp.musc*2)*1.1};
 const extra=['ceja','pest','zapato'];if(!slip)extra.push('suela','cordon');if(hs!=='rapado')extra.push('pelo_'+hs);
 const A=await geoJob(buf,{mw,eq,top:top==='sin'||eq!=null?null:top,bot:slip&&bot==='cortos'?null:bot,slip,extra});
 // huesos (el reposo no lleva rotaciones; los morphs también mueven las articulaciones)
 const mk=Object.keys(H.m),J=H.bones.map(b=>b.x.map((v,c)=>v+mk.reduce((s,k,i)=>s+(mw[k]||0)*b.d[i][c],0)));
 const names=H.bones.map(b=>b.n),bones=H.bones.map((b,i)=>{const o=new T.Bone();o.name=b.n;return o});
 H.bones.forEach((b,i)=>{const q=b.p>=0?J[b.p]:[0,0,0];bones[i].position.set(J[i][0]-q[0],J[i][1]-q[1],J[i][2]-q[2]);if(b.p>=0)bones[b.p].add(bones[i])});
 const hi=names.indexOf('head');const ch=H.chain[hs];for(let k=0;k<3;k++){const o=new T.Bone();o.name='hair'+(k+1);const c=ch?ch[k]:[0,J[hi][1]-.05*k,J[hi][2]],q=k?(ch?ch[k-1]:[0,J[hi][1]-.05*(k-1),J[hi][2]]):J[hi];o.position.set(c[0]-q[0],c[1]-q[1],c[2]-q[2]);(k?bones[bones.length-1]:bones[hi]).add(o);bones.push(o)}
 const skel=new T.Skeleton(bones),grp=new T.Group(),B={};bones.forEach(b=>B[b.name]=b);
 const oc=OUTFIT[p.cls]||OUTFIT.asceta,topCol=p.topc!=null&&TOPC[p.topc]?TOPC[p.topc]:oc[0],botCol=p.suit!=null&&SUITC[p.suit]?SUITC[p.suit]:oc[1];
 const parts=[];let root=null;
 const add=(g,mat,at,o={})=>{const m=new T.SkinnedMesh(skinGeo(g,at),mat);m.castShadow=o.cs!==false;m.receiveShadow=true;m.frustumCulled=false;if(!root){root=m;m.add(bones[0])}grp.add(m);parts.push(m);return m};
 const fa=(a,n)=>new T.BufferAttribute(a,n);
 const body=add(A.piel,new T.MeshStandardMaterial(),{aM:new T.BufferAttribute(A.piel.m1,4,true),aS:fa(A.piel.sc,1),uv:fa(A.piel.uv,2)});
 const cl=(g,m)=>add(g,m,{aF:fa(g.f,1),aO:fa(g.ao,1)});
 const lum=c=>{const k=new T.Color(c);return .3*k.r+.6*k.g+.1*k.b};
 if(A.top)cl(A.top,clothMat(topCol,top,top==='maillot'?'#dfe3ea':lum(topCol)>.35?'#5b3a2c':'#f3e6da'));
 if(A.bot)cl(A.bot,clothMat(botCol,bot,topCol));
 const rig=(g)=>{if(!g.si){const n=g.pos.length/3;g.si=new Uint16Array(n*4);g.sw=new Float32Array(n*4);for(let i=0;i<n;i++){g.si[i*4]=hi;g.sw[i*4]=1}}return g};
 const X=A.x,dark=new T.Color(HAIRC[p.hc]||HAIRC[0]).lerp(new T.Color('#1c1210'),(p.hc==3||p.hc==4)?.45:.3);
 const TX=await texSet(sex,hs);body.material=skinMat(p,TX);
 if(X.ceja)add(rig(X.ceja),cardMat(p,TX.ceja,'ceja'),{uv:fa(X.ceja.uv,2)},{cs:false});
 let pest=null;if(X.pest){pest=add(rig(X.pest),cardMat(p,TX.pest,'pest'),{uv:fa(X.pest.uv,2)},{cs:false})}
 if(eq!=null)addEquipo(grp,p,{t:eq,g:A.eq},add,B,A.eq.J,topCol);
 add(X.zapato,eq>0?botaMat(eq):shoeMat(topCol,slip),{aU:fa(X.zapato.u,2)});
 if(X.suela)add(X.suela,new T.MeshStandardMaterial({color:eq>0?0x2a1a12:0xf6f1ec,roughness:.7}));
 if(X.cordon)add(X.cordon,new T.MeshStandardMaterial({color:eq>0?lin('#2c1a10'):lin(topCol).lerp(new T.Color(1,1,1),.55),roughness:.8}));
 const hg=X['pelo_'+hs];if(hg){const m=add(rig(hg),hairMat(p,TX.pelo,fem&&hs==='corto'?H.hc[1]-.150:hs==='largo'?H.hc[1]-.385:-9,hs==='largo'?2.2:1),{uv:fa(hg.uv,2)});m.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,alphaMap:null,map:null,side:T.DoubleSide})}
 if(X.goma)add(rig(X.goma),new T.MeshStandardMaterial({color:lin(topCol),roughness:.6}));
 // ojos
 const hd=J[hi],em=eyeMat(p,TX.ojo);H.eyes.forEach((e,i)=>{const m=new T.Mesh(new T.SphereGeometry(e[3],40,28),em);m.position.set(e[0]-hd[0],e[1]-hd[1],e[2]-hd[2]);m.rotation.set(.03,(i?-1:1)*.05,0);B.head.add(m);m.receiveShadow=true;(grp.userData.eyesM||=[]).push(m)});
 grp.updateMatrixWorld(true);skel.calculateInverses();parts.forEach(m=>m.bind(skel,new T.Matrix4()));
 const U=grp.userData;Object.assign(U,{B,H,J,names,sex,parts,body,smp:A.smp,blink:A.blink,pest,pestB:X.pest&&X.pest.b,pest0:X.pest&&X.pest.pos.slice(),base0:body.geometry.attributes.position.array.slice(),rest:bones.map(b=>b.position.clone()),bones,hs,chain:!!ch});
 addAcc(grp,p,B,H,J,hi,topCol,[A.piel.pos].concat(hg?[hg.pos]:[]));
 frames(U);if(eq>1)addCapa(grp,p,{t:eq,g:A.eq,piel:A.piel,bot:A.bot},B,A.eq.J,topCol);
 grp.scale.setScalar(bp.h/(fem?1.60:1.735));return grp}
function addAcc(grp,p,B,H,J,hi,col,sup){if(!p.acc||p.acc==='nada')return;const g=new T.Group(),hd=J[hi],e=H.eyes,er=e[0][3],loc=(x,y,z)=>new T.Vector3(x-hd[0],y-hd[1],z-hd[2]);
 if(p.acc==='cinta'){const c=H.hc,N=64,yo=a=>c[1]+.040+.026*(.5+.5*Math.cos(a));
  /* la cinta se apoya en lo que haya debajo (piel o pelo) y sigue su inclinación */
  const fit=dy=>{const R=new Float32Array(N);for(const q of sup)for(let i=0;i<q.length;i+=3){const x=q[i],z=q[i+2]-c[2],a=Math.atan2(x,z);if(Math.abs(q[i+1]-yo(a)-dy)>.007)continue;const r=Math.hypot(x,z);if(r>.16)continue;const k=(Math.round(a/Math.PI/2*N)+N)%N;if(r>R[k])R[k]=r}
   for(let t=0;t<3;t++)for(let k=0;k<N;k++)if(!R[k])R[k]=R[(k+N-1)%N]||R[(k+1)%N];let Q=R;for(let t=0;t<5;t++)Q=Q.map((r,k)=>(Q[(k+N-1)%N]+2*r+Q[(k+1)%N])/4);return Q};
  const lo=fit(-.009),up=fit(.009),P=[],I=[],pr=[[-.0125,-.002],[-.0105,.0012],[-.004,.0022],[.004,.0022],[.0105,.0012],[.0125,-.002]],W=pr.length;
  for(let i=0;i<N;i++){const a=i/N*Math.PI*2;for(const [h,d] of pr){const u=(h+.009)/.018,r=lo[i]+(up[i]-lo[i])*u+d+(sup.length>1?.0055:0),q=loc(Math.sin(a)*r,yo(a)+h,c[2]+Math.cos(a)*r);P.push(q.x,q.y,q.z)}}
  for(let i=0;i<N;i++)for(let k=0;k<W-1;k++){const a=i*W+k,b=((i+1)%N)*W+k;I.push(a,b,a+1,a+1,b,b+1)}const bg=new T.BufferGeometry();bg.setAttribute('position',new T.Float32BufferAttribute(P,3));bg.setIndex(I);bg.computeVertexNormals();g.add(new T.Mesh(bg,new T.MeshStandardMaterial({color:lin(col),roughness:.85,side:T.DoubleSide})))}
 else{const m=new T.MeshPhysicalMaterial({color:0x2a1a14,roughness:.25,clearcoat:.6}),gl=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.03,transparent:true,opacity:.10});
  const lw=.0245,lh=.0195,ex=e[0][0]+.0035,ey=e[0][1]-.003,z=e[0][2]+er+.0115;let hw=.07;for(let i=0,q=sup[0];i<q.length;i+=3)if(Math.abs(q[i+1]-ey-.004)<.006&&Math.abs(q[i+2]-H.hc[2]-.012)<.012)hw=Math.max(hw,Math.min(.085,Math.abs(q[i])));
  const pt=t=>{const c=Math.cos(t),s=Math.sin(t),k=x=>Math.sign(x)*Math.pow(Math.abs(x),.72);return [k(c)*lw,k(s)*lh*(1-.06*c)]};
  [1,-1].forEach(s=>{const G2=new T.Group(),v=[],sh=new T.Shape();for(let i=0;i<48;i++){const q=pt(i/48*Math.PI*2);v.push(new T.Vector3(q[0]*s,q[1],0));i?sh.lineTo(q[0]*s,q[1]):sh.moveTo(q[0]*s,q[1])}
   G2.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(v,true),72,.0017,8,true),m));G2.add(new T.Mesh(new T.ShapeGeometry(sh),gl));G2.position.copy(loc(s*ex,ey,z-.002));G2.rotation.y=s*.16;g.add(G2);
   const w=[loc(s*(ex+lw*.985),ey+.006,z-.006),loc(s*(hw-.002),ey+.007,z-.030),loc(s*(hw+.0015),ey+.006,H.hc[2]+.012),loc(s*(hw+.001),ey-.006,H.hc[2]-.012)];g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(w),28,.0016,8),m))});
  const w=ex-lw;g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([loc(-w,ey+.004,z+.001),loc(0,ey+.0075,z+.004),loc(w,ey+.004,z+.001)]),16,.0016,8),m))}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});B.head.add(g)}
/* ---------- marcos canónicos: brazo y pierna colgando rectos, palma hacia dentro, pie al frente ---------- */
const vv=(a,b)=>new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
function basis(dir,fwd){// matriz con Y=-dir, Z≈fwd
 const y=dir.clone().normalize().negate(),z=fwd.clone().addScaledVector(y,-fwd.dot(y)).normalize(),x=new T.Vector3().crossVectors(y,z);return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))}
function frames(U){const j={};U.names.forEach((n,i)=>j[n]=U.J[i]);const A={},L={};
 for(const [s,sg] of [['L',1],['R',-1]]){const S=j['upperarm01.'+s],E=j['lowerarm01.'+s],W=j['wrist.'+s],M=j['finger3-1.'+s],i1=j['finger2-1.'+s],i5=j['finger5-1.'+s],Hp=j['upperleg01.'+s],K=j['lowerleg01.'+s],An=j['foot.'+s],To=j['toe3-1.'+s];
  const u=vv(S,E),f=vv(E,W),hd=vv(W,M),th=vv(i5,i1);const fw=f.clone().normalize().addScaledVector(u.clone().normalize(),-f.clone().normalize().dot(u.clone().normalize()));// flexión del codo = delante
  A['upperarm01.'+s]=basis(u,fw).invert();const fa=basis(f,u.clone().negate().addScaledVector(f.clone().normalize(),u.dot(f)/f.length()).negate().add(new T.Vector3(0,0,1e-4)));
  // antebrazo: mismo eje de codo que el brazo
  const hinge=new T.Vector3().crossVectors(u,fw).normalize();A['lowerarm01.'+s]=basis(f,new T.Vector3().crossVectors(hinge,f)).invert();
  A['wrist.'+s]=basis(hd,th).invert();A['lowerarm02.'+s]=A['lowerarm01.'+s];
  const tf=vv(An,To);tf.y=0;A['upperleg01.'+s]=basis(vv(Hp,K),tf).invert();A['lowerleg01.'+s]=basis(vv(K,An),tf).invert();A['foot.'+s]=basis(new T.Vector3(0,-1,0),tf).invert();A['toe3-1.'+s]=A['foot.'+s];
  L[s]={u:u.length(),f:f.length(),t:vv(Hp,K).length(),c:vv(K,An).length(),an:An[1],heel:[An[0],0,An[2]-.045],ball:[To[0],0,To[2]],tip:[To[0]+(To[0]-An[0])*.35,.012,To[2]+.05]}}
 U.A=A;U.L=L;U.fing=[1,2,3,4,5].flatMap(i=>[1,2,3].map(k=>[i,k]));}
/* ---------- poses (radianes) ----------
 rt=[x,y,z] giro de todo el cuerpo (x+ = boca abajo hacia delante), sp columna (x+ inclinar adelante), hd cabeza (x+ mirar abajo),
 aL/aR={a:abducción,f:flexión adelante,e:codo,t:giro}, lL/lR={f:cadera adelante,a:abducción,k:rodilla,p:punta,t:giro},
 g=dedos (0 abiertos, 1 puño), air=salto */
const DEF={rt:[0,0,0],sp:[0,0,0],hd:[0,0,0],aL:{a:.17,f:.03,e:.22,t:0},aR:{a:.17,f:.03,e:.22,t:0},lL:{f:0,a:.02,k:0,p:0,t:.14},lR:{f:0,a:.02,k:0,p:0,t:.14},air:0};
const Q1=new T.Quaternion(),Q2=new T.Quaternion(),E1=new T.Euler(),V1=new T.Vector3(),V2=new T.Vector3(),V3=new T.Vector3(),V4=new T.Vector3();
function P_(o){const r=JSON.parse(JSON.stringify(DEF));if(o.l&&o.l.p>.2||o.lL&&o.lL.p>.2)r.lL.t=.05;const mg=(k,v)=>{Object.assign(r[k],v)};if(o.a){mg('aL',o.a);mg('aR',o.a)}if(o.l){mg('lL',o.l);mg('lR',o.l)}
 for(const k in o){if(k==='a'||k==='l')continue;if(o[k]&&typeof o[k]==='object'&&!Array.isArray(o[k])&&r[k])mg(k,o[k]);else r[k]=o[k]}return r}
const eq=(x,y,z)=>new T.Quaternion().setFromEuler(E1.set(x,y,z,'XYZ'));
const SPW={spine05:.10,spine04:.22,spine03:.24,spine02:.26,spine01:.18},SPB={spine05:.20,spine04:.27,spine03:.22,spine02:.19,spine01:.12};
/* pose -> orientación canónica en el mundo de cada hueso director */
function canon(p){const C={};C.root=p.rt[3]?eq(0,p.rt[3],0).multiply(eq(p.rt[0],p.rt[1],p.rt[2])):eq(p.rt[0],p.rt[1],p.rt[2]);let c=C.root;const w=p.sp[0]<0?SPB:SPW;for(const b of['spine05','spine04','spine03','spine02','spine01']){c=c.clone().multiply(eq(p.sp[0]*w[b],p.sp[1]*w[b],p.sp[2]*w[b]));C[b]=c}
 c=c.clone().multiply(eq(p.hd[0]*.2,p.hd[1]*.2,p.hd[2]*.2));C.neck01=c;c=c.clone().multiply(eq(p.hd[0]*.15,p.hd[1]*.15,p.hd[2]*.15));C.neck02=c;c=c.clone().multiply(eq(p.hd[0]*.2,p.hd[1]*.2,p.hd[2]*.2));C.neck03=c;C.head=c.clone().multiply(eq(p.hd[0]*.45,p.hd[1]*.45,p.hd[2]*.45));
 for(const [s,g] of [['L',1],['R',-1]]){const A=p['a'+s],L=p['l'+s],T_=C.spine01;
  const ua=T_.clone().multiply(eq(-A.f,g*(A.t||0),g*A.a));if(A.o)ua.multiply(eq(0,g*A.o,0));C['upperarm01.'+s]=ua;C['lowerarm01.'+s]=ua.clone().multiply(eq(-Math.max(0,A.e),0,0));C['wrist.'+s]=C['lowerarm01.'+s].clone().multiply(eq(A.w||0,g*(A.r||0),0));
  const ul=C.root.clone().multiply(eq(-L.f,g*(L.t||0),g*L.a));if(L.r)ul.multiply(eq(0,g*L.r,0));C['upperleg01.'+s]=ul;C['lowerleg01.'+s]=ul.clone().multiply(eq(L.k,0,0));C['foot.'+s]=C['lowerleg01.'+s].clone().multiply(eq(L.p,0,0));
  C['toe3-1.'+s]=C['foot.'+s].clone().multiply(eq(L.d||0,0,0))}
 C.es=p.es||0;C.ep=p.ep||0;return C}
const CK=['root','spine05','spine04','spine03','spine02','spine01','neck01','neck02','neck03','head','upperarm01.L','lowerarm01.L','wrist.L','upperarm01.R','lowerarm01.R','wrist.R','upperleg01.L','lowerleg01.L','foot.L','toe3-1.L','upperleg01.R','lowerleg01.R','foot.R','toe3-1.R'];
const PAR={};['spine05','spine04','spine03','spine02','spine01','neck01','neck02','neck03','head'].forEach((b,i,a)=>PAR[b]=i?a[i-1]:'root');for(const s of['L','R'])Object.assign(PAR,{['upperarm01.'+s]:'spine01',['lowerarm01.'+s]:'upperarm01.'+s,['wrist.'+s]:'lowerarm01.'+s,['upperleg01.'+s]:'root',['lowerleg01.'+s]:'upperleg01.'+s,['foot.'+s]:'lowerleg01.'+s,['toe3-1.'+s]:'foot.'+s});
/* interpola en espacio local canónico (arcos naturales) y vuelve a mundo */
function local(C){const o={};for(const k of CK)o[k]=PAR[k]?C[PAR[k]].clone().invert().multiply(C[k]):C[k].clone();return o}
function world(L){const o={};for(const k of CK)o[k]=PAR[k]?o[PAR[k]].clone().multiply(L[k]):L[k].clone();return o}
function mixL(a,b,t){const o={};for(const k of CK)o[k]=a[k].clone().slerp(b[k],t);return o}
/* escribe la pose en el esqueleto */
/* es sube (+) o baja (-) los hombros, ep los adelanta (+) o los junta (-) */
function clav(C,s,g){const q=clav0(C,s,g);return C.es||C.ep?eq(0,g*-(C.ep||0),g*(C.es||0)).multiply(q):q}
function clav0(C,s,g){V1.set(0,-1,0).applyQuaternion(C['upperarm01.'+s]).applyQuaternion(Q1.copy(C.spine01).invert());const el=Math.acos(Math.max(-1,Math.min(1,-V1.y))),r=Math.max(0,el-.7);if(el<.7)return eq(0,0,g*-.13*(.7-el)/.7);return eq(V1.z>0?-.05*r*V1.z:.10*r*-V1.z,g*-.16*r*Math.max(-.6,V1.z),g*.20*r)}
function write(U,C){const B=U.B,A=U.A,W={};
 const set=(b,w,pw)=>{B[b].quaternion.copy(Q1.copy(pw).invert()).multiply(w);W[b]=w};
 set('root',C.root,new T.Quaternion());let pr=C.root;for(const b of['spine05','spine04','spine03','spine02','spine01','neck01','neck02','neck03','head']){set(b,C[b],pr);pr=C[b]}
 for(const [s,g] of [['L',1],['R',-1]]){const cl=C.spine01.clone().multiply(clav(C,s,g));set('clavicle.'+s,cl,C.spine01);
  const w=b=>C[b].clone().multiply(A[b]);const ua=w('upperarm01.'+s),la=w('lowerarm01.'+s),h=w('wrist.'+s);
  const sh=cl.clone().slerp(ua,.5);set('shoulder01.'+s,sh,cl);set('upperarm01.'+s,ua,sh);
  // reparto del giro del antebrazo entre codo y muñeca
  const rel=C['lowerarm01.'+s].clone().invert().multiply(C['wrist.'+s]);let tw=2*Math.atan2(rel.y,rel.w);if(tw>Math.PI)tw-=2*Math.PI;if(tw<-Math.PI)tw+=2*Math.PI;
  const l1=C['lowerarm01.'+s].clone().multiply(eq(0,tw*.35,0)).multiply(A['lowerarm01.'+s]),l2=C['lowerarm01.'+s].clone().multiply(eq(0,tw*.78,0)).multiply(A['lowerarm01.'+s]);
  set('lowerarm01.'+s,l1,ua);set('lowerarm02.'+s,l2,l1);set('wrist.'+s,h,l2);
  const c=(C.grip&&C.grip[s]!=null)?C.grip[s]:.22,Ah=A['wrist.'+s],Ai=Ah.clone().invert();
  for(const [i,k] of U.fing){const b=B[`finger${i}-${k}.${s}`];if(!b)continue;const cu=i===1?eq((k===1?-.10:0)*c,-g*c*(k===1?1.05:k===2?.55:.5),-g*c*(k===1?.25:.35)):eq((i-3)*.05*(1-c)*(k===1?1:0),0,-g*c*(k===1?1.35:k===2?1.65:1.0));b.quaternion.copy(Ai).multiply(cu).multiply(Ah)}
  set('pelvis.'+s,C.root,C.root);const ul=w('upperleg01.'+s),ll=w('lowerleg01.'+s),f=w('foot.'+s),t=w('toe3-1.'+s);set('upperleg01.'+s,ul,C.root);set('lowerleg01.'+s,ll,ul);set('foot.'+s,f,ll);set('toe3-1.'+s,t,f)}
 }
/* posiciones de articulaciones en el espacio del modelo sin tocar three (rápido) */
function fk(U,C,rp){const o={},J=U.J,ix=U.ix||(U.ix=Object.fromEntries(U.names.map((n,i)=>[n,i])));const off=(a,b,q,p)=>V1.set(J[ix[b]][0]-J[ix[a]][0],J[ix[b]][1]-J[ix[a]][1],J[ix[b]][2]-J[ix[a]][2]).applyQuaternion(q).add(p).clone();
 o.root=rp.clone();let p=o.root,pb='root';for(const b of['spine05','spine04','spine03','spine02','spine01','neck01','neck02','neck03','head']){o[b]=off(pb,b,C[pb],p);p=o[b];pb=b}
 for(const [s,g] of [['L',1],['R',-1]]){const cl=C.spine01.clone().multiply(clav(C,s,g)),w=b=>C[b].clone().multiply(U.A[b]);o['clavicle.'+s]=off('spine01','clavicle.'+s,C.spine01,o.spine01);o['upperarm01.'+s]=off('clavicle.'+s,'upperarm01.'+s,cl,o['clavicle.'+s]);
  const a=(x,y)=>o[y+s]=off(x+s,y+s,w(x+s),o[x+s]);a('upperarm01.','lowerarm01.');a('lowerarm01.','wrist.');o['palm.'+s]=V1.set(0,-.085,0).applyQuaternion(C['wrist.'+s]).add(o['wrist.'+s]).clone();
  o['upperleg01.'+s]=off('root','upperleg01.'+s,C.root,o.root);a('upperleg01.','lowerleg01.');a('lowerleg01.','foot.');a('foot.','toe3-1.');
  const L=U.L[s],F=J[ix['foot.'+s]],qf=w('foot.'+s);for(const k of['heel','ball','tip'])o[k+'.'+s]=V1.set(L[k][0]-F[0],L[k][1]-F[1],L[k][2]-F[2]).applyQuaternion(qf).add(o['foot.'+s]).clone()}
 return o}
/* punto más bajo del cuerpo (muestras de la piel) */
function lowest(U,C,box){write(U,C);const S=U.smp,B=U.bones;B[0].position.set(0,0,0);B[0].updateMatrixWorld(true);const g=B[0].parent.matrixWorld.clone().invert(),M=B.map((b,i)=>{const r=U.J[i];if(!r)return null;return new T.Matrix4().multiplyMatrices(g,b.matrixWorld).multiply(new T.Matrix4().makeTranslation(-r[0],-r[1],-r[2]))});
 let mn=1e9;for(let i=0;i<S.p.length/3;i++){let x=0,y=0,z=0;for(let k=0;k<4;k++){const w=S.sw[i*4+k];if(!w)continue;const e=M[S.si[i*4+k]].elements,a=S.p[i*3],b=S.p[i*3+1],c=S.p[i*3+2];x+=w*(e[0]*a+e[4]*b+e[8]*c+e[12]);y+=w*(e[1]*a+e[5]*b+e[9]*c+e[13]);z+=w*(e[2]*a+e[6]*b+e[10]*c+e[14])}if(y<mn)mn=y;if(box)box.push(x,y,z)}return mn}
/* cinemática inversa de dos huesos sobre orientaciones canónicas */
function ik(U,C,P,s,kind,target,w,pole){const arm=kind==='arm',b1=(arm?'upperarm01.':'upperleg01.')+s,b2=(arm?'lowerarm01.':'lowerleg01.')+s,b3=(arm?'wrist.':'foot.')+s;const a=P[b1],m=P[b2],e=P[b3],l1=a.distanceTo(m),l2=m.distanceTo(e);
 const tg=e.clone().lerp(target,w),d=tg.clone().sub(a);let L=d.length();const mx=(l1+l2)*.9995;if(L>mx){d.multiplyScalar(mx/L);L=mx}const mi=Math.abs(l1-l2)+.02;if(L<mi){d.multiplyScalar(mi/L);L=mi}d.divideScalar(L);
 const ca=(l1*l1+L*L-l2*l2)/(2*l1*L);
 // dirección de la rodilla/codo: el eje delante/atrás del propio hueso
 const po=(pole?pole.clone():new T.Vector3(0,0,arm?-1:1).applyQuaternion(C[b1]));const k0=m.clone().sub(a);k0.addScaledVector(d,-k0.dot(d));if(!pole){const q=Math.max(0,Math.min(1,(k0.length()-.015)/.10));if(q>0)po.lerp(k0.normalize(),.7*q*q*(3-2*q))}po.addScaledVector(d,-po.dot(d)).normalize();
 const h=Math.sqrt(Math.max(0,1-ca*ca)),m2=a.clone().addScaledVector(d,l1*ca).addScaledVector(po,l1*h),e2=a.clone().addScaledVector(d,L);
 const u1=m2.clone().sub(a),u2=e2.clone().sub(m2);
 if(h>.03||pole){C[b1]=basis(u1,arm?po.clone().negate():po);const x=new T.Vector3(1,0,0).applyQuaternion(C[b1]);C[b2]=basis(u2,new T.Vector3().crossVectors(x,u2.clone().negate()))}
 else{Q1.setFromUnitVectors(V1.copy(m).sub(a).normalize(),V2.copy(u1).normalize());C[b1]=Q1.clone().multiply(C[b1]);Q1.setFromUnitVectors(V1.copy(e).sub(m).normalize(),V2.copy(u2).normalize());C[b2]=Q1.clone().multiply(C[b2])}
 P[b2]=m2;P[b3]=e2}
const PZ={};
/* ---------- demos: d = {H: apoyo de manos, props, rot: ángulo de cámara, keys: [pose, transición s, pausa s]} ---------- */
const K=(p,tr=.9,hold=0)=>[P_(p),tr,hold];
const pr=x=>[1.5708+(x||0),0,0],su=x=>[-1.5708+(x||0),0,0];
const PT={k:0,p:.75,t:.05};// punta de pie
const PLK={rt:pr(-.2),hd:[-.12,0,0],a:{f:1.5,a:.2,e:.05},l:{f:0,a:.0,p:-.02}},FLO={f:.95,a:.5,e:1.5};
const DE={a:{a:.12,f:.1,e:.05}},stR={a:.10,f:.05,e:.05};
const DEMOS={
 idle:{rot:.35,keys:[K({},1.8,0),K({sp:[-.03,0,0],a:{a:.19}},1.8,0)]},
 sentadilla:{rot:.95,keys:[K({l:{a:.10,t:.3},a:{f:.5,e:.3,a:.05}},.9,.3),K({rt:[.62,0,0],sp:[.10,0,0],hd:[-.45,0,0],a:{f:1.95,e:.15,a:.05},l:{f:2.25,k:2.15,p:-.53,a:.26,t:.32}},1.3,.3)]},
 pistol:{rot:1.05,keys:[K({a:{f:1.45,e:.1,a:.05},lR:{f:.45,p:.5,t:.05}},1.2,.25),K({rt:[.72,0,0],sp:[.28,0,0],hd:[-.5,0,0],a:{f:2.35,e:.05,a:.05},lL:{f:2.6,k:2.45,p:-.57,a:.05},lR:{f:2.15,k:.05,p:.3,t:.0},F1:'L'},1.6,.25)]},
 zancada:{rot:1.15,keys:[K({a:{a:.35,e:1.7,f:-.25},lL:{f:.42,k:.15,p:-.27},lR:{f:-.30,k:.25,p:.55},sup:'f'},1.1,.2),K({a:{a:.35,e:1.7,f:-.25},sp:[.03,0,0],lL:{f:1.50,k:1.52,p:-.02},lR:{f:-.10,k:1.45,p:.25},sup:'f'},1.2,.25)]},
 talones:{rot:1.1,keys:[K({l:{t:.05}},.8,.2),K({l:{p:.62,t:.05}},.8,.6)]},
 silla:{props:['pared:esp'],rot:1.05,keys:[K({hd:[0,0,0],a:{f:.25,e:.5},l:{f:1.5,k:1.5,p:0,a:.06}},1.6,1.4),K({sp:[-.02,0,0],a:{f:.25,e:.5},l:{f:1.5,k:1.5,p:0,a:.06}},1.6,.4)]},
 flexion:{codo:1,rot:1.2,H:{m:'suelo',x:.265,z:-.01},keys:[K({...PLK,sh:.475},.95,.2),K({...PLK,sh:.165,a:FLO},1.15,.12)]},
 flexionRodillas:{codo:1,rot:1.2,F:0,pv:'lowerleg01',H:{m:'suelo',x:.265,z:-.01},props:['esterilla'],keys:[K({...PLK,rt:pr(-.35),kn:1,l:{f:0,k:1.25,p:.6},sh:.475},.95,.2),K({...PLK,rt:pr(-.15),kn:1,l:{f:0,k:1.25,p:.6},a:FLO,sh:.18},1.15,.12)]},
 flexionInclinada:{codo:1,rot:1.2,props:['caja:.42,.09'],H:{m:'suelo',x:.265,z:-.02,h:.42},keys:[K({...PLK,rt:pr(-.5),sh:.89},.95,.2),K({...PLK,rt:pr(-.6),a:FLO,sh:.60},1.15,.12)]},
 flexionPared:{rot:1.9,props:['pared:man'],H:{m:'pared',x:.22,d:.47},keys:[K({rt:[.20,0,0],hd:[-.1,0,0],a:{f:1.4,a:.15,e:.1},l:{p:-.20,t:.05},sup:'f'},1.0,.2),K({rt:[.45,0,0],hd:[-.1,0,0],a:{f:.8,a:.45,e:1.6},l:{p:-.45,t:.05},sup:'f'},1.2,.15)]},
 pica:{codo:1,rot:1.25,H:{m:'suelo',x:.25,z:.0},keys:[K({rt:[2.15,0,0],hd:[.25,0,0],a:{f:2.6,e:.05,a:.2},l:{f:1.30,p:-.25},sh:.475},.95,.2),K({rt:[2.35,0,0],hd:[.0,0,0],a:{f:2.1,e:1.4,a:.5},l:{f:1.42,p:-.25},sh:.27},1.15,.12)]},
 plancha:{rot:1.2,gr:.75,keys:[K({...PLK,a:{f:1.5,a:.08,e:1.55},sh:.27},1.8,.8),K({...PLK,sp:[-.02,0,0],a:{f:1.5,a:.08,e:1.55},sh:.272},1.8,.2)]},
 planchaAlta:{codo:1,rot:1.2,H:{m:'suelo',x:.22,z:-.01},keys:[K({...PLK,sh:.475},1.8,.8),K({...PLK,sp:[-.02,0,0],sh:.478},1.8,.2)]},
 planchaLateral:{rot:.12,F:0,gr:.6,keys:[K({rt:[0,0,1.30],sp:[0,0,.02],aL:{a:2.9,e:.1,f:.1},aR:{a:1.42,e:1.57,f:.0,t:0},l:{p:.1,t:0,a:0},hd:[0,0,-.12]},1.4,1.2),K({rt:[0,0,1.30],sp:[0,0,.02],aL:{a:2.9,e:.1,f:.1},aR:{a:1.42,e:1.57,f:.0,t:0},lL:{a:.42,p:.2,t:0},lR:{p:.1,t:0,a:0},hd:[0,0,-.12]},1.2,.5)]},
 hollow:{rot:1.35,F:0,props:['esterilla'],keys:[K({rt:su(.0),sp:[.45,0,0],hd:[.3,0,0],a:{f:2.75,e:.05,a:.1},l:{f:.42,...PT}},1.4,.9),K({rt:su(-.05),sp:[.45,0,0],hd:[.3,0,0],a:{f:2.72,e:.05,a:.1},l:{f:.52,...PT}},1.4,.2)]},
 deadbug:{rot:1.35,F:0,props:['esterilla'],keys:[K({rt:su(),a:{f:1.57,e:.05,a:0},l:{f:1.57,k:1.57}},1,.2),K({rt:su(),aL:{f:2.95,e:.05,a:0},aR:{f:1.57,e:.05,a:0},lL:{f:1.57,k:1.57},lR:{f:.16,k:.05,p:.4}},1.1,.3),K({rt:su(),a:{f:1.57,e:.05,a:0},l:{f:1.57,k:1.57}},1,.2),K({rt:su(),aR:{f:2.95,e:.05,a:0},aL:{f:1.57,e:.05,a:0},lR:{f:1.57,k:1.57},lL:{f:.16,k:.05,p:.4}},1.1,.3)]},
 dominada:{F:0,props:['barra'],H:{m:'barra',h:2.22,x:.27},rot:2.55,keys:[K({hd:[-.15,0,0],a:{a:.25,f:3.0,e:.05},l:{f:.05,k:.45,p:.6}},1.3,.3),K({hd:[-.05,0,0],sp:[-.12,0,0],a:{a:.55,f:.42,e:2.35},l:{f:.05,k:.55,p:.6},dy:.02},1.2,.35)]},
 colgado:{F:0,props:['barra'],H:{m:'barra',h:2.22,x:.25},rot:.6,keys:[K({a:{a:.2,f:3.0,e:.03},l:PT},1.6,.6),K({rt:[.05,0,0],a:{a:.2,f:2.95,e:.03},l:{f:.04,...PT}},1.6,.2)]},
 elevPiernasColgado:{F:0,props:['barra'],H:{m:'barra',h:2.22,x:.25},rot:1.15,keys:[K({a:{a:.2,f:3.0,e:.03},l:PT},1.2,.2),K({rt:[-.25,0,0],sp:[.35,0,0],a:{a:.2,f:2.85,e:.03},l:{f:1.65,...PT}},1.2,.35)]},
 remoInvertido:{props:['barra'],H:{m:'barra',h:.88,x:.29},rot:1.25,F:0,keys:[K({rt:su(.35),fl:1,a:{f:1.35,a:.2,e:.03},l:{p:-.05}},1.1,.2),K({rt:su(.55),fl:1,a:{f:.15,a:.55,e:1.85},l:{p:-.05}},1.1,.3)]},
 fondos:{props:['paralelas'],H:{m:'paral',h:1.12,x:.25},rot:1.0,keys:[K({hd:[.05,0,0],a:{a:.1,f:.0,e:.03},l:{f:.1,k:1.0,p:.6}},1.1,.25),K({rt:[.30,0,0],hd:[-.1,0,0],a:{a:.15,f:-1.15,e:1.65},l:{f:.25,k:1.2,p:.6}},1.2,.2)]},
 fondosBanco:{props:['banco:.42,0,1.0,1'],H:{m:'suelo',x:.2,z:-.04,h:.42},rot:.95,F:0,keys:[K({ry:.535,rz:.25,hz:-.17,fp:{L:[.09,.085,1.0],R:[-.09,.085,1.0]},fq:{L:[-.45,.1,0],R:[-.45,-.1,0]},a:{a:.12,f:-.1,e:.05},l:{f:1.08,k:.05,p:-.1}},1.1,.25),K({ry:.30,rz:.27,fp:{L:1,R:1},fq:{L:[-.45,.1,0],R:[-.45,-.1,0]},sp:[.05,0,0],a:{a:.15,f:-1.2,e:1.6},l:{f:1.36,k:.05,p:-.1},dz0:1},1.2,.2)]},
 pesoMuerto:{props:['barraM'],H:{m:'barraM',x:.27},rot:.95,keys:[K({l:{a:.03},a:stR},1.2,.35),K({rt:[1.02,0,0],sp:[.06,0,0],hd:[-.45,0,0],a:{a:.06,f:1.12,e:.02},l:{f:1.72,k:1.02,p:-.32,a:.05}},1.4,.25)]},
 rumano:{props:['barraM'],H:{m:'barraM',x:.25},rot:.95,disc:.15,keys:[K({l:{a:.03},a:stR},1.2,.3),K({rt:[1.22,0,0],sp:[.02,0,0],hd:[-.4,0,0],a:{a:.05,f:1.20,e:.02},l:{f:1.40,k:.30,p:-.12,a:.03}},1.5,.25)]},
 sentadillaBarra:{props:['barraM'],H:{m:'hombros',x:.34},rot:.8,keys:[K({l:{a:.10,t:.3},a:{a:.7,f:-.35,e:2.2}},1.2,.3),K({rt:[.68,0,0],hd:[-.45,0,0],a:{a:.7,f:-.35,e:2.2},l:{f:2.25,k:2.10,p:-.52,a:.26,t:.32}},1.4,.25)]},
 pressBanca:{props:['banco:.42,-.18,1.15','barraM'],disc:.17,bh:.42,sup:'p',H:{m:'barraM',x:.30},rot:1.0,keys:[K({rt:su(),ff:1,a:{f:1.5,a:.2,e:.05},l:{f:-.30,k:1.45,p:-.18,a:.32,t:.3}},1.0,.25),K({rt:su(),ff:1,a:{f:.42,a:.85,e:1.72},l:{f:-.30,k:1.45,p:-.18,a:.32,t:.3}},1.3,.2)]},
 pressMilitar:{props:['barraM'],disc:.15,H:{m:'barraM',x:.27},rot:.6,keys:[K({l:{a:.05},sp:[-.05,0,0],bdy:-.07,a:{a:.25,f:.75,e:2.35}},1.1,.25),K({l:{a:.05},hd:[.08,0,0],a:{a:.2,f:3.05,e:.05}},1.1,.35)]},
 elevLaterales:{props:['mancuernas'],gr:1,rot:.3,keys:[K({a:{a:.16,e:.18}},1.2,.2),K({a:{a:1.5,e:.2,f:.12,t:0,r:0}},1.1,.3)]},
 curl:{props:['mancuernas'],gr:1,rot:.7,keys:[K({a:{a:.13,e:.1,r:1.3}},1.1,.2),K({a:{a:.10,f:.12,e:2.3,r:1.5}},1.1,.3)]},
 remo:{props:['mancuernas'],gr:1,rot:1.05,keys:[K({rt:[.95,0,0],hd:[-.4,0,0],a:{a:.08,f:.95,e:.05},l:{f:1.30,k:.55,p:-.20,a:.03}},1.0,.2),K({rt:[.95,0,0],hd:[-.4,0,0],sp:[-.05,0,0],a:{a:.22,f:-.45,e:1.6},l:{f:1.30,k:.55,p:-.20,a:.03}},.95,.35)]},
 puenteGluteo:{rot:1.3,H:{m:'suelo',x:.25,z:.47,esc:1},props:['esterilla'],keys:[K({rt:su(),ff:1,a:{a:.3,e:.03,f:-.02,r:1.4},l:{f:.98,k:1.95,p:-.02,a:.05}},1,.2),K({rt:su(-.52),sp:[.12,0,0],hd:[.3,0,0],ff:1,a:{a:.3,e:.03,f:-.36,r:1.4},l:{f:-.02,k:1.50,p:-.02,a:.05}},1,.6)]},
 nordico:{rot:1.25,F:0,pv:'lowerleg01',props:['esterilla'],keys:[K({l:{f:0,k:1.571,p:.3},a:{f:.9,e:1.6,a:.1}},.9,.3),K({rt:[1.08,0,0],hd:[-.2,0,0],l:{f:0,k:.50,p:.3},a:{f:1.1,e:1.4,a:.1}},2.2,.1)]},
 pino:{rot:1.1,sup:'h',H:{m:'suelo',x:.2},F:0,keys:[K({rt:[3.14,0,0],hd:[-.4,0,0],a:{f:3.12,a:.16,e:.03},l:PT},1.6,.8),K({rt:[3.16,0,0],hd:[-.4,0,0],a:{f:3.12,a:.16,e:.03},lL:{...PT,f:.05},lR:{...PT,f:-.05}},1.6,.2)]},
 pinoPared:{rot:1.95,sup:'h',H:{m:'suelo',x:.2},F:0,props:['pared:pie'],keys:[K({rt:[3.22,0,0],sp:[-.05,0,0],hd:[-.4,0,0],a:{f:3.05,a:.16,e:.03},l:PT},1.6,.8),K({rt:[3.22,0,0],sp:[-.05,0,0],hd:[-.4,0,0],a:{f:3.05,a:.16,e:.03},l:{...PT,f:.01}},1.6,.2)]},
 pinoCabeza:{rot:1.1,F:0,H:{m:'suelo',x:.17,z:-.17,yaw:0},props:['esterilla'],keys:[K({rt:[2.55,0,0],sp:[.25,0,0],hd:[-.1,0,0],a:{f:1.25,a:.3,e:1.5},l:{f:2.0,k:2.3,p:.6}},1.4,.5),K({rt:[3.12,0,0],hd:[-.05,0,0],a:{f:1.0,a:.3,e:1.5},l:PT},1.7,1.2)]},
 cuervo:{rot:1.1,H:{m:'suelo',x:.17,z:-.10},keys:[K({rt:[1.15,0,0],sp:[.55,0,0],hd:[-.7,0,0],a:{f:1.5,a:.2,e:.5},l:{f:2.35,k:2.45,a:.42,p:.35,t:.3},ry:.40},1.3,.4),K({rt:[1.55,0,0],sp:[.60,0,0],hd:[-.9,0,0],a:{f:1.45,a:.2,e:.55},l:{f:2.35,k:2.55,a:.40,p:.6,t:.3},ry:.46,F:0},1.3,1.5)]},
 lsit:{props:['parallettes'],H:{m:'paral',h:.17,x:.23},rot:1.0,F:0,keys:[K({a:{a:.08,f:.0,e:.03},l:{f:2.5,k:2.5,p:.25}},1.1,.4),K({sp:[.12,0,0],a:{a:.08,f:.05,e:.03},l:{f:1.62,...PT}},1.2,1.6)]},
 frontLever:{F:0,props:['barra'],H:{m:'barra',h:2.22,x:.24},rot:1.2,keys:[K({a:{a:.15,f:3.0,e:.03},l:PT},1.4,.4),K({rt:su(.02),hd:[.15,0,0],a:{f:1.38,a:.08,e:.03},l:PT},1.7,1.3)]},
 planche:{props:['parallettes'],H:{m:'paral',h:.17,x:.23},rot:1.1,F:0,keys:[K({rt:[1.2,0,0],sp:[.55,0,0],hd:[-.6,0,0],a:{f:.95,a:.1,e:.03},l:{f:2.3,k:2.35,p:.6}},1.3,.4),K({rt:pr(-.03),hd:[-.45,0,0],a:{f:.95,a:.1,e:.03},l:PT},1.6,1.3)]},
 bandera:{props:['poste'],H:{m:'poste',h:1.18,s:1.0,z:0},rot:.12,F:0,keys:[K({rt:[0,0,.75],a:{a:2.1,e:.05},l:{...PT,f:.9,k:1.6}},1.2,.3),K({rt:[0,0,1.5],a:{a:2.08,e:.03},l:PT},1.6,1.3)]},
 dragonFlag:{props:['banco:.42,-.12,1.25'],bh:.42,sup:'p',F:0,gr:.9,rot:1.15,pv:'spine01',keys:[K({rt:su(-.95),sp:[-.1,0,0],hd:[.7,0,0],a:{f:3.0,e:1.0,a:.05},l:PT},1.3,.4),K({rt:su(-.22),sp:[-.02,0,0],hd:[.2,0,0],a:{f:2.9,e:.9,a:.05},l:PT},2.0,.2)]},
 abdominalRueda:{props:['rueda','esterilla'],H:{m:'suelo',x:.12,h:.05,fist:1},F:0,pv:'lowerleg01',rot:1.2,keys:[K({rt:[1.15,0,0],sp:[.35,0,0],kn:1,sh:.52,a:{f:1.35,e:.03,a:.0},l:{f:1.0,k:1.55,p:.4},hz:.04,hstep:1},1.3,.25),K({rt:pr(-.25),sp:[.08,0,0],hd:[-.1,0,0],kn:1,sh:.24,a:{f:2.4,e:.03,a:.0},l:{f:.05,k:.42,p:.5},hz:.38,hstep:1},1.5,.25)]},
 puente:{rot:1.15,H:{m:'suelo',x:.2,yaw:.1},props:['esterilla'],keys:[K({rt:su(),a:{f:2.7,e:2.2,a:.35},l:{f:.98,k:1.95,a:.06,p:-.02}},1.3,.4),K({rt:[-1.75,0,0],sp:[-1.45,0,0],hd:[-.75,0,0],sh:.53,ff:1,hstep:1,a:{f:2.95,a:.12,e:.05},l:{f:-.55,k:1.22,a:.06,p:.0},sup:'f'},1.8,1.5)]},
 bajarPuente:{rot:1.15,H:{m:'suelo',x:.2,yaw:.1},keys:[K({a:{f:3.0,a:.1,e:.05},l:{a:.08},h0:1},1.5,.3),K({rt:[-.45,0,0],sp:[-1.15,0,0],hd:[-.6,0,0],a:{f:3.0,a:.1,e:.05},l:{f:-.25,k:.70,a:.08,p:0},h0:1,sup:'f'},1.5,.05),K({rt:[-1.75,0,0],sp:[-1.45,0,0],hd:[-.75,0,0],sh:.53,ff:1,hstep:1,a:{f:2.95,a:.12,e:.05},l:{f:-.55,k:1.22,a:.08,p:0},sup:'f'},1.2,1.2),K({rt:[-.45,0,0],sp:[-1.15,0,0],hd:[-.6,0,0],a:{f:3.0,a:.1,e:.05},l:{f:-.25,k:.70,a:.08,p:0},h0:1,sup:'f'},1.2,.05)]},
 splitFrontal:{rot:1.2,keys:[K({},1.5,.3),K({sp:[.05,0,0],a:{a:.7,e:.3},lL:{f:1.25,k:1.15,p:.0},lR:{f:-.65,k:.35,p:.45},sup:'f'},1.3,.15),K({hd:[-.12,0,0],a:{a:2.75,f:.25,e:.30},lL:{f:1.55,...PT},lR:{f:-1.55,...PT},F:0},1.8,1.8),K({sp:[.05,0,0],a:{a:.7,e:.3},lL:{f:1.25,k:1.15,p:.0},lR:{f:-.65,k:.35,p:.45},sup:'f'},1.5,.1)]},
 spagat:{rot:.15,keys:[K({},1.5,.3),K({a:{a:1.3,e:.25},l:{a:.75,p:.1,t:.3}},1.3,.1),K({hd:[-.1,0,0],a:{a:1.5,f:.2,e:.25},l:{a:1.47,f:.10,p:.6,t:0,r:1.0},F:0},1.7,1.8)]},
 pancake:{rot:.75,F:0,keys:[K({hd:[-.05,0,0],a:{f:.6,e:.2,a:.3},l:{f:1.57,a:.75,p:.55,t:.3}},1.4,.4),K({rt:[.55,0,0],sp:[.75,0,0],hd:[-.2,0,0],a:{f:2.35,e:.08,a:.12},l:{f:2.12,a:.80,p:.55,t:.3}},1.6,1.5)]},
 pinza:{rot:1.25,F:0,keys:[K({a:{f:.5,e:.2},l:{f:1.57,p:.1,t:.02}},1.4,.3),K({rt:[.50,0,0],sp:[.80,0,0],hd:[.25,0,0],a:{f:1.9,e:.2},l:{f:2.07,p:.1,t:.02},ph:['L','R']},1.6,1.5)]},
 flexTronco:{rot:1.2,keys:[K({},1.5,.3),K({rt:[1.35,0,0],sp:[.75,0,0],hd:[.3,0,0],a:{f:2.0,e:.1},l:{f:1.35,p:0}},1.7,1.4)]},
 cobra:{rot:1.2,F:0,H:{m:'suelo',x:.2},props:['esterilla'],pv:'upperleg01',keys:[K({rt:pr(),hd:[-.1,0,0],a:{f:.35,a:.35,e:2.0},l:PT},1.4,.3),K({rt:pr(-.10),sp:[-1.15,0,0],hd:[-.35,0,0],a:{f:.75,a:.2,e:.3},l:{f:-.08,...PT}},1.6,1.5)]},
 estocadaBaja:{rot:1.2,keys:[K({sp:[.05,0,0],a:{a:.3,f:.5,e:.5},lL:{f:1.45,k:1.50,p:-.05},lR:{f:-.45,k:1.15,p:.6}},1.4,.3),K({sp:[-.15,0,0],hd:[-.1,0,0],a:{a:2.85,f:.15,e:.12},lL:{f:1.62,k:1.90,p:-.28},lR:{f:-.95,k:.75,p:.65}},1.6,1.5)]},
 arabesque:{rot:1.25,keys:[K({a:{a:.45,f:.35,e:.4},lR:{f:-.12,p:.7}},1.3,.2),K({rt:[.32,0,0],sp:[-.30,0,0],hd:[-.15,0,0],aL:{f:1.75,a:.1,e:.15},aR:{a:1.45,e:.2,f:-.15,t:0},lL:{f:.32,p:0},lR:{f:-1.27,...PT}},1.6,.9),K({rt:[1.25,0,0],sp:[-.05,0,0],hd:[-.2,0,0],aL:{f:1.9,a:.1,e:.1},aR:{a:1.45,e:.2,f:.1},lL:{f:1.25,p:0},lR:{f:-1.50,...PT}},1.7,.8),K({rt:[.32,0,0],sp:[-.30,0,0],hd:[-.15,0,0],aL:{f:1.75,a:.1,e:.15},aR:{a:1.45,e:.2,f:-.15},lL:{f:.32,p:0},lR:{f:-1.27,...PT}},1.6,.2)]},
 needle:{rot:1.25,keys:[K({},1.8,.2),K({rt:[.25,0,0],sp:[-.45,0,0],hd:[-.1,0,0],aL:{f:2.5,a:.1,e:.1},aR:{f:-1.0,a:.2,e:.1},lL:{f:.25,p:0},lR:{f:-1.15,k:1.55,p:.7},ph:['R'],phg:.7},1.6,.5),K({rt:[.55,0,0],sp:[-1.25,0,0],hd:[-.6,0,0],a:{f:3.1,a:.15,e:.6},lL:{f:.55,p:0},lR:{f:-1.85,k:1.35,p:.7},ph:['L>foot.R','R>foot.R'],phg:.7},2,.5),K({rt:[.85,0,0],sp:[-1.35,0,0],hd:[-.6,0,0],a:{f:3.1,a:.12,e:.3},lL:{f:.85,p:0},lR:{f:-2.05,k:.12,p:.7},ph:['L>foot.R','R>foot.R'],phg:.7},1.8,1.5)]},
 piernaLado:{rot:.12,keys:[K({},1.4,.2),K({rt:[0,0,.12],sp:[0,0,.10],hd:[0,0,-.1],aL:{a:1.45,e:.25},aR:{a:2.45,e:.2},lL:{a:-.10,p:0},lR:{a:2.35,p:.7,t:1.2},ph:['R'],phg:.7},1.8,1.5)]},
 equilibrio:{rot:.7,keys:[K({},1.2,.2),K({a:{a:1.40,e:.2},lR:{f:1.15,k:1.9,p:.6}},1.2,1.7)]},
 hombros:{rot:.8,props:['palo'],gr:1,H:{m:'barraM',x:.46},keys:[K({a:{a:.65,f:.35,e:.03}},1.4,.2),K({a:{a:.62,f:3.05,e:.03}},1.4,.05),K({sp:[.05,0,0],a:{a:.75,f:4.7,e:.03}},1.3,.4),K({a:{a:.62,f:3.05,e:.03}},1.3,.05)]},
 aperturaPecho:{rot:.75,keys:[K({a:{a:1.35,f:1.2,e:.3}},1.4,.2),K({sp:[-.22,0,0],hd:[-.12,0,0],a:{a:1.45,f:-.45,e:.15,r:1.2}},1.4,1.3)]},
 psoas:{rot:1.2,F1:'L',pv:'lowerleg01.R',props:['esterilla'],keys:[K({a:{a:.25,f:.2,e:.9},lL:{f:1.5,k:1.5,p:0},lR:{f:.0,k:1.55,p:.5},F1:'L'},1.4,.3),K({rt:[-.10,0,0],sp:[-.12,0,0],hd:[-.1,0,0],a:{a:2.85,f:.1,e:.12},lL:{f:1.55,k:1.85,p:-.20},lR:{f:-.55,k:1.20,p:.5},F1:'L'},1.5,1.5)]},
 cuadriceps:{rot:1.25,keys:[K({},1.2,.2),K({sp:[-.05,0,0],aL:{a:1.35,e:.2,f:.2},aR:{f:-.9,a:.15,e:.3},lR:{f:-.05,k:2.35,p:.6},ph:['R'],phg:.8},1.3,1.8)]},
 isquios:{rot:1.25,F:0,props:['esterilla'],keys:[K({rt:su(),a:{a:.3,e:.1},l:{f:.02,p:.3}},1.3,.3),K({rt:su(),sp:[.12,0,0],hd:[.25,0,0],a:{f:1.7,e:.3,a:.0},lR:{f:1.60,k:.03,p:.1},lL:{f:0,p:.3},ph:['L>lowerleg01.R','R>lowerleg01.R'],phg:.7},1.4,1.7)]},
 rana:{rot:.85,F:0,gr:.6,props:['esterilla'],keys:[K({rt:pr(-.18),hd:[-.1,0,0],a:{f:1.55,a:.1,e:1.55},l:{f:1.45,a:.45,k:1.57,p:.4,t:0,r:.2},sp:[.1,0,0]},1.6,.3),K({rt:pr(-.18),hd:[-.1,0,0],a:{f:1.6,a:.1,e:1.55},l:{f:.10,a:1.40,k:1.57,p:.2,t:0,r:1.50}},1.7,1.5)]},
 mariposa:{rot:.45,F:0,keys:[K({a:{f:.6,e:.5},l:{f:1.50,a:.70,k:2.28,t:0,r:1.15,p:.1},ph:['L','R']},1.3,.4),K({rt:[.30,0,0],sp:[.40,0,0],a:{f:.8,e:.6},l:{f:1.80,a:.78,k:2.28,t:0,r:1.30,p:.1},ph:['L','R']},1.5,1.4)]},
 correr:{rot:1.2,cyc:1,gr:.6,keys:[
  K({rt:[.10,0,0],sp:[.03,.12,0],hd:[-.08,-.08,0],aL:{f:-.75,e:1.45,a:.1},aR:{f:.60,e:1.65,a:.05},lL:{f:.95,k:1.25,p:-.05},lR:{f:-.45,k:.28,p:.45},air:.035},.17,0),
  K({rt:[.10,0,0],sp:[.03,.02,0],hd:[-.08,0,0],aL:{f:-.35,e:1.5,a:.1},aR:{f:.20,e:1.5,a:.05},lL:{f:.55,k:.35,p:-.15},lR:{f:-.35,k:1.35,p:.5},air:.0},.17,0),
  K({rt:[.10,0,0],sp:[.03,-.12,0],hd:[-.08,.08,0],aR:{f:-.75,e:1.45,a:.1},aL:{f:.60,e:1.65,a:.05},lR:{f:.95,k:1.25,p:-.05},lL:{f:-.45,k:.28,p:.45},air:.035},.17,0),
  K({rt:[.10,0,0],sp:[.03,-.02,0],hd:[-.08,0,0],aR:{f:-.35,e:1.5,a:.1},aL:{f:.20,e:1.5,a:.05},lR:{f:.55,k:.35,p:-.15},lL:{f:-.35,k:1.35,p:.5},air:.0},.17,0)]},
 caminar:{rot:1.2,cyc:1,keys:[
  K({sp:[.02,.07,0],aL:{f:-.38,e:.15},aR:{f:.35,e:.35},lL:{f:.42,k:.05,p:-.25},lR:{f:-.38,k:.25,p:.35}},.30,0),K({aL:{f:-.05,e:.2},aR:{f:.05,e:.25},lL:{f:.05,k:.08,p:-.0},lR:{f:.18,k:.85,p:.1}},.30,0),
  K({sp:[.02,-.07,0],aR:{f:-.38,e:.15},aL:{f:.35,e:.35},lR:{f:.42,k:.05,p:-.25},lL:{f:-.38,k:.25,p:.35}},.30,0),K({aR:{f:-.05,e:.2},aL:{f:.05,e:.25},lR:{f:.05,k:.08,p:-.0},lL:{f:.18,k:.85,p:.1}},.30,0)]},
 saltar:{rot:.85,keys:[K({l:{a:.05}},.5,.2),K({rt:[.55,0,0],sp:[.1,0,0],hd:[-.35,0,0],a:{f:-.6,e:.3},l:{f:1.45,k:1.55,p:-.45,a:.08}},.55,.05),K({a:{f:2.75,e:.15,a:.15},l:{p:.75,k:.05},air:.34},.42,.04),K({rt:[.45,0,0],sp:[.1,0,0],hd:[-.3,0,0],a:{f:.9,e:.3},l:{f:1.15,k:1.25,p:-.37,a:.08}},.36,.2)]},
 comba:{rot:.7,props:['comba'],gr:1,cyc:1,keys:[K({a:{a:.42,e:.85,f:-.05,t:-.5},l:{p:.6,k:.12,f:.06},air:.085},.25,0),K({a:{a:.42,e:.85,f:-.05,t:-.5},l:{p:.18,k:.32,f:.16},air:0},.25,0)]},
 burpee:{codo:1,rot:1.15,H:{m:'suelo',x:.25,z:0},keys:[K({h0:1},.35,.15),K({rt:[1.15,0,0],sp:[.35,0,0],hd:[-.3,0,0],a:{f:1.55,e:.1},l:{f:2.45,k:2.25,p:-.1,a:.10},ry:.45,hz:.02},.6,.05),K({...PLK,sh:.475,hz:0,step:1},.5,.15),K({...PLK,sh:.165,a:FLO,hz:0},.5,.05),K({...PLK,sh:.475,hz:0},.45,.05),K({rt:[1.15,0,0],sp:[.35,0,0],hd:[-.3,0,0],a:{f:1.55,e:.1},l:{f:2.45,k:2.25,p:-.1,a:.10},ry:.45,step:1},.5,.05),K({a:{f:2.95,e:.1,a:.15},l:{p:.75},air:.26,h0:1},.6,.04),K({h0:1,rt:[.2,0,0],l:{f:.5,k:.6,p:-.3}},.32,.05)]},
 nadar:{rot:1.05,F:0,cyc:1,dyn:0,props:['agua:.50'],keys:[K({rt:pr(-.07),ry:.50,sp:[-.08,.25,0],hd:[-.15,.1,0],aL:{f:3.0,e:.1,a:.1},aR:{f:.3,e:.3,a:.15},lL:{f:.16,k:.1,p:.7},lR:{f:-.16,k:.08,p:.7}},.55,0),K({rt:pr(-.07),ry:.50,sp:[-.08,0,0],hd:[-.15,0,0],aL:{f:1.7,e:.6,a:.1},aR:{f:-1.1,e:1.4,a:.6},lL:{f:-.16,k:.08,p:.7},lR:{f:.16,k:.1,p:.7}},.55,0),K({rt:pr(-.07),ry:.50,sp:[-.08,-.25,0],hd:[-.15,-.1,0],aR:{f:3.0,e:.1,a:.1},aL:{f:.3,e:.3,a:.15},lR:{f:-.16,k:.08,p:.7},lL:{f:.16,k:.1,p:.7}},.55,0),K({rt:pr(-.07),ry:.50,sp:[-.08,0,0],hd:[-.15,0,0],aR:{f:1.7,e:.6,a:.1},aL:{f:-1.1,e:1.4,a:.6},lR:{f:.16,k:.1,p:.7},lL:{f:-.16,k:.08,p:.7}},.55,0)]},
 voltereta:{rot:1.2,dyn:1,props:['esterilla'],keys:[K({a:{f:2.9,e:.05}},.6,.3),K({rt:[1.0,0,0],sp:[.7,0,0],hd:[.7,0,0],a:{f:1.6,e:.3},l:{f:2.2,k:2.0,p:-.2}},.65,0),K({rt:[2.6,0,0],sp:[1.1,0,0],hd:[1.0,0,0],a:{f:1.8,e:.9},l:{f:2.1,k:1.9,p:.4}},.5,0),K({rt:[4.4,0,0],sp:[1.1,0,0],hd:[.8,0,0],a:{f:1.5,e:.6},l:{f:2.3,k:2.35,p:.3}},.5,0),K({rt:[5.95,0,0],sp:[.7,0,0],hd:[.2,0,0],a:{f:1.7,e:.1},l:{f:2.0,k:2.35,p:-.3}},.5,.05)]},
 rueda:{rot:.08,dyn:1,keys:[K({a:{a:2.85,e:.03},lL:{a:.1},lR:{a:.35,p:.4}},.8,.4),K({rt:[0,0,-1.85],a:{a:2.85,e:.03},l:{a:.95,p:.6}},.75,0),K({rt:[0,0,-3.0],a:{a:2.85,e:.03},l:{a:1.1,p:.6}},.65,0),K({rt:[0,0,-4.45],a:{a:2.85,e:.03},l:{a:.95,p:.6}},.65,0)]},
 estirar:{rot:.5,keys:[K({},1.2,.2),K({sp:[0,0,.38],hd:[0,0,.1],aL:{a:2.85,e:.25},aR:{a:.25,e:.2}},1.4,1),K({},1.2,.2),K({sp:[0,0,-.38],hd:[0,0,-.1],aR:{a:2.85,e:.25},aL:{a:.25,e:.2}},1.4,1)]},
 respirar:{rot:.5,F:0,keys:[K({sp:[.06,0,0],a:{f:.42,e:.55,a:.35,r:1.2},lL:{f:1.50,a:.72,k:2.42,t:0,r:1.28,p:.3},lR:{f:1.52,a:.72,k:2.12,t:0,r:1.20,p:.3}},2.2,.5),K({sp:[-.06,0,0],hd:[-.06,0,0],a:{f:.42,e:.55,a:.40,r:1.2},lL:{f:1.50,a:.72,k:2.42,t:0,r:1.28,p:.3},lR:{f:1.52,a:.72,k:2.12,t:0,r:1.20,p:.3}},2.2,.8)]}
};
/* ---------- variantes: parten de una demo base y cambian agarre, ritmo o aparatos ---------- */
const VAR=(b,o,f)=>{const d=JSON.parse(JSON.stringify(DEMOS[b]));if(f)d.keys.forEach((k,i)=>f(k[0],i,k));return Object.assign(d,o)};
const TR=(b,t,o)=>{const d=VAR(b,o);d.keys.forEach((k,i)=>{if(t[i]){k[1]=t[i][0];if(t[i][1]!=null)k[2]=t[i][1]}});return d};
/* la misma pose para el otro lado */
const ESP=p=>{const o={...p};for(const k of['a','l'])if(p[k+'L']||p[k+'R']){o[k+'L']=p[k+'R'];o[k+'R']=p[k+'L'];if(!o[k+'L'])delete o[k+'L'];if(!o[k+'R'])delete o[k+'R']}for(const k of['rt','sp','hd'])if(p[k])o[k]=[p[k][0],-p[k][1],-p[k][2],...(p[k][3]?[-p[k][3]]:[])];if(p.solo)o.solo=p.solo==='L'?'R':'L';if(p.F1)o.F1=p.F1==='L'?'R':'L';if(p.dx)o.dx=-p.dx;return o};
const PLA={...PLK,sh:.475},HS={hd:[-.4,0,0]},HA={f:3.12,a:.16,e:.03};
Object.assign(DEMOS,{
 /* empujes */
 escapularPared:{...DEMOS.flexionPared,keys:[K({rt:[.24,0,0],hd:[-.1,0,0],ep:.22,a:{f:1.4,a:.12,e:.03},l:{p:-.24,t:.05},sup:'f'},1.2,.5),K({rt:[.30,0,0],sp:[-.10,0,0],hd:[-.1,0,0],ep:-.35,a:{f:1.4,a:.12,e:.03},l:{p:-.30,t:.05},sup:'f'},1.2,.6)]},
 flexionDiamante:VAR('flexion',{H:{m:'suelo',x:.06,z:-.0,yaw:.75}}),
 flexionDiamanteRodillas:VAR('flexionRodillas',{H:{m:'suelo',x:.06,z:-.0,yaw:.75}}),
 flexionDiamanteInclinada:VAR('flexionInclinada',{H:{m:'suelo',x:.06,z:-.02,h:.42,yaw:.75}}),
 flexionLenta:TR('flexion',[[1.0,.3],[4,.15]]),flexionPausa:TR('flexion',[[1.0,.2],[1.4,1.6]]),
 flexionPegada:VAR('flexion',{codo:0,H:{m:'suelo',x:.19,z:-.03}},p=>{for(const a of[p.aL,p.aR])if(a.a>.3)Object.assign(a,{a:.08,f:.6})}),
 flexionArquera:{codo:1,rot:.35,H:{m:'suelo',x:.46,z:-.01},keys:[K({...PLA,sh:.43},1,.2),K({...PLA,sh:.19,dx:.20},1.4,.2),K({...PLA,sh:.43},1,.2),K({...PLA,sh:.19,dx:-.20},1.4,.2)]},
 flexionUna:{codo:0,rot:1.0,H:{m:'suelo',x:.10,z:-.01,solo:'R'},keys:[K({...PLA,l:{a:.30,p:-.02},aL:{f:-.55,a:.25,e:1.75,o:-.6}},1.1,.25),K({...PLA,sh:.20,l:{a:.30,p:-.02},aR:{f:.5,a:.2,e:1.6},aL:{f:-.55,a:.25,e:1.75,o:-.6}},1.6,.15)]},
 flexionUnaInclinada:{codo:0,rot:1.0,props:['caja:.42,.09'],H:{m:'suelo',x:.10,z:-.02,h:.42,solo:'R'},keys:[K({...PLK,rt:pr(-.5),sh:.89,l:{a:.28,p:-.02},aL:{f:-.55,a:.25,e:1.75,o:-.6}},1.1,.25),K({...PLK,rt:pr(-.6),sh:.62,l:{a:.28,p:-.02},aR:{f:.5,a:.2,e:1.6},aL:{f:-.55,a:.25,e:1.75,o:-.6}},1.6,.15)]},
 flexionBalon:{codo:1,rot:.8,H:{m:'suelo',x:.265,z:-.01,hs:{L:.2}},props:['obj:mano.L,bola,.10,0,-.105,0'],keys:[K({...PLA,sh:.53,dx:-.03},1.1,.2),K({...PLA,sh:.27,dx:-.05,a:FLO},1.4,.15)]},
 planchaBrazo:{codo:1,rot:1.1,H:{m:'suelo',x:.20,z:-.01},keys:[K({...PLA,l:{a:.14,p:-.02}},.8,.3),K({...PLA,l:{a:.14,p:-.02},solo:'R',aL:{f:2.95,a:.15,e:.05}},.9,.9),K({...PLA,l:{a:.14,p:-.02}},.8,.3),K({...PLA,l:{a:.14,p:-.02},solo:'L',aR:{f:2.95,a:.15,e:.05}},.9,.9)]},
 planchaHombro:{codo:1,rot:.75,H:{m:'suelo',x:.20,z:-.01},keys:[K({...PLA,l:{a:.16,p:-.02}},.5,.1),K({...PLA,l:{a:.16,p:-.02},solo:'R',ph:['L>upperarm01.R'],aL:{f:1.35,a:-.35,e:2.25}},.6,.25),K({...PLA,l:{a:.16,p:-.02}},.5,.1),K({...PLA,l:{a:.16,p:-.02},solo:'L',ph:['R>upperarm01.L'],aR:{f:1.35,a:-.35,e:2.25}},.6,.25)]},
 planchaEscapular:{codo:1,rot:1.2,H:{m:'suelo',x:.22,z:-.01},keys:[K({...PLA,ep:-.45,sh:.44},1.2,.4),K({...PLA,sp:[.10,0,0],ep:.4,sh:.49},1.2,.7)]},
 planchaRodilla:{codo:1,rot:1.2,H:{m:'suelo',x:.22,z:-.01},keys:[K(PLA,.7,.1),K({...PLA,sp:[.35,0,0],F1:'R',lL:{f:1.95,k:2.1,a:.22,p:.4}},.8,.5),K(PLA,.7,.1),K({...PLA,sp:[.35,0,0],F1:'L',lR:{f:1.95,k:2.1,a:.22,p:.4}},.8,.5)]},
 planchaSalto:{codo:1,rot:.7,H:{m:'suelo',x:.22,z:-.01},keys:[K({...PLA,l:{a:.03,p:-.02}},.38,.08),K({...PLA,l:{a:.38,p:-.02}},.38,.08)]},
 fondosBancoDoblado:VAR('fondosBanco',{},(p,i)=>{for(const l of[p.lL,p.lR]){l.f=i?1.95:1.5;l.k=i?1.95:1.4;l.p=0}p.fp={L:[.10,.075,.70],R:[-.10,.075,.70]};p.fq={L:[0,.1,0],R:[0,-.1,0]}}),
 fondosBarra:{props:['barra'],H:{m:'barra',h:1.25,x:.24},rot:1.0,F:0,keys:[K({rt:[.12,0,0],hd:[.05,0,0],a:{a:.15,f:.32,e:.03},l:{f:-.10,p:.6}},1.1,.3),K({rt:[.55,0,0],hd:[-.2,0,0],a:{a:.2,f:-.75,e:1.95},l:{f:.25,p:.6}},1.3,.2)]},
 soporteParalelas:{props:['paralelas'],H:{m:'paral',h:1.12,x:.25},rot:1.0,keys:[K({hd:[.05,0,0],es:-.12,a:{a:.1,f:.0,e:.03},l:{f:.06,p:.6}},1.6,1),K({hd:[.05,0,0],es:-.16,a:{a:.1,f:.0,e:.03},l:{f:.09,p:.6}},1.6,.6)]},
 fondosLentos:TR('fondos',[[1.0,.4],[4,.2]]),fondosPausa:TR('fondos',[[1.1,.2],[1.3,1.6]]),
 fondosLastrados:VAR('fondos',{props:['paralelas','obj:muslos,disco,.13,0,-.16,.16','ban:root|muslos|muslos!']}),
 /* tirones */
 colgadoActivo:{F:0,props:['barra'],H:{m:'barra',h:2.22,x:.25},rot:2.7,keys:[K({es:.18,a:{a:.2,f:3.0,e:.03},l:PT},1.2,.5),K({es:-.38,sp:[-.08,0,0],a:{a:.2,f:2.95,e:.03},l:PT},1.2,.9)]},
 colgadoLastrado:VAR('colgado',{props:['barra','obj:muslos,disco,.13,0,-.10,.15','ban:root|muslos!']}),
 dominadaLastrada:VAR('dominada',{rot:.6,props:['barra','obj:muslos,disco,.13,0,-.10,.17','ban:root|muslos!']}),
 dominadaLenta:TR('dominada',[[4.2,.3],[1.0,.6]]),mantenerBarbilla:TR('dominada',[[1.4,.2],[1.2,3]]),
 dominadaBanda:VAR('dominada',{rot:.8,props:['barra','ban:0_2.2_0|pies']},p=>{for(const l of[p.lL,p.lR]){l.k=.25;l.p=.1}}),
 dominadaAncha:VAR('dominada',{H:{m:'barra',h:2.22,x:.44}},(p,i)=>{for(const a of[p.aL,p.aR])if(i){a.a=.95;a.f=.25;a.e=1.75}else a.a=.55}),
 dominadaExplosiva:{F:0,props:['barra'],H:{m:'barra',h:2.22,x:.29},rot:2.4,keys:[K({hd:[-.15,0,0],a:{a:.25,f:3.0,e:.05},l:{f:.1,k:.2,p:.6}},1.2,.35),K({rt:[-.28,0,0],hd:[-.05,0,0],sp:[-.12,0,0],a:{a:.55,f:-.25,e:1.95},l:{f:.35,k:.3,p:.6}},.55,.2)]},
 muscleup:{F:0,props:['barra'],H:{m:'barra',h:2.0,x:.27},rot:1.15,keys:[K({hd:[-.15,0,0],a:{a:.25,f:3.0,e:.05},l:{f:.15,p:.6}},1.4,.3),K({rt:[-.32,0,0],sp:[-.1,0,0],a:{a:.5,f:.10,e:2.1},l:{f:.5,k:.3,p:.6}},.65,0),K({rt:[.60,0,0],hd:[-.2,0,0],a:{a:.3,f:-.80,e:2.0},l:{f:.45,k:.2,p:.6}},.5,.05),K({rt:[.12,0,0],a:{a:.15,f:.32,e:.03},l:{f:-.05,p:.6}},.8,.6),K({rt:[.60,0,0],hd:[-.2,0,0],a:{a:.3,f:-.80,e:2.0},l:{f:.45,k:.2,p:.6}},.9,0),K({rt:[-.32,0,0],sp:[-.1,0,0],a:{a:.5,f:.10,e:2.1},l:{f:.5,k:.3,p:.6}},.7,0)]},
 muscleupLento:null,muscleupBanda:null,
 remoInvertidoPies:{props:['barra','sop:talones,0,.5,.34,0,-.02'],H:{m:'barra',h:.98,x:.29},rot:1.25,F:0,keys:[K({fp:{L:'k',R:'k'},rt:su(.06),a:{f:1.55,a:.2,e:.03},l:{p:-.05}},1.1,.2),K({fp:{L:1,R:1},dz:.16,rt:su(.30),a:{f:.0,a:.55,e:1.85},l:{p:-.05}},1.1,.35)]},
 remoMancuerna:{props:['mancuernas:R','banco:.45,.10,1.15,0,.13'],gr:1,rot:-1.0,keys:[K({rt:[1.30,0,0],sp:[-.05,0,0],hd:[-.35,0,0],ry:.92,F1:'R',aL:{f:1.35,a:.08,e:.1},hp:{L:[.16,.50,.46]},hg:.1,hq:1,aR:{f:1.30,a:.05,e:.05},lL:{f:1.35,k:1.62,p:.55,a:.02},lR:{f:1.22,k:.25,p:-.33,a:.10}},1.1,.25),K({rt:[1.30,0,0],sp:[-.05,.10,0],hd:[-.35,0,0],ry:.92,F1:'R',aL:{f:1.35,a:.08,e:.1},hp:{L:1},hg:.1,hq:1,aR:{f:-.35,a:.12,e:1.55},lL:{f:1.35,k:1.62,p:.55,a:.02},lR:{f:1.22,k:.25,p:-.33,a:.10}},1,.4)]},
 remoBarra:{props:['barraM'],H:{m:'barraM',x:.29},rot:.95,disc:.17,keys:[K({rt:[.98,0,0],hd:[-.4,0,0],a:{a:.08,f:1.0,e:.04},l:{f:1.38,k:.62,p:-.22,a:.05}},1.1,.25),K({rt:[.98,0,0],sp:[-.06,0,0],hd:[-.4,0,0],ep:-.2,a:{a:.35,f:-.30,e:1.72},l:{f:1.38,k:.62,p:-.22,a:.05}},1.0,.4)]},
 remoBarraPausa:null,
 remoBanda:{props:['ban:mano.L|pies|mano.R','esterilla'],gr:1,rot:1.15,F:0,keys:[K({rt:[.10,0,0],a:{f:1.35,a:.06,e:.08},l:{f:1.62,k:.12,p:-.05,t:.05}},1.1,.3),K({rt:[-.06,0,0],sp:[-.05,0,0],ep:-.25,a:{f:-.45,a:.15,e:1.75},l:{f:1.50,k:.12,p:-.05,t:.05}},1.0,.5)]},
 facePull:{props:['ban:mano.L|0_1.55_1.05|mano.R','postez:0,1.07'],gr:1,rot:.85,keys:[K({a:{f:1.55,a:.12,e:.08},sp:[-.02,0,0]},1.1,.3),K({sp:[-.06,0,0],ep:-.25,a:{a:1.45,f:-.05,e:1.95,o:.75}},1.0,.6)]},
 /* brazos y hombros con peso */
 triceps:{props:['mancuernas'],gr:1,rot:.95,keys:[K({sp:[-.04,0,0],a:{f:2.85,a:.05,e:2.15}},1.1,.25),K({sp:[-.04,0,0],a:{f:3.0,a:.08,e:.08}},1.0,.35)]},
 tricepsBanda:{props:['ban:mano.L|0_2.0_.42|mano.R','postez:0,.45'],gr:1,rot:1.05,keys:[K({rt:[.12,0,0],a:{f:.10,a:.06,e:2.05},l:{f:.10}},1.0,.2),K({rt:[.12,0,0],a:{f:.05,a:.06,e:.08},l:{f:.10}},1.0,.45)]},
 curlBanda:VAR('curl',{props:['ban:mano.L|ball.L','ban:mano.R|ball.R']}),
 pressMancuernas:{props:['banco:.42,-.18,1.15','mancuernas'],gr:1,bh:.42,sup:'p',rot:1.0,keys:[K({rt:su(),ff:1,a:{f:1.5,a:.06,e:.05,r:1.5},l:{f:-.30,k:1.45,p:-.18,a:.32,t:.3}},1.1,.25),K({rt:su(),ff:1,a:{f:.30,a:.95,e:1.68,r:1.5},l:{f:-.30,k:1.45,p:-.18,a:.32,t:.3}},1.4,.2)]},
 pressInclinado:{props:['respaldo:.42,-.02,.80,.62','mancuernas'],gr:1,rot:1.0,keys:[K({rt:[-.95,0,0],ry:.53,fp:{L:[.20,.075,.44],R:[-.20,.075,.44]},fq:{L:[0,.3,0],R:[0,-.3,0]},a:{f:2.05,a:.08,e:.05,r:1.5},l:{f:.72,k:1.65,p:-.02,a:.30,t:.3}},1.1,.25),K({rt:[-.95,0,0],ry:.53,fp:{L:[.20,.075,.44],R:[-.20,.075,.44]},fq:{L:[0,.3,0],R:[0,-.3,0]},a:{f:.65,a:.85,e:1.85,r:1.5},l:{f:.72,k:1.65,p:-.02,a:.30,t:.3}},1.4,.2)]},
 pressCerrado:VAR('pressBanca',{H:{m:'barraM',x:.17}},(p,i)=>{if(i)for(const a of[p.aL,p.aR])a.a=.25}),
 pressPausa:TR('pressBanca',[[1.0,.2],[1.4,1.5]]),
 pressHombros:{props:['mancuernas'],gr:1,rot:.5,keys:[K({sp:[-.04,0,0],a:{a:1.05,f:.25,e:2.25,o:1.1,r:.3}},1.1,.25),K({sp:[-.04,0,0],a:{a:2.90,f:.10,e:.08,r:1.4}},1.1,.35)]},
 pushPress:{props:['barraM'],disc:.17,H:{m:'barraM',x:.27},rot:.75,keys:[K({l:{a:.08},sp:[-.05,0,0],bdy:-.06,a:{a:.25,f:.75,e:2.35}},1.0,.25),K({l:{a:.08,f:.42,k:.75,p:-.33},rt:[.0,0,0],sp:[-.03,0,0],bdy:-.06,a:{a:.25,f:.75,e:2.35}},.5,.02),K({l:{a:.08,p:.3},hd:[.08,0,0],a:{a:.2,f:3.05,e:.05}},.45,.1),K({l:{a:.08},hd:[.08,0,0],a:{a:.2,f:3.05,e:.05}},.3,.4)]},
});
DEMOS.muscleupLento=TR('muscleup',[[.8],[.8],[.8],[.9,.6],[2.4],[2.4]]);DEMOS.muscleupBanda={...DEMOS.muscleup,props:['barra','ban:0_1.98_0|pies']};
DEMOS.remoBarraPausa=TR('remoBarra',[[1.1,.2],[1.0,1.5]]);
const SQ={rt:[.62,0,0],sp:[.10,0,0],hd:[-.45,0,0],l:{f:2.25,k:2.15,p:-.53,a:.26,t:.32}},SQ0={l:{a:.10,t:.3}};
const QU={rt:[1.30,0,0],hd:[-.2,0,0],a:{f:1.35,a:.08,e:.05},l:{f:1.30,k:1.57,p:.5,a:.06}};
Object.assign(DEMOS,{
 /* pierna */
 sentadillaPausa:TR('sentadilla',[[1.0,.2],[1.6,2.2]]),
 sentadillaApoyo:{props:['postez:0,.62'],rot:1.0,keys:[K({...SQ0,a:{f:1.2,e:.4,a:.0},hp:{L:[.035,1.02,.60],R:[-.035,.94,.60]}},1,.3),K({...SQ,rt:[.40,0,0],a:{f:1.6,e:.1,a:.0},hp:{L:1,R:1}},1.5,.5)]},
 sentadillaFrontal:{props:['barraM'],H:{m:'barraM',x:.20},rot:.85,keys:[K({...SQ0,bdy:-.10,bdz:-.03,a:{f:1.04,e:2.52,a:.12,w:-.9}},1.2,.3),K({...SQ,bdy:-.10,bdz:-.03,rt:[.42,0,0],hd:[-.3,0,0],a:{f:1.04,e:2.52,a:.12,w:-.9}},1.4,.3)]},
 sentadillaBarraPausa:TR('sentadillaBarra',[[1.2,.2],[1.5,2]]),
 cuclillasGiro:{rot:.75,keys:[K({...SQ,a:{f:1.0,a:.35,e:.6}},1.2,.3),K({...SQ,sp:[.0,.75,.05],hd:[-.2,.4,0],aL:{a:1.75,f:.2,e:.08},aR:{f:1.35,a:.15,e:.1}},1.3,.9),K({...SQ,a:{f:1.0,a:.35,e:.6}},1.1,.2),K({...SQ,sp:[.0,-.75,-.05],hd:[-.2,-.4,0],aR:{a:1.75,f:.2,e:.08},aL:{f:1.35,a:.15,e:.1}},1.3,.9)]},
 bulgara:{props:['sop:0_.46_-.72,0,.9,.32,0,0,0,neg'],sup:'f',rot:1.1,keys:[K({rt:[.10,0,0],a:{a:.3,e:1.7,f:.1},F1:'L',lL:{f:.18,k:.12,p:-.04},lR:{f:-.42,k:1.05,p:.9},fp:{R:[-.09,.53,-.66]},fq:{R:[1.9,0,0]}},1.1,.25),K({rt:[.30,0,0],hd:[-.2,0,0],a:{a:.3,e:1.7,f:.1},F1:'L',lL:{f:1.62,k:1.62,p:-.30},lR:{f:.10,k:1.75,p:.9},fp:{R:1},fq:{R:[1.75,0,0]},},1.4,.25)]},
 bulgaraPeso:null,
 zancadaAtras:{rot:1.15,keys:[K({a:{a:.3,e:1.6,f:-.1},F1:'L'},.9,.2),K({a:{a:.3,e:1.6,f:-.1},F1:'L',sp:[.03,0,0],lL:{f:1.50,k:1.52,p:-.02},lR:{f:-.10,k:1.45,p:.25},sup:'f'},1.2,.3)]},
 cosaco:{rot:.35,sup:'f',keys:[K({rt:[.42,0,0],hd:[-.35,0,0],a:{f:1.45,a:.0,e:.9},lL:{f:1.95,a:.75,k:2.25,p:-.45,t:.45},lR:{f:.42,a:1.13,p:-.0,t:0},F1:'L',rx:.30},1.5,.5),K({rt:[.25,0,0],a:{f:1.45,a:.0,e:.9},l:{f:.62,a:.62,k:.62,p:-.2,t:.3},rx:0},.9,0),K({rt:[.42,0,0],hd:[-.35,0,0],a:{f:1.45,a:.0,e:.9},lR:{f:1.95,a:.75,k:2.25,p:-.45,t:.45},lL:{f:.42,a:1.13,p:-.0,t:0},F1:'R',rx:-.30},1.1,.5),K({rt:[.25,0,0],a:{f:1.45,a:.0,e:.9},l:{f:.62,a:.62,k:.62,p:-.2,t:.3},rx:0},.9,0)]},
 copenhague:{props:['sop:lowerleg01.L,1,.62,.34,.18,-.05,0,neg'],rot:.12,F:0,gr:.6,keys:[K({rt:[0,0,1.18],aL:{a:.1,e:.6,f:.2},aR:{a:1.30,e:1.57,f:0,t:0},lL:{a:.34,p:.2,t:0},lR:{a:-.05,p:.1,t:0},hd:[0,0,-.1]},1.3,.4),K({rt:[0,0,1.50],aL:{a:.1,e:.6,f:.2},aR:{a:1.62,e:1.57,f:0,t:0},lL:{a:.06,p:.2,t:0},lR:{a:.02,p:.1,t:0},hd:[0,0,-.1]},1.3,1.1)]},
 pistolBanco:{props:['sop:root,1,.9,.34,0,-.085,-.06,neg'],rot:1.05,keys:[K({a:{f:1.45,e:.1,a:.05},lR:{f:.45,p:.3,t:.05},F1:'L'},1.2,.3),K({rt:[.55,0,0],sp:[.15,0,0],hd:[-.4,0,0],a:{f:1.95,e:.05,a:.05},lL:{f:1.95,k:1.68,p:-.27,a:.05},lR:{f:1.85,k:.05,p:.2},F1:'L'},1.6,.35)]},
 pistolApoyo:VAR('pistol',{props:['postez:.34,.50']},(p,i)=>{p.hp={L:i?1:[.34,.98,.48]}}),
 pistolLento:TR('pistol',[[1.1,.4],[4.2,.2]]),
 sillaUna:VAR('silla',{},p=>{p.lR.f=1.5;p.lR.k=.12;p.lR.p=.1;p.F1='L'}),
 sillaPeso:VAR('silla',{props:['pared:esp','obj:muslos,disco,.16,0,.12,.03,h']},p=>{for(const a of[p.aL,p.aR]){a.f=.75;a.e=.55;a.a=.05}}),
 saltoCaja:{props:['caja0:.40,.62'],F:0,rot:1.1,keys:[K({l:{a:.05},bh:0,rz:0},.8,.3),K({rt:[.55,0,0],sp:[.1,0,0],hd:[-.35,0,0],a:{f:-.6,e:.3},l:{f:1.45,k:1.55,p:-.45,a:.08},bh:0,rz:-.08},.6,.05),K({rt:[.20,0,0],a:{f:2.1,e:.3,a:.15},l:{f:1.35,k:1.6,p:.3},bh:.52,rz:.34},.38,0),K({rt:[.62,0,0],sp:[.1,0,0],hd:[-.4,0,0],a:{f:1.2,e:.3},l:{f:1.75,k:1.75,p:-.55,a:.1},bh:.40,rz:.48},.30,.15),K({bh:.40,rz:.62},.7,.7)]},
 saltoRodillas:{rot:.95,keys:[K({l:{a:.05}},.6,.2),K({rt:[.55,0,0],sp:[.1,0,0],hd:[-.35,0,0],a:{f:-.6,e:.3},l:{f:1.45,k:1.55,p:-.45,a:.08}},.55,.04),K({sp:[.25,0,0],a:{f:1.1,e:.7,a:.15},l:{f:2.15,k:2.2,p:.5,a:.08},air:.42},.40,.08),K({rt:[.45,0,0],sp:[.1,0,0],hd:[-.3,0,0],a:{f:.9,e:.3},l:{f:1.15,k:1.25,p:-.37,a:.08}},.36,.25)]},
 saltoGiro:{rot:.6,dyn:1,F:0,keys:[K({l:{a:.05}},.6,.25),K({rt:[.50,0,0],a:{f:-.6,e:.3},l:{f:1.35,k:1.45,p:-.40,a:.08}},.55,.04),K({rt:[0,0,0,1.0],a:{f:2.8,e:.15},l:{p:.75},air:.30},.38,0),K({rt:[.42,0,0,1.571],a:{f:.8,e:.3},l:{f:1.1,k:1.2,p:-.50,a:.08}},.34,.2),K({rt:[0,0,0,1.571]},.5,.6),K({rt:[0,0,0,.8]},.4,0)]},
 rodillaPared:{props:['muro:z,.60'],rot:1.9,keys:[K({rt:[.12,0,0],a:{f:1.35,a:.1,e:.35},lL:{f:.75,k:.75,p:-.02},lR:{f:-.50,k:.10,p:-.30},hp:{L:[.16,1.12,.57],R:[-.16,1.12,.57]},hg:.03,hw:'z'},1.2,.3),K({rt:[.16,0,0],a:{f:1.3,a:.1,e:.7},lL:{f:.98,k:1.42,p:-.44},lR:{f:-.42,k:.42,p:.30},hp:{L:1,R:1},hg:.03,hw:'z'},1.3,.9)]},
 gemelosPared:{props:['muro:z,.64'],rot:1.9,keys:[K({rt:[.20,0,0],a:{f:1.4,a:.08,e:.5},lL:{f:.75,k:.85,p:-.10},lR:{f:-.28,k:.35,p:-.05},hp:{L:[.16,1.15,.61],R:[-.16,1.15,.61]},hg:.03,hw:'z'},1.2,.3),K({rt:[.30,0,0],a:{f:1.4,a:.08,e:.7},lL:{f:.95,k:1.05,p:-.20},lR:{f:-.36,k:.02,p:-.34},hp:{L:1,R:1},hg:.03,hw:'z'},1.4,1.6)]},
 talonesUna:{rot:1.9,props:['muro:z,.46'],keys:[K({hp:{L:[.17,1.12,.43],R:[-.17,1.12,.43]},hg:.03,hw:'z',a:{f:1.2,e:.8},lL:{t:.05},lR:{f:.1,k:1.2,p:.5},F1:'L'},.9,.25),K({hp:{L:1,R:1},hg:.03,hw:'z',a:{f:1.2,e:.8},lL:{p:.62,t:.05},lR:{f:.1,k:1.2,p:.5},F1:'L'},1.2,.7)]},
 releveUna:{rot:1.1,keys:[K({a:{a:.95,f:.4,e:.35},lR:{f:-.05,k:1.0,a:.12,p:.7}},1.0,.25),K({a:{a:1.25,f:.4,e:.3},lL:{p:.66,t:.05},lR:{f:-.05,k:1.0,a:.12,p:.7}},1.3,1.0)]},
 /* invertidas */
 pinoFrente:{rot:1.2,sup:'h',H:{m:'suelo',x:.2},F:0,props:['pared:pecho'],keys:[K({rt:[3.02,0,0],...HS,a:HA,l:PT},1.6,.9),K({rt:[3.02,0,0],...HS,es:.12,a:HA,l:PT},1.6,.5)]},
 pinoSeparar:VAR('pinoPared',{},(p,i)=>{if(i){p.rt=[3.17,0,0];p.lL.f=.30;p.lR.f=-.02}}),
 pinoPatada:{rot:1.15,H:{m:'suelo',x:.2},keys:[K({rt:[.35,0,0],a:{f:2.75,a:.12,e:.05},lL:{f:.95,k:.55,p:-.0},lR:{f:-.45,p:.45},h0:1,sup:'f'},1.0,.3),K({rt:[2.05,0,0],hd:[-.2,0,0],a:{f:2.55,a:.16,e:.03},lL:{f:1.35,k:.45,p:.1},lR:{f:-.45,...PT},F1:'L',sh:.475,hstep:1},.9,.05),K({rt:[2.85,0,0],...HS,a:HA,lL:{f:.75,k:.3,...PT,k:.3},lR:{f:-.55,...PT},sup:'h',F:0},.7,0),K({rt:[3.14,0,0],...HS,a:HA,l:PT,sup:'h',F:0},.7,1.4),K({rt:[2.05,0,0],hd:[-.2,0,0],a:{f:2.55,a:.16,e:.03},lL:{f:1.35,k:.45,p:.1},lR:{f:-.45,...PT},F1:'L',sh:.475},1.1,.05)]},
 pinoEscapular:VAR('pinoPared',{},(p,i)=>{p.es=i?.32:-.30}),
 pinoHombro:VAR('pino',{rot:.55,keys:[K({rt:[3.14,0,0],...HS,a:HA,l:{...PT,a:.16}},.7,.35),K({rt:[3.14,0,.07],...HS,a:HA,l:{...PT,a:.16},solo:'R',aL:{f:2.2,a:.0,e:2.35}},.6,.3),K({rt:[3.14,0,0],...HS,a:HA,l:{...PT,a:.16}},.6,.35),K({rt:[3.14,0,-.07],...HS,a:HA,l:{...PT,a:.16},solo:'L',aR:{f:2.2,a:.0,e:2.35}},.6,.3)]}),
 pinoCaminar:VAR('pino',{rot:.8,keys:[K({rt:[3.18,0,.05],...HS,a:HA,lL:{...PT,f:.12},lR:{...PT,f:-.10},solo:'R',aL:{f:2.95,a:.2,e:.55}},.5,.04),K({rt:[3.18,0,-.05],...HS,a:HA,lL:{...PT,f:-.10},lR:{...PT,f:.12},solo:'L',aR:{f:2.95,a:.2,e:.55}},.5,.04)]}),
 hspuPared:VAR('pinoPared',{rot:1.9,codo:0,keys:[K({rt:[3.20,0,0],sp:[-.05,0,0],...HS,a:HA,l:PT},1.2,.35),K({rt:[3.12,0,0],sp:[-.04,0,0],hd:[-.15,0,0],a:{f:2.10,a:.55,e:1.75},l:PT},1.8,.25)]}),
 hspu:VAR('pino',{rot:1.0,keys:[K({rt:[3.14,0,0],...HS,a:HA,l:PT},1.2,.35),K({rt:[3.05,0,0],sp:[-.05,0,0],hd:[-.15,0,0],a:{f:2.10,a:.55,e:1.75},l:{...PT,f:-.05}},1.8,.25)]}),
 hspuParcial:VAR('pino',{rot:1.0,keys:[K({rt:[3.14,0,0],...HS,a:HA,l:PT},1.1,.35),K({rt:[3.10,0,0],hd:[-.25,0,0],a:{f:2.62,a:.35,e:.95},l:{...PT,f:-.03}},1.4,.2)]}),
 picaElevada:{codo:0,rot:1.2,sup:'h',F:0,H:{m:'suelo',x:.22},props:['sop:pies,0,.5,.34,0,-.02,.02'],keys:[K({fp:{L:'k',R:'k'},rt:[2.72,0,0],hd:[-.1,0,0],a:{f:2.95,a:.18,e:.03},l:{f:1.38,p:.35}},1.1,.3),K({fp:{L:1,R:1},rt:[2.98,0,0],hd:[-.1,0,0],a:{f:2.15,a:.55,e:1.60},l:{f:1.30,p:.45}},1.6,.2)]},
 /* glúteo e isquios */
 puenteGluteoUna:VAR('puenteGluteo',{},(p,i)=>{p.F1='L';p.lR=i?{f:-.02,a:.05,k:.05,p:.3,t:.05}:{f:.75,a:.05,k:.05,p:.3,t:.05}}),
 puenteGluteoPausa:TR('puenteGluteo',[[1,.2],[1.1,2.4]]),
 hipThrust:{props:['sop:0_.42_-.36,0,.95,.34,0,0,-.02,neg','obj:root,barra,.2,0,.0,.125'],F:0,rot:1.05,keys:[K({rt:[-.98,0,0],sp:[.28,0,0],hd:[.35,0,0],ry:.27,rz:-.02,a:{a:.38,f:-.02,e:.35},l:{f:1.38,k:1.95,a:.12},fp:{L:[.13,.075,.42],R:[-.13,.075,.42]},fq:{L:[0,.1,0],R:[0,-.1,0]}},1.1,.25),K({rt:[-1.55,0,0],sp:[.10,0,0],hd:[.40,0,0],ry:.445,rz:.08,a:{a:.38,f:-.02,e:.35},l:{f:.10,k:1.60,a:.12},fp:{L:1,R:1},fq:{L:[0,.1,0],R:[0,-.1,0]}},1.0,.7)]},
 hipThrustPausa:null,
 curlBalon:{props:['esterilla','obj:foot.L,bola,.20,-.09,-.25,-.02'],F:0,rot:1.3,keys:[K({rt:su(-.30),fp:{L:'k',R:'k'},sp:[.05,0,0],hd:[.25,0,0],a:{a:.45,f:-.28,e:.03,r:1.4},l:{f:-.02,k:.03,p:-.1}},1.2,.3),K({rt:su(-.56),fp:{L:[0,0,-.42,1],R:[0,0,-.42,1]},sp:[.08,0,0],hd:[.35,0,0],a:{a:.45,f:-.55,e:.03,r:1.4},l:{f:.42,k:1.25,p:.25}},1.4,.4)]},
 hiperext:{props:['sop:upperleg01.L,1,.40,.26,-.09,-.10,.10,neg'],F:0,rot:1.15,keys:[K({rt:[.80,0,0],sp:[1.05,0,0],ry:.88,a:{f:.75,a:-.12,e:2.2},l:{f:.05,p:-.15}},1.3,.25),K({rt:[.80,0,0],sp:[-.02,0,0],hd:[-.05,0,0],ry:.88,a:{f:.75,a:-.12,e:2.2},l:{f:.05,p:-.15}},1.2,.7)]},
 hiperextInv:{props:['banco:.70,.22,.85'],F:0,rot:1.15,keys:[K({rt:pr(),ry:.80,rz:-.08,hd:[-.1,0,0],a:{f:.8,a:.2,e:1.2},hp:{L:[.17,.66,.42],R:[-.17,.66,.42]},l:{f:1.02,k:.05,p:.3}},1.1,.25),K({rt:pr(),ry:.80,rz:-.08,hd:[-.1,0,0],a:{f:.8,a:.2,e:1.2},hp:{L:1,R:1},l:{f:-.06,p:.5}},1.1,.7)]},
 rumanoUna:{props:['mancuernas'],gr:1,rot:1.1,keys:[K({F1:'L',a:{a:.10,e:.05},lR:{f:-.08,k:.35,p:.4}},1.1,.25),K({rt:[1.30,0,0],hd:[-.35,0,0],F1:'L',a:{a:.06,f:1.30,e:.03},lL:{f:1.42,k:.25,p:-.13},lR:{f:.02,k:.05,p:-.0}},1.5,.3)]},
 abduccionBanda:{props:['ban:foot.L|foot.R','muro:x,.50'],rot:.15,keys:[K({F1:'L',hp:{L:[.47,1.12,.10]},hg:.05,aL:{a:1.0,e:.5},aR:{a:.5,f:-.1,e:1.5}},1,.2),K({F1:'L',hp:{L:1},hg:.05,aL:{a:1.0,e:.5},aR:{a:.5,f:-.1,e:1.5},lR:{a:.62,p:-.05}},1,.6)]},
 nordicoBanda:VAR('nordico',{props:['esterilla','ban:0_1.7_-.75|spine01|spine01!']}),
 /* abdomen */
 piernasTumbado:{rot:1.35,F:0,props:['esterilla'],keys:[K({rt:su(),a:{a:.25,e:.03,f:-.03,r:1.4},l:{f:1.50,...PT}},1.3,.2),K({rt:su(),a:{a:.25,e:.03,f:-.03,r:1.4},l:{f:.14,...PT}},1.9,.2)]},
 rodillasPecho:{rot:1.3,F:0,props:['esterilla'],keys:[K({rt:su(),a:{a:.25,e:.03,f:-.03,r:1.4},l:{f:.25,p:.4}},1.2,.2),K({rt:su(-.25),sp:[.35,0,0],hd:[.2,0,0],a:{a:.25,e:.03,f:-.2,r:1.4},l:{f:2.35,k:2.3,p:.3}},1.2,.5)]},
 rodillasColgado:{F:0,props:['barra'],H:{m:'barra',h:2.22,x:.25},rot:1.05,keys:[K({a:{a:.2,f:3.0,e:.03},l:PT},1.1,.2),K({rt:[-.15,0,0],sp:[.35,0,0],a:{a:.2,f:2.9,e:.03},l:{f:2.05,k:2.1,p:.5}},1.1,.4)]},
 lateralColgado:{F:0,props:['barra'],H:{m:'barra',h:2.22,x:.27},rot:.2,keys:[K({a:{a:.2,f:3.0,e:.03},l:PT},.9,.1),K({rt:[0,0,.55],sp:[0,0,-.30],a:{a:.2,f:3.0,e:.03},l:{...PT,f:.15},lL:{a:.45},lR:{a:-.40}},1.1,.4),K({a:{a:.2,f:3.0,e:.03},l:PT},.9,.1),K({rt:[0,0,-.55],sp:[0,0,.30],a:{a:.2,f:3.0,e:.03},l:{...PT,f:.15},lR:{a:.45},lL:{a:-.40}},1.1,.4)]},
 lsitTuck:{props:['parallettes'],H:{m:'paral',h:.24,x:.23},rot:1.1,F:0,keys:[K({sp:[.25,0,0],hd:[-.15,0,0],a:{a:.08,f:.12,e:.03},l:{f:2.25,k:2.35,p:.1}},1.1,.4),K({rt:[-.1,0,0],sp:[.45,0,0],hd:[-.25,0,0],a:{a:.08,f:.20,e:.03},l:{f:2.52,k:2.52,p:.25}},1.2,1.6)]},
 lsitUna:VAR('lsit',{keys:[K({a:{a:.08,f:.0,e:.03},l:{f:2.5,k:2.5,p:.25}},1.1,.3),K({sp:[.10,0,0],a:{a:.08,f:.03,e:.03},lL:{f:2.5,k:2.5,p:.25},lR:{f:1.60,...PT}},1.1,1.3),K({a:{a:.08,f:.0,e:.03},l:{f:2.5,k:2.5,p:.25}},1.1,.3),K({sp:[.10,0,0],a:{a:.08,f:.03,e:.03},lR:{f:2.5,k:2.5,p:.25},lL:{f:1.60,...PT}},1.1,1.3)]}),
 compresion:{rot:1.15,F:0,props:['esterilla'],keys:[K({rt:[.18,0,0],sp:[.15,0,0],a:{f:.95,a:.15,e:.05},hp:{L:[.19,.04,.36],R:[-.19,.04,.36]},hg:.05,hq:1,l:{f:1.72,...PT}},.8,.15),K({rt:[.14,0,0],sp:[.22,0,0],a:{f:.95,a:.15,e:.05},hp:{L:1,R:1},hg:.05,hq:1,ry:'p',l:{f:2.02,...PT}},.7,.7)]},
 piernaActivaSentado:{rot:1.1,F:0,props:['esterilla'],keys:[K({rt:[.05,0,0],a:{f:.6,a:.2,e:.05},hp:{L:[.19,.04,.22],R:[-.19,.04,.22]},hg:.05,hq:1,l:{f:1.60,...PT}},.9,.2),K({rt:[.03,0,0],a:{f:.6,a:.2,e:.05},hp:{L:1,R:1},hg:.05,hq:1,ry:'p',lL:{f:1.58,...PT},lR:{f:1.98,...PT}},.9,.9)]},
 frontTuck:VAR('frontLever',{},(p,i)=>{if(i){for(const l of[p.lL,p.lR]){l.f=2.25;l.k=2.35;l.p=.5}p.sp=[.35,0,0]}}),
 frontTuckAv:VAR('frontLever',{},(p,i)=>{if(i)for(const l of[p.lL,p.lR]){l.f=1.55;l.k=1.75;l.p=.5}}),
 frontUna:VAR('frontLever',{},(p,i)=>{if(i)Object.assign(p.lL,{f:2.1,k:2.3,p:.5})}),
 frontHorcajadas:VAR('frontLever',{rot:.8},(p,i)=>{if(i)for(const l of[p.lL,p.lR])l.a=.62}),
 frontLento:TR('frontLever',[[4.5,.3],[1.1,.6]]),frontTuckLento:null,
 frontRemo:{...DEMOS.frontLever,keys:[K({rt:su(.02),hd:[.15,0,0],a:{f:1.38,a:.08,e:.03},l:PT},1.2,.4),K({rt:su(.05),hd:[.15,0,0],a:{f:.10,a:.45,e:1.75},l:PT},1.1,.4)]},
 plancheLean:{codo:0,rot:1.2,H:{m:'suelo',x:.20,z:-.01,yaw:-.5},keys:[K({...PLA},1.2,.3),K({...PLA,ep:.25,sh:.425,a:{f:.95,a:.1,e:.03},hz:-.20,l:{f:0,p:.55,t:.05}},1.5,1.4)]},
 plancheLeanFlexion:{codo:0,rot:1.2,H:{m:'suelo',x:.20,z:-.20,yaw:-.5},keys:[K({...PLA,ep:.2,sh:.425,a:{f:1.0,a:.1,e:.03},l:{f:0,p:.55,t:.05}},1.2,.3),K({...PLA,sh:.17,a:{f:.25,a:.12,e:1.35},l:{f:0,p:.55,t:.05}},1.4,.2)]},
 plancheTuck:VAR('planche',{},(p,i)=>{if(i){p.rt=[1.52,0,0];p.sp=[.30,0,0];p.hd=[-.45,0,0];for(const l of[p.lL,p.lR]){l.f=2.25;l.k=2.45;l.p=.6}}}),
 plancheTuckAv:VAR('planche',{},(p,i)=>{if(i)for(const l of[p.lL,p.lR]){l.f=1.35;l.k=1.95;l.p=.6}}),
 plancheHorcajadas:VAR('planche',{rot:.75},(p,i)=>{if(i)for(const l of[p.lL,p.lR])l.a=.70}),
 banderaTuck:VAR('bandera',{},(p,i)=>{if(i)for(const l of[p.lL,p.lR]){l.f=1.7;l.k=2.2;l.p=.5}}),
 banderaUna:VAR('bandera',{},(p,i)=>{if(i)Object.assign(p.lR,{f:1.6,k:2.2,p:.5})}),
 banderaLenta:{...DEMOS.bandera,keys:[K({rt:[0,0,1.95],a:{a:2.06,e:.03},l:PT},1.6,.4),K({rt:[0,0,1.05],a:{a:2.10,e:.04},l:PT},4,.2)]},
 dragonRodillas:VAR('dragonFlag',{},(p,i)=>{for(const l of[p.lL,p.lR]){l.k=1.6;l.p=.5;l.f=.1}}),
 dragonUna:VAR('dragonFlag',{},(p,i)=>{Object.assign(p.lL,{f:1.5,k:2.2,p:.5})}),
 dragonLento:TR('dragonFlag',[[1.6,.3],[4.5,.2]]),
});
DEMOS.bulgaraPeso={...DEMOS.bulgara,props:[...DEMOS.bulgara.props,'mancuernas'],gr:1,keys:JSON.parse(JSON.stringify(DEMOS.bulgara.keys))};for(const k of DEMOS.bulgaraPeso.keys)for(const s of['aL','aR'])Object.assign(k[0][s],{a:.12,f:k[0].rt[0],e:.05});
DEMOS.hipThrustPausa=TR('hipThrust',[[1.1,.2],[1.0,2.4]]);DEMOS.frontTuckLento={...DEMOS.frontTuck,keys:TR('frontTuck',[[4,.3],[1.1,.5]]).keys};
const LL={a:{a:.25,e:.05,f:-.03,r:1.4}},ARR={a:{f:2.95,a:.12,e:.08}},BR2={a:{a:1.4,f:.25,e:.25}};
const PUE=k=>({rt:[-1.75,0,0],sp:[-1.45,0,0],hd:[-.75,0,0],sh:.53,ff:1,a:{f:2.95,a:.12,e:.05},l:{f:-.55,k:1.22,a:.06,p:0},sup:'f',...k});
const TUM={rt:su(),a:{f:2.7,e:2.2,a:.35},l:{f:.98,k:1.95,a:.06,p:-.02}};
const SPL={hd:[-.12,0,0],lL:{f:1.55,...PT},lR:{f:-1.55,...PT},F:0};
const CUA={rt:pr(-.05),hd:[-.15,0,0],kn:1,sh:.49,a:{f:1.5,a:.06,e:.03},l:{f:1.52,k:1.57,p:.6}};
const HIN=o=>({l:{f:0,k:1.571,p:.6},...o});
Object.assign(DEMOS,{
 /* acrobacia */
 bolaEspalda:{rot:1.25,dyn:1,props:['esterilla'],keys:[K({rt:[-.55,0,0],sp:[1.0,0,0],hd:[.6,0,0],a:{f:1.0,a:.1,e:.7},l:{f:2.35,k:2.35,p:.2},ph:['L>lowerleg01.L','R>lowerleg01.R']},.85,.05),K({rt:[-2.35,0,0],sp:[1.1,0,0],hd:[.7,0,0],a:{f:1.0,a:.1,e:.7},l:{f:2.35,k:2.35,p:.3},ph:['L>lowerleg01.L','R>lowerleg01.R']},.85,.05)]},
 rodadaAtras:{rot:1.25,dyn:1,H:{m:'suelo',x:.24},props:['esterilla:-.25'],keys:[K({h0:1,rt:[-.10,0,0],sp:[.75,0,0],hd:[.3,0,0],a:{f:1.7,e:.4},l:{f:2.25,k:2.40,p:.1}},.9,.2),K({h0:1,rt:[-1.7,0,0],sp:[.95,0,0],hd:[.7,0,0],a:{f:2.5,e:2.3,a:.2,w:-.9},l:{f:2.2,k:2.1,p:.3}},.7,0),K({na:1,hz:-.10,rt:[-2.75,0,0],sp:[1.05,0,0],hd:[1.0,0,0],a:{f:2.6,e:2.2,a:.2,w:-.9},l:{f:2.2,k:1.2,p:.5}},.7,.45),K({h0:1,rt:[-1.7,0,0],sp:[.95,0,0],hd:[.7,0,0],a:{f:2.5,e:2.3,a:.2,w:-.9},l:{f:2.2,k:2.1,p:.3}},.7,0)]},
 volteretaAtras:{rot:1.25,dyn:1,H:{m:'suelo',x:.24},props:['esterilla:-.25'],keys:[K({h0:1,a:{f:1.5,e:.1}},.5,.25),K({h0:1,rt:[.35,0,0],sp:[.7,0,0],hd:[.1,0,0],a:{f:1.7,e:.2},l:{f:2.3,k:2.35,p:-.1}},.65,0),K({h0:1,rt:[-1.5,0,0],sp:[1.05,0,0],hd:[.9,0,0],a:{f:2.5,e:2.3,a:.2,w:-.9},l:{f:2.25,k:2.2,p:.3}},.5,0),K({na:1,hz:-.10,rt:[-3.1,0,0],sp:[1.05,0,0],hd:[1.0,0,0],a:{f:2.75,e:1.9,a:.2,w:-.9},l:{f:2.2,k:1.9,p:.3}},.5,0),K({h0:1,rt:[-5.40,0,0],sp:[.55,0,0],hd:[.1,0,0],a:{f:1.45,e:.15,a:.12},l:{f:2.35,k:2.3,p:-.1}},.6,.1),K({h0:1,rt:[-6.283,0,0],a:{f:2.9,e:.05}},.7,.7)]},
 volteretaPlancha:{rot:1.25,dyn:1,props:['esterilla'],keys:[K({a:{f:1.5,e:.1}},.5,.25),K({rt:[.35,0,0],sp:[.7,0,0],hd:[.1,0,0],a:{f:1.7,e:.2},l:{f:2.3,k:2.35,p:-.1}},.65,0),K({rt:[-1.5,0,0],sp:[1.05,0,0],hd:[.9,0,0],a:{f:2.5,e:2.3,a:.2,w:-.9},l:{f:2.25,k:2.2,p:.3}},.5,0),K({rt:[-3.0,0,0],sp:[.6,0,0],hd:[.7,0,0],a:{f:2.85,e:1.3,a:.2,w:-.9},l:{f:1.3,k:.6,p:.5}},.5,0),K({rt:[-5.0,0,0],hd:[-.12,0,0],a:{f:1.45,e:.05,a:.2,w:-1.4},l:{f:0,p:0}},.75,1.1)]},
 rodarLado:{rot:1.0,dyn:1,props:['esterilla'],keys:[K({rt:[-1.5708,0,0],a:{f:2.9,e:.05},l:PT},.9,.3),K({rt:[-1.5708,1.5,0],a:{f:2.9,e:.05},l:PT},.9,.15),K({rt:[-1.5708,0,0],a:{f:2.9,e:.05},l:PT},.9,.3),K({rt:[-1.5708,-1.5,0],a:{f:2.9,e:.05},l:PT},.9,.15)]},
 kipup:{rot:1.25,dyn:1,H:{m:'suelo',x:.24},props:['esterilla:-.25'],keys:[K({h0:1,rt:su(),a:{f:.0,a:.2,e:.05},l:{f:.05,p:.4}},.7,.3),K({na:1,hz:-.10,rt:[-2.45,0,0],sp:[.75,0,0],hd:[.7,0,0],a:{f:2.6,e:2.2,a:.2,w:-.9},l:{f:2.1,k:.5,p:.3}},.8,.15),K({h0:1,rt:[-2.0,0,0],sp:[-.45,0,0],hd:[-.2,0,0],a:{f:2.8,e:.6,a:.2,w:-.6},l:{f:.1,k:.35,p:.4},air:.22},.42,0),K({h0:1,rt:[.30,0,0],sp:[-.1,0,0],a:{f:1.7,e:.2,a:.25},l:{f:1.75,k:1.85,p:-.35,a:.18}},.46,.15),K({h0:1,l:{a:.08}},.6,.6)]},
 kipupPuente:{rot:1.2,H:{m:'suelo',x:.2,yaw:.1},props:['esterilla'],keys:[K({rt:[-2.35,0,0],sp:[.75,0,0],hd:[.7,0,0],a:{f:2.6,e:2.2,a:.3},l:{f:2.1,k:.7,p:.3},F:0},.9,.25),K({...TUM},.55,.05),K(PUE({hstep:1}),.6,1.0)]},
 mortalAtras:{rot:1.2,dyn:1,F:0,keys:[K({a:{f:2.9,e:.05}},.6,.25),K({rt:[.45,0,0],a:{f:-.6,e:.2},l:{f:1.25,k:1.35,p:-.40,a:.08}},.45,.03),K({rt:[-.12,0,0],sp:[-.10,0,0],a:{f:2.95,e:.05},l:{p:.7},air:.22},.24,0),K({rt:[-2.1,0,0],sp:[.55,0,0],hd:[.2,0,0],a:{f:1.1,e:.9},l:{f:2.25,k:2.35,p:.5},air:.62},.24,0),K({rt:[-4.1,0,0],sp:[.55,0,0],hd:[.0,0,0],a:{f:1.1,e:.9},l:{f:2.2,k:2.3,p:.4},air:.52},.24,0),K({rt:[-5.88,0,0],a:{f:1.3,e:.2},l:{f:1.1,k:1.25,p:-.50,a:.08}},.28,.2),K({rt:[-6.283,0,0],a:{f:2.9,e:.05}},.6,.7)]},
 impulso:{rot:1.1,dyn:1,F:0,keys:[K({rt:[.05,0,0],lL:{f:.45,k:.2,p:-.2},lR:{f:-.35,k:.2,p:.4},a:{f:-.4,e:.3}},.5,.1),K({a:{f:2.85,e:.05,a:.1},lL:{p:.7},lR:{f:1.45,k:1.6,p:.6},air:.24},.38,.03),K({rt:[.10,0,0],a:{f:2.85,e:.05,a:.1},lR:{f:.95,k:.75,p:.0},lL:{f:-.40,k:.05,p:.5}},.42,.5)]},
 ruedaUna:VAR('rueda',{},p=>{p.aR={...p.aR,a:.85,e:1.75,f:.1};}),
 ruedaDoblada:VAR('rueda',{},(p,i)=>{if(i)for(const l of[p.lL,p.lR]){l.k=1.35;l.f=.35}}),
 rondada:{rot:.35,dyn:1,F:0,keys:[K({a:{a:2.85,e:.03},lL:{a:.1},lR:{a:.35,p:.4}},.8,.35),K({rt:[0,0,-1.85],a:{a:2.85,e:.03},l:{a:.95,p:.6}},.55,0),K({rt:[0,0,-3.05,-.7],a:{a:2.9,e:.03},l:{a:.08,p:.7}},.5,.04),K({rt:[1.05,0,0,-1.571],sp:[.25,0,0],a:{f:2.3,e:.1},l:{f:1.0,k:.3,p:.4},air:.12},.5,0),K({rt:[.25,0,0,-1.571],a:{f:2.7,e:.1},l:{f:.65,k:.75,p:-.35}},.32,.1),K({rt:[0,0,0,-1.571],a:{f:2.95,e:.05}},.4,.7),K({rt:[0,0,0,-.7],a:{a:1.4,e:.1}},.5,0)]},
 burro:{rot:1.2,H:{m:'suelo',x:.2},keys:[K({rt:[2.0,0,0],hd:[-.1,0,0],sh:.475,a:{f:2.4,a:.16,e:.03},l:{f:1.95,k:1.05,p:.35}},.6,.15),K({rt:[2.75,0,0],...HS,sup:'h',F:0,a:HA,lL:{f:1.3,k:1.9,p:.5},lR:{f:.75,k:1.7,p:.5}},.45,.12)]},
 tripodeRodillas:{rot:1.05,F:0,pv:'head',H:{m:'suelo',x:.17,z:-.17,yaw:0},props:['esterilla'],keys:[K({rt:[2.40,0,0],sp:[.20,0,0],hd:[-.05,0,0],a:{f:1.25,a:.3,e:1.5},l:{f:1.55,p:.5}},1.3,.4),K({rt:[2.62,0,0],sp:[.35,0,0],hd:[-.15,0,0],a:{f:1.25,a:.3,e:1.5},l:{f:2.30,k:2.35,a:.35,p:.6}},1.4,1.4)]},
 pinoCabezaPared:VAR('pinoCabeza',{props:['esterilla','pared:pie'],rot:1.95,pv:'head'},(p,i)=>{if(i)p.rt=[3.20,0,0]}),
 cuervoUnPie:VAR('cuervo',{},(p,i)=>{if(i){p.rt=[1.35,0,0];p.lR={...p.lR,a:.15,k:2.1,f:1.7};p.fp={R:1};p.ry=.43}}),
 cuervoLado:VAR('cuervo',{rot:.55},(p,i)=>{if(i){p.sp=[.45,-.95,0];p.hd=[-.9,.4,0];for(const l of[p.lL,p.lR]){p.ry=.50;l.f=1.95;l.k=2.35;l.a=.02;l.t=0}}else p.sp=[.5,-.6,0]}),
 /* hombros y espalda */
 munecas:{rot:1.2,H:{m:'suelo',x:.2,z:.02},props:['esterilla'],pv:'lowerleg01',keys:[K({...CUA,rz:0},1.2,.3),K({...CUA,rt:pr(-.05),hstep:0,a:{f:1.2,a:.06,e:.03},l:{f:1.25,k:1.35,p:.6}},1.4,.9)]},
 rotExterna:{rot:.35,gr:1,props:['ban:mano.L|mano.R'],keys:[K({a:{a:.06,f:.03,e:1.55,t:.0}},1.0,.25),K({a:{a:.06,f:.03,e:1.55,t:.95}},1.2,.6)]},
 rotIntExt:{rot:.5,keys:[K({a:{a:1.5,f:.05,e:1.55,t:0,o:0}},1.1,.4),K({a:{a:1.5,f:.05,e:1.55,t:0,o:1.3}},1.3,.5)]},
 manosEspalda:{rot:2.25,gr:.9,keys:[K({a:{f:-.35,a:-.10,e:.25}},1.2,.3),K({sp:[-.12,0,0],hd:[-.1,0,0],ep:-.3,a:{f:-.95,a:-.10,e:.05}},1.4,1.5)]},
 toalla:{rot:2.5,gr:1,props:['ban:mano.L|mano.R'],keys:[K({aL:{f:2.95,a:.15,e:2.0,},aR:{f:-.55,a:.2,e:1.65,o:-1.2}},1.3,.4),K({aL:{f:3.0,a:.15,e:1.55},aR:{f:-.55,a:.2,e:2.0,o:-1.2}},1.4,1.5)]},
 hombrosPared:{props:['muro:z,.70'],rot:1.9,keys:[K({rt:[.10,0,0],a:{f:2.4,e:.2},l:{f:.10}},1.3,.3),K({rt:[.55,0,0],sp:[-.45,0,0],hd:[-.05,0,0],hp:{L:[.2,1.62,.67],R:[-.2,1.62,.67]},hg:.03,hw:'z',a:{f:2.9,e:.05},l:{f:.50,p:0}},1.6,1.6)]}, hombrosPared:{props:['muro:z,.70'],rot:1.9,keys:[K({rt:[.10,0,0],a:{f:2.4,e:.2},l:{f:.10}},1.3,.3),K({rt:[.55,0,0],sp:[-.45,0,0],hd:[-.05,0,0],hp:{L:[.2,1.62,.67],R:[-.2,1.62,.67]},hg:.03,hw:'z',a:{f:2.9,e:.05},l:{f:.50,p:0}},1.6,1.6)]},
 hombrosMesa:{props:['barre:.92,0,1.16,x'],rot:1.2,keys:[K({rt:[.55,0,0],a:{f:1.9,e:.1},l:{f:.62}},1.4,.3),K({rt:[1.50,0,0],sp:[-.22,0,0],hd:[.05,0,0],a:{f:3.05,e:.03},hp:{L:[.2,.95,1.16],R:[-.2,.95,1.16]},hg:.5,l:{f:1.40,p:0}},1.6,1.6)]},
 cuadrupedia:{rot:1.2,H:{m:'suelo',x:.18,z:.04},props:['esterilla'],pv:'lowerleg01',keys:[K({...CUA},1.3,.3),K({rt:pr(.50),sp:[-.35,0,0],hd:[-.05,0,0],kn:1,sh:.17,hstep:1,hz:.50,a:{f:3.0,a:.08,e:.05},l:{f:2.05,k:1.57,p:.6}},1.7,1.6)]},
 pechoPared:{props:['muro:x,.42'],rot:2.3,keys:[K({hp:{L:[.39,1.32,-.05]},hg:.03,hw:'x',aL:{a:1.3,f:-.1,e:.5}},1.2,.3),K({rt:[0,0,0,-.55],sp:[-.08,0,0],hd:[0,-.2,0],hp:{L:[.39,1.32,-.30]},hg:.03,hw:'x',aL:{a:1.4,f:-.5,e:.1}},1.5,1.6)]},
 dorsalPoste:{props:['postez:0,1.0'],rot:1.15,keys:[K({rt:[.35,0,0],a:{f:1.9,a:-.05,e:.15},l:{f:.45,k:.1,p:0}},1.3,.3),K({rt:[1.05,0,0],sp:[.10,0,0],hd:[.1,0,0],a:{f:2.75,a:-.05,e:.03},hp:{L:[.03,1.02,.98],R:[-.03,.92,.98]},l:{f:1.05,k:.25,p:-.25}},1.6,1.6)]},
 rodilloToracico:{rot:1.3,F:0,props:['esterilla','obj:spine02,rollo,.075,0,-.145,-.13'],keys:[K({rt:su(.08),ry:.145,sp:[.25,0,0],hd:[.35,0,0],a:{f:2.4,a:.35,e:2.3},l:{f:1.0,k:1.75,p:-.05},fp:{L:[.09,.075,.66],R:[-.09,.075,.66]},fq:{L:[0,.1,0],R:[0,-.1,0]}},1.5,.3),K({rt:su(.20),ry:.17,sp:[-.50,0,0],hd:[-.25,0,0],a:{f:2.1,a:.35,e:2.3},l:{f:1.0,k:1.75,p:-.05},fp:{L:1,R:1},fq:{L:[0,.1,0],R:[0,-.1,0]}},1.7,1.2)]},
 /* puentes y extensiones */
 camello:{rot:1.2,F:0,pv:'lowerleg01',props:['esterilla'],keys:[K(HIN({a:{f:-.5,a:.2,e:1.7}}),1.4,.3),K({rt:[-.12,0,0],sp:[-1.35,0,0],hd:[-.6,0,0],a:{f:-.35,a:.1,e:.05},l:{f:.02,k:1.571,p:.6},ph:['L>foot.L','R>foot.R'],phg:.4},1.7,1.6)]},
 puenteElevado:{rot:1.15,H:{m:'suelo',x:.2,yaw:.1,h:.40},props:['esterilla','caja:.40,-.04'],keys:[K(PUE({sh:.86,rt:[-1.45,0,0],sp:[-1.15,0,0],hd:[-.6,0,0],a:{f:2.8,a:.2,e:.75},l:{f:-.25,k:1.25,a:.06,p:0}}),1.4,.3),K(PUE({sh:.93,rt:[-1.45,0,0],sp:[-1.30,0,0],l:{f:-.50,k:1.0,a:.06,p:0}}),1.6,1.4)]},
 puenteBalanceo:{rot:1.15,H:{m:'suelo',x:.2,yaw:.1},props:['esterilla'],keys:[K(PUE(),1.3,.25),K(PUE({sp:[-1.5,0,0],dz1:-.12,rt:[-1.80,0,0],l:{f:-.42,k:.70,a:.06,p:0}}),1.3,.6)]},
 puenteUna:VAR('puente',{},(p,i)=>{if(i){p.F1='L';p.ff=0;p.lL.p=-.02;p.lR={...p.lR,f:1.25,k:.05,p:.7}}}),
 puenteCorto:{rot:1.15,H:{m:'suelo',x:.17,yaw:.1},props:['esterilla'],keys:[K(PUE({}),1.4,.4),K(PUE({rt:[-1.95,0,0],sp:[-2.0,0,0],hd:[-.85,0,0],sh:.50,hstep:1,l:{f:-.75,k:1.45,a:.08,p:0}}),1.8,1.5)]},
 puenteTobillos:{rot:1.15,H:{m:'suelo',x:.17,yaw:.1},props:['esterilla'],keys:[K(PUE({}),1.4,.4),K(PUE({rt:[-1.95,0,0],sp:[-2.05,0,0],hd:[-.85,0,0],sh:.50,hstep:1,l:{f:-.78,k:1.50,a:.10,p:0},ph:['L>foot.L','R>foot.R'],phg:.6}),1.9,1.4)]}, puenteTobillos:{rot:1.15,H:{m:'suelo',x:.17,yaw:.1},props:['esterilla'],keys:[K(PUE({}),1.4,.4),K(PUE({rt:[-1.95,0,0],sp:[-2.05,0,0],hd:[-.85,0,0],sh:.50,hstep:1,l:{f:-.78,k:1.50,a:.10,p:0},ph:['L>foot.L','R>foot.R'],phg:.6}),1.9,1.4)]},
 arcoPared:{props:['muro:z,-.72'],rot:1.2,keys:[K({a:{f:2.95,a:.12,e:.05}},1.4,.25),K({rt:[-.18,0,0],sp:[-1.05,0,0],hd:[-.55,0,0],a:{f:3.0,a:.12,e:.1},hp:{L:[.2,1.30,-.69],R:[-.2,1.30,-.69]},hg:.03,hw:'-z',l:{f:-.15,k:.12,a:.08,p:0}},1.6,1.5)]},
 puentePared:{props:['muro:z,-.72'],rot:1.2,keys:[K({rt:[-.18,0,0],sp:[-1.05,0,0],hd:[-.55,0,0],a:{f:3.0,a:.12,e:.1},hp:{L:[.2,1.30,-.69],R:[-.2,1.30,-.69]},hg:.03,hw:'-z',l:{f:-.15,k:.12,a:.08,p:0}},1.2,.4),K({rt:[-.45,0,0],sp:[-1.25,0,0],hd:[-.6,0,0],a:{f:3.0,a:.12,e:.2},hp:{L:[.2,.92,-.69],R:[-.2,.84,-.69]},hg:.03,hw:'-z',l:{f:-.30,k:.50,a:.08,p:0}},1.3,.15),K({rt:[-.95,0,0],sp:[-1.4,0,0],hd:[-.65,0,0],a:{f:3.0,a:.12,e:.3},hp:{L:[.2,.42,-.69],R:[-.2,.50,-.69]},hg:.03,hw:'-z',l:{f:-.45,k:.95,a:.08,p:0}},1.3,.9),K({rt:[-.45,0,0],sp:[-1.25,0,0],hd:[-.6,0,0],a:{f:3.0,a:.12,e:.2},hp:{L:[.2,.84,-.69],R:[-.2,.92,-.69]},hg:.03,hw:'-z',l:{f:-.30,k:.50,a:.08,p:0}},1.3,.15)]},
 kickover:{rot:1.2,H:{m:'suelo',x:.2,yaw:.1},keys:[K(PUE(),.8,.4),K(PUE({F1:'L',ff:0,lL:{p:-.02},lR:{f:1.0,k:.05,p:.7}}),.8,.25),K({rt:[-2.95,0,0],sp:[-.45,0,0],hd:[-.5,0,0],a:{f:3.1,a:.12,e:.03},sup:'h',F:0,lR:{f:1.15,...PT},lL:{f:-.75,k:.15,p:.6}},.7,.05),K({rt:[-4.05,0,0],hd:[-.3,0,0],a:{f:2.6,a:.12,e:.03},F1:'R',sh:.475,lR:{f:1.9,k:.15,p:.1},lL:{f:-.45,...PT}},.7,.05),K({rt:[-6.283,0,0],h0:1,...ARR},.8,.6),K({rt:[-6.65,0,0],sp:[-1.1,0,0],hd:[-.6,0,0],h0:1,...ARR,l:{f:-.25,k:.6,a:.08,p:0},sup:'f'},.9,0)]},
 inversionAtras:{rot:1.2,H:{m:'suelo',x:.2,yaw:.1},keys:[K({h0:1,...ARR,lR:{f:.35,p:.7},F1:'L'},.9,.3),K({rt:[-.45,0,0],sp:[-1.15,0,0],hd:[-.6,0,0],h0:1,...ARR,sup:'f',F1:'L',lL:{f:-.25,k:.45,p:0},lR:{f:.95,...PT}},.9,0),K(PUE({F1:'L',ff:0,hstep:1,lL:{p:-.02},lR:{f:1.0,k:.05,p:.7}}),.7,.05),K({rt:[-2.95,0,0],sp:[-.45,0,0],hd:[-.5,0,0],a:{f:3.1,a:.12,e:.03},sup:'h',F:0,lR:{f:1.15,...PT},lL:{f:-1.05,...PT}},.7,.05),K({rt:[-4.05,0,0],hd:[-.3,0,0],a:{f:2.6,a:.12,e:.03},F1:'R',sh:.475,lR:{f:1.9,k:.15,p:.1},lL:{f:-.45,...PT}},.7,.05),K({rt:[-6.283,0,0],h0:1,...ARR},.9,.8)]},
 cobraReal:{...DEMOS.cobra,keys:[DEMOS.cobra.keys[1],K({rt:pr(-.10),sp:[-1.75,0,0],hd:[-.95,0,0],a:{f:.75,a:.2,e:.15},l:{f:-.18,k:2.0,a:.10,p:.7}},1.7,1.5)]},
 cobraActiva:{...DEMOS.cobra,H:null,keys:[K({rt:pr(),hd:[-.1,0,0],a:{f:.35,a:.35,e:2.0},l:PT},1.2,.2),K({rt:pr(),sp:[-.70,0,0],hd:[-.25,0,0],ep:-.3,a:{f:.25,a:.45,e:1.9},l:{f:-.05,...PT}},1.4,1.2)]},
 piernaAtrasTumbada:{rot:1.25,F:0,props:['esterilla'],keys:[K({rt:pr(),hd:[-.15,0,0],a:{f:2.95,a:.3,e:.1},l:PT},1.0,.2),K({rt:pr(),hd:[-.15,0,0],a:{f:2.95,a:.3,e:.1},lL:PT,lR:{f:-.52,...PT}},1.1,.7)]},
 /* cadera y piernas */
 paloma:{rot:1.05,F:0,keys:[K({rt:[.12,0,0],a:{f:.5,a:.3,e:.2},hp:{L:[.24,.04,.30],R:[-.24,.04,.30]},hg:.05,hq:1,lL:{f:1.40,a:.35,k:1.75,r:1.52,p:.3,t:0},lR:{f:-1.38,...PT}},1.5,.4),K({rt:[.55,0,0],sp:[.65,0,0],hd:[.1,0,0],a:{f:2.3,a:.15,e:.1},lL:{f:1.78,a:.35,k:1.75,r:1.52,p:.3,t:0},lR:{f:-.98,...PT}},1.7,1.6)]},
 palomaReal:{rot:1.15,F:0,keys:[K({rt:[.05,0,0],sp:[-.15,0,0],a:{f:.4,a:.4,e:.3},lL:{f:1.40,a:.35,k:1.75,r:1.52,p:.3,t:0},lR:{f:-1.38,k:.6,p:.6}},1.5,.35),K({rt:[.02,0,0],sp:[-1.25,0,0],hd:[-.7,0,0],a:{f:3.1,a:.15,e:1.2},lL:{f:1.40,a:.35,k:1.75,r:1.52,p:.3,t:0},lR:{f:-1.45,k:1.95,p:.7},ph:['L>foot.R','R>foot.R'],phg:.7},1.9,1.6)]},
 palomaPie:{rot:1.15,F:0,keys:[K({rt:[.05,0,0],sp:[-.05,0,0],a:{f:.4,a:.4,e:.3},lL:{f:1.40,a:.35,k:1.75,r:1.52,p:.3,t:0},lR:{f:-1.38,k:.6,p:.6}},1.4,.35),K({rt:[.02,0,0],sp:[-.35,-.25,0],hd:[-.15,0,0],aL:{f:1.9,a:.15,e:.15},aR:{f:-1.1,a:.2,e:.2},lL:{f:1.40,a:.35,k:1.75,r:1.52,p:.3,t:0},lR:{f:-1.42,k:1.95,p:.7},ph:['R'],phg:.7},1.7,1.6)]},
 sofa:{rot:1.2,F1:'L',pv:'lowerleg01.R',props:['esterilla','muro:z,-.50'],keys:[K({rt:[.55,0,0],a:{f:.9,a:.1,e:.6},hp:{L:[.12,.60,.42],R:[-.02,.60,.42]},hg:.2,lL:{f:1.75,k:1.5,p:.25},lR:{f:-.05,k:2.05,p:.7}},1.4,.3),K({rt:[-.02,0,0],sp:[-.10,0,0],hd:[-.05,0,0],a:{f:.35,a:.3,e:1.6},lL:{f:1.62,k:1.70,p:-.10},lR:{f:-.38,k:1.80,p:.7}},1.6,1.6)]},
 medioSplit:{rot:1.2,F1:'L',pv:'lowerleg01.R',props:['esterilla'],keys:[K({rt:[.05,0,0],a:{f:.6,a:.2,e:.4},lL:{f:1.05,k:.12,p:-.3},lR:{f:.05,k:1.55,p:.6}},1.4,.3),K({rt:[1.0,0,0],sp:[.40,0,0],hd:[.0,0,0],a:{f:1.5,a:.15,e:.1},hp:{L:[.17,.05,.42],R:[-.13,.05,.42]},hg:.05,hq:1,lL:{f:2.06,k:.03,p:-.35},lR:{f:1.10,k:1.50,p:.6}},1.6,1.7)]},
 splitBloques:{rot:1.05,F:0,props:['sop:wrist.L,1,.13,.20,0,-.045,.02','sop:wrist.R,1,.13,.20,0,-.045,.02'],keys:[K({...SPL,ry:.42,rt:[.10,0,0],a:{f:.2,a:.25,e:.1},hp:{L:[.24,.32,.08],R:[-.24,.32,.08]},hg:.1,lL:{f:1.15,...PT},lR:{f:-1.05,...PT}},1.5,.3),K({...SPL,ry:.27,a:{f:.2,a:.25,e:.3},hp:{L:1,R:1},hg:.1,lL:{f:1.35,...PT},lR:{f:-1.33,...PT}},1.8,1.8)]},
 splitManos:{rot:1.1,F:0,keys:[K({...SPL,ry:.30,rt:[.15,0,0],a:{f:.4,a:.25,e:.1},hp:{L:[.26,.04,.16],R:[-.26,.04,.16]},hg:.05,hq:1,lL:{f:1.45,...PT},lR:{f:-1.12,...PT}},1.6,.3),K({...SPL,a:{f:.4,a:.25,e:.3},hp:{L:1,R:1},hg:.05,hq:1},1.9,1.8)]},
 oversplit:{rot:1.15,F:0,props:['sop:foot.L,1,.32,.34,0,-.065,.03'],keys:[K({...SPL,ry:.40,rt:[.12,0,0],a:{f:.4,a:.25,e:.1},hp:{L:[.26,.04,.14],R:[-.26,.04,.14]},hg:.05,hq:1,fp:{L:[.09,.27,.80]},lL:{f:1.5,...PT},lR:{f:-1.05,...PT}},1.6,.3),K({...SPL,ry:.105,sp:[-.08,0,0],a:{f:.4,a:.25,e:.2},hp:{L:1,R:1},hg:.05,hq:1,fp:{L:1},lL:{f:1.78,...PT},lR:{f:-1.55,...PT}},1.9,1.8)]},
 splitPie:{rot:1.2,H:{m:'suelo',x:.17,z:.02},keys:[K({rt:[1.75,0,0],sp:[.25,0,0],hd:[.1,0,0],a:{f:1.9,a:.1,e:.1},lL:{f:1.75,p:0},lR:{f:.1,...PT},F1:'L',sh:.52},1.6,.3),K({rt:[2.25,0,0],sp:[.35,0,0],hd:[.3,0,0],a:{f:2.1,a:.1,e:.4},lL:{f:2.22,p:0},lR:{f:-.85,...PT},F1:'L',sh:.42},1.8,1.6)]},
 penche:{rot:1.2,props:['barre:.92,0,.92,x'],keys:[K({rt:[.30,0,0],sp:[-.25,0,0],hd:[-.1,0,0],a:{f:1.4,a:.2,e:.25},F1:'L',lL:{f:.30,p:0},lR:{f:-1.25,...PT}},1.5,.4),K({rt:[1.45,0,0],sp:[-.12,0,0],hd:[-.25,0,0],a:{f:2.4,e:.4},hp:{L:[.17,.95,.92],R:[-.17,.95,.92]},hg:.8,F1:'L',lL:{f:1.40,p:0},lR:{f:-1.35,...PT}},1.8,1.5)]},
 arabesqueBarra:{rot:1.2,props:['barre:.92,0,.42,x'],keys:[K({a:{f:.9,e:.5},hp:{L:[.17,.95,.42],R:[-.17,.95,.42]},hg:.8,F1:'L',lR:{f:-.12,p:.7}},1.4,.3),K({rt:[.32,0,0],sp:[-.32,0,0],hd:[-.1,0,0],a:{f:1.3,e:.5},hp:{L:1,R:1},hg:.8,F1:'L',lL:{f:.32,p:0},lR:{f:-1.27,...PT}},1.6,1.6)]},
 tendu:{rot:1.2,props:['barre:.92,.42,0,z'],keys:[K({aL:{f:.35,a:.6,e:.6},hp:{L:[.41,.95,.16]},hg:.8,aR:{a:1.3,f:.25,e:.25},F1:'L'},1.0,.2),K({rt:[.03,0,0],aL:{f:.35,a:.6,e:.6},hp:{L:1},hg:.8,aR:{a:1.3,f:.25,e:.25},F1:'L',lR:{f:-.42,p:.72}},1.0,.35),K({rt:[.10,0,0],sp:[-.08,0,0],aL:{f:.35,a:.6,e:.6},hp:{L:1},hg:.8,aR:{a:1.3,f:.25,e:.25},F1:'L',lL:{f:.10,p:0},lR:{f:-.70,...PT}},.9,.5)]},
 spagatManos:{rot:.45,props:[],keys:[K({rt:[1.02,0,0],sp:[.15,0,0],hd:[-.3,0,0],a:{f:1.2,e:.05,a:.1},hp:{L:[.2,.04,.55],R:[-.2,.04,.55]},hg:.05,hq:1,ry:.545,F:0,l:{f:1.02,a:.95,p:.1,t:.1}},1.5,.3),K({rt:[.95,0,0],sp:[.15,0,0],hd:[-.35,0,0],a:{f:1.2,e:.5,a:.1},hp:{L:1,R:1},hg:.05,hq:1,ry:.29,F:0,l:{f:.95,a:1.26,p:.4,t:0,r:.6}},1.8,1.8)]},
 spagatBloques:{rot:.45,props:['sop:wrist.L,1,.13,.20,0,-.045,.02','sop:wrist.R,1,.13,.20,0,-.045,.02'],keys:[K({rt:[.55,0,0],sp:[.10,0,0],hd:[-.25,0,0],a:{f:1.0,e:.05,a:.1},hp:{L:[.2,.26,.46],R:[-.2,.26,.46]},hg:.05,ry:.52,F:0,l:{f:.55,a:.95,p:.1,t:.1}},1.5,.3),K({rt:[.45,0,0],sp:[.10,0,0],hd:[-.25,0,0],a:{f:1.0,e:.4,a:.1},hp:{L:1,R:1},hg:.05,ry:.27,F:0,l:{f:.45,a:1.26,p:.4,t:0,r:.6}},1.8,1.8)]},
 straddlePared:{rot:2.45,F:0,props:['esterilla','muro:z,.19'],keys:[K({rt:su(),...LL,l:{f:1.55,a:.10,p:.2}},1.5,.3),K({rt:su(),...LL,l:{f:1.55,a:1.12,p:.3}},2.0,1.9)]},
 pancakeActivo:{...DEMOS.pancake,keys:[DEMOS.pancake.keys[1],K({rt:[.45,0,0],sp:[.55,0,0],hd:[-.25,0,0],a:{f:2.75,e:.08,a:.12},l:{f:2.02,a:.80,p:.55,t:.3}},1.0,1.0)]},
 pancakeLateral:{rot:.35,F:0,keys:[K({a:{a:1.4,e:.15},l:{f:1.57,a:.80,p:.55,t:.3}},1.2,.2),K({sp:[.05,0,-.85],hd:[0,0,-.2],rt:[0,0,-.08],aL:{a:2.8,e:.25,f:.1},aR:{f:.9,a:.5,e:.4},l:{f:1.57,a:.80,p:.55,t:.3}},1.5,1.4),K({a:{a:1.4,e:.15},l:{f:1.57,a:.80,p:.55,t:.3}},1.2,.2),K({sp:[.05,0,.85],hd:[0,0,.2],rt:[0,0,.08],aR:{a:2.8,e:.25,f:.1},aL:{f:.9,a:.5,e:.4},l:{f:1.57,a:.80,p:.55,t:.3}},1.5,1.4)]},
 piernaBarra:{rot:.35,props:['barre:.86,-.72,0,z'],keys:[K({a:{a:1.3,f:.2,e:.25},F1:'L',lR:{a:1.50,p:.6,r:.9}},1.4,.5),K({sp:[0,0,.42],hd:[0,0,.1],aL:{a:2.8,e:.3},aR:{a:.9,f:.4,e:.4},F1:'L',lR:{a:1.50,p:.6,r:.9}},1.6,1.6)]},
 soltarMano:VAR('piernaLado',{},()=>{}),
 battement:{rot:.15,props:['barre:.92,.42,0,z'],keys:[K({aL:{f:.35,a:.6,e:.6},hp:{L:[.41,.95,.16]},hg:.8,aR:{a:1.35,f:.25,e:.25},F1:'L',lR:{a:.10,p:.6}},.75,.12),K({rt:[0,0,.06],sp:[0,0,-.04],aL:{f:.35,a:.6,e:.6},hp:{L:1},hg:.8,aR:{a:1.45,f:.25,e:.25},F1:'L',lL:{a:-.05,p:0},lR:{a:1.85,...PT,t:.2,r:.9}},.45,.08)]},
 piernaLatActiva:{rot:.15,props:['barre:.92,.42,0,z'],keys:[K({aL:{f:.35,a:.6,e:.6},hp:{L:[.41,.95,.16]},hg:.8,aR:{a:.5,f:-.1,e:1.5},F1:'L',lR:{a:.05,p:.5}},1.2,.15),K({aL:{f:.35,a:.6,e:.6},hp:{L:1},hg:.8,aR:{a:.5,f:-.1,e:1.5},F1:'L',lR:{a:1.10,...PT,t:0,r:.5}},1.3,1.2)]},
 lateralTumbado:{rot:.12,F:0,gr:.3,keys:[K({rt:[0,0,1.5708],aR:{a:3.22,e:.12,f:.1},aL:{f:.9,a:.2,e:1.2},lL:{p:.4},lR:{p:.4},hd:[0,0,-.1]},1.0,.2),K({rt:[0,0,1.5708],aR:{a:3.22,e:.12,f:.1},aL:{f:.9,a:.2,e:1.2},lL:{a:.78,p:.4},lR:{p:.4},hd:[0,0,-.1]},1.1,.7)]},
 lateralCorrea:{rot:.55,F:0,gr:1,props:['esterilla','ban:mano.R|foot.R'],keys:[K({rt:su(),aL:{a:1.1,e:.05,r:1.4},aR:{f:1.25,a:.15,e:.4},lL:{p:.4},lR:{f:1.45,p:.0}},1.4,.3),K({rt:su(),aL:{a:1.1,e:.05,r:1.4},aR:{f:.35,a:1.35,e:.35},lL:{p:.4},lR:{f:.35,a:1.45,p:.0}},1.8,1.7)]},
 isquiosBanda:VAR('isquios',{gr:1,props:['esterilla','ban:manos|foot.R']},(p,i)=>{if(i){delete p.ph;p.sp=[0,0,0];p.hd=[.05,0,0];p.aL={...p.aL,f:1.35,e:.7,a:0};p.aR={...p.aR,f:1.35,e:.7,a:0};p.lR.f=1.62;p.lR.p=-.05}}),
 pnf:VAR('isquios',{},()=>{}),
 pinzaCorrea:VAR('pinza',{gr:1,props:['ban:mano.L|pies|mano.R']},(p,i)=>{delete p.ph;if(i){p.rt=[.30,0,0];p.sp=[.38,0,0];p.hd=[-.05,0,0];for(const a of[p.aL,p.aR]){a.f=1.15;a.e=.45;a.a=.08}for(const l of[p.lL,p.lR])l.f=1.87}else for(const a of[p.aL,p.aR]){a.f=.95;a.e=.2}}),
 palmasSuelo:{rot:1.2,keys:[K({},1.5,.3),K({rt:[1.75,0,0],sp:[.95,0,0],hd:[.4,0,0],a:{f:2.45,a:.05,e:.35},hp:{L:[.16,.04,.24],R:[-.16,.04,.24]},hg:.03,hq:1,l:{f:1.68,p:0}},1.8,1.6)]},
 reyBailarin:{rot:1.25,keys:[K({},1.4,.2),K({rt:[.15,0,0],aL:{f:1.2,a:.1,e:.2},aR:{f:-.9,a:.15,e:.2},lL:{f:.15,p:0},lR:{f:-.45,k:2.1,p:.6},ph:['R'],phg:.8},1.3,.3),K({rt:[.48,0,0],sp:[-.70,0,0],hd:[-.2,0,0],aL:{f:2.05,a:.1,e:.12},aR:{f:-1.35,a:.2,e:.05},lL:{f:.48,p:0},lR:{f:-1.35,k:1.45,p:.7},ph:['R'],phg:.8},1.8,1.6)]},
 reyBarra:null,reyCorrea:{rot:1.25,gr:1,props:['ban:manos|foot.R'],keys:[K({rt:[.10,0,0],a:{f:2.8,a:.05,e:1.7},lL:{f:.10,p:0},lR:{f:-.65,k:1.9,p:.6}},1.4,.3),K({rt:[.45,0,0],sp:[-.85,0,0],hd:[-.35,0,0],a:{f:3.1,a:.05,e:1.0},lL:{f:.45,p:0},lR:{f:-1.50,k:1.45,p:.7}},1.8,1.6)]},
 escorpion:{rot:1.25,keys:[K({rt:[.25,0,0],sp:[-.45,0,0],hd:[-.1,0,0],aL:{f:2.5,a:.1,e:.1},aR:{f:-1.0,a:.2,e:.1},lL:{f:.25,p:0},lR:{f:-1.15,k:1.55,p:.7},ph:['R'],phg:.7},1.6,.4),K({rt:[.55,0,0],sp:[-1.25,0,0],hd:[-.6,0,0],a:{f:3.1,a:.15,e:.6},lL:{f:.55,p:0},lR:{f:-1.85,k:1.35,p:.7},ph:['L>foot.R','R>foot.R'],phg:.7},2,1.7)]},
 escorpionBarra:{rot:1.25,props:['barre:.92,0,.42,x'],keys:[K({rt:[.25,0,0],sp:[-.45,0,0],hd:[-.1,0,0],aL:{f:1.2,a:.1,e:.5},hp:{L:[.12,.95,.42]},hg:.8,aR:{f:-1.0,a:.2,e:.1},lL:{f:.25,p:0},lR:{f:-1.15,k:1.55,p:.7},ph:['R'],phg:.7},1.6,.4),K({rt:[.52,0,0],sp:[-1.15,0,0],hd:[-.5,0,0],aL:{f:1.5,a:.1,e:.5},hp:{L:1},hg:.8,aR:{f:3.1,a:.15,e:.6},lL:{f:.52,p:0},lR:{f:-1.80,k:1.35,p:.7},ph:['R'],phg:.7},2,1.7)]},
 needleCorrea:{rot:1.25,gr:1,props:['ban:manos|foot.R'],keys:[K({rt:[.45,0,0],sp:[-.95,0,0],hd:[-.4,0,0],a:{f:3.1,a:.05,e:.9},lL:{f:.45,p:0},lR:{f:-1.55,k:1.45,p:.7}},1.6,.4),K({rt:[.80,0,0],sp:[-1.25,0,0],hd:[-.55,0,0],a:{f:3.1,a:.05,e:.75},lL:{f:.80,p:0},lR:{f:-1.95,k:.15,p:.7}},1.9,1.7)]},
 needleCorreaBarra:null,
 pieFrente:{rot:.85,F:0,keys:[K({sp:[.10,0,0],lL:{f:1.57,a:.45,k:1.85,r:1.5,t:0},lR:{f:2.0,a:.35,k:1.7,r:.6,t:0},a:{f:1.0,e:1.0},ph:['L>foot.R','R>foot.R'],phg:.7},1.4,.3),K({sp:[.38,0,0],hd:[.25,0,0],lL:{f:1.57,a:.45,k:1.85,r:1.5,t:0},lR:{f:2.86,a:.42,k:1.27,r:.75,t:0,p:.2},a:{f:1.3,e:1.5},ph:['L>foot.R','R>foot.R'],phg:.7},1.7,1.6)]},
 pieEncima:{rot:.85,F:0,keys:[K({sp:[.38,0,0],hd:[.25,0,0],lL:{f:1.57,a:.45,k:1.85,r:1.5,t:0},lR:{f:2.86,a:.42,k:1.27,r:.75,t:0,p:.2},a:{f:1.3,e:1.5},ph:['L>foot.R','R>foot.R'],phg:.7},1.4,.3),K({sp:[.42,0,0],hd:[.35,0,0],lL:{f:1.57,a:.45,k:1.85,r:1.5,t:0},lR:{f:3.05,a:.42,k:.95,r:.75,t:0,p:.4},a:{f:2.2,e:.9},ph:['L>foot.R','R>foot.R'],phg:.7},1.7,1.6)]},
 piernaDetras:{rot:.45,F:0,keys:[K({sp:[.42,0,0],hd:[.35,0,0],lL:{f:1.57,a:.45,k:1.85,r:1.5,t:0},lR:{f:2.85,a:.45,k:1.25,r:.75,t:0,p:.4},a:{f:2.2,e:.9},ph:['L>foot.R','R>foot.R'],phg:.7},1.5,.3),K({sp:[.40,0,0],hd:[.30,0,0],lL:{f:1.57,a:.45,k:1.85,r:1.5,t:0},lR:{f:3.30,a:.35,k:1.6,r:1.6,t:0,p:.5},a:{f:.75,a:.1,e:1.75}},1.8,1.7)]},
 figura4:{rot:.95,F:0,props:['esterilla'],keys:[K({rt:su(),a:{f:.9,e:.5},lL:{f:1.1,k:1.9,p:-.0},lR:{f:1.45,a:.55,k:1.75,r:1.45,t:0}},1.4,.3),K({rt:su(-.08),sp:[.12,0,0],hd:[.15,0,0],a:{f:1.4,e:.9,a:.05},lL:{f:2.05,k:1.7,p:.1},lR:{f:2.25,a:.55,k:1.75,r:1.45,t:0},ph:['L>lowerleg01.L','R>lowerleg01.L'],phg:.7},1.6,1.7)]},
 rotCadera:{rot:.45,F:0,props:['esterilla'],keys:[K({rt:[-.25,0,0],sp:[.15,0,0],a:{f:-.55,a:.35,e:.1},l:{f:1.85,a:.42,k:1.80,p:.1,t:0}},1.1,.15),K({rt:[-.25,0,0],sp:[.15,.2,0],a:{f:-.55,a:.35,e:.1},lL:{f:1.45,a:.75,k:1.70,r:1.30,p:.1,t:0},lR:{f:1.45,a:.25,k:1.70,r:-1.15,p:.1,t:0}},1.3,.7),K({rt:[-.25,0,0],sp:[.15,0,0],a:{f:-.55,a:.35,e:.1},l:{f:1.85,a:.42,k:1.80,p:.1,t:0}},1.1,.15),K({rt:[-.25,0,0],sp:[.15,-.2,0],a:{f:-.55,a:.35,e:.1},lR:{f:1.45,a:.75,k:1.70,r:1.30,p:.1,t:0},lL:{f:1.45,a:.25,k:1.70,r:-1.15,p:.1,t:0}},1.3,.7)]},
 estocadaRotacion:{rot:.9,keys:[K({rt:[.75,0,0],hd:[-.3,0,0],a:{f:.8,a:.1,e:.05},hp:{L:[-.02,.04,.42],R:[-.24,.04,.42]},hg:.05,hq:1,lL:{f:2.30,k:1.95,p:-.40},lR:{f:.0,k:.10,p:.35},sup:'f'},1.4,.3),K({rt:[.75,0,0],sp:[.0,.95,0],hd:[-.1,.6,0],aR:{f:.8,a:.1,e:.05},aL:{a:1.6,f:.0,e:.05},hp:{R:1},hg:.05,hq:1,lL:{f:2.30,k:1.95,p:-.40},lR:{f:.0,k:.10,p:.35},sup:'f'},1.5,1.3)]},
 /* cardio y equilibrio */
 sprint:{rot:1.2,cyc:1,gr:.3,keys:[
  K({rt:[.20,0,0],sp:[.03,.14,0],hd:[-.12,-.1,0],aL:{f:-1.05,e:1.35,a:.1},aR:{f:1.0,e:1.75,a:.05},lL:{f:1.50,k:1.55,p:-.05},lR:{f:-.62,k:.12,p:.7},air:.06},.13,0),K({rt:[.20,0,0],sp:[.03,.02,0],hd:[-.12,0,0],aL:{f:-.35,e:1.5,a:.1},aR:{f:.30,e:1.6,a:.05},lL:{f:.55,k:.30,p:.10},lR:{f:.15,k:2.05,p:.5},air:0},.13,0),
  K({rt:[.20,0,0],sp:[.03,-.14,0],hd:[-.12,.1,0],aR:{f:-1.05,e:1.35,a:.1},aL:{f:1.0,e:1.75,a:.05},lR:{f:1.50,k:1.55,p:-.05},lL:{f:-.62,k:.12,p:.7},air:.06},.13,0),K({rt:[.20,0,0],sp:[.03,-.02,0],hd:[-.12,0,0],aR:{f:-.35,e:1.5,a:.1},aL:{f:.30,e:1.6,a:.05},lR:{f:.55,k:.30,p:.10},lL:{f:.15,k:2.05,p:.5},air:0},.13,0)]},
 skipping:{rot:1.1,cyc:1,gr:.3,keys:[
  K({rt:[.04,0,0],aL:{f:-.7,e:1.5,a:.1},aR:{f:.8,e:1.8,a:.05},lL:{f:1.62,k:1.75,p:-.05},lR:{f:-.02,k:.05,p:.55},air:.03},.17,0),K({aL:{f:.1,e:1.6,a:.1},aR:{f:.1,e:1.6,a:.05},lL:{f:.45,k:.65,p:.1},lR:{f:.45,k:.95,p:.4},air:0},.15,0),
  K({rt:[.04,0,0],aR:{f:-.7,e:1.5,a:.1},aL:{f:.8,e:1.8,a:.05},lR:{f:1.62,k:1.75,p:-.05},lL:{f:-.02,k:.05,p:.55},air:.03},.17,0),K({aL:{f:.1,e:1.6,a:.1},aR:{f:.1,e:1.6,a:.05},lR:{f:.45,k:.65,p:.1},lL:{f:.45,k:.95,p:.4},air:0},.15,0)]},
 salida:{rot:1.25,F:0,keys:[K({rt:[1.62,0,0],hd:[-.1,0,0],a:{f:1.35,a:.12,e:.03},hp:{L:[.2,.05,.52],R:[-.2,.05,.52]},hg:.05,hq:1,lL:{f:2.55,k:1.80,p:.45},lR:{f:1.55,k:1.05,p:.55}},1.1,.7),K({rt:[.80,0,0],hd:[-.3,0,0],dz1:.35,aL:{f:-1.0,e:1.3,a:.1},aR:{f:1.4,e:1.5,a:.05},lL:{f:.10,k:.10,p:.65},lR:{f:2.1,k:1.75,p:.0}},.30,.08),K({rt:[.55,0,0],hd:[-.25,0,0],dz1:.70,aR:{f:-1.0,e:1.3,a:.1},aL:{f:1.2,e:1.5,a:.05},lR:{f:-.05,k:.10,p:.65},lL:{f:1.85,k:1.6,p:.0}},.30,.25)]},
 patadaTabla:VAR('nadar',{props:['agua:.50','obj:mano.L,caja,.018,-.16,.02,.05,.34,.44']},p=>{p.sp=[-.10,0,0];p.hd=[-.35,0,0];for(const a of['aL','aR'])p[a]={...p[a],f:2.95,a:.02,e:.08,}}),
 pullBuoy:VAR('nadar',{props:['agua:.50','obj:muslos,caja,.05,0,.0,0,.11,.22']},p=>{for(const l of['lL','lR'])p[l]={...p[l],f:0,k:.03,p:.7}}),
 nadarRespira:VAR('nadar',{},(p,i)=>{if(i===0)p.hd=[-.05,1.15,0];if(i===2)p.hd=[-.05,-1.15,0]}),
 combaDoble:VAR('comba',{},(p,i,k)=>{if(!i){p.air=.21;k[1]=.34;k[2]=0;for(const l of[p.lL,p.lR]){l.f=.16;l.k=.30}}}),
 saltosPies:VAR('comba',{props:[]}),
 equilibrioPared:{props:['muro:x,.62'],rot:.35,ojos:1,keys:[K({aL:{a:1.0,f:.1,e:.2},hp:{L:[.59,1.12,.05]},hg:.03,aR:{a:.5,e:.2}},1.2,.2),K({aL:{a:1.05,f:.1,e:.35},aR:{a:1.3,e:.2},F1:'L',lR:{f:1.0,k:1.7,p:.5}},1.3,1.9)]},
 equilibrioPuntas:{rot:.9,keys:[K({l:{t:.05}},1.0,.2),K({a:{f:2.6,a:.35,e:.45},l:{p:.66,t:.05}},1.3,2.0)]},
 cojin:{rot:.7,F:0,props:['sop:foot.L,1,.42,.34,0,-.075,.05,rosa'],keys:[K({bh:.09,a:{a:.9,e:.2},lR:{f:.35,k:.6,p:.4}},1.2,.2),K({bh:.09,rt:[0,0,.03],a:{a:1.40,e:.2},lR:{f:1.10,k:1.75,p:.6}},1.2,1.0),K({bh:.09,rt:[0,0,-.03],sp:[0,0,.05],a:{a:1.30,e:.2},lR:{f:1.10,k:1.75,p:.6}},1.0,.6)]},
 piernaLibre:{rot:.85,keys:[K({a:{a:1.35,e:.2},F1:'L',lR:{f:.85,p:.6}},1.1,.4),K({a:{a:1.35,e:.2},F1:'L',lR:{a:.80,p:.6}},1.1,.4),K({rt:[.18,0,0],sp:[-.1,0,0],a:{a:1.35,e:.2},F1:'L',lL:{f:.18,p:0},lR:{f:-.65,p:.6}},1.1,.4),K({a:{a:1.35,e:.2},F1:'L',lR:{a:.80,p:.6}},1.1,.2)]},
 rodillasAltasPecho:{rot:1.0,keys:[K({},1.0,.2),K({sp:[.04,0,0],a:{f:1.1,e:1.2},F1:'L',lR:{f:2.25,k:2.3,p:.3},ph:['L>lowerleg01.R','R>lowerleg01.R'],phg:.7},1.2,1.0)]},
 almejas:{rot:.2,F:0,gr:.3,keys:[K({rt:[0,0,1.5708],aR:{a:3.22,e:.12,f:.1},aL:{f:.9,a:.2,e:1.2},l:{f:.85,k:1.65,p:.2},hd:[0,0,-.1]},1.0,.2),K({rt:[0,0,1.5708],aR:{a:3.22,e:.12,f:.1},aL:{f:.9,a:.2,e:1.2},l:{f:.85,k:1.65,p:.2},lL:{f:.75,a:.45,r:.75,t:0},hd:[0,0,-.1]},1.1,.6)]},
 puntaFlex:{rot:1.05,F:0,props:['esterilla'],keys:[K({rt:[-.05,0,0],a:{f:-.35,a:.25,e:.1},l:{f:1.55,p:-.35,t:.02}},1.0,.5),K({rt:[-.05,0,0],a:{f:-.35,a:.25,e:.1},l:{f:1.55,p:.85,t:.02}},1.0,.7)]},
 empeine:{rot:1.15,F:0,props:['esterilla'],keys:[K({rt:[.05,0,0],a:{f:.22,a:.12,e:.75},l:{f:1.18,k:2.70,p:.85,a:.03}},1.3,.4),K({rt:[-.42,0,0],hd:[.1,0,0],a:{f:-.45,a:.25,e:.05},l:{f:.71,k:2.70,p:.95,a:.03}},1.5,1.6)]},
 linea:VAR('caminar',{},p=>{for(const a of['aL','aR'])p[a]={...p[a],a:1.4,f:.1,e:.1};for(const l of['lL','lR'])p[l].a=-.045}),
});
DEMOS.tripodeRecogido=VAR('tripodeRodillas',{},(p,i)=>{if(i){p.rt=[2.95,0,0];for(const l of[p.lL,p.lR]){l.f=1.75;l.k=2.3;l.a=.05}}});
{const b=DEMOS.burpee.keys;DEMOS.burpeeSinSalto={...DEMOS.burpee,keys:[b[0],b[1],K({...PLK,sh:.475,hz:0,step:1},.7,.4),K({rt:[1.15,0,0],sp:[.35,0,0],hd:[-.3,0,0],a:{f:1.55,e:.1},l:{f:2.45,k:2.25,p:-.1,a:.10},ry:.42,step:1},.7,.05),K({h0:1,a:{f:2.9,e:.05}},.7,.35)]};
const s=DEMOS.piernaLado.keys;DEMOS.soltarMano.keys=[s[0],[s[1][0],1.6,.8],K({rt:[0,0,.16],sp:[0,0,.10],hd:[0,0,-.1],aL:{a:1.45,e:.25},aR:{a:1.6,e:.25,f:.2},lL:{a:-.12,p:0},lR:{a:2.0,p:.7,t:1.0}},.9,1.2)];
const q=DEMOS.isquios.keys;DEMOS.pnf.keys=[[q[1][0],1.3,.3],K({...JSON.parse(JSON.stringify(q[1][0])),lR:{...q[1][0].lR,f:1.42}},.9,1.6),K({...JSON.parse(JSON.stringify(q[1][0])),lR:{...q[1][0].lR,f:1.80}},1.6,1.8)];
DEMOS.reyBarra={...DEMOS.reyBailarin,props:['barre:.92,0,.44,x'],keys:DEMOS.reyBailarin.keys.map(([p,t,h],i)=>[{...JSON.parse(JSON.stringify(p)),aL:{...p.aL,f:1.2,e:.5},hp:{L:i?1:[.12,.95,.44]},hg:.8},t,h])};
DEMOS.needleCorreaBarra={...DEMOS.needleCorrea,props:['barre:.92,0,.44,x','ban:mano.R|foot.R'],keys:DEMOS.needleCorrea.keys.map(([p,t,h],i)=>[{...JSON.parse(JSON.stringify(p)),aL:{...p.aL,f:1.5,e:.5},hp:{L:i?1:[.12,.95,.44]},hg:.8},t,h])};}
DEMOS.fondosBanda=VAR('fondos',{props:['paralelas','ban:mano.L|rodillas|mano.R']});
{const d=DEMOS.planchaLateral;DEMOS.planchaLateralPierna={...d};const p=JSON.parse(JSON.stringify(d.keys[0]));p[0].sp=[0,0,.05];DEMOS.planchaLateral={...d,keys:[d.keys[0],[p[0],1.6,.4]]}}
/* poses fijas de la pantalla del héroe */
const kp=(d,i)=>{const o=DEMOS[d];return {...o,keys:[o.keys[i]],pv:null}};
Object.assign(PZ,{idle:{keys:[K({rt:[0,.06,-.025],sp:[-.02,-.05,.05],hd:[.02,.02,.04],aL:{a:.20,f:.06,e:.32},aR:{a:.16,f:-.02,e:.24},lL:{a:.07,f:.10,k:.16,t:.30},lR:{a:.0}},.5,1)]},
 gimnasia:kp('arabesque',1),flexibilidad:kp('splitFrontal',2),calistenia:kp('pino',0),carrera:{F:1,keys:[K({rt:[.12,0,0],sp:[.03,.12,0],hd:[-.08,-.08,0],aL:{f:-.75,e:1.45,a:.1},aR:{f:.60,e:1.65,a:.05},lL:{f:1.05,k:1.35,p:.1},lR:{f:-.42,k:.22,p:.55},g:.6},.5,1)]},
 fuerza:{keys:[K({sp:[-.05,0,0],a:{a:1.48,f:.08,e:2.05,o:1.45,r:.3},l:{a:.12,t:.3},g:1},.5,1)]},needle:kp('needle',3),puente:kp('puente',1),spagat:kp('spagat',2)});
/* ejercicio -> demo. El nombre llega sin tildes y en minúsculas; gana la primera regla que encaja */
const MAP=[
 // nombres exactos de las habilidades
 [/^flexion$/,'flexion'],[/^sentadilla a una pierna$/,'pistol'],[/^sentadilla con barra$/,'sentadillaBarra'],[/^arco de la sierpe$/,'puenteTobillos'],[/^corredor de/,'correr'],[/^hombros libres$/,'hombros'],[/^pierna tras la cabeza$/,'piernaDetras'],[/^bajar a puente$/,'bajarPuente'],[/^cobra real$/,'cobraReal'],[/^nadador$/,'nadar'],[/^kilometro veloz$/,'sprint'],[/^(media )?maraton/,'correr'],[/^extension lateral$/,'piernaLado'],[/^extension lateral sin/,'soltarMano'],[/^mortal atras/,'mortalAtras'],[/^kip-up$/,'kipup'],
 // flexiones
 [/retraccion escapular en pared/,'escapularPared'],[/flexion en pino parcial/,'hspuParcial'],[/flexion en pino contra la pared|negativas en pino/,'hspuPared'],[/flexion(es)? en pino/,'hspu'],
 [/pica (con pies elevados|en banco)|en pica con pies elevados/,'picaElevada'],[/en pica/,'pica'],[/(flexiones|flexion).*planche/,'plancheLeanFlexion'],[/planche lean$|planche lean con/,'plancheLean'],
 [/flexiones en pared/,'flexionPared'],[/flexion.*rodillas.*diamante|diamante con rodillas/,'flexionDiamanteRodillas'],[/diamante inclinadas|manos juntas \(inclinadas/,'flexionDiamanteInclinada'],[/diamante/,'flexionDiamante'],
 [/a una mano inclinada/,'flexionUnaInclinada'],[/flexion(es)? a una mano/,'flexionUna'],[/arquera|asimetrica|manos separadas|manos muy abiertas/,'flexionArquera'],[/mano sobre balon/,'flexionBalon'],
 [/flexiones (excentricas|negativas)/,'flexionLenta'],[/flexiones con pausa/,'flexionPausa'],[/codos pegados|brazos flexionados/,'flexionPegada'],[/flexion(es)?.*inclinad/,'flexionInclinada'],[/flexiones con rodillas/,'flexionRodillas'],[/^(\d+ )?flexiones( |$)|^flexion completa/,'flexion'],
 // planchas
 [/lateral con elevacion/,'planchaLateralPierna'],[/plancha hollow/,'planchaAlta'], [/copenhague/,'copenhague'],[/plancha lateral/,'planchaLateral'],[/elevacion de hombros en plancha/,'planchaEscapular'],[/toques de hombro en pino/,'pinoHombro'],[/toques de hombro/,'planchaHombro'],[/plancha con elevacion de brazo/,'planchaBrazo'],[/plancha con rodillas en codos/,'planchaRodilla'],[/plancha con salto/,'planchaSalto'],[/plancha (alta|con brazos)|plancha pegada/,'planchaAlta'],
 // barra de dominadas
 [/muscle-up con banda|transicion con banda|muscle-up con salto|asistido con salto|salto a barra/,'muscleupBanda'],[/negativas de transicion/,'muscleupLento'],[/muscle-up/,'muscleup'],
 [/colgado con barbilla/,'mantenerBarbilla'],[/colgado con peso/,'colgadoLastrado'],[/colgado activo|dominadas escapulares/,'colgadoActivo'],
 [/elevacion lateral de piernas colgado/,'lateralColgado'],[/rodillas colgado/,'rodillasColgado'],[/piernas colgado/,'elevPiernasColgado'],[/colgado/,'colgado'],
 [/dominada con front lever|remo con front lever/,'frontRemo'],[/negativas desde inversion|negativas de front lever$/,'frontLento'],[/negativas de front lever/,'frontTuckLento'],[/tuck front lever avanzado/,'frontTuckAv'],[/tuck front lever/,'frontTuck'],[/front lever con una/,'frontUna'],[/front lever a horcajadas/,'frontHorcajadas'],[/front lever/,'frontLever'],
 [/negativas lastradas|dominada.* lastrada|dominada con un|un 25% extra|peso extra$/,'dominadaLastrada'],[/negativas (de 8|lentas|con salto)|bajadas lentas de 5/,'dominadaLenta'],[/dominadas.*banda/,'dominadaBanda'],[/agarre ancho/,'dominadaAncha'],[/dominada(s)? explosiva|dominada con barbilla/,'dominadaExplosiva'],[/dominada/,'dominada'],
 [/remo australiano con pies|remo invertido con pies/,'remoInvertidoPies'],[/remo australiano|remo invertido/,'remoInvertido'],
 [/tuck planche.*avanzad/,'plancheTuckAv'],[/tuck planche/,'plancheTuck'],[/planche a horcajadas/,'plancheHorcajadas'],[/planche/,'planche'],
 [/bandera con (rodillas|piernas)/,'banderaTuck'],[/bandera con una/,'banderaUna'],[/negativas de bandera/,'banderaLenta'],[/bandera/,'bandera'],
 [/dragon flag con rodillas/,'dragonRodillas'],[/dragon flag con una/,'dragonUna'],[/(lentas|negativas) de dragon/,'dragonLento'],[/dragon/,'dragonFlag'],
 // fondos
 [/fondo(s)? en barra/,'fondosBarra'],[/fondos con banda/,'fondosBanda'],[/soporte estatico/,'soporteParalelas'],[/negativas.*paralelas|bajadas lentas en paralelas/,'fondosLentos'],[/fondos.*pausa/,'fondosPausa'],[/fondo(s)? lastrado|fondos con un/,'fondosLastrados'],[/rodillas dobladas$/,null],[/fondos en banco con rodillas/,'fondosBancoDoblado'],[/fondos.*banco/,'fondosBanco'],[/fondo/,'fondos'],
 // pesas
 [/triceps con banda/,'tricepsBanda'],[/triceps/,'triceps'],[/biceps con banda/,'curlBanda'],[/biceps/,'curl'],[/face pull/,'facePull'],[/elevaciones laterales$/,'elevLaterales'],
 [/remo con mancuerna/,'remoMancuerna'],[/remo con banda/,'remoBanda'],[/remo con pausa/,'remoBarraPausa'],[/remo/,'remoBarra'],
 [/press con mancuernas/,'pressMancuernas'],[/press inclinado/,'pressInclinado'],[/agarre cerrado/,'pressCerrado'],[/press con pausa/,'pressPausa'],[/press de hombros/,'pressHombros'],[/push press/,'pushPress'],[/press militar/,'pressMilitar'],[/press/,'pressBanca'],
 [/rumano a una/,'rumanoUna'],[/rumano/,'rumano'],[/peso muerto/,'pesoMuerto'],
 [/bulgara con peso/,'bulgaraPeso'],[/bulgara/,'bulgara'],[/sentadilla frontal/,'sentadillaFrontal'],[/sentadilla profunda con pausa/,'sentadillaPausa'],[/sentadilla con pausa/,'sentadillaBarraPausa'],[/sentadilla (trasera|pesada|trabajo|con medio|con 3|con tu|con 1)/,'sentadillaBarra'],
 // sentadillas y piernas
 [/isometrica con una pierna/,'sillaUna'],[/silla de pared con peso/,'sillaPeso'],[/silla de pared|isometrica en pared/,'silla'],
 [/a una pierna (sentandote|en banco|hasta un)|pistol sobre banco/,'pistolBanco'],[/pistol con apoyo/,'pistolApoyo'],[/negativas de pistol/,'pistolLento'],[/pistol/,'pistol'],
 [/apoyo en trx/,'sentadillaApoyo'],[/cuclillas/,'cuclillasGiro'],[/sentadilla de rana/,'rana'],[/cosaco/,'cosaco'],[/zancadas atras/,'zancadaAtras'],[/fortalecimiento de piernas|sentadillas y zancadas/,'zancada'],
 [/sentadillas? (con peso corporal|profunda)|^sentadillas?$/,'sentadilla'],[/estocada baja con rotacion/,'estocadaRotacion'],[/estocada|zancada baja/,'estocadaBaja'],
 [/movilidad de tobillo/,'rodillaPared'],[/estiramiento de gemelos/,'gemelosPared'],[/talones a una pierna|elevacion de talon$/,'talonesUna'],[/releve/,'releveUna'],[/puntillas/,'equilibrioPuntas'],[/elevacion de talones|gemelos/,'talones'],
 [/salto de caja|salto agrupado a|aterrizaje controlado/,'saltoCaja'],[/entradas con rodillas al pecho/,'saltoRodillas'],[/salto con giro|cuarto con salto/,'saltoGiro'],[/sentadilla(s)? (con salto|explosiva)|pliom|salto a rebote/,'saltar'],
 // glúteo, isquios, abdomen
 [/hip thrust.*pausa/,'hipThrustPausa'],[/hip thrust/,'hipThrust'],[/isquios con balon/,'curlBalon'],[/(gluteo(s)?|isquios) a una pierna/,'puenteGluteoUna'],[/gluteos mantenido/,'puenteGluteoPausa'],[/hiperextension inversa/,'hiperextInv'],[/hiperextension/,'hiperext'],[/activacion de gluteos|almejas/,'almejas'],[/puente de gluteo|core y gluteo/,'puenteGluteo'],
 [/caderas explosiva|salto de caderas/,'kipup'],[/nordico con banda|bajada asistida con banda/,'nordicoBanda'],[/nordico|bajada(s)? lenta(s)?/,'nordico'],[/abducciones con banda/,'abduccionBanda'],
 [/pulsos? de compresion|compresion/,'compresion'],[/tuck sit/,'lsitTuck'],[/l-sit con una/,'lsitUna'],[/l-sit/,'lsit'],[/piernas? tumbado/,'piernasTumbado'],[/elevacion de rodillas al pecho/,'rodillasPecho'],[/rueda abdominal/,'abdominalRueda'],[/hollow/,'hollow'],[/dead bug|fortalecimiento de core/,'deadbug'],
 // pino y equilibrio sobre manos
 [/pino mirando/,'pinoFrente'],[/separaciones de la pared|un pie tocando|toque de pared/,'pinoSeparar'],[/salida en rueda/,'rueda'],[/empuje escapular en pino/,'pinoEscapular'],[/patada a pino/,'pinoPatada'],[/caminar en pino/,'pinoCaminar'],[/pino de cabeza en pared/,'pinoCabezaPared'],[/pino de cabeza/,'pinoCabeza'],[/tripode con rodillas/,'tripodeRodillas'],[/tripode|entrada controlada|elevacion de hombros$/,'tripodeRecogido'],
 [/^plancha/,'plancha'],[/pino.*pared|elevacion de piernas en pared|pies en la pared/,'pinoPared'],[/pino|equilibrio sobre manos/,'pino'],[/cuervo con un pie/,'cuervoUnPie'],[/cuervo de lado/,'cuervoLado'],[/cuervo/,'cuervo'],
 // acrobacia
 [/balanceo de espalda/,'bolaEspalda'],[/rodada atras|rodar atras con manos|balanceo hacia atras/,'rodadaAtras'],[/rodar de lado/,'rodarLado'],[/empuje de manos/,'volteretaPlancha'],[/voltereta atras a plancha/,'volteretaPlancha'],[/voltereta atras/,'volteretaAtras'],[/voltereta/,'voltereta'],
 [/empuje a puente/,'kipupPuente'],[/kip-up/,'kipup'],[/mortal/,'mortalAtras'],[/patadas de burro/,'burro'],[/empuje de hombros/,'pinoEscapular'],[/rueda con rodillas/,'ruedaDoblada'],[/rueda a una mano/,'ruedaUna'],[/rondada/,'rondada'],[/salto en impulso|entrada con carrerilla/,'impulso'],[/rueda/,'rueda'],[/linea recta/,'linea'],
 // hombros y espalda
 [/munecas/,'munecas'],[/rotaciones externas|banda de resistencia/,'rotExterna'],[/rotacion interna/,'rotIntExt'],[/una por arriba/,'toalla'],[/manos unidas/,'manosEspalda'],[/toalla/,'toalla'],[/cuadrupedia/,'cuadrupedia'],[/hombros en mesa|estiramiento de hombros/,'hombrosMesa'],[/hombros.*pared|^apertura de hombros$/,'hombrosPared'],[/dislocacion|movilidad de hombros|anchura de hombros|hombros/,'hombros'],
 [/pecho en pared/,'pechoPared'],[/dorsal/,'dorsalPoste'],[/pecho a las rodillas|pecho a 10 cm de las/,'pinza'],[/pecho al frente|pecho a \d|pancake: pecho/,'pancake'],[/apertura|pecho$/,'aperturaPecho'],[/rodillo/,'rodilloToracico'],[/cobra con extension$|^cobra activa/,'cobraActiva'],[/cobra real|en cobra|tocando la cabeza/,'cobraReal'],[/cobra|extension toracica|extension de columna/,'cobra'],
 // puentes
 [/camello/,'camello'],[/inversion atras/,'inversionAtras'],[/kickover/,'kickover'],[/arco de pie|arco con apoyo|puente en pared|puente con apoyo en pared/,'arcoPared'],[/pasos de manos en la pared|puente por la pared/,'puentePared'],[/puente con manos elevadas/,'puenteElevado'],[/balanceo/,'puenteBalanceo'],[/puente con una pierna/,'puenteUna'],[/agarrando tobillos|agarrar los tobillos|manos en talones|tocar los talones/,'puenteTobillos'],[/puente (con pasos|caminando|con las manos)|de los pies$/,'puenteCorto'],[/bajar a puente|(subir y bajar|bajar y subir) del/,'bajarPuente'],[/puente/,'puente'],
 // cadera, isquios y aperturas
 [/estiramiento de isquios$|medio split/,'medioSplit'],[/isquios con banda/,'isquiosBanda'],[/contraer/,'pnf'],[/^(fortalecer: )?elevaciones activas( de pierna)?$|elevacion activa de pierna$|piernas rectas$/,null],[/elevaciones activas$|^elevacion activa de pierna$|^elevaciones activas de pierna$|elevacion de piernas rectas/,'piernaActivaSentado'],
 [/elevacion (activa )?de pierna atras/,'piernaAtrasTumbada'],[/oversplit|pie delantero/,'oversplit'],[/split de pie/,'splitPie'],[/split.*bloques|cadera a 30/,'splitBloques'],[/sliders|asistido/,'splitManos'],[/split|cadera a [12]0/,'splitFrontal'],
 [/spagat.*bloques/,'spagatBloques'],[/spagat.*(manos|poco a poco)|spagat lateral con la|cadera a 25/,'spagatManos'],[/spagat/,'spagat'],[/straddle/,'straddlePared'],[/pancake activo/,'pancakeActivo'],[/lateral de tronco/,'pancakeLateral'],[/pancake|piernas abiertas/,'pancake'],
 [/rana/,'rana'],[/mariposa/,'mariposa'],[/palmas/,'palmasSuelo'],[/tronco de pie|^de pie, dedos/,'flexTronco'],[/pinza sentado con correa/,'pinzaCorrea'],[/pinza/,'pinza'],
 [/sofa/,'sofa'],[/psoas|movilidad de cadera/,'psoas'],[/estiramiento de cadera|figura 4/,'figura4'],[/rotacion.*cadera|90\/90/,'rotCadera'],[/cuadriceps/,'cuadriceps'],[/punta y flex/,'puntaFlex'],[/empeine/,'empeine'],
 [/pie a la frente/,'pieFrente'],[/pie por encima/,'pieEncima'],[/pierna detras/,'piernaDetras'],
 // bailarina
 [/tendu/,'tendu'],[/arabesque.*(barra|con apoyo)/,'arabesqueBarra'],[/penche.*barra/,'penche'],[/arabesque|penche/,'arabesque'],
 [/rey bailarin.*(correa|dos manos)/,'reyCorrea'],[/rey bailarin en la barra/,'reyBarra'],[/rey bailarin|agarrar el pie atras|empujando el pie/,'reyBailarin'],[/escorpion.*(barra)/,'escorpionBarra'],[/escorpion|pie junto a la cabeza/,'escorpion'],[/paloma con pie/,'palomaPie'],[/paloma real/,'palomaReal'],[/paloma/,'paloma'],[/needle con correa en la barra/,'needleCorreaBarra'],[/needle con correa/,'needleCorrea'],[/needle/,'needle'],
 [/battement/,'battement'],[/soltar la mano/,'soltarMano'],[/pierna al lado en la barra/,'piernaBarra'],[/tumbada con correa/,'lateralCorrea'],[/elevaciones laterales de piernas/,'lateralTumbado'],[/laterales activas|elevacion lateral/,'piernaLatActiva'],[/pierna libre/,'piernaLibre'],[/y-balance|pierna al lado/,'piernaLado'],
 // cardio y equilibrio
 [/burpees sin salto/,'burpeeSinSalto'],[/burpee/,'burpee'],[/saltos sin comba/,'saltosPies'],[/dobles|de doble|doble salto/,'combaDoble'],[/comba|saltos/,'comba'],[/salto/,'saltar'],
 [/tabla/,'patadaTabla'],[/pull buoy/,'pullBuoy'],[/respiracion bilateral|tecnica de respiracion/,'nadarRespira'],[/nad[ao]|brazada|series de (25|50) m$/,'nadar'],
 [/caminata|caminar$/,'caminar'],[/skipping/,'skipping'],[/salidas/,'salida'],[/aceleraciones|series de [68]0 m|series de 100 m|series de 200 m rap|sprint|100 m en|en menos de 1\d s/,'sprint'],
 [/corr|rodaje|tirada|tempo|fartlek|series|intervalos|cuestas|taper|ritmo|carrera|km/,'correr'],
 [/ojos cerrados/,'equilibrioPared'],[/cojin|inestable/,'cojin'],[/equilibrio|a una pierna/,'equilibrio'],[/respiracion|mantener/,'respirar']].filter(m=>m[1]);
const NRM=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim(),MEM={};
function demoFor(name){const n=NRM(name);if(MEM[n])return MEM[n];for(const [re,k] of MAP)if(re.test(n))return MEM[n]=k;return 'estirar'}
/* ---------- preparación de demos: apoyos, raíz y encuadre ---------- */
const lerp=(a,b,t)=>a+(b-a)*t,mean2=(a,b)=>a.clone().add(b).multiplyScalar(.5);
const floorHand=(g,yaw,dir)=>basis(new T.Vector3(g*(yaw??.12),0,dir||1),new T.Vector3(-g,0,g*0+(yaw??.12)));
/* altura de cadera del cuerpo con el que se afinaron las manos fijas; el resto de cuerpos escala manos, paredes y barras */
const JREF=.8409;
/* palma plana en una pared: de frente (z), detrás con los dedos abajo (-z) o al lado izquierdo con la mano atrás (x) */
const PAL={z:g=>basis(new T.Vector3(g*.1,1,0),new T.Vector3(-g,.1,0)),'-z':g=>basis(new T.Vector3(0,-1,0),new T.Vector3(-g,0,0)),x:()=>basis(new T.Vector3(0,.15,-1),new T.Vector3(0,1,.15))};
const footF=(C,s)=>new T.Vector3(0,0,1).applyQuaternion(C['foot.'+s]);
const soleLow=(P,C,s)=>footF(C,s).y<-.45?Math.min(P['heel.'+s].y,P['ball.'+s].y):Math.min(P['heel.'+s].y,P['ball.'+s].y,P['tip.'+s].y);
/* busca el giro rt.x que deja los hombros a la altura pedida (o los talones en el suelo) */
function tune(U,p,f){const x0=p.rt[0];let lo=x0-.75,hi=x0+.75,best=null;const N=24;let pv=null;for(let i=0;i<=N;i++){const x=lo+(hi-lo)*i/N,v=f(x);if(pv&&pv.v*v<=0&&(!best||Math.abs(x-x0)<Math.abs(best.b-x0)))best={a:pv.x,b:x,va:pv.v};pv={x,v}}
 if(!best){let m=1e9,r=x0;for(let i=0;i<=N;i++){const x=lo+(hi-lo)*i/N,v=Math.abs(f(x));if(v<m){m=v;r=x}}p.rt[0]=r;return}
 let {a,b,va}=best;for(let i=0;i<14;i++){const m=(a+b)/2,v=f(m);if(v*va>0){a=m;va=v}else b=m}p.rt[0]=(a+b)/2}
function compile(U,d){const H=d.H||null,out=[],S2=[['L',1],['R',-1]];let prev=null,handT=null;const ank=U.J[U.names.indexOf('foot.L')][1];
 d.keys.forEach((k,i)=>{const p=JSON.parse(JSON.stringify(k[0]));{const ls=U.J[0][1]/.85;const Z0=new T.Vector3();if(p.sh!=null)tune(U,p,x=>{p.rt[0]=x;const c=canon(p),q=fk(U,c,Z0),y=p.kn?Math.min(q['lowerleg01.L'].y,q['lowerleg01.R'].y)-.055:Math.min(soleLow(q,c,'L'),soleLow(q,c,'R'));return (q['upperarm01.L'].y+q['upperarm01.R'].y)/2-y-(p.sh-(H&&H.h||0))*ls-(H&&H.h||0)});
   if(p.fl)tune(U,p,x=>{p.rt[0]=x;const c=canon(p),q=fk(U,c,Z0);return Math.min(q['heel.L'].y,q['heel.R'].y)-(q['wrist.L'].y+q['wrist.R'].y)/2+H.h-.075})}
  for(const q of['lL','lR'])if(p.ff)p[q].p=p[q].f-p[q].k-p.rt[0];const C=canon(p);let rp=new T.Vector3(),P=fk(U,C,rp);const K_={p,tr:k[1],hold:k[2],c:{},air:p.air||0};const sup=p.sup||d.sup;
  C.grip={L:p.g??d.gr??(H&&H.m!=='suelo'?1:.22),R:p.g??d.gr??(H&&H.m!=='suelo'?1:.22)};
  const fixed=H&&(H.m==='barra'||H.m==='paral'||H.m==='poste')&&!p.h0;
  if(fixed){const T_={};for(const [s,g] of S2){const wd=C['wrist.'+s],dr=V3.set(0,-1,0).applyQuaternion(wd),up=P['wrist.'+s].y>P['upperarm01.'+s].y;T_[s]=H.m==='poste'?new T.Vector3(H.z||0,g>0?H.h+(p.hs??H.s)/2:H.h-(p.hs??H.s)/2,0):new T.Vector3(g*(p.hx??H.x),H.h+(up?-.075:.055),H.z||0)}
   const m=mean2(T_.L,T_.R),w=mean2(P['wrist.L'],P['wrist.R']);rp=m.sub(w);if(p.dy)rp.y+=p.dy;if(p.dz)rp.z+=p.dz;P=fk(U,C,rp);for(const [s] of S2)K_.c['h'+s]={t:T_[s],k:H.m}}
  else if(sup==='h'){const w=mean2(P['wrist.L'],P['wrist.R']);rp.set(0,(H&&H.h||0)+.035-w.y,0);P=fk(U,C,rp)}
  else if(p.ry!=null){rp.y=p.ry==='p'?prev.rp.y:p.ry*(d.props&&/banco|respaldo|sop:0_|agua/.test(d.props.join())?1:U.J[0][1]/JREF);P=fk(U,C,rp)}
  else{let mn=lowest(U,C);if(H&&H.m==='suelo'&&!p.h0||d.sup==='p'||p.ph){const c=[];lowestNoArm(U,C,c,d.sup==='p'&&d.bh);mn=c[0]}const so=Math.min(...S2.map(([s])=>soleLow(P,C,s)));if(p.sh!=null)mn=p.kn?Math.min(P['lowerleg01.L'].y,P['lowerleg01.R'].y)-.055:so;else if(sup==='f')mn=so;else mn=Math.min(mn,d.bh?1e9:so);rp.y=(p.bh??d.bh??0)-(p.bh!=null&&d.F===0?so:mn);P=fk(U,C,rp)}
  if(p.dy&&!fixed){rp.y+=p.dy;P=fk(U,C,rp)}
  // pies
  const feet=S2.filter(([s])=>d.F!==0&&p.F!==0&&!K_.air&&(p.ff||soleLow(P,C,s)<.04)&&(!p.F1||p.F1===s)).map(x=>x[0]);
  const sp=feet.length===2?P['foot.L'].clone().sub(P['foot.R']):null;let step=!prev||p.step;
  if(prev&&sp&&prev.sp&&Math.hypot(sp.x-prev.sp.x,sp.z-prev.sp.z)>.12)step=1;
  const cont=prev&&!fixed?feet.filter(s=>prev.c['f'+s]):[];
  if(cont.length&&!step){const m=new T.Vector3();cont.forEach(s=>{const a=prev.c['f'+s].t,b=P['foot.'+s];m.x+=(a.x-b.x)/cont.length;m.z+=(a.z-b.z)/cont.length});rp.x+=m.x;rp.z+=m.z;P=fk(U,C,rp)}
  if(d.pv&&prev&&!fixed){const a=P[d.pv]?prev.P[d.pv]:mean2(prev.P[d.pv+'.L'],prev.P[d.pv+'.R']),b=P[d.pv]?P[d.pv]:mean2(P[d.pv+'.L'],P[d.pv+'.R']);rp.x+=a.x-b.x;rp.z+=a.z-b.z;P=fk(U,C,rp)}
  if(p.rx!=null)rp.x=p.rx;if(p.rz!=null)rp.z=p.rz;if(p.dx)rp.x+=p.dx;if(p.dz1)rp.z+=p.dz1;if(p.rx!=null||p.rz!=null||p.dx||p.dz1)P=fk(U,C,rp);
  for(const s of feet){const f=V3.set(0,0,1).applyQuaternion(C['foot.'+s]).clone(),flat=Math.abs(f.y)<(d.toes?.0:.5)&&V4.set(0,1,0).applyQuaternion(C['foot.'+s]).y>.5,t=P['foot.'+s].clone();let q=C['foot.'+s].clone();if(flat){t.y=ank;f.y=0;q=basis(new T.Vector3(0,-1,0),f)}else t.y-=soleLow(P,C,s);
   if(!step&&cont.includes(s)){const a=prev.c['f'+s].t;t.x=a.x;t.z=a.z}K_.c['f'+s]={t,q,flat}}
  // pies y manos en un punto fijo: [x,y,z] o 1 para conservar el de la clave anterior
  if(p.fp)for(const s in p.fp){const v=p.fp[s],pf=prev&&prev.c['f'+s],a=v===1?pf:v==='k'?{t:P['foot.'+s].clone()}:v.length>3?{t:pf.t.clone().add(new T.Vector3(...v.slice(0,3)))}:{t:new T.Vector3(...v)};if(a)K_.c['f'+s]={t:a.t.clone(),q:p.fq&&p.fq[s]?eq(...p.fq[s]):C['foot.'+s].clone(),flat:true}}
  // manos en el suelo o en un apoyo bajo
  if(H&&H.m==='suelo'&&!p.h0){if(!handT||p.hstep){const sh=mean2(P['upperarm01.L'],P['upperarm01.R']);handT={};let z=p.hz??H.z;if(H.esc)z*=U.J[0][1]/JREF;S.handZ=0;for(const [s,g] of S2)handT[s]=new T.Vector3(z==null?P['wrist.'+s].x:g*H.x+(H.dx||0),(H.h||0)+.036+(H.hs&&H.hs[s]||0),z==null?P['wrist.'+s].z:sh.z+z)}
   if(sup==='h'){const m=mean2(handT.L,handT.R).sub(mean2(P['wrist.L'],P['wrist.R']));rp.x+=m.x;rp.z+=m.z;P=fk(U,C,rp)}
   for(const [s,g] of S2){if((p.solo||H.solo)&&(p.solo||H.solo)!==s)continue;K_.c['h'+s]={t:handT[s].clone(),k:'suelo',q:H.fist?null:floorHand(g,H.yaw,H.dir),grip:H.fist?1:.0}}out.handZ=out.handZ??handT.L.z}
  else if(H&&H.m==='pared'&&!p.h0){if(!handT){const sh=mean2(P['upperarm01.L'],P['upperarm01.R']);handT={z:sh.z+H.d};for(const [s,g] of S2)handT[s]=new T.Vector3(g*H.x,sh.y-.06+(H.y||0),handT.z-.03);out.handZ=handT.z}for(const [s,g] of S2)K_.c['h'+s]={t:handT[s].clone(),k:'suelo',q:basis(new T.Vector3(g*.1,1,0),new T.Vector3(-g,.1,0)),grip:0}}
  else if(H&&(H.m==='barraM'||H.m==='hombros'))for(const [s] of S2)K_.c['h'+s]={k:H.m};
  if(p.ph)for(const e of p.ph){const [s,j]=e.split('>');K_.c['h'+s]={k:'pie',j:j||'foot.'+s,g:p.phg??.5}}
  if(p.hp)for(const s in p.hp){const v=p.hp[s],a=v===1?(prev&&prev.c['h'+s]):{t:new T.Vector3(...v).multiplyScalar(U.J[0][1]/JREF)};if(a)K_.c['h'+s]={t:a.t.clone(),k:'suelo',q:p.hw?PAL[p.hw](s==='L'?1:-1):p.hq?floorHand(s==='L'?1:-1,p.hq===1?.1:p.hq):null,grip:p.hg??.9}}
  K_.P=P;K_.sp=sp;K_.L=local(C);K_.C=C;K_.rp=rp;K_.grip=C.grip;out.push(K_);prev=K_});
 return out}
function lowestNoArm(U,C,o,tr){const S=U.smp,K0=tr?'smpT':'smpB';if(!U[K0]){const ar=new Set(U.names.map((n,i)=>(tr?/^(upperarm|lowerarm|wrist|finger|lowerleg|upperleg|foot|toe)/:/^(upperarm|lowerarm|wrist|finger)/).test(n)?i:-1));const id=[];for(let i=0;i<S.p.length/3;i++){let a=0;for(let k=0;k<4;k++)if(ar.has(S.si[i*4+k]))a+=S.sw[i*4+k];if(a<.3)id.push(i)}U[K0]={p:new Float32Array(id.flatMap(i=>[...S.p.subarray(i*3,i*3+3)])),si:new Uint16Array(id.flatMap(i=>[...S.si.subarray(i*4,i*4+4)])),sw:new Float32Array(id.flatMap(i=>[...S.sw.subarray(i*4,i*4+4)]))}}
 const t=U.smp;U.smp=U[K0];o[0]=lowest(U,C);U.smp=t}
/* fotograma: mezcla de dos claves + apoyos */
function solve(U,d,a,b,e,dyn){const L=mixL(a.L,b.L,e),C=world(L),rp=a.rp.clone().lerp(b.rp,e);const air=lerp(a.air,b.air,e);C.grip={L:lerp(a.grip.L,b.grip.L,e),R:lerp(a.grip.R,b.grip.R,e)};C.es=lerp((a.C&&a.C.es)||0,b.C.es||0,e);C.ep=lerp((a.C&&a.C.ep)||0,b.C.ep||0,e);
 if(dyn){const n=lerp((a.p&&a.p.na)||0,b.p.na||0,e);let y=lowest(U,C);if(n>0){const c=[];lowestNoArm(U,C,c);y=lerp(y,c[0],n)}rp.y=-y}rp.y+=air;let P=fk(U,C,rp);const H=d.H;
 for(const [s,g] of [['L',1],['R',-1]]){
  const fa=a.c['f'+s],fb=b.c['f'+s];if((fa||fb)&&!dyn){const w=fa&&fb?1:fa?1-e:e,t=fa&&fb?fa.t.clone().lerp(fb.t,e):(fa||fb).t.clone(),q=fa&&fb?fa.q.clone().slerp(fb.q,e):(fa||fb).q;if(fa&&fb){const ds=Math.hypot(fa.t.x-fb.t.x,fa.t.z-fb.t.z);if(ds>.08&&!d.slide)t.y+=Math.min(.07,ds*.25)*Math.sin(Math.PI*e)}
    ik(U,C,P,s,'leg',t,w*w*(3-2*w));C['foot.'+s].slerp(q,w);C['toe3-1.'+s]=C['foot.'+s].clone();if(!(fa||fb).flat){const f=V1.set(0,0,1).applyQuaternion(C['foot.'+s]);if(f.y<-.45&&d.toes!==0){const up=V3.set(0,1,0).applyQuaternion(C['foot.'+s]),y=V2.set(f.x-f.y*up.x,0,f.z-f.y*up.z);if(y.length()>.05)C['toe3-1.'+s]=C['foot.'+s].clone().slerp(basis(new T.Vector3(0,-1,0),y.clone()),.75*w)}}}
  const ha=a.c['h'+s],hb=b.c['h'+s];if(ha||hb){const k=(ha||hb).k,w0=ha&&hb?1:ha?1-e:e,w=w0*w0*(3-2*w0);
   if(k==='barraM'||k==='hombros')continue;
   if(ha&&hb&&ha.k!==hb.k&&(ha.k==='pie'||hb.k==='pie')){const tp=h=>{if(h.k!=='pie')return h.t.clone();const j=h.j,q=P[j].clone().add(new T.Vector3(j.startsWith('foot')?g*.035:g*.05,j.startsWith('foot')?-.01:-.03,j.startsWith('foot')?.02:-.02).applyQuaternion(C[j]));return q.addScaledVector(q.clone().sub(P['upperarm01.'+s]).normalize(),-.05)};
    ik(U,C,P,s,'arm',tp(ha).lerp(tp(hb),e),1);const o=ha.k==='pie'?hb:ha,wo=ha.k==='pie'?e:1-e;if(o.q)C['wrist.'+s].slerp(o.q,wo*wo*(3-2*wo));continue}
   if(k==='pie'){const j=(ha&&ha.j)||hb.j,q=j.split('.')[1],t=P[j].clone();if(j.startsWith('foot'))t.add(V1.set((s==='L'?.035:-.035),-.01,.02).applyQuaternion(C[j]));else t.add(V1.set((s==='L'?.05:-.05),-.03,-.02).applyQuaternion(C[j]));const d0=t.clone().sub(P['upperarm01.'+s]).normalize();t.addScaledVector(d0,-.05);ik(U,C,P,s,'arm',t,w);C.grip[s]=lerp(C.grip[s],(ha||hb).g,w);continue}
   const t=ha&&hb?ha.t.clone().lerp(hb.t,e):(ha||hb).t.clone();ik(U,C,P,s,'arm',t,w,d.codo?new T.Vector3(g*.75,-.8,-.25).applyQuaternion(C.spine01):null);
   if(k==='suelo'){const q=(ha||hb).q;if(q)C['wrist.'+s].slerp(q,w);C.grip[s]=lerp(C.grip[s],(ha||hb).grip,w)}
   else{const fd=P['wrist.'+s].clone().sub(P['lowerarm01.'+s]).normalize();let th=k==='barra'?new T.Vector3(H.sup?g:-g,0,0):k==='poste'?new T.Vector3(0,g>0?1:1,0):new T.Vector3(0,0,1);if(k==='barra'){fd.x*=.3}else if(k==='paral')fd.z*=.4;C['wrist.'+s].slerp(basis(fd.normalize(),th),w)}}}
 if(H&&(H.m==='barraM'||H.m==='hombros')){let c;if(H.m==='hombros')c=V1.set(0,-.045,-.088).applyQuaternion(C.spine01).add(P.neck01).clone();else{c=mean2(P['wrist.L'],P['wrist.R']);c.y+=lerp((a.p&&a.p.bdy)||0,b.p.bdy||0,e);c.z+=lerp((a.p&&a.p.bdz)||0,b.p.bdz||0,e)}
  for(const [s,g] of [['L',1],['R',-1]]){const t=c.clone();t.x=g*H.x;if(H.m==='hombros'){t.y-=.02;t.z-=.03}ik(U,C,P,s,'arm',t,1);const fd=P['wrist.'+s].clone().sub(P['lowerarm01.'+s]).normalize();fd.x*=.3;C['wrist.'+s]=basis(fd.normalize(),new T.Vector3(H.sup?g:-g,0,0))}}
 return {C,rp,P}}
const palmAt=(C,P,s,g,o)=>(o||new T.Vector3()).set(-g*.026,-.078,.004).applyQuaternion(C['wrist.'+s]).add(P['wrist.'+s]);
/* ---------- aparatos ---------- */
let PROPS=[];const MAT={};
function pm(k){if(!MAT[k])MAT[k]={met:()=>new T.MeshStandardMaterial({color:0xc9c4be,roughness:.28,metalness:.85}),neg:()=>new T.MeshStandardMaterial({color:0x6e5548,roughness:.55}),goma:()=>new T.MeshStandardMaterial({color:0x453c38,roughness:.8}),rosa:()=>new T.MeshStandardMaterial({color:0xe88aa5,roughness:.6}),mad:()=>new T.MeshStandardMaterial({color:0xb9824f,roughness:.65}),pared:()=>new T.MeshStandardMaterial({color:0x8f8a82,emissive:0xb3a798,roughness:.95}),est:()=>new T.MeshStandardMaterial({color:0xd9e6dc,roughness:.95}),agua:()=>new T.MeshStandardMaterial({color:0x6fc3dc,transparent:true,opacity:.42,roughness:.12,depthWrite:false})}[k]();return MAT[k]}
const cyl=(r,l,m,ax,seg)=>{const g=new T.CylinderGeometry(r,r,l,seg||20);if(ax==='x')g.rotateZ(Math.PI/2);if(ax==='z')g.rotateX(Math.PI/2);return new T.Mesh(g,pm(m))};
function rbox(w,h,d,r,m){const s=new T.Shape(),a=w/2-r,b=d/2-r;s.absarc(a,b,r,0,Math.PI/2);s.absarc(-a,b,r,Math.PI/2,Math.PI);s.absarc(-a,-b,r,Math.PI,1.5*Math.PI);s.absarc(a,-b,r,1.5*Math.PI,2*Math.PI);const e=Math.min(.012,h/3),g=new T.ExtrudeGeometry(s,{depth:h-2*e,bevelEnabled:true,bevelSize:e*.8,bevelThickness:e,bevelSegments:3,curveSegments:8});g.rotateX(-Math.PI/2);g.translate(0,-h/2+e,0);return new T.Mesh(g,pm(m))}
const at=(o,x,y,z)=>{o.position.set(x,y,z);return o};
function plates(o,x,r){for(const s of[-1,1]){[[r,.035,'goma',0],[r*.93,.038,'neg',.0],[r*.72,.030,'goma',.034],[.03,.05,'met',.06]].forEach(([q,w,m,dx])=>o.add(at(cyl(q,w,m,'x',48),s*(x+dx),0,0)));const t=new T.Mesh(new T.TorusGeometry(r*.8,.004,8,48),pm('rosa'));t.rotation.y=Math.PI/2;o.add(at(t,s*(x+.0195),0,0))}}
function buildProps(d){S.props.clear();PROPS=[];if(!d||!d.props)return;const H=d.H||{};
 for(const it of d.props){const o=new T.Group(),[k,v]=it.split(':'),n=parseFloat(v);
  if(k==='barra'){const h=H.h;o.add(at(cyl(.015,1.36,'met','x'),0,h,0));for(const s of[-1,1]){o.add(at(cyl(.026,h+.03,'neg'),s*.66,h/2+.01,0));o.add(at(rbox(.09,.03,.62,.03,'neg'),s*.66,.015,0))}}
  else if(k==='paralelas'){const h=H.h;for(const s of[-1,1]){o.add(at(cyl(.02,1.1,'met','z'),s*H.x,h,0));for(const z of[-.45,.45])o.add(at(cyl(.02,h,'neg'),s*H.x,h/2,z));o.add(at(rbox(.08,.03,1.15,.03,'neg'),s*H.x,.015,0))}}
  else if(k==='parallettes'){for(const s of[-1,1]){o.add(at(cyl(.017,.36,'mad','z'),s*H.x,H.h,H.z||0));for(const z of[-.13,.13]){o.add(at(cyl(.012,H.h,'neg'),s*H.x,H.h/2,(H.z||0)+z));o.add(at(rbox(.16,.02,.035,.012,'neg'),s*H.x,.01,(H.z||0)+z))}}}
  else if(k==='barraM'){o.add(cyl(.0135,1.5,'met','x'));plates(o,.52,d.disc||.2);o.userData.f='bar'}
  else if(k==='palo'){o.add(cyl(.012,1.35,'mad','x'));o.userData.f='bar'}
  else if(k==='mancuernas'){for(const s of(v?[v]:['L','R'])){const g=new T.Group();g.add(cyl(.013,.13,'met','x'));for(const q of[-1,1]){g.add(at(cyl(.043,.05,'neg','x',24),q*.078,0,0));g.add(at(cyl(.036,.012,'rosa','x',24),q*.106,0,0))}g.name=s;o.add(g)}o.userData.f='man'}
  else if(k==='rueda'){o.add(cyl(.085,.05,'goma','x',40));o.add(cyl(.055,.056,'rosa','x',32));o.add(cyl(.013,.34,'neg','x'));o.userData.f='rue'}
  else if(k==='banco'){const [h,z,l,m,bx]=v.split(',').map(Number);if(bx)o.position.x=bx;if(m>0){o.userData.f='enMano';o.userData.dz=0;o.rotation.y=Math.PI/2}o.add(at(rbox(.30,.07,l||1.15,.05,'neg'),0,h-.035,z||0));for(const q of[-.36,.36]){const zz=(z||0)+q*(l||1.15);o.add(at(cyl(.022,h-.07,'met'),0,(h-.07)/2,zz));o.add(at(rbox(.40,.03,.06,.02,'met'),0,.015,zz))}}
  else if(k==='caja0'){const [h,z]=v.split(',').map(Number);o.add(at(rbox(.66,h,.42,.03,'mad'),0,h/2,z))}
  else if(k==='caja'){const [h,z]=v.split(',').map(Number);o.add(at(rbox(.66,h,.36,.03,'mad'),0,h/2,0));o.userData.f='enMano';o.userData.dz=z||0}
  else if(k==='pared'){const q=v==='esp'||v==='pecho'?-.03:.03;for(const [h,m,e] of[[2.05,'pared',0],[.08,'mad',.008]]){const w=at(new T.Mesh(new T.PlaneGeometry(1.5,h),pm(m)),0,h/2,-Math.sign(q)*e);if(q>0)w.rotation.y=Math.PI;o.add(w)};o.userData.f=v==='esp'?'enEspalda':v==='pie'?'enPie':v==='pecho'?'enPecho':'enMano'}
  else if(k==='poste'){o.add(at(cyl(.024,2.3,'met'),H.z||0,1.15,0));o.add(at(rbox(.5,.03,.5,.08,'neg'),H.z||0,.015,0))}
  else if(k==='esterilla'){o.userData.est=1;const m=rbox(.62,.012,1.8,.03,'est');o.add(at(m,0,-.002,n||0))}
  else if(k==='agua'){const w=new T.Mesh(new T.PlaneGeometry(5,5),pm('agua'));if(!w.material.alphaMap){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createRadialGradient(128,128,20,128,128,128);for(const [p,v] of [[0,255],[.35,205],[.65,80],[.85,16],[1,0]])g.addColorStop(p,`rgb(${v},${v},${v})`);x.fillStyle=g;x.fillRect(0,0,256,256);w.material.alphaMap=new T.CanvasTexture(c);w.material.depthWrite=false;w.material.needsUpdate=true}w.rotation.x=-Math.PI/2;o.add(at(w,0,n,0))}
  else if(k==='comba'){const m=new T.Mesh(new T.BufferGeometry(),pm('rosa'));o.add(m);o.userData.f='comba';o.userData.m=m}
  else if(k==='sop'){const a=v.split(',');o.userData={f:'enSop',j:a[0],i:+a[1]||0,w:+a[2]||.4,d:+a[3]||.4,dx:+a[4]||0,dy:+a[5]||0,dz:+a[6]||0,m:a[7]||'mad',h:+a[8]||0}}
  else if(k==='ban'){const m=new T.Mesh(new T.BufferGeometry(),pm(v.endsWith('!')?'neg':'rosa'));o.add(m);o.userData={f:'ban',m,p:v.replace('!','').split('|')}}
  else if(k==='obj'){const a=v.split(','),r=+a[2]||.1,g=a[1]==='bola'?new T.Mesh(new T.SphereGeometry(r,40,28),pm('rosa')):a[1]==='disco'?new T.Group():a[1]==='rollo'?cyl(r,.42,'neg','x',36):a[1]==='barra'?new T.Group():rbox(+a[6]||.4,r*2,+a[7]||.25,.03,'est');
   if(a[1]==='disco'){g.add(cyl(r,.045,'goma','x',44));g.add(cyl(r*.6,.05,'rosa','x',40));g.add(cyl(.02,.06,'met','x'));if(a[6])g.rotation.set(a[6]==='v'?0:0,a[6]==='f'?Math.PI/2:0,a[6]==='h'?Math.PI/2:0)}if(a[1]==='barra'){g.add(cyl(.0135,1.5,'met','x'));plates(g,.52,r)}o.add(g);o.userData={f:'obj',j:a[0],o:[+a[3]||0,+a[4]||0,+a[5]||0]}}
  else if(k==='barre'){o.userData.esc=1;const [h,x,z,eje]=v.split(','),al=eje!=='x';o.add(at(cyl(.019,1.5,'mad',al?'z':'x'),+x,+h,+z));for(const q of[-.6,.6]){o.add(at(cyl(.016,+h,'neg'),+x+(al?0:q),h/2,+z+(al?q:0)));o.add(at(rbox(.10,.02,.10,.03,'neg'),+x+(al?0:q),.01,+z+(al?q:0)))}}
  else if(k==='postez'){o.userData.esc=1;const [x,z]=v.split(',');o.add(at(cyl(.024,2.15,'met'),+x,1.07,+z));o.add(at(rbox(.36,.03,.36,.08,'neg'),+x,.015,+z))}
  else if(k==='muro'){o.userData.esc=1;const [eje,q]=v.split(','),z=+q;for(const [h,m,e] of[[2.05,'pared',0],[.08,'mad',.008]]){const w=new T.Mesh(new T.PlaneGeometry(1.5,h),pm(m));if(eje==='z'){w.rotation.y=z>0?Math.PI:0;at(w,0,h/2,z-Math.sign(z)*e)}else{w.rotation.y=z>0?-Math.PI/2:Math.PI/2;at(w,z-Math.sign(z)*e,h/2,0)}o.add(w)}}
  else if(k==='respaldo'){const [h,z,l,ang]=v.split(',').map(Number);o.add(at(rbox(.30,.07,.36,.05,'neg'),0,h-.035,z+.14));const b=rbox(.30,.07,l,.05,'neg'),g=new T.Group();g.add(at(b,0,-.035,-l/2));g.position.set(0,h,z-.05);g.rotation.x=ang;o.add(g);o.add(at(cyl(.024,h-.07,'met'),0,(h-.07)/2,z+.12));o.add(at(cyl(.024,h+.12,'met'),0,(h+.12)/2,z-.05-l*.55));for(const q of[z+.12,z-.05-l*.55])o.add(at(rbox(.42,.03,.06,.02,'met'),0,.015,q))}
  o.traverse(x=>{if(x.isMesh){x.castShadow=k!=='muro'&&k!=='agua'&&k!=='pared'&&k!=='esterilla';x.receiveShadow=true}});S.props.add(o);PROPS.push(o)}}
const VX=new T.Vector3(1,0,0);
const JP=(C,P,j)=>{const q=j.split('_').map(Number);if(q.length===3)return new T.Vector3(...q);if(j==='pies')return mean2(P['ball.L'],P['ball.R']);if(j==='talones')return mean2(P['heel.L'],P['heel.R']);if(j==='manos')return mean2(palmAt(C,P,'L',1),palmAt(C,P,'R',-1));if(j==='rodillas')return mean2(P['lowerleg01.L'],P['lowerleg01.R']);if(j==='muslos')return mean2(mean2(P['upperleg01.L'],P['lowerleg01.L']),mean2(P['upperleg01.R'],P['lowerleg01.R']));if(j.startsWith('mano.'))return palmAt(C,P,j.slice(5),j.endsWith('L')?1:-1);return P[j].clone()};
function placeProps(C,P,t){for(const o of PROPS){const f=o.userData.f;if(!f||f.startsWith('en'))continue;
  if(f==='obj'){o.position.copy(JP(C,P,o.userData.j)).add(V1.set(...o.userData.o));if(o.userData.j==='root'){}continue}
  if(f==='ban'){const q=o.userData.p.map(j=>JP(C,P,j)),g=new T.TubeGeometry(new T.CatmullRomCurve3(q.length>2?q:[q[0],mean2(q[0],q[1]),q[1]],false,'catmullrom',.01),q.length*8,.0055,6);o.userData.m.geometry.dispose();o.userData.m.geometry=g;continue}
  if(f==='bar'){const H=S.demo.d.H;if(H.m==='hombros')o.position.set(0,-.045,-.088).applyQuaternion(C.spine01).add(P.neck01);else{palmAt(C,P,'L',1,V1);palmAt(C,P,'R',-1,V2);o.position.copy(V1).add(V2).multiplyScalar(.5)}o.position.x=0}
  else if(f==='man')o.children.forEach(g=>{const s=g.name;palmAt(C,P,s,s==='L'?1:-1,g.position);g.quaternion.setFromUnitVectors(VX,V1.set(0,0,1).applyQuaternion(C['wrist.'+s]))});
  else if(f==='rue'){palmAt(C,P,'L',1,V1);palmAt(C,P,'R',-1,V2);o.position.copy(V1).add(V2).multiplyScalar(.5);o.position.y=.085;o.rotation.x=o.position.z/.085}
  else if(f==='comba'){palmAt(C,P,'L',1,V1);palmAt(C,P,'R',-1,V2);const m=mean2(V1,V2),a=t*Math.PI*4+Math.PI,hw=V1.distanceTo(V2)/2,pts=[];for(let i=0;i<=20;i++){const u=i/20*Math.PI,x=hw*Math.cos(u)*(1+.12*Math.sin(u)),r=Math.sin(u)**.7*(m.y-.02);pts.push(new T.Vector3(x,m.y-Math.cos(a)*r*(Math.cos(a)<0?1.12:1),m.z+Math.sin(a)*r*.8))}const g=new T.TubeGeometry(new T.CatmullRomCurve3(pts),40,.0045,6);o.userData.m.geometry.dispose();o.userData.m.geometry=g}}}
/* ---------- escena ---------- */
const S={blend:1,pose:'idle',r:null,scene:null,cam:null,hero:null,key:'',dirty:1,rotY:.35,drag:null,t0:0,props:null,el:null,speed:1,clock:0,last:0};
T.ShaderChunk.tonemapping_pars_fragment=T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',`vec3 CustomToneMapping( vec3 color ) { color*=toneMappingExposure; {float l=dot(color,vec3(.2126,.7152,.0722));color=mix(vec3(l),color,.94);color*=mix(.80,1.06,smoothstep(0.,.42,l));} float x=min(color.r,min(color.g,color.b)); float o=x<.08?x-6.25*x*x:.04; color-=o; float pk=max(color.r,max(color.g,color.b)); const float sc=.76; if(pk<sc) return color; float d=1.-sc; float np=1.-d*d/(pk+d-sc); color*=np/pk; float g=1.-1./(.15*(pk-np)+1.); return mix(color,vec3(np),g); }`);
function envMap(r){const es=new T.Scene(),gg=new T.SphereGeometry(5,32,24),cols=[],pp=gg.attributes.position,a=new T.Color('#5d5049'),b=new T.Color('#eef1f6'),c=new T.Color('#cfc6c0');for(let i=0;i<pp.count;i++){const y=pp.getY(i)/5,q=y<0?c.clone().lerp(a,-y):c.clone().lerp(b,y);cols.push(q.r*.62,q.g*.62,q.b*.62)}
 gg.setAttribute('color',new T.Float32BufferAttribute(cols,3));es.add(new T.Mesh(gg,new T.MeshBasicMaterial({side:T.BackSide,vertexColors:true})));
 const L=(w,h,x,y,z,col,k)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(col).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)};L(2.6,3.2,2.6,2.6,2.8,'#ffffff',5);L(1.4,3.6,-3.4,1.4,1,'#e6eeff',2.2);L(3,2,-1.5,2.4,-3.4,'#ffe9dc',3.2);
 const pm_=new T.PMREMGenerator(r),t=pm_.fromScene(es,.02).texture;pm_.dispose();return t}
/* un fotograma completo, con la escena de poder si está en marcha */
function pinta(t){if(S.cine){if(cinePre(t)){tick(t);cinePost(t)}else return}else tick(t);S.r.render(S.scene,S.cam)}
function init(){if(S.r)return true;try{
 const r=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});r.setPixelRatio(Math.min(2,devicePixelRatio||1));
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.CustomToneMapping;r.toneMappingExposure=1.0;
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(24,1,.1,40);sc.environment=envMap(r);
 const hemi=new T.HemisphereLight(0xf2f3f8,0x9a8478,.38);sc.add(hemi);
 const k=new T.DirectionalLight(0xfff4ea,2.7);k.position.set(1.7,3.4,2.9);k.castShadow=true;k.shadow.mapSize.set(coarse?1536:2048,coarse?1536:2048);k.shadow.bias=-.0004;k.shadow.normalBias=.012;k.shadow.radius=coarse?4:6;Object.assign(k.shadow.camera,{left:-1.7,right:1.7,top:1.9,bottom:-1.7,near:.5,far:9});sc.add(k);sc.add(k.target);S.key_=k;
 const rim=new T.DirectionalLight(0xffe2d4,2.0);rim.position.set(-2.2,2.2,-2.4);sc.add(rim);const fill=new T.DirectionalLight(0xdfe8ff,.42);fill.position.set(-2.4,1.2,2.2);sc.add(fill);S.luces=[k,rim,fill,hemi].map(l=>[l,l.intensity,l.color.clone()]);
 const gnd=new T.Mesh(new T.CircleGeometry(3,64),new T.ShadowMaterial({opacity:.20,color:0x3a1c10}));gnd.rotation.x=-Math.PI/2;gnd.position.y=-.001;gnd.receiveShadow=true;sc.add(gnd);
 {const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'rgba(12,4,2,.88)');g.addColorStop(.5,'rgba(12,4,2,.40)');g.addColorStop(1,'rgba(12,4,2,0)');x.fillStyle=g;x.fillRect(0,0,128,128);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;S.blob=['L','R','mL','mR'].map(()=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.0005;sc.add(m);return m});
  /* luz suave en el suelo, solo en la imagen para compartir: sobre fondo oscuro la sombra no se vería */
  const c2=document.createElement('canvas');c2.width=c2.height=128;const y=c2.getContext('2d'),g2=y.createRadialGradient(64,64,0,64,64,64);g2.addColorStop(0,'rgba(196,132,96,.50)');g2.addColorStop(.55,'rgba(196,132,96,.30)');g2.addColorStop(1,'rgba(196,132,96,0)');y.fillStyle=g2;y.fillRect(0,0,128,128);const t2=new T.CanvasTexture(c2);t2.colorSpace=T.SRGBColorSpace;S.luz=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:t2,transparent:true,depthWrite:false}));S.luz.rotation.x=-Math.PI/2;S.luz.position.y=.0001;S.luz.renderOrder=-2;S.luz.visible=false;sc.add(S.luz)}
 S.props=new T.Group();Object.assign(S,{r,scene:sc,cam});const c=r.domElement;c.style.cssText='width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab';
 c.addEventListener('pointerdown',e=>{S.drag={x:e.clientX,r:S.rotY};c.setPointerCapture(e.pointerId)});c.addEventListener('pointermove',e=>{if(S.drag){S.rotY=S.drag.r+(e.clientX-S.drag.x)*.012;S.dirty=1}});const up=()=>{S.drag=null};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
 c.addEventListener('webglcontextrestored',()=>{sc.environment=envMap(r);S.dirty=1;for(const p of Object.values(TXC))p.then(t=>t.userData.re()).catch(()=>{});window.Jefes?.repara?.()});
 let nb=performance.now()+2500;const loop=t=>{requestAnimationFrame(loop);if(window.G3STOP||document.hidden||!c.isConnected||!S.hero){S.last=t;return}
  if(t>nb){S.bl=t;nb=t+2600+Math.random()*3200}const bl=S.bl&&t-S.bl<260;const moving=(S.demo&&S.speed>0)||S.blend<1||bl||S.blinkOn||S.sway||(S.cine&&S.vivo!==false)||(S.capaV&&S.hero.userData.capa&&S.hero.userData.capa.on);S.clock+=Math.min(100,t-S.last)*S.speed;S.last=t;if(!moving&&!S.drag&&!S.dirty)return;S.dirty=0;pinta(t)};requestAnimationFrame(loop);return true}catch(e){console.warn(e);return false}}
function frame(el){if(S.cine){S.r.setSize(el.clientWidth||300,el.clientHeight||380,false);S.cam.aspect=(el.clientWidth||300)/(el.clientHeight||380);S.cam.updateProjectionMatrix();return}const w=el.clientWidth||300,h=el.clientHeight||380;S.r.setSize(w,h,false);S.cam.aspect=w/h;const mini=el.closest&&el.closest('.mini'),tv=Math.tan(S.cam.fov*Math.PI/360),f=S.fit||{y:.85,hh:.9,hw:.42,r:.2};
 if(mini&&!S.demo&&S.hero){const k=S.hero.scale.x,h0=staticKey(S.hero.userData).P.head;V1.set(0,h0.y*k,0);const y=V1.y+.035*k,d=.215*k/(tv*Math.min(1,w/h));S.cam.position.set(V1.x,y+.03,V1.z+d);S.cam.lookAt(V1.x,y,V1.z)}
 else{const d=Math.max(f.hh/tv,f.hw/(tv*S.cam.aspect))*1.05+f.r,el_=.10;S.cam.position.set(0,f.y+Math.sin(el_)*d,Math.cos(el_)*d);S.cam.lookAt(0,f.y,0)}S.cam.updateProjectionMatrix()}
/* ---------- reproducción ---------- */
const SIL='<svg viewBox="0 0 60 150" style="height:78%;opacity:.28;animation:g3p 1.4s ease-in-out infinite alternate" fill="currentColor"><circle cx="30" cy="14" r="10"/><path d="M30 27c-9 0-15 4-16 12l-4 34c-.5 4 5 5 6 1l4-28 1 30-3 58c0 5 7 5 8 1l4-50 4 50c1 4 8 4 8-1l-3-58 1-30 4 28c1 4 6.5 3 6-1l-4-34c-1-8-7-12-16-12z"/></svg>';
let building=null;const CACHE=new Map();
function showLoading(el,on){let d=el.querySelector('.g3load');if(on&&!d){if(!document.getElementById('g3css')){const s=document.createElement('style');s.id='g3css';s.textContent='@keyframes g3p{from{opacity:.16}to{opacity:.34}}';document.head.appendChild(s)}
  if(getComputedStyle(el).position==='static')el.style.position='relative';d=document.createElement('div');d.className='g3load';d.style.cssText='position:absolute;inset:0;display:flex;align-items:flex-end;justify-content:center;pointer-events:none;color:#6b4a36';d.innerHTML=SIL;el.appendChild(d)}else if(!on&&d)d.remove()}
const unload=()=>document.querySelectorAll('.g3load').forEach(x=>x.remove());
function dispose(o){o.traverse(x=>{x.geometry&&x.geometry.dispose();if(x.material)(Array.isArray(x.material)?x.material:[x.material]).forEach(m=>{if(!Object.values(MAT).includes(m))m.dispose()})})}
function setHero(g){if(S.hero===g)return;if(S.hero){S.hero.remove(S.props);S.scene.remove(S.hero)}S.hero=g;g.add(S.props);S.scene.add(g);S.from=null;S.blend=1;S.static=null;if(S.demo)prep();S.fitPending=1;S.dirty=1}
function mount(el,p,tier){if(!el||!init())return false;cerrarEscena();const had=S.el;S.el=el;S.prof=p||{};p=S.prof;S.tier=tier;const key=JSON.stringify([p.sex,p.skin,p.hs,p.hc,p.h,p.w,p.cls,p.eye,p.suit,p.acc,p.mus,p.top,p.bot,p.topc,eqOf(p)]);
 if(S.r.domElement.parentNode!==el){el.innerHTML='';el.appendChild(S.r.domElement)}S.fitPending=1;frame(el);S.dirty=1;
 if(key!==S.key){S.key=key;const c=CACHE.get(key);if(c){CACHE.delete(key);CACHE.set(key,c);building=null;setHero(c)}
  else{showLoading(el,true);const my=building=buildHero(p,tier).then(async g=>{g.traverse(o=>{o.frustumCulled=false});try{if(S.r.compileAsync){const tmp=g.parent;await S.r.compileAsync(g,S.cam,S.scene)}}catch(_){}CACHE.set(key,g);while(CACHE.size>2){const [k0,g0]=CACHE.entries().next().value;CACHE.delete(k0);if(g0!==S.hero)dispose(g0);else{CACHE.set(k0,g0);if(CACHE.size<=3)break}}
    if(my!==building)return;setHero(g);unload()}).catch(e=>{console.warn('Gesta3D',e);if(my===building)S.key='';unload()})}}
 else if(!S.hero)showLoading(el,true);return true}
function prep(){const D=S.demo,U=S.hero.userData;D.K=compile(U,D.d);D.ready=1;for(const o of PROPS){if(o.userData.esc)o.scale.setScalar(U.J[0][1]/JREF);const f=o.userData.f;if(f==='enSop'){const u=o.userData,k=D.K[Math.min(u.i,D.K.length-1)],q=JP(k.C,k.P,u.j),top=Math.max(.03,q.y+u.dy),h=u.h||top;{while(o.children.length){const c=o.children[0];c.geometry.dispose();o.remove(c)}const b=rbox(u.w,h,u.d,.025,u.m);b.castShadow=b.receiveShadow=true;o.add(b)}o.children[0].position.y=0;o.position.set(q.x+u.dx,top-h/2,q.z+u.dz)}else if(f==='enMano')o.position.z=(D.K.handZ||0)+(o.userData.dz||0);else if(f==='enPie')o.position.z=Math.max(...D.K.flatMap(k=>k.c.fL||1?['heel.L','heel.R','ball.L'].map(j=>k.P[j].z):[]))+.05;else if(f==='enPecho')o.position.z=Math.min(...D.K.flatMap(k=>['tip.L','tip.R','ball.L'].map(j=>k.P[j].z)))-.03;else if(f==='enEspalda')o.position.z=Math.min(...D.K.map(k=>k.P.spine02.z))-.13}}
function setPose(k){cerrarEscena();const was=S.demo;if(was&&S.rot0!=null){S.rotY=S.rot0;S.rot0=null}S.pose=PZ[k]?k:'idle';S.demo=null;if(S.props)buildProps(null);S.from=S.hero&&S.now&&!was?S.now:null;S.blendT0=performance.now();S.blend=S.from?0:1;S.static=null;S.dirty=1;S.fitPending=1}
function playDemo(el,ex,p,tier){cerrarEscena();const k=DEMOS[ex]?ex:demoFor(ex),d=DEMOS[k];const before=S.demo;if(!before)S.rot0=S.rotY;S.demo={k,d,t0:0};S.clock=0;S.rotY=d.rot??1.1;
 if(el&&(el!==S.el||p)){if(!mount(el,p||S.prof||{},tier||S.tier)){S.demo=before;return false}}else if(!S.r)init();
 buildProps(d);if(S.hero)prep();S.dirty=1;S.fitPending=1;return k}
function stopDemo(){cerrarEscena();if(S.demo||S.pose!=='idle')setPose(S.pose||'idle')}
function setDemoSpeed(v){S.speed=Math.max(0,Math.min(2,+v||0));S.dirty=1;return S.speed}
const POSED={};
function staticKey(U){if(!S.static){const d=PZ[S.pose]||PZ.idle;S.static=compile(U,d)[0];S.staticD=d}return S.static}
function doFit(h){const U=h.userData,box=[],k=h.scale.x;const d=S.demo?S.demo.d:null,run=(a,b,e,dd)=>{const r=solve(U,dd,a,b,e,(dd.dyn??dd.cyc)),n=box.length;lowest(U,r.C,box);for(let i=n;i<box.length;i+=3){box[i]+=r.rp.x;box[i+1]+=r.rp.y;box[i+2]+=r.rp.z}
   if(dd.props&&dd.props.includes('barraM'))for(const x of[-.6,.6])for(const y of[-.2,.2])box.push(x,palmAt(r.C,r.P,'L',1,V3).y+y*(dd.disc||.2)/.2,V3.z)};
 if(d&&S.demo.foto){const f=S.demo.foto;run(f.a,f.b,f.e,d);}else if(d){const K=S.demo.K;K.forEach((x,i)=>{run(x,x,0,d);run(K[(i-1+K.length)%K.length],x,.5,d)})}else{const s=staticKey(U);run(s,s,0,S.staticD)}
 if(d&&d.H&&d.props){if(d.props.includes('barra'))box.push(-.69,d.H.h+.03,0,.69,d.H.h+.03,0,-.69,0,.3,.69,0,-.3);if(d.props.includes('paralelas'))box.push(d.H.x+.04,0,.58,-d.H.x-.04,0,-.58)}
 let a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(let i=0;i<box.length;i+=3)for(let c=0;c<3;c++){a[c]=Math.min(a[c],box[i+c]);b[c]=Math.max(b[c],box[i+c])}
 a[1]=Math.min(a[1],0)-.03;b[1]+=(U.hs==='recogido'&&!d?.07:.05);const cx=S.demo?(a[0]+b[0])/2:0,cz=S.demo?(a[2]+b[2])/2:(a[2]+b[2])/2,rot=S.rotY,co=Math.cos(rot),si=Math.sin(rot);let w=0,r=0,dp=0;for(let i=0;i<box.length;i+=3){const x=box[i]-cx,z=box[i+2]-cz;w=Math.max(w,Math.abs(x*co+z*si));dp=Math.max(dp,-x*si+z*co);r=Math.max(r,Math.hypot(x,z))}
 S.ctr=[cx,cz];S.fit={y:(a[1]+b[1])/2*k,hh:(b[1]-a[1])/2*k,hw:Math.max(w,r*.86)*k+.03,r:Math.max(dp,r*.6)*k*.9};S.fitPending=0;if(S.el)frame(S.el)}
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,easeS=t=>.5-.5*Math.cos(Math.PI*t);
function blinkSet(U,v){if(U.bv===v||!U.blink.i.length)return;U.bv=v;const a=U.body.geometry.attributes.position,b=U.base0,I=U.blink.i,D=U.blink.d;for(let k=0;k<I.length;k++){const i=I[k]*3;for(let c=0;c<3;c++)a.array[i+c]=b[i+c]+D[k*3+c]*v}a.needsUpdate=true;if(U.pestB){const q=U.pest.geometry.attributes.position,D2=U.pestB,b2=U.pest0;for(let i=0;i<D2.length;i++)q.array[i]=b2[i]+D2[i]*v;q.needsUpdate=true}}
/* pelo suelto: tres huesos que siguen a la gravedad con inercia, sin atravesar la nuca */
const h0y=U=>U.B.head.getWorldPosition(V2).y/(U.B.root.parent.scale.x||1);
function hairPhys(U,C,t){if(!U.chain)return;const g=V1.set(0,-1,0).applyQuaternion(Q1.copy(C.head).invert());const fz=Math.max(0,g.z),hy=h0y(U),al0=g.y>.2||g.z<0?Math.min(2.9,Math.atan2(Math.max(0,-g.z),-g.y)):-.42*fz,ro=Math.max(-1,Math.min(1,g.x+.75*fz*(g.y<.35?1:0)))*.9;const al=g.y<.2&&hy<.34?Math.min(al0,.25):al0;const st=U.hp||(U.hp={a:al,r:ro,va:0,vr:0,t});const long=U.hs==='largo';let dt=Math.min(.05,Math.max(0,(t-st.t)/1000));st.t=t;
 if(S.snapHair||dt===0){if(S.snapHair){st.a=al;st.r=ro;st.va=st.vr=0}}else{for(let i=0;i<2;i++){const h=dt/2;st.va+=((al-st.a)*70-st.va*9)*h;st.vr+=((ro-st.r)*70-st.vr*9)*h;st.a+=st.va*h;st.r+=st.vr*h}}
 S.sway=Math.abs(st.va)+Math.abs(st.vr)>.02;const dv=Math.max(0,Math.min(1,(st.a-1.1)/1.5)),f=long?[.42+.66*dv,.36-.20*dv,.24-.20*dv]:[.18,.16,.12],A=Math.max(-.5,st.a);for(let k=0;k<3;k++)U.B['hair'+(k+1)].quaternion.setFromEuler(E1.set(A*f[k],0,st.r*f[k],'XYZ'))}
function show(h,r,t){const U=h.userData;write(U,r.C);if(U.hom)for(const [g,b] of U.hom)g.quaternion.identity().slerp(b.quaternion,.6);U.B.root.position.copy(r.rp);S.now={L:local(r.C),rp:r.rp,grip:r.C.grip};hairPhys(U,r.C,t);
 const c=S.ctr||[0,0],k=h.scale.x,co=Math.cos(S.rotY),si=Math.sin(S.rotY);h.rotation.y=S.rotY;h.position.set(-(c[0]*co+c[1]*si)*k,0,-(-c[0]*si+c[1]*co)*k);
 for(let i=0;i<2;i++){const s=i?'R':'L',m=S.blob[i],q=mean2(r.P['heel.'+s],r.P['tip.'+s]),y=Math.min(r.P['heel.'+s].y,r.P['ball.'+s].y,r.P['tip.'+s].y),o=Math.max(0,1-y/.12);m.visible=o>.02;m.material.opacity=o;q.multiplyScalar(k);m.position.set(q.x*co+q.z*si+h.position.x,.0008+i*.0002,-q.x*si+q.z*co+h.position.z);m.scale.set(.20*k,.36*k,1);const f=V1.set(0,0,1).applyQuaternion(r.C['foot.'+s]);m.rotation.z=Math.atan2(f.x*co+f.z*si,-f.x*si+f.z*co)}
 /* manos apoyadas: misma sombra de contacto */
 for(let i=0;i<2;i++){const s=i?'R':'L',m=S.blob[i+2],q=palmAt(r.C,r.P,s,i?-1:1,V1),o=Math.max(0,1-Math.max(0,q.y-.03)/.10);m.visible=o>.02;m.material.opacity=o;q.multiplyScalar(k);m.position.set(q.x*co+q.z*si+h.position.x,.0012+i*.0002,-q.x*si+q.z*co+h.position.z);m.scale.set(.24*k,.24*k,1)}
 if(S.props.children.length)placeProps(r.C,r.P,S.clock/1000);capaTick(h,t)}
function tick(t){const h=S.hero;if(!h)return;const U=h.userData;if(S.demo&&!S.demo.ready)prep();if(S.fitPending)doFit(h);if(S.luz.visible=!!(S.demo&&S.demo.luz))S.luz.scale.set(S.fit.hw*2.1,.72,1);
 const bt=S.bl?t-S.bl:1e9;const bv=bt<260?Math.sin(Math.PI*bt/260):0;S.blinkOn=bv>0;blinkSet(U,Math.min(1,bv*1.25));
 if(S.demo){const D=S.demo,ks=D.K;let tot=0;for(const k of ks)tot+=k.tr+k.hold;let u=(S.clock/1000)%tot,i=0;for(;i<ks.length;i++){const k=ks[i];if(u<k.tr+k.hold)break;u-=k.tr+k.hold}i=Math.min(i,ks.length-1);
  const a=ks[(i-1+ks.length)%ks.length],b=ks[i],x=Math.min(1,u/b.tr),r=solve(U,D.d,a,b,D.d.cyc?easeS(x):ease(x),(D.d.dyn??D.d.cyc));
  if(u>b.tr&&!D.d.cyc){const br=Math.sin((u-b.tr)*Math.PI*2/3.6)*.012;r.C.spine01.multiply(eq(-br,0,0))}show(h,r,t);return}
 const s=staticKey(U);if(S.blend<1&&S.from){S.blend=Math.min(1,(t-S.blendT0)/800);const e=ease(S.blend),a={...s,L:S.from.L,rp:S.from.rp,grip:S.from.grip,c:{},air:0};show(h,solve(U,S.staticD,a,s,e,false),t)}else{S.blend=1;show(h,solve(U,S.staticD,s,s,0,false),t)}}
/* imagen para compartir: deja la demo actual en su postura más representativa y la encuadra sola.
   FOTO: índice de postura o [índice, avance hacia ella]; si no está, la que más se mantiene */
const FOTO={volteretaAtras:2,kickover:3,saltoCaja:2,saltoGiro:2,voltereta:2,mortalAtras:3,kipup:1,rondada:2,inversionAtras:3,hombros:1,comba:0,burpee:2,correr:2,sprint:2};
function foto(k){const D=S.demo,h=S.hero;if(!D||!h)return false;if(!D.ready)prep();const K=D.K;let i=k??FOTO[D.k],x=1;if(Array.isArray(i))[i,x]=i;
 if(i==null){i=K.length>1?1:0;for(let j=1;j<K.length;j++)if(K[j].hold>K[i].hold)i=j}
 const b=K[i],a=K[(i-1+K.length)%K.length];D.luz=1;for(const o of PROPS)if(o.userData.est)o.visible=false;D.foto={a,b,e:D.d.cyc?easeS(x):ease(x)};let t=0;for(let j=0;j<i;j++)t+=K[j].tr+K[j].hold;
 S.fitPending=1;Gesta3D._at(t+b.tr*x*.9999);D.foto=null;return true}
/* ---------- escena de poder conseguido ---------- */
const VIC0={keys:[K({rt:[0,0,0],sp:[.20,0,0],hd:[.55,0,0],a:{a:.24,f:.06,e:.35},lL:{a:.10,t:.25},lR:{a:.10,t:.25},g:1},.5,99)],rot:.0,capa:1};
const VIC1={rot:.35,capa:1,keys:[
 K({rt:[.30,0,0],sp:[.55,0,0],hd:[-.10,0,0],aL:{a:.35,f:.75,e:.55},aR:{a:.20,f:1.05,e:.10},lL:{f:1.98,a:.24,k:1.72,p:.0,t:.25},lR:{f:.42,a:.10,k:1.86,p:-.30,d:-.6,t:.05},g:1},.01,.55),
 K({sp:[.08,-.06,0],hd:[-.10,.05,0],aL:{a:.30,f:.05,e:.55},aR:{a:.35,f:.9,e:1.9},lL:{f:.18,a:.16,k:.22,t:.30},lR:{f:-.06,a:.12,k:.10,t:.35},g:1},.75,.05),
 K({rt:[-.02,.05,0],sp:[-.16,-.10,.03],hd:[-.16,.10,.03],aL:{a:.42,f:-.05,e:.75,t:.3},aR:{a:.22,f:2.85,e:.16},lL:{f:.14,a:.20,k:.14,t:.35},lR:{f:-.08,a:.16,k:.04,t:.40},g:1},.50,1e5)]};
const FXV='varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
function fxInit(){if(S.fx)return S.fx;const g=new T.Group(),u={t:{value:0},g:{value:new T.Color()},on:{value:0},im:{value:-1},asp:{value:1},haz:{value:0},fl:{value:0},px:{value:600},gi:{value:0}},add={transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor},M=(o)=>new T.ShaderMaterial({uniforms:u,toneMapped:false,...o});
 const full=new T.PlaneGeometry(2,2),V0='varying vec2 vU;void main(){vU=position.xy;gl_Position=vec4(position.xy,0.,1.);}',N='float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}';
 const fondo=new T.Mesh(full,M({vertexShader:V0,depthTest:false,depthWrite:false,fragmentShader:N+'varying vec2 vU;uniform vec3 g;uniform float t,on,asp,haz;void main(){vec2 p=vU*vec2(asp,1.);float r=length((p-vec2(0.,.05))*vec2(1.15,.8));float s=n2(p*1.7+vec2(0.,-t*.12))*.6+n2(p*4.1+vec2(t*.05,-t*.22))*.4;vec3 c=mix(vec3(.075,.045,.038),vec3(.022,.013,.012),smoothstep(.1,1.35,r));c+=g*exp(-r*r*2.6)*(.10+.22*on+.25*haz)*(.55+.9*s);c+=(h2(vU*917.+t)-.5)*.008;gl_FragColor=vec4(c,1.);}'}));fondo.renderOrder=-1000;
 const suelo=new T.Mesh(new T.CircleGeometry(4,64),M({vertexShader:FXV,transparent:true,depthWrite:false,fragmentShader:'varying vec2 vU;uniform vec3 g;uniform float on,haz;void main(){float r=length(vU-.5)*2.;float a=exp(-r*r*9.);vec3 c=mix(vec3(.16,.095,.07),g*.42,.20+.30*on);gl_FragColor=vec4(c*(1.+haz*.6),a*.85);}'}));suelo.rotation.x=-Math.PI/2;suelo.position.y=-.004;suelo.renderOrder=-900;
 /* círculo de runas que se dibuja solo */
 const circ=new T.Mesh(new T.PlaneGeometry(1,1),M({vertexShader:FXV,...add,side:T.DoubleSide,fragmentShader:`varying vec2 vU;uniform vec3 g;uniform float t,on,im,haz;
  float sg(vec2 p,vec2 a,vec2 b){p-=a;b-=a;return length(p-b*clamp(dot(p,b)/dot(b,b),0.,1.));}
  float L(float d,float w){float f=fwidth(d);return smoothstep(w+f,w-f,abs(d))+.32*exp(-abs(d)*38.);}
  float ru(vec2 p,float k){float d=sg(p,vec2(0.,-.42),vec2(0.,.42)),a=fract(k*.37),b=fract(k*.61);d=min(d,sg(p,vec2(0.,.42-.2*a),vec2(.26,.12-.2*a)));d=min(d,b>.5?sg(p,vec2(0.,-.05),vec2(-.26,-.30)):sg(p,vec2(0.,.05),vec2(.26,-.22)));if(a>.5)d=min(d,sg(p,vec2(-.22,.32),vec2(0.,.12)));return d;}
  void main(){vec2 p=(vU-.5)*2.;float r=length(p),a=atan(p.y,p.x);float pr=smoothstep(0.,1.,on),dr=step((a+3.1416)/6.2832,pr*1.02);float c=0.;
   c+=L(r-.93,.0045)*dr;c+=L(r-.895,.002)*dr;float dr2=step(1.-(a+3.1416)/6.2832,pr*1.02);c+=L(r-.70,.0035)*dr2;c+=L(r-.40,.0025)*dr;
   {float n=20.,q=(a+t*.10)/6.2832*n,id=floor(q),f=fract(q)-.5;vec2 z=vec2(f*6.2832/n*.80,r-.80)/.135;float d=ru(z,mod(id,n)+3.);float w=smoothstep(id/n*0.+.0,1.,pr*1.6-fract((id+.5)/n+10.)*.6);c+=(smoothstep(.075,.03,d)+.25*exp(-d*9.))*w;}
   {/* anillo interior de luz: rayos cortos que giran y tres arcos, sin figuras */
    float q=(a-t*.14)/6.2832*48.,f=abs(fract(q)-.5)*6.2832/48.*r,lg=mod(floor(q),4.)<.5?.10:.045;c+=(smoothstep(.0045,.002,f)+.22*exp(-f*120.))*smoothstep(.68,.67,r)*smoothstep(.68-lg-.012,.68-lg,r)*pr;
    float u=fract((a+t*.22)/6.2832*3.);c+=L(r-.52,.0055)*smoothstep(0.,.12,u)*smoothstep(.72,.60,u)*pr;c+=.30*exp(-pow((r-.52)/.09,2.))*pr;}
   float w=im<0.?0.:im;float R=.15+2.4*(1.-exp(-w*2.1));float sh=im<0.?0.:exp(-w*1.9)*(exp(-pow((r*2.15-R)/.05,2.))*1.6+exp(-pow((r*2.15-R)/.22,2.))*.5);
   float fade=smoothstep(1.,.95,r);vec3 col=mix(g,vec3(1.),clamp(c*.22,0.,.35));gl_FragColor=vec4(col*c*(.42+.55*haz+.25*sin(t*2.)*.3)*fade*step(.001,on)+mix(g,vec3(1.),.45)*sh*fade,1.);}`}));circ.rotation.x=-Math.PI/2;circ.position.y=.004;circ.renderOrder=-800;
 const onda=new T.Mesh(new T.PlaneGeometry(1,1),M({vertexShader:FXV,...add,side:T.DoubleSide,fragmentShader:'varying vec2 vU;uniform vec3 g;uniform float im;void main(){if(im<0.)discard;float r=length(vU-.5)*2.,R=.06+.94*(1.-exp(-im*2.4)),k=exp(-im*2.6);float s=exp(-pow((r-R)/.035,2.))+.45*exp(-pow((r-R)/.12,2.))*step(r,R);gl_FragColor=vec4(mix(g,vec3(1.),.4)*s*k*1.2*smoothstep(1.,.85,r),1.);}'}));onda.rotation.x=-Math.PI/2;onda.position.y=.006;onda.renderOrder=-799;
 /* halo detrás y columna de luz */
 const halo=new T.Mesh(new T.PlaneGeometry(1,1),M({vertexShader:FXV,...add,fragmentShader:N+'varying vec2 vU;uniform vec3 g;uniform float t,on,haz,im;void main(){vec2 p=(vU-.5)*2.;float r=length(p),a=atan(p.y,p.x);float ry=n2(vec2(a*5.,t*.35))*n2(vec2(a*11.+4.,-t*.5));float i=im<0.?0.:exp(-im*1.5);float s=exp(-r*r*5.)*(.16*on+.5*i+.30*haz)+ry*exp(-r*2.4)*(1.3*i+.85*haz);gl_FragColor=vec4(g*s*smoothstep(1.,.6,r),1.);}'}));halo.renderOrder=-700;
 const haz=new T.Mesh(new T.CylinderGeometry(1,1,1,48,1,true),M({vertexShader:'varying vec2 vU;varying float vN;void main(){vU=uv;vec4 m=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*vec3(position.x,0.,position.z));vN=abs(dot(n,normalize(-m.xyz)));gl_Position=projectionMatrix*m;}',...add,side:T.DoubleSide,fragmentShader:N+'varying vec2 vU;varying float vN;uniform vec3 g;uniform float t,haz;void main(){float y=vU.y;float s=n2(vec2(vU.x*46.,y*1.6-t*1.5))*.6+n2(vec2(vU.x*110.,y*3.-t*2.6))*.4;float a=pow(1.-y,1.7)*(.10+.75*s*s)*haz*smoothstep(0.,.5,vN);gl_FragColor=vec4(mix(g,vec3(1.),.18)*a*.55,1.);}'}));haz.renderOrder=5;
 const rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})(),pts=(n,vs)=>{const b=new T.BufferGeometry(),p=new Float32Array(n*3),q=new Float32Array(n);for(let i=0;i<n;i++){p[i*3]=rnd();p[i*3+1]=rnd();p[i*3+2]=rnd();q[i]=rnd()}b.setAttribute('position',new T.BufferAttribute(p,3));b.setAttribute('s',new T.BufferAttribute(q,1));const o=new T.Points(b,M({...add,vertexShader:'attribute float s;uniform float t,on,im,px,haz,gi;varying float vA;varying float vH;void main(){vec3 a=position;vec3 p;float z;'+vs+'vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(z*px/-m.z,1.,64.);}',fragmentShader:'varying float vA,vH;uniform vec3 g;void main(){float r=length(gl_PointCoord-.5)*2.;float s=smoothstep(.45,.0,r)+.35*exp(-r*r*4.);gl_FragColor=vec4(mix(g,vec3(1.,.95,.85),vH)*s*vA*smoothstep(1.,.8,r),1.);}'}));o.frustumCulled=false;o.renderOrder=6;return o};
 const brasas=pts(150,'float sp=.10+.22*s,l=fract(a.y+t*sp*(.7+haz)),an=a.x*6.2832+l*(1.5+2.*s)+t*.1,R=.35+1.25*sqrt(a.z);p=vec3(cos(an)*R+.06*sin(t*1.3+s*40.),l*2.6,sin(an)*R);z=.007+.013*s*s;vA=on*smoothstep(0.,.08,l)*(1.-l)*(.55+.45*sin(t*(4.+7.*s)+s*50.))*1.5;vH=.25+.4*s;');
 const chispas=pts(240,'float w=max(0.,im),an=a.x*6.2832,el=mix(.15,1.45,a.y),v=1.4+3.6*s*s+1.2*a.z,k=(1.-exp(-w*2.6))/2.6;p=vec3(cos(an)*cos(el),sin(el),sin(an)*cos(el))*v*k+vec3(0.,gi,0.);p.y=max(.01,p.y-.9*w*w*(.4+s*.6));float lf=.7+1.5*a.z;vA=im<0.?0.:(1.-smoothstep(lf*.4,lf,w))*2.2;z=.010+.020*(1.-s)*(1.-smoothstep(0.,lf,w));vH=.75*(1.-smoothstep(0.,.8,w));');
 const flash=new T.Mesh(full,M({vertexShader:V0,...add,depthTest:false,fragmentShader:'varying vec2 vU;uniform vec3 g;uniform float fl,asp;void main(){float r=length(vU*vec2(asp,1.));gl_FragColor=vec4(mix(g,vec3(1.,.97,.92),.72)*fl*(.55+.6*exp(-r*r*1.6)),1.);}'}));flash.renderOrder=1000;
 for(const o of[fondo,suelo,circ,onda,halo,haz,brasas,chispas,flash]){o.frustumCulled=false;g.add(o)}g.visible=false;S.scene.add(g);return S.fx={g,u,fondo,suelo,circ,onda,halo,haz,brasas,chispas,flash}}
const lp_=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
/* tiempo de la postura más representativa, el mismo criterio que foto() */
function fotoT(D){const K_=D.K;let i=FOTO[D.k],x=1;if(Array.isArray(i))[i,x]=i;if(i==null){i=K_.length>1?1:0;for(let j=1;j<K_.length;j++)if(K_[j].hold>K_[i].hold)i=j}let t=0;for(let j=0;j<i;j++)t+=K_[j].tr+K_[j].hold;return {t:t+K_[i].tr*x*.9999,f:{a:K_[(i-1+K_.length)%K_.length],b:K_[i],e:D.d.cyc?easeS(x):ease(x)}}}
const TIE={ini:1.5,imp:4.1,cor:5.75,fin:8.4,apaga:20};
function luces(on,g,k){const L=S.luces,r=S.r;if(!on){L.forEach(l=>{l[0].intensity=l[1];l[0].color.copy(l[2])});r.toneMappingExposure=1;return}
 const [a,b,c,d]=L;a[0].intensity=a[1]*lp_(.62,.80,k);b[0].intensity=b[1]*lp_(1.7,2.6,k);b[0].color.copy(b[2]).lerp(g,.75);c[0].intensity=lp_(.5,1.5,k);c[0].color.copy(c[2]).lerp(g,.7);d[0].intensity=d[1]*.35;r.toneMappingExposure=lp_(.72,.90,k)}
/* powerScene(el, clave, perfil, {tier, alImpacto, alFinal}) → {fin:Promise, saltar(), cerrar()} */
function powerScene(el,clave,p,o={}){if(!el||!init()||window.Jefes&&window.Jefes.activo)return null;cerrarEscena();const quiet=o.quieto??matchMedia('(prefers-reduced-motion: reduce)').matches;
 const C={fase:-1,t0:0,el,g:new T.Color(glowOf(p||{})),o,dpr:S.r.getPixelRatio(),fr:[],rot0:S.rotY,imp:0};C.fin=new Promise(r=>C.ok=r);
 C.int=1;S.dirty=1;S.demo=null;if(!mount(el,p||S.prof||{},o.tier||'high')){return null}
 S.cine=C;C.key=S.key;const dk=DEMOS[clave]?clave:demoFor(clave);C.dk=dk;fxInit().g.visible=true;S.fx.u.g.value.copy(C.g).convertLinearToSRGB();
 C.tap=e=>{if(C.t!=null&&C.t<TIE.cor-.2)C.salta=1};el.addEventListener('click',C.tap);if(quiet)C.salta=2;C.int=0;
 return {fin:C.fin,saltar(){C.salta=1},cerrar:()=>{if(S.cine===C)setPose('idle')}}}
function cerrarEscena(){const C=S.cine;if(!C||C.int)return;S.cine=null;C.el.removeEventListener('click',C.tap);if(S.fx)S.fx.g.visible=false;luces(false);GU.gl.value=.55;S.viento=0;S.capaOn=0;S.rotY=C.rot0;S.rot0=null;S.demo=null;if(S.r.getPixelRatio()!==C.dpr)S.r.setPixelRatio(C.dpr);S.key_.castShadow=true;S.fitPending=1;S.dirty=1;C.ok()}
function faseA(C,f){if(C.fase===f)return;C.fase=f;C.int=1;S.blend=1;S.from=null;
 const go=(d,k)=>{S.demo={k,d,t0:0};S.rotY=d.rot??1.1;buildProps(d.props?d:null);prep();S.ctr=null;doFit(S.hero)};
 if(f===0){go(VIC0,'_v0')}else if(f===1){go(DEMOS[C.dk],C.dk);for(const o of PROPS)if(o.userData.est)o.visible=false;const F=fotoT(S.demo);C.tf=F.t;C.fA={...S.fit};C.cA=S.ctr.slice();S.demo.foto=F.f;doFit(S.hero);S.demo.foto=null;C.fB={...S.fit};C.cB=S.ctr.slice()}
 else{go(VIC1,'_v1');const D=S.demo;D.foto={a:D.K[2],b:D.K[2],e:0};doFit(S.hero);D.foto=null}
 C.f0={...S.fit};C.int=0}
function camara(C,f,az,el,zm,dy=0){const w=C.el.clientWidth||300,h=C.el.clientHeight||380,asp=w/h,tv=Math.tan(S.cam.fov*Math.PI/360),d=(Math.max(f.hh/tv,f.hw*1.06/(tv*asp))*1.06+f.r)*zm,y=f.y+dy;S.cam.position.set(Math.sin(az)*Math.cos(el)*d,Math.max(.12,y+Math.sin(el)*d),Math.cos(az)*Math.cos(el)*d);S.cam.lookAt(0,y,0);return d}
/* antes de mover al personaje: qué toca en este instante */
function cinePre(t){const C=S.cine;if(!S.hero||S.key!==C.key||building&&!S.hero)return false;if(C.t==null||C.hero!==S.hero){C.hero=S.hero;C.t0=t;C.t=0}
 if(C.salta){const q=C.salta===2?TIE.fin:TIE.cor;if((t-C.t0)/1000<q)C.t0=t-q*1000;if(C.salta===2)C.sin=1;C.salta=0}
 const s=C.t=(t-C.t0)/1000,u=S.fx.u;
 if(s<TIE.ini){faseA(C,0);S.clock=1000;S.viento=.25}
 else if(s<TIE.cor){faseA(C,1);const q=s-TIE.imp;S.clock=Math.max(0,q<0?C.tf+q:C.tf+q*.10)*1000;S.viento=.6;const k=sst(TIE.imp-.5,TIE.imp+.25,s);S.ctr=[lp_(C.cA[0],C.cB[0],k),lp_(C.cA[1],C.cB[1],k)]}
 else{faseA(C,2);S.clock=(s-TIE.cor)*1000;S.viento=1.0*(1-sst(TIE.apaga-3,TIE.apaga,s))}
 if(s>=TIE.imp&&!C.imp){C.imp=1;if(C.o.alImpacto)try{C.o.alImpacto()}catch(_){}}
 if(s>=TIE.fin&&!C.hecho){C.hecho=1;if(C.o.alFinal)try{C.o.alFinal()}catch(_){}C.ok()}
 S.vivo=s<TIE.apaga;return true}
function cinePost(t){const C=S.cine,F=S.fx,u=F.u,s=C.t,k=S.hero.scale.x,f=C.f0;if(s==null)return;u.t.value=s;u.asp.value=(C.el.clientWidth||300)/(C.el.clientHeight||380);u.px.value=S.r.domElement.height/(2*Math.tan(S.cam.fov*Math.PI/360));
 const on=sst(.15,1.7,s),im=s<TIE.imp?-1:s<TIE.cor?s-TIE.imp:s-TIE.cor<.42?-1:s-TIE.cor-.42,hz=C.sin?.8:Math.max(sst(TIE.cor+1.0,TIE.cor+1.8,s)*(1-.35*sst(TIE.fin,TIE.fin+3,s))*(1-.6*sst(TIE.apaga-3,TIE.apaga,s)),0);
 u.on.value=on;u.im.value=C.sin?-1:im;u.haz.value=hz;u.gi.value=s<TIE.cor?C.fB?C.fB.y*.9:.8*k:.12;
 const fl=C.sin?0:s<TIE.cor?.95*Math.exp(-Math.max(0,s-TIE.imp)*5)*(s>=TIE.imp?1:0)+sst(TIE.cor-.16,TIE.cor,s)*1.1:1.1*Math.exp(-(s-TIE.cor)*4.5);u.fl.value=fl;F.flash.visible=fl>.004;F.onda.visible=F.chispas.visible=im>=0&&im<3;F.haz.visible=hz>.01;
 const pul=s>=TIE.imp&&s<TIE.cor?Math.exp(-(s-TIE.imp)*.9):0;GU.gl.value=lp_(.15,.9,on)+2.0*pul+1.5*hz;GU.tm.value=s;for(const m of S.hero.userData.gemas||[])m.emissiveIntensity=.5*GU.gl.value+.2;
 luces(true,C.g,Math.max(pul,hz));
 let d,R=1.05*k;if(s<TIE.ini){const q=s/TIE.ini;d=camara(C,f,lp_(-.55,-.15,q),lp_(.30,.12,q),lp_(.80,1.0,ease(q)),lp_(.22,0,ease(q))*k)}
 else if(s<TIE.cor){const a=C.fA,b=C.fB,q=sst(TIE.imp-.5,TIE.imp+.3,s),m={y:lp_(a.y,b.y,q),hh:lp_(a.hh,b.hh,q),hw:lp_(a.hw,b.hw,q),r:lp_(a.r,b.r,q)};const x=s-TIE.ini,sk=s>TIE.imp?Math.exp(-(s-TIE.imp)*6)*.012*k*Math.sin(s*70):0;d=camara(C,m,lp_(-.55,.10,Math.min(1,x/2.9))+Math.max(0,s-TIE.imp)*.13,.10+.05*Math.sin(x*.8),lp_(1.10,.98,Math.min(1,x/2.6))*(1-.05*sst(TIE.imp,TIE.cor,s)),sk);R=Math.max(1.05*k,Math.min(1.7*k,m.hw*1.05))}
 else{const x=s-TIE.cor,q=ease(Math.min(1,x/2.4));d=camara(C,f,lp_(.50,-.06,q)+.05*Math.sin(Math.max(0,x-2.4)*.35),lp_(.16,-.045,q),lp_(.74,.95,q),lp_(-.38,0,q)*k)}
 F.circ.scale.setScalar(R*2);F.onda.scale.setScalar(6.5*k);F.haz.scale.set(R*.90,3.4*k,R*.90);F.haz.position.y=1.7*k;F.halo.quaternion.copy(S.cam.quaternion);F.halo.position.set(0,0,-1.1).applyQuaternion(S.cam.quaternion);F.halo.position.y=(s<TIE.ini||s>=TIE.cor?1.15*k:C.fB.y);F.halo.scale.setScalar(3.6*k);S.luz.visible=false;
 /* si el móvil va justo, baja la resolución en vez de perder fluidez */
 if(!S.snapHair&&C.n!==-1){C.fr.push(t);if(C.fr.length===32){const m=(C.fr[31]-C.fr[2])/29;C.fr=[];const r=S.r.getPixelRatio();if(m>24&&r>1.05&&(C.n=(C.n||0)+1)<4){S.r.setPixelRatio(Math.max(1,r*.8));S.r.setSize(C.el.clientWidth,C.el.clientHeight,false)}}}
 S.cam.updateProjectionMatrix()}
window.Gesta3D={version:3,powerScene,equipo:['Jubón de lino','Armadura de cuero','Cota de malla','Placas de la leyenda'],foto,mount,init,S,_buildHero:buildHero,setPose,playDemo,stopDemo,setDemoSpeed,demoFor,DEMOS,POSES:PZ,OPTIONS:{top:TOPS,bot:BOTS,topc:TOPC,mus:[0,1],eye:EYEC.length,eyec:EYEC,suit:SUITC.length,skin:SKIN,hair:HAIRC,acc:['nada','cinta','gafas'],hs:['corto','largo','recogido','rapado']},
 _tick:tick,_at:s=>{S.clock=s*1000;S.snapHair=1;tick(1e6+s*1000);S.snapHair=0;S.r.render(S.scene,S.cam)},
 _escena:s=>{const C=S.cine;if(!C)return;S.snapHair=1;const b=2e6;if(C.t==null)C.t0=b;C.hero=S.hero;C.t=C.t??0;C.t0=b;pinta(b+s*1000);S.snapHair=0}};
})();
