/* Kalura · mapa 3D del mundo. Necesita THREE global (r158). Sin recursos externos.
   Mundo3D.open(el,{zonas:[{x,z,R,p}],nodos:[[0|1,…]],estatuas:[[{d,on},…]],oscuro,quieto,pin,onFrame,onZona}) → true/false
   .focus(i|-1,ya) · .setP([p…],ya) · .pause(b) · .close() · .shot(w,h) */
window.Mundo3D=(()=>{
const C=[[.4,8.4],[-3.5,4.4],[3.8,3.2],[-3.9,-1.9],[3.8,-3.3],[-2.9,-7.7],[2.7,-9.3]],RAD=[2.7,3,3,3,3.1,2.9,2.7];
let T,S=null,geo=null;
/* ---- ruido ---- */
const h2=(x,y)=>{let n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return(h2(i,j)*(1-u)+h2(i+1,j)*u)*(1-v)+(h2(i,j+1)*(1-u)+h2(i+1,j+1)*u)*v};
const fbm=(x,y)=>vn(x,y)*.55+vn(x*2.1+7,y*2.1+3)*.28+vn(x*4.3+1,y*4.3+9)*.17;
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,hyp=Math.hypot;
/* ---- relieve ---- */
const VOL=[4.5,2.5],LUZ=[2,8.9],PIC=[2.8,-10],CIU=[-3,-8.2];
function sd(x,z){let m=1e9;for(let i=0;i<7;i++){const d=hyp(x-C[i][0],z-C[i][1])-RAD[i],k=1.1,h=Math.max(k-Math.abs(m-d),0)/k;m=m>1e8?d:Math.min(m,d)-h*h*k*.25}return m+(fbm(x*.9+20,z*.9+5)-.5)*1.5+(fbm(x*3,z*3)-.5)*.35}
const wz=(i,x,z)=>Math.exp(-Math.pow(hyp(x-C[i][0],z-C[i][1])/2.5,4));
function H(x,z){const s=sd(x,z);let h=mix(-.7,.3,ss(.4,-.35,s))+ss(-.2,-2.2,s)*.22+(fbm(x*1.3,z*1.3)-.5)*.3*ss(0,-1,s);
 const inl=ss(.1,-.7,s);let d;
 d=hyp(x-LUZ[0],z-LUZ[1]);h+=.55*ss(1,.55,d)*ss(.3,-.2,s);
 h+=wz(1,x,z)*(fbm(x*1.1+3,z*1.1)-.35)*1.1*inl;
 d=hyp(x-VOL[0],z-VOL[1]);const a=Math.atan2(z-VOL[1],x-VOL[0]);h+=inl*(2.9*Math.exp(-Math.pow(d/1.12,1.35))*(1+.13*Math.sin(a*7+fbm(x*2,z*2)*4)*ss(.2,.9,d)));h-=1.15*ss(.42,.1,d)*inl;
 {const w=wz(3,x,z);h=mix(h,.16+(fbm(x*2.2+9,z*2.2+4)-.52)*.95,w*inl*.9)}
 h+=wz(4,x,z)*inl*(.13*Math.sin(x*1.5+z*2.6+fbm(x,z)*5)+.05);
 d=hyp(x-CIU[0],z-CIU[1])+(fbm(x*3,z*3)-.5)*.4;h+=inl*(.62*ss(2,1.72,d)+.62*ss(1.35,1.1,d));
 d=hyp(x-PIC[0],z-PIC[1]);const b=Math.atan2(z-PIC[1],x-PIC[0]);h+=ss(.5,-.6,s)*(4.3*Math.exp(-Math.pow(d/1.02,1.15))*(1+.24*Math.abs(Math.sin(b*3.5+d*1.8))*ss(.1,.6,d)));
 return h}
/* ---- geometría acumulada ---- */
const PAL=[['#f2d79f','#a9bd74','#c9a06a'],['#7fa556','#5f8f4a','#8a6a4c'],['#6a504a','#4a3834','#3a2c2a'],['#7fa877','#54886c','#5d6b55'],['#efcb86','#d9a95f','#c28d58'],['#dcb0a6','#b9c08a','#a97f86'],['#d7c3e0','#b79ccc','#8f7bb0']];
function acc(){return{p:[],n:[],c:[],e:[],i:[]}}
function add(A,g,m,col,em=0,jit=0){if(!g.index){const n=g.attributes.position.count;g.setIndex([...Array(n).keys()])}const o=A.p.length/3,P=g.attributes.position,N=g.attributes.normal,v=new T.Vector3(),nm=new T.Matrix3().getNormalMatrix(m),c=new T.Color(col);
 const j=jit?1+(h2(o*.013,3.7)-.5)*jit:1;for(let k=0;k<P.count;k++){v.fromBufferAttribute(P,k).applyMatrix4(m);A.p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,k).applyMatrix3(nm).normalize();A.n.push(v.x,v.y,v.z);A.c.push(c.r*j,c.g*j,c.b*j);A.e.push(em)}
 for(const q of g.index.array)A.i.push(q+o)}
function bg(A){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(A.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(A.n,3));g.setAttribute('color',new T.Float32BufferAttribute(A.c,3));g.setAttribute('aE',new T.Float32BufferAttribute(A.e,1));g.setIndex(A.i);return g}
const M=(x,y,z,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz));
function seg(a,b,r,r2=r){const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),g=new T.CylinderGeometry(r2,r,d.length(),7,1);return[g,new T.Matrix4().compose(A.add(B).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),new T.Vector3(1,1,1))]}
function terreno(){const x0=-8.5,x1=9,z0=-14,z1=13,nx=150,nz=230,A=acc(),id=new Int32Array((nx+1)*(nz+1)).fill(-1),c=new T.Color(),q=new T.Color(),cols=PAL.map(p=>p.map(x=>new T.Color(x)));
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=mix(x0,x1,i/nx),z=mix(z0,z1,j/nz),s=sd(x,z);if(s>.75)continue;const y=H(x,z);id[j*(nx+1)+i]=A.p.length/3;A.p.push(x,y,z);const e=.05,gx=(H(x+e,z)-H(x-e,z))/(2*e),gz=(H(x,z+e)-H(x,z-e))/(2*e),l=hyp(gx,1,gz);A.n.push(-gx/l,1/l,-gz/l);
  let sw=0;c.setRGB(0,0,0);const n=fbm(x*2.4+30,z*2.4+11),st=ss(.72,1.5,hyp(gx,gz));for(let k=0;k<7;k++){const d=hyp(x-C[k][0],z-C[k][1]),w=Math.exp(-d*d/2.6)+1e-9;sw+=w;q.copy(cols[k][0]).lerp(cols[k][1],ss(.38,.62,n)).lerp(cols[k][2],st);c.r+=q.r*w;c.g+=q.g*w;c.b+=q.b*w}c.multiplyScalar(1/sw);
  /* playa */q.set('#f0d9ab');c.lerp(q,ss(.3,.1,y)*(1-wz(3,x,z)*.7)*.85);
  let em=0;const dv=hyp(x-VOL[0],z-VOL[1]);if(dv<2.3){const a=Math.atan2(z-VOL[1],x-VOL[0]),wob=(fbm(x*2.5,z*2.5)-.5)*.9;let L=ss(.3,.18,dv);for(const[a0,len,wd]of[[1.75,2.2,.13],[2.75,1.6,.1],[.55,1.5,.09]]){let da=Math.atan2(Math.sin(a-a0-wob),Math.cos(a-a0-wob));L=Math.max(L,ss(wd,wd*.35,Math.abs(da)*dv)*ss(len,len-.35,dv)*ss(.1,.3,dv))}q.set('#ff7436');c.lerp(q,L);em=L*.95}
  /* nieve de cristal en la cima */const dp=hyp(x-PIC[0],z-PIC[1]);q.set('#fbeef5');c.lerp(q,ss(2,3.3,y)*ss(2,1,dp)*.8);
  const ao=.86+.14*ss(.1,.6,1/l);A.c.push(c.r*ao,c.g*ao,c.b*ao);A.e.push(em)}
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=id[j*(nx+1)+i],b=id[j*(nx+1)+i+1],d=id[(j+1)*(nx+1)+i],e=id[(j+1)*(nx+1)+i+1];if(a<0||b<0||d<0||e<0)continue;A.i.push(a,d,b,b,d,e)}
 return bg(A)}
/* ---- caminos: 5 paradas por zona ---- */
const NOD=[[[-1.5,1],[-.7,1.7],[.3,1.2],[.6,.2],[1.15,.95]],[[1.7,.9],[.8,1.5],[-.2,1.3],[-1,.4],[-.5,-.6]],[[-1.9,.7],[-1.2,1.5],[-.2,1.7],[.9,1.6],[-.45,.35]],[[1.6,1.2],[.7,1.5],[-.3,1.2],[-.9,.3],[-.1,-.6]],[[-1.7,1.2],[-.7,1.6],[.4,1.4],[1.3,.8],[.2,.2]],[[1.5,1.5],[.6,1.95],[-.5,1.75],[-1.1,.7],[-.1,.35]],[[-1.4,1.7],[-.4,1.75],[.6,1.35]]].map((l,i)=>l.map(([a,b])=>[C[i][0]+a,C[i][1]+b]));
const occ=[];const libre=(x,z,r)=>occ.every(o=>hyp(o[0]-x,o[1]-z)>o[2]+r);
function objetos(){const A=acc(),box=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,12),cone=new T.ConeGeometry(1,1,10),ball=new T.IcosahedronGeometry(1,2),blob=new T.IcosahedronGeometry(1,1),oct=new T.OctahedronGeometry(1,0);
 {const P=blob.attributes.position,N=blob.attributes.normal;for(let k=0;k<P.count;k++){N.setXYZ(k,P.getX(k),P.getY(k),P.getZ(k))}}
 const R=(k,s=0)=>h2(k*1.37+s,k*.73+s*2.1),casa=(x,z,w,ry,muro,tejado,luz=1)=>{const y=H(x,z);add(A,box,M(x,y+w*.4,z,w,w*.9,w*.85,0,ry),muro);add(A,new T.ConeGeometry(1,1,4),M(x,y+w*1.15,z,w*.86,w*.62,w*.8,0,ry+Math.PI/4),tejado);if(luz)add(A,box,M(x+Math.sin(ry)*w*.43,y+w*.38,z+Math.cos(ry)*w*.43,w*.24,w*.34,w*.03,0,ry),'#ffd27a',.9);occ.push([x,z,w*.8])};
 NOD.forEach(l=>l.forEach(([x,z])=>occ.push([x,z,.24])));
 /* costa */{const[x,z]=LUZ,y=H(x,z);for(let k=0;k<5;k++)add(A,cyl,M(x,y+.16+k*.27,z,.25-k*.026,.28,.25-k*.026),k%2?'#d9697f':'#fff6ea');add(A,cyl,M(x,y+1.42,z,.2,.05,.2),'#5b3a2c');add(A,cyl,M(x,y+1.53,z,.1,.18,.1),'#ffe08a',1.3);add(A,cone,M(x,y+1.73,z,.19,.2,.19),'#a3416a');occ.push([x,z,.5]);
  casa(-.9,9.1,.36,.5,'#fff1dd','#c96a5a');casa(-.2,8.6,.32,-.3,'#f7e2c4','#a3416a');casa(-1.4,8.2,.34,.9,'#fff1dd','#d98a5a');casa(.7,7.4,.3,.2,'#f7e2c4','#c96a5a');
  for(const[bx,bz,br]of[[-1.7,11.2,.6],[1.2,11.6,-.5]]){add(A,ball,M(bx,.05,bz,.17,.1,.42,0,br),'#8a5a3c');add(A,cyl,M(bx,.36,bz,.012,.6,.012),'#5b3a2c');add(A,new T.ConeGeometry(1,1,3),M(bx,.42,bz+.02,.05,.42,.2,0,br),'#fff6ea')}
  for(let k=0;k<9;k++){const a=k*.7+.4,x2=LUZ[0]+Math.cos(a)*(.75+R(k)*.4),z2=LUZ[1]+Math.sin(a)*(.75+R(k,1)*.4);add(A,oct,M(x2,H(x2,z2)+.05,z2,.1+R(k,2)*.1,.14+R(k,3)*.16,.1,R(k)*.4,k),'#f4ece6')}}
 /* bosque */{const gran=[];for(let k=0;k<7;k++){const a=k*.9+.3,x=C[1][0]+Math.cos(a)*1.75-.1,z=C[1][1]-.35+Math.sin(a)*1.35;if(sd(x,z)>-.5||!libre(x,z,.2))continue;const y=H(x,z),t=1.25+R(k)*.45;add(A,new T.CylinderGeometry(.55,1,1,8),M(x,y+t/2,z,.15,t,.15),'#7a5238');for(const[dx,dy,dz,r]of[[0,.12,0,.5],[.32,-.05,.1,.34],[-.3,0,-.1,.36],[.02,.02,.32,.32]])add(A,blob,M(x+dx,y+t+dy,z+dz,r,r*.78,r,0,k),['#6f9c4b','#86b05a','#5c8c48'][k%3],0,.18);gran.push([x,y+t*.62,z]);occ.push([x,z,.35])}
  for(let k=1;k<gran.length;k++){const a=gran[k-1],b=gran[k];add(A,...seg(a,b,.022),'#c98f5a');const m=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];if(k%2){add(A,...seg(m,[m[0],m[1]-.22,m[2]],.008),'#5b3a2c');add(A,box,M(m[0],m[1]-.32,m[2],.22,.2,.2,0,k),'#e8c795');add(A,new T.ConeGeometry(1,1,4),M(m[0],m[1]-.15,m[2],.2,.15,.2,0,k+.78),'#a3416a');add(A,box,M(m[0],m[1]-.32,m[2]+.105,.07,.09,.02),'#ffd27a',.9)}}
  let n=0;for(let k=0;k<160&&n<34;k++){const a=k*2.4,r=.5+R(k)*2.4,x=C[1][0]+Math.cos(a)*r,z=C[1][1]+Math.sin(a)*r;if(sd(x,z)>-.45||!libre(x,z,.16))continue;n++;const y=H(x,z),s=.6+R(k,4)*.5;add(A,cyl,M(x,y+.12*s,z,.035,.28*s,.035),'#7a5238');add(A,blob,M(x,y+.42*s,z,.2*s,.26*s,.2*s,0,k),['#7fae55','#5f8f4a','#93b765'][k%3],0,.2);occ.push([x,z,.16])}}
 /* forjas */{casa(2.6,4.6,.34,.3,'#8a6a5c','#4a3834');casa(3.3,5.2,.38,-.2,'#8a6a5c','#5a3f38');casa(5.6,4.5,.32,-.6,'#8a6a5c','#4a3834');for(const[x,z]of[[2.78,4.45],[3.5,5.05],[5.45,4.35]]){const y=H(x,z);add(A,cyl,M(x,y+.35,z,.06,.7,.06),'#5b4640');add(A,cyl,M(x,y+.71,z,.045,.03,.045),'#ff8a45',1.2)}
  {const x=4.35,z=5,y=H(x,z);add(A,box,M(x,y+.08,z,.34,.16,.22),'#4a4346');add(A,box,M(x,y+.2,z,.16,.12,.14),'#4a4346');add(A,box,M(x,y+.32,z,.46,.12,.24),'#6b6166');add(A,cone,M(x+.34,y+.32,z,.07,.24,.1,0,0,-1.57),'#6b6166');add(A,box,M(x-.02,y+.39,z,.2,.03,.05),'#ff8a45',1.2);occ.push([x,z,.4])}
  for(let k=0;k<26;k++){const a=k*2.4,r=1.2+R(k)*1.6,x=VOL[0]-.6+Math.cos(a)*r,z=VOL[1]+.6+Math.sin(a)*r;if(sd(x,z)>-.2||!libre(x,z,.1))continue;add(A,oct,M(x,H(x,z)+.04,z,.07+R(k,1)*.1,.09+R(k,2)*.14,.08,R(k),k),'#4a3834');}}
 /* pantano */{const x=-4.5,z=-3,y=Math.max(.05,H(x,z));for(const[a,b]of[[-.2,-.2],[.2,-.2],[-.2,.2],[.2,.2]])add(A,...seg([x+a*1.2,y-.2,z+b*1.2],[x+a,y+.42,z+b],.03),'#5b4636');add(A,box,M(x,y+.62,z,.52,.42,.5,0,.2),'#7a5f48');add(A,cone,M(x,y+1.02,z,.5,.5,.5),'#4f6b50');add(A,box,M(x+.05,y+.6,z+.255,.14,.18,.02,0,.2),'#b6ff9a',1.2);for(const s of[-1,1]){add(A,...seg([x+s*.08,y+1.1,z+.2],[x+s*.3,y+1.38,z+.24],.022,.014),'#e8dcc6');add(A,...seg([x+s*.22,y+1.27,z+.22],[x+s*.18,y+1.45,z+.24],.014,.007),'#e8dcc6')}occ.push([x,z,.5]);
  let n=0;for(let k=0;k<420&&n<150;k++){const a=k*2.4,r=.3+R(k)*2.5,x2=C[3][0]+Math.cos(a)*r,z2=C[3][1]+Math.sin(a)*r,y2=H(x2,z2);if(sd(x2,z2)>-.25||y2>.16||y2<-.14||!libre(x2,z2,.02))continue;n++;const h=.22+R(k,2)*.28;add(A,new T.ConeGeometry(1,1,4),M(x2,Math.max(0,y2)+h/2,z2,.014,h,.014,(R(k,5)-.5)*.3,0,(R(k,6)-.5)*.3),k%3?'#6d9a55':'#a7a45a');if(k%4===0)add(A,cyl,M(x2,Math.max(0,y2)+h*.95,z2,.02,.08,.02),'#7a4a34')}
  for(const[a,b,k]of[[-2.6,-3.2,1],[-5.6,-1.2,2],[-2.7,-.6,3],[-5.3,-2.4,4]]){if(sd(a,b)>-.2)continue;const y2=Math.max(0,H(a,b));add(A,...seg([a,y2-.05,b],[a+.05,y2+.6,b],.06,.035),'#5d4c40');add(A,...seg([a+.04,y2+.42,b],[a+.32,y2+.72,b+.08],.03,.01),'#5d4c40');add(A,...seg([a+.05,y2+.55,b],[a-.2,y2+.88,b-.06],.028,.008),'#5d4c40');add(A,ball,M(a+.31,y2+.6,b+.08,.05),'#c9ff9e',1.4);occ.push([a,b,.2])}
  for(let k=0;k<60;k++){const a=k*2.4,r=.4+R(k,8)*2.2,x2=C[3][0]+Math.cos(a)*r,z2=C[3][1]+Math.sin(a)*r,y2=H(x2,z2);if(y2>-.06||sd(x2,z2)>-.4)continue;add(A,new T.CylinderGeometry(1,1,1,9),M(x2,.012,z2,.07+R(k)*.05,.012,.08),'#8dc07a');if(k%3===0)add(A,oct,M(x2,.05,z2,.03,.05,.03),'#f3a9c2',.3)}}
 /* páramo */{const pt=t=>{const x=mix(5.9,2.5,t),z=-3.9+Math.sin(t*3.6)*.55;return[x,z]};for(let k=0;k<9;k++){const t=.12+k*.095,[x,z]=pt(t),[x3,z3]=pt(t+.02),ry=-Math.atan2(z3-z,x3-x),s=.62*Math.sin(.6+k*.3)+.2,y=H(x,z)-.06;const g=new T.TorusGeometry(1,.075,6,14,Math.PI*.8);g.rotateZ(Math.PI*.1);for(const f of[1]){add(A,g,M(x,y,z,s*.62,s,s*.7,0,ry+Math.PI/2),'#fbf0dc')}add(A,ball,M(x,y+s,z,.085,.07,.1,0,ry),'#fff6e6');occ.push([x,z,.3])}
  const[x,z]=[2.25,-4.35],y=H(x,z);add(A,ball,M(x+.1,y+.24,z,.36,.26,.27,0,.35),'#fff6e6');add(A,ball,M(x-.26,y+.17,z+.12,.3,.14,.17,0,.35),'#fff6e6');add(A,ball,M(x-.2,y+.03,z+.12,.3,.06,.15,0,.35,.12),'#efe0c4');for(const s of[-1,1]){add(A,ball,M(x-.02+s*.05,y+.3,z+.12+s*.15,.075,.07,.06),'#3a2c2a');add(A,...seg([x+.25,y+.38,z+s*.14],[x+.66,y+.6,z+s*.3-.1],.05,.008),'#efe0c4')}occ.push([x,z,.55]);
  let n=0;for(let k=0;k<200&&n<70;k++){const a=k*2.4,r=.4+R(k)*2.6,x2=C[4][0]+Math.cos(a)*r,z2=C[4][1]+Math.sin(a)*r;if(sd(x2,z2)>-.35||!libre(x2,z2,.05))continue;n++;const h=.1+R(k,2)*.12;for(const q of[-.5,0,.5])add(A,new T.ConeGeometry(1,1,3),M(x2+q*.05,H(x2,z2)+h*.4,z2,.014,h,.014,0,0,-q*.7),'#c9a548')}}
 /* ciudadela */{const[cx,cz]=CIU;const tor=(x,z,r,h,c,t)=>{const y=H(x,z)-.1;add(A,cyl,M(x,y+h/2,z,r,h,r),c);add(A,cyl,M(x,y+h,z,r*1.18,.07,r*1.18),'#f6ded2');add(A,cone,M(x,y+h+.03+r*1.1,z,r*1.12,r*2.2,r*1.12),t);for(let k=0;k<3;k++)add(A,box,M(x+Math.sin(k*.9-.9)*r*.98,y+h*.62+(k%2)*.12,z+Math.cos(k*.9-.9)*r*.98,.05,.11,.02,0,k*.9-.9),'#ffd9a0',.9);occ.push([x,z,r+.1]);return[x,y+h*.92,z]};
  const t0=tor(cx,cz-.1,.27,1.5,'#f1cfc2','#a3416a'),t1=tor(cx-.62,cz+.3,.19,.95,'#ecc4b8','#8a4a6e'),t2=tor(cx+.66,cz+.22,.2,1.1,'#f1cfc2','#a3416a'),t3=tor(cx-.35,cz-.75,.18,1,'#ecc4b8','#8a4a6e'),t4=tor(cx+.45,cz-.75,.17,.85,'#f1cfc2','#a3416a'),t5=tor(cx-1.5,cz+.35,.16,.85,'#ecc4b8','#c2557a'),t6=tor(cx+1.45,cz+.5,.17,.95,'#f1cfc2','#c2557a');
  for(const[a,b]of[[t0,t1],[t0,t2],[t1,t5],[t2,t6]]){add(A,...seg(a,b,.01),'#5b3a2c');const m=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];for(const s of[-.07,.07])add(A,...seg([m[0]+s,m[1],m[2]],[m[0]+s,m[1]-.3,m[2]],.006),'#5b3a2c');add(A,...seg([m[0]-.09,m[1]-.3,m[2]],[m[0]+.09,m[1]-.3,m[2]],.012),'#e0b867')}
  for(const[a,b,c]of[[cx+1.7,2.1,cz-.9],[cx-1.6,2.4,cz-.5],[cx+.1,3,cz-1.3]]){add(A,new T.ConeGeometry(1,1,7),M(a,b-.15,c,.22,.34,.22,Math.PI),'#a97f86');add(A,cyl,M(a,b+.03,c,.22,.05,.22),'#b9c08a');add(A,blob,M(a,b+.15,c,.1),'#e58fae')}}
 /* corazón */{for(let k=0;k<22;k++){const a=k*2.4,r=.55+R(k)*1.7,x=PIC[0]+Math.cos(a)*r,z=PIC[1]+.4+Math.sin(a)*r;if(sd(x,z)>-.15||!libre(x,z,.12))continue;const s=.1+R(k,3)*.12;add(A,oct,M(x,H(x,z)+s*1.3,z,s*.6,s*2.4,s*.6,(R(k,1)-.5)*.6,k,(R(k,2)-.5)*.6),k%2?'#f0b7d0':'#cdb2ee',.55);occ.push([x,z,.16])}}
 return bg(A)}
/* ---- estatuas: un gesto por disciplina ---- */
const Z2D=['otros','calistenia','fuerza','flexibilidad','carrera','gimnasia'];
function figura(d){const A=acc(),r=.05,P=(a,b,q=r,q2=q)=>{add(A,...seg(a,b,q,q2),'#ffffff');add(A,new T.IcosahedronGeometry(1,1),M(...b,q2),'#ffffff')},cab=(x,y,z=0)=>add(A,new T.IcosahedronGeometry(1,2),M(x,y,z,.075,.085,.075),'#ffffff');
 add(A,new T.CylinderGeometry(.19,.23,.1,10),M(0,.05,0),'#ffffff');const y=.1;
 if(d==='calistenia'){for(const s of[-1,1]){P([s*.24,y,0],[s*.24,y+.92,0],.018);P([s*.16,y+.92,0],[s*.07,y+.66,0],.032)}P([-.26,y+.92,0],[.26,y+.92,0],.018);cab(0,y+.78);P([0,y+.64,0],[0,y+.4,0],.075,.055);for(const s of[-1,1])P([s*.04,y+.38,0],[s*.05,y+.06,.03],.042,.03)}
 else if(d==='fuerza'){for(const s of[-1,1]){P([s*.06,y+.34,0],[s*.13,y,0],.045);P([s*.09,y+.6,0],[s*.17,y+.84,0],.036)}P([0,y+.36,0],[0,y+.6,0],.065,.085);cab(0,y+.74);P([-.36,y+.86,0],[.36,y+.86,0],.016);for(const s of[-1,1])add(A,new T.CylinderGeometry(.11,.11,.05,12),M(s*.33,y+.86,0,1,1,1,0,0,1.57),'#ffffff')}
 else if(d==='gimnasia'){for(const s of[-1,1]){P([s*.1,y,0],[s*.08,y+.3,0],.034);P([s*.05,y+.58,0],[s*(s>0?.32:.22),y+.92,0],.045,.026)}cab(0,y+.2);P([0,y+.32,0],[0,y+.58,0],.08,.055)}
 else if(d==='flexibilidad'){P([0,y+.08,0],[-.44,y+.04,0],.048,.028);P([0,y+.08,0],[.44,y+.04,0],.048,.028);P([0,y+.1,0],[0,y+.36,0],.06,.075);cab(0,y+.5);for(const s of[-1,1])P([s*.07,y+.36,0],[s*.13,y+.74,0],.032,.022)}
 else if(d==='carrera'){P([0,y+.38,0],[.2,y+.3,0],.045);P([.2,y+.3,0],[.16,y+.08,0],.036,.026);P([0,y+.38,0],[-.14,y+.2,0],.045);P([-.14,y+.2,0],[-.38,y+.24,0],.036,.026);P([0,y+.4,0],[.07,y+.64,0],.06,.075);cab(.12,y+.78);P([.07,y+.6,.06],[-.08,y+.46,.08],.03);P([-.08,y+.46,.08],[-.16,y+.58,.08],.026);P([.07,y+.6,-.06],[.22,y+.48,-.08],.03);P([.22,y+.48,-.08],[.32,y+.62,-.08],.026)}
 else{P([0,y,0],[0,y+.36,0],.042);P([0,y+.36,0],[.18,y+.3,.02],.042);P([.18,y+.3,.02],[.04,y+.2,.04],.034);P([0,y+.36,0],[0,y+.62,0],.06,.075);cab(0,y+.76);for(const s of[-1,1])P([s*.07,y+.6,0],[s*.03,y+.94,0],.03,.024)}
 return bg(A)}
function sitios(z,n){const o=[],c=C[z];for(let k=0;k<900&&o.length<n;k++){const a=k*2.39996+z,r=.5+(k%61)/61*2.5,x=c[0]+Math.cos(a)*r,q=c[1]+.25+Math.sin(a)*r;if(sd(x,q)>-.35)continue;const y=H(x,q);if(y<.07||Math.abs(H(x+.12,q)-y)>.09||Math.abs(H(x,q+.12)-y)>.09||!libre(x,q,.24)||(k<600&&q<c[1]-1.2))continue;occ.push([x,q,.24]);o.push([x,y-.02,q])}return o}
/* ---- material: el mundo de piedra recupera el color ---- */
const GL=`uniform vec3 uZ[7];uniform float uGl;uniform vec3 uGris;
float hsh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hsh(i),hsh(i+vec2(1,0)),f.x),mix(hsh(i+vec2(0,1)),hsh(i+vec2(1,1)),f.x),f.y);}
vec3 calido(vec3 c){float v=max(0.,c.g-max(c.r,c.b));c+=vec3(v*.55,-v*.06,-v*.1);float l=dot(c,vec3(.3,.55,.15));return mix(l*vec3(1.13,.98,.82),c,.8);}
vec2 vida(vec2 w){float n=(ns(w*2.2)-.5)*.9+(ns(w*6.)-.5)*.3,r=0.,b=0.;for(int i=0;i<7;i++){float q=uZ[i].z;if(q<.001)continue;float e=q-distance(w,uZ[i].xy)+n*min(1.,q);r=max(r,smoothstep(-.12,.35,e));b=max(b,smoothstep(.45,.05,abs(e)));}return vec2(r,b*(1.-r*.5));}`;
function mat(U,lit){const m=new T.MeshLambertMaterial({vertexColors:true});m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
 s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\n${lit?'attribute float aL;varying float vL;':'attribute float aE;varying float vE;'}varying vec3 vW;`).replace('#include <begin_vertex>',`#include <begin_vertex>\nvec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvW=(modelMatrix*wq).xyz;${lit?'vL=aL;':'vE=aE;'}`);
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\n${lit?'varying float vL;':'varying float vE;'}varying vec3 vW;uniform float uT;${GL}`).replace('#include <color_fragment>',lit?`#include <color_fragment>\nvec2 vd=vec2(vL,0.);diffuseColor.rgb=mix(uGris*.86,vec3(.98,.62,.30),vL);`:`#include <color_fragment>\nvec2 vd=vida(vW.xz);float lu=dot(diffuseColor.rgb,vec3(.3,.55,.15));vec3 pi=uGris*(.5+.62*pow(max(lu,.0),.6));diffuseColor.rgb=mix(pi,mix(calido(diffuseColor.rgb),diffuseColor.rgb,clamp(vE,0.,1.)),vd.x);`).replace('#include <emissivemap_fragment>',lit?`totalEmissiveRadiance+=vec3(.95,.42,.2)*vL*(.22+.08*sin(uT*2.+vW.x*3.));`:`totalEmissiveRadiance+=diffuseColor.rgb*vE*vd.x*(.88+.12*sin(uT*3.+vW.x*5.+vW.z*4.))+vec3(1.,.52,.66)*vd.y*uGl;`)};return m}
function mar(U){const nx=90,nz=130,p=[],s=[],ix=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=mix(-26,26,i/nx),z=mix(-34,30,j/nz);p.push(x,0,z);s.push(Math.abs(x)<13&&z>-18&&z<17?Math.min(6,sd(x,z)):6)}for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;ix.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('aS',new T.Float32BufferAttribute(s,1));g.setIndex(ix);
 const m=new T.ShaderMaterial({uniforms:U,vertexShader:'attribute float aS;varying float vS;varying vec3 vW;void main(){vS=aS;vW=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying float vS;varying vec3 vW;uniform float uT;uniform vec3 uBg;uniform vec3 uSea;uniform float uN;${GL}
void main(){vec2 v=vida(vW.xz);float s=vS+(ns(vW.xz*1.6)-.5)*.35;vec3 agua=mix(vec3(.42,.62,.60),vec3(.66,.78,.71),smoothstep(1.6,.0,s));if(vS<-.35)agua=mix(agua,vec3(.36,.56,.42),smoothstep(-.35,-1.,vS));agua=mix(agua,agua*vec3(.24,.30,.40),uN);
 float re=0.;for(int i=0;i<7;i++){float q=uZ[i].z;re=max(re,q<.001?0.:smoothstep(q+1.3,q-.6,distance(vW.xz,uZ[i].xy)));}
 vec3 c=mix(uSea,agua,re*.9);float t=uT*re;float o=smoothstep(.86,.98,sin(s*7.-t*1.1+ns(vW.xz*.8)*3.))*smoothstep(2.6,.1,s)*step(0.,s);float f=smoothstep(.42,.2,s)*smoothstep(-.1,.2,s);c=mix(c,mix(uBg,vec3(1.),.6-uN*.25),clamp(o*.42+f*.55,0.,.8)*(1.-uN*.35)*mix(.5,1.,re));
 float z=ns(vW.xz*vec2(3.,7.)+vec2(t*.5,0.));c+=smoothstep(.8,.95,z)*.07*re;c=mix(c,uBg,smoothstep(.8,4.6,s));gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`});return new T.Mesh(g,m)}
function construir(){if(geo)return geo;occ.length=0;const ter=terreno(),obj=objetos();geo={ter,obj,fig:Z2D.map(figura),sit:null};return geo}

function open(el,o){T=window.THREE;if(!T||!el)return false;if(S)close();try{
 const r=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:!!o.foto}),W=()=>[Math.max(1,el.clientWidth),Math.max(1,el.clientHeight)];r.setPixelRatio(o.foto?1:Math.min(2,devicePixelRatio||1));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.domElement.style.cssText='display:block;width:100%;height:100%;touch-action:none';el.appendChild(r.domElement);
 const G=construir(),dk=!!o.oscuro,bgc=new T.Color(dk?'#1c1410':'#fdf3e8'),sc=new T.Scene();sc.background=bgc;
 const U={uZ:{value:C.map((c,i)=>new T.Vector3(c[0],c[1],0))},uGl:{value:0},uGris:{value:new T.Color(dk?'#8f8178':'#d8ccbf')},uT:{value:0},uBg:{value:bgc},uN:{value:dk?1:0},uSea:{value:new T.Color(dk?'#33281f':'#e6d8c8')}};
 sc.add(new T.HemisphereLight(dk?'#e9d8ff':'#fff7ec',dk?'#3a2a22':'#c9a98f',dk?1.15:1.75));const sun=new T.DirectionalLight(dk?'#ffd9c0':'#ffe7c8',dk?1.8:2.5);sun.position.set(-9,14,7);sun.target.position.set(0,0,-.5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:40});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sc.add(sun,sun.target);
 const mt=mat(U,0),ml=mat(U,1),ter=new T.Mesh(G.ter,mt),obj=new T.Mesh(G.obj,mt);ter.receiveShadow=ter.castShadow=obj.castShadow=obj.receiveShadow=true;sc.add(ter,obj,mar(U));
 /* estatuas */if(!G.sit)G.sit=o.estatuas.map((l,i)=>sitios(i,l.length));const est=[];o.estatuas.forEach((l,i)=>{const pos=G.sit[i],n=Math.min(l.length,pos.length);if(!n)return;const g=G.fig[i].clone(),q=new T.InstancedMesh(g,ml,n),aL=new Float32Array(n);for(let k=0;k<n;k++){const[x,y,z]=pos[k];q.setMatrixAt(k,M(x,y,z,.62,.62,.62,0,(h2(x,z)-.5)*1.1));aL[k]=l[k].on?1:0}g.setAttribute('aL',new T.InstancedBufferAttribute(aL,1));q.castShadow=q.receiveShadow=true;q.frustumCulled=false;sc.add(q);est.push(q)});
 /* paradas y senderos */const pts=[],enc=[];NOD.forEach((l,i)=>{for(let k=0;k<l.length;k++){pts.push([...l[k],.13,o.nodos[i][k]?1:0]);if(k)for(let q=1;q<5;q++){const t=q/5;pts.push([mix(l[k-1][0],l[k][0],t),mix(l[k-1][1],l[k][1],t),.035,o.nodos[i][k]?1:0])}}});for(const[a,b]of[[0,1],[1,2],[1,3],[3,4],[4,5],[5,6]]){const p=NOD[a][NOD[a].length-2],q=NOD[b][0],n=Math.round(hyp(p[0]-q[0],p[1]-q[1])/.24);for(let k=1;k<n;k++){const x=mix(p[0],q[0],k/n),z=mix(p[1],q[1],k/n);if(H(x,z)>.03)enc.push([x,z,.03,0])}}
 {const L=[...pts,...enc],g=new T.CylinderGeometry(1,1.12,1,14),q=new T.InstancedMesh(g,ml,L.length),aL=new Float32Array(L.length);const cw=new Float32Array(g.attributes.position.count*3).fill(1);g.setAttribute('color',new T.BufferAttribute(cw,3));L.forEach(([x,z,s,on],k)=>{q.setMatrixAt(k,M(x,Math.max(.02,H(x,z))+.03,z,s,.05,s));aL[k]=on});g.setAttribute('aL',new T.InstancedBufferAttribute(aL,1));q.receiveShadow=true;q.frustumCulled=false;sc.add(q);est.push(q)}
 /* corazón de cristal */const cor=new T.Mesh(new T.OctahedronGeometry(.34,0).scale(.8,1.35,.8),new T.MeshLambertMaterial({color:'#ff9dbb',emissive:'#ff6f9c',emissiveIntensity:.5}));const cy=H(...PIC)+.75;cor.position.set(PIC[0],cy,PIC[1]);sc.add(cor);
 /* brasas, luciérnagas y polvo */const NP=90,pp=new Float32Array(NP*3),pc=new Float32Array(NP*3),pg=new T.BufferGeometry(),em=[];for(let k=0;k<NP;k++){const z=k%3,b=z===0?[VOL[0],VOL[1],.7,2,2.2]:z===1?[C[3][0],C[3][1],2,.2,.9]:[PIC[0],PIC[1],1.3,.6,3.6];em.push({b,a:h2(k,1)*6.3,r:Math.sqrt(h2(k,2))*b[2],f:h2(k,3),v:.05+h2(k,4)*.09,z:[2,3,6][z]});const c=new T.Color(['#ff8a45','#c9ff9e','#ffb3d0'][z]);c.toArray(pc,k*3)}pg.setAttribute('position',new T.BufferAttribute(pp,3));pg.setAttribute('color',new T.BufferAttribute(pc,3));
 const cv=document.createElement('canvas');cv.width=cv.height=32;{const x=cv.getContext('2d'),q=x.createRadialGradient(16,16,0,16,16,16);q.addColorStop(0,'#fff');q.addColorStop(.35,'#fff9');q.addColorStop(1,'#fff0');x.fillStyle=q;x.fillRect(0,0,32,32)}const ptx=new T.CanvasTexture(cv),par=new T.Points(pg,new T.PointsMaterial({size:.13,map:ptx,vertexColors:true,transparent:true,depthWrite:false}));par.frustumCulled=false;sc.add(par);
 /* nubes */const nub=new T.InstancedMesh(new T.IcosahedronGeometry(1,2),new T.MeshLambertMaterial({color:dk?'#4a3b33':'#ffffff',transparent:!dk,opacity:dk?1:.92}),40),nb=[];for(let k=0;k<8;k++){const s=k%2?1:-1,cx=s*(6.6+h2(k,5)*2.2),cz=-13+k*3.5,y=1.1+h2(k,6)*.9;for(let q=0;q<5;q++)nb.push([cx+(q-2)*.5,y+(q===2?.16:0)+h2(k,q)*.12,cz+(h2(q,k)-.5)*.5,.4+(2-Math.abs(q-2))*.14,k])}sc.add(nub);
 const cam=new T.PerspectiveCamera(32,1,.5,120);
 S={el,o,r,sc,cam,U,sun,cor,cy,par,pp,em,nub,nb,est,mt,ml,ptx,z:-1,P:o.zonas.map(z=>z.p),D:o.zonas.map(z=>z.p),yaw:0,cur:null,to:null,pan:[0,0],zoom:1,run:true,dirty:3,last:0,gl:0};
 S.ro=new ResizeObserver(()=>{if(!S)return;tam();pinta();S.dirty=2});S.ro.observe(el);tam();meta(true);if(o.vuelo&&!o.quieto){S.cur.d*=1.55;S.cur.p=1.32;S.cur.z-=1.2;S.lento=1}aplica();gestos(r.domElement);r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true;
 r.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();o.onLost?.()});
 if(!o.foto){const my=S;const lp=t=>{if(S!==my)return;requestAnimationFrame(lp);paso(t)};requestAnimationFrame(lp)}
 return true}catch(e){console.warn('Mundo3D',e);try{close()}catch(_){}return false}}
function tam(){const w=Math.max(1,S.el.clientWidth),h=Math.max(1,S.el.clientHeight);S.w=w;S.h=h;S.r.setSize(w,h,false);S.cam.aspect=w/h;S.cam.updateProjectionMatrix();if(S.cur)meta(false)}
function vista(i){const tv=Math.tan(S.cam.fov*Math.PI/360),th=tv*S.cam.aspect,a=S.o.arriba||0,b=S.o.abajo||0,vis=Math.max(.35,1-(a+b)/S.h);
 if(i<0){const d=Math.max(7.3/th,10.3/(tv*vis));return{x:0,y:.2,z:-.15,d,p:.98,a:0}}
 const c=C[i],hi=[.3,.5,.9,.3,.3,1.1,1.5][i];return{x:c[0],y:hi,z:c[1]+(i>4?.2:.3),d:Math.max(3.15/th,3.3/(tv*vis)),p:[.68,.7,.66,.72,.66,.6,.56][i],a:[-.18,.22,-.2,.24,-.22,.2,-.16][i]}}
function meta(ya){S.to=vista(S.z);S.pan=[0,0];if(ya||S.o.quieto||!S.cur)S.cur={...S.to};S.dirty=3}
function focus(i,ya){if(!S)return;if(i!==S.z)S.lento=0;S.z=i;S.zoom=1;S.yaw=0;meta(ya)}
function setP(p,ya){if(!S)return;S.D=p.slice();if(ya||S.o.quieto){S.P=p.slice();aplica()}else S.gl=1;S.dirty=3}
function aplica(){const Rm=[4.6,4.8,4.8,4.8,5,4.7,4.8];S.P.forEach((p,i)=>{S.U.uZ.value[i].z=p<=0?0:.55+p*Rm[i]});const k=S.P[6];S.cor.material.color.set('#b9aba0').lerp(new T.Color('#ff9dbb'),k);S.cor.material.emissiveIntensity=.12+k*.75}
function gestos(c){const pt=new Map();let mv=0,d0=0,z0=1;const el=c;
 el.addEventListener('pointerdown',e=>{if(!S)return;try{el.setPointerCapture(e.pointerId)}catch(_){}pt.set(e.pointerId,[e.clientX,e.clientY]);mv=0;if(pt.size===2){const[a,b]=[...pt.values()];d0=hyp(a[0]-b[0],a[1]-b[1]);z0=S.zoom;mv=99}});
 el.addEventListener('pointermove',e=>{const p=pt.get(e.pointerId);if(!p||!S)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;mv+=Math.abs(dx)+Math.abs(dy);
  if(pt.size===2){const[a,b]=[...pt.values()];S.zoom=Math.max(.45,Math.min(1.25,z0*d0/Math.max(20,hyp(a[0]-b[0],a[1]-b[1]))))}
  else if(S.z<0){const k=2*S.cur.d*S.zoom*Math.tan(S.cam.fov*Math.PI/360)/S.h,l=S.zoom<1?5:1.2;S.pan[0]=Math.max(-l,Math.min(l,S.pan[0]-dx*k));S.pan[1]=Math.max(-8,Math.min(8,S.pan[1]-dy*k*1.15))}
  else{S.yaw=Math.max(-1.1,Math.min(1.1,S.yaw-dx*.006))}S.dirty=3});
 const up=e=>{if(!pt.delete(e.pointerId)||!S)return;if(mv<9&&pt.size===0&&e.type==='pointerup'){const i=cerca(e);if(i>=0)S.o.onZona?.(i)}};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
 el.addEventListener('wheel',e=>{e.preventDefault();if(!S)return;S.zoom=Math.max(.45,Math.min(1.25,S.zoom*(1+e.deltaY*.0012)));S.dirty=3},{passive:false})}
function cerca(e){const b=S.r.domElement.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;let m=1e9,k=-1;C.forEach((c,i)=>{const p=proy(c[0],.5,c[1]);const d=hyp(p[0]-x,p[1]-y);if(d<m){m=d;k=i}});return m<(S.z<0?90:120)?k:-1}
const _v=()=>S.v||(S.v=new T.Vector3());
function proy(x,y,z){const v=_v().set(x,y,z).project(S.cam);return[(v.x+1)/2*S.w,(1-v.y)/2*S.h,v.z]}
function camara(){const c=S.cur,a=c.a+S.yaw,d=c.d*S.zoom,x=c.x+S.pan[0],z=c.z+S.pan[1],cp=Math.cos(c.p),sp=Math.sin(c.p);S.cam.position.set(x+Math.sin(a)*cp*d,c.y+sp*d,z+Math.cos(a)*cp*d);S.cam.lookAt(x,c.y,z);
 const off=((S.o.abajo||0)-(S.o.arriba||0))/2;S.cam.setViewOffset(S.w,S.h,0,off,S.w,S.h);S.cam.updateMatrixWorld()}
function paso(t){if(!S||!S.run||document.hidden)return;if(t-S.last<(S.o.quieto?0:30)&&S.dirty<1)return;const dt=Math.min(.08,(t-S.last)/1000)||.016;S.last=t;
 let mov=0;for(const k in S.to){const e=S.to[k]-S.cur[k];if(Math.abs(e)>.0015){S.cur[k]+=e*(1-Math.exp(-dt*(S.lento?1.9:4.2)));mov=1}else S.cur[k]=S.to[k]}
 let cr=0;S.P.forEach((p,i)=>{const e=S.D[i]-p;if(Math.abs(e)>.001){S.P[i]+=Math.sign(e)*Math.min(Math.abs(e),dt*.42);cr=1}});if(cr){aplica();S.gl=1}else S.gl=Math.max(0,S.gl-dt*.8);
 if(S.o.quieto&&!mov&&!cr&&S.dirty<1)return;S.U.uGl.value=S.gl*.9;S.dirty=mov||cr?2:Math.max(0,S.dirty-1);if(!S.o.quieto)S.U.uT.value+=dt;anim(S.U.uT.value);camara();S.r.render(S.sc,S.cam);S.o.onFrame?.(proy)}
function anim(t){S.cor.rotation.y=t*.5;S.cor.position.y=S.cy+Math.sin(t*1.1)*.07;const s=1+.05*Math.sin(t*2.4)*S.P[6];S.cor.scale.set(s,s,s);
 S.em.forEach((e,k)=>{const on=S.P[e.z]>.02,f=(e.f+t*e.v)%1,a=e.a+t*.25;S.pp[k*3]=e.b[0]+Math.cos(a)*e.r*(1-.3*f);S.pp[k*3+1]=on?e.b[3]+f*(e.b[4]-e.b[3]*.2):-5;S.pp[k*3+2]=e.b[1]+Math.sin(a)*e.r*(1-.3*f)});S.par.geometry.attributes.position.needsUpdate=true;
 const m=S.mm||(S.mm=new T.Matrix4());S.nb.forEach(([x,y,z,q,k],i)=>{m.makeScale(q,q*.62,q);m.setPosition(x+Math.sin(t*.09+k*1.7)*.8,y,z+Math.cos(t*.07+k)*.4);S.nub.setMatrixAt(i,m)});S.nub.instanceMatrix.needsUpdate=true}
/* setSize borra el lienzo: se repinta en el acto, también en pausa */
function pinta(){if(!S||!S.cur||!S.nub)return;camara();S.r.render(S.sc,S.cam);S.o.onFrame?.(proy)}
function pause(b){if(S){S.run=!b;S.dirty=3}}
function shot(){anim(S.U.uT.value);aplica();camara();S.r.shadowMap.needsUpdate=true;S.r.render(S.sc,S.cam);return S.r.domElement.toDataURL('image/png')}
function close(){if(!S)return;const s=S;S=null;s.ro?.disconnect();s.est.forEach(q=>{q.geometry.dispose();q.dispose()});s.sc.traverse(x=>{if(x.isMesh||x.isPoints){if(x.geometry!==geo?.ter&&x.geometry!==geo?.obj)x.geometry.dispose()}});geo?.ter.dispose();geo?.obj.dispose();s.mt.dispose();s.ml.dispose();s.ptx.dispose();s.sun.shadow.dispose();s.r.dispose();try{s.r.forceContextLoss()}catch(e){}s.r.domElement.remove()}
return{open,close,focus,setP,pause,shot,C,NOD,H,get S(){return S}}})();
