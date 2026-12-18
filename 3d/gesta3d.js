/* Gesta 3D — héroe humano de calidad videojuego + demos animadas por ejercicio.
   Malla base: MakeHuman (CC0), subdividida Catmull-Clark (~107k triángulos en tier alto, ~27k en bajo).
   Usa el THREE global (r158). API: Gesta3D.mount(el,perfil,tier) · Gesta3D.setPose(clave) · Gesta3D.playDemo(el,ejercicio) */
(function(){
'use strict';
const T=window.THREE;if(!T)return;
const BASE=window.GESTA3D_BASE||(document.currentScript&&document.currentScript.src?new URL('./',document.currentScript.src).href:'./3d/');
const SKIN=['#f1d3b8','#e0b48f','#c08a62','#8d5a3b','#5a3826'];
const HAIRC=['#2a1d17','#4a2c1a','#8a5a2b','#c9a15c','#b8b1a6','#7a1f17'];
const EYEC=['#5a3420','#2f6a8a','#4f7a3a','#6b6f73','#1f1410'],SUITC=['#22346b','#7a1f3d','#1f5a4a','#3a2418','#c2557a','#5b3d8a'];
const OUTFIT={titan:['#7a1f17','#2e1e16'],acrobata:['#e88aa5','#2e1e16'],sierpe:['#2f7d78','#1f2b2a'],errante:['#e07a2e','#2e1e16'],asceta:['#efe4d6','#6b4a36']};
const coarse=matchMedia('(pointer:coarse)').matches;
const files={};
function fetchBin(name){if(!files[name]){const src=(window.GESTA3D_FILES&&window.GESTA3D_FILES[name]);files[name]=(src?fetch(src):fetch(BASE+name)).then(r=>{if(!r.ok)throw new Error(name+' '+r.status);return r.arrayBuffer()})}return files[name]}
function texLoad(name){const src=(window.GESTA3D_FILES&&window.GESTA3D_FILES[name])||BASE+name;return new Promise((ok,ko)=>new T.TextureLoader().load(src,t=>{t.flipY=true;t.colorSpace=T.NoColorSpace;t.anisotropy=4;ok(t)},undefined,ko))}
function parse(buf){const dv=new DataView(buf);const hl=dv.getUint32(4,true);const H=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,hl)));const o=8+hl;
 const C={'<u2':Uint16Array,'|u1':Uint8Array,'|i1':Int8Array,'<f4':Float32Array};
 H.get=n=>{const [off,len,dt]=H.bufs[n];const K=C[dt];return new K(buf,o+off,len/K.BYTES_PER_ELEMENT)};return H}

/* ---------- construcción del personaje ---------- */
function bodyParams(p){const h=(+p.h||170)/100,w=+p.w||65,bmi=w/(h*h);
 const mus=p.mus!=null&&p.mus!==''?Math.max(0,Math.min(1,+p.mus)):({titan:.85,acrobata:.45,sierpe:.15,errante:.25,asceta:.35}[p.cls]??.35);
 return {peso:Math.max(-1,Math.min(1,(bmi-21.5)/(bmi>21.5?9:4.5))),musc:mus*(p.sex==='f'?.8:1),h}}
/* Catmull-Clark en el cliente: el tier alto se genera a partir de la malla base (descarga única y ligera) */
function subdivide(ng,P,g,UV,idx,WI,WW){
 const nf=idx.length/6,F=new Uint32Array(nf*4),FR=new Uint32Array(nf*4);
 for(let f=0;f<nf;f++){const t=f*6,r=[idx[t],idx[t+1],idx[t+2],idx[t+5]];for(let k=0;k<4;k++){FR[f*4+k]=r[k];F[f*4+k]=g[r[k]]}}
 const em=new Map(),E=[];// aristas geométricas: [a,b,f1,f2]
 const ek=(a,b)=>a<b?a*ng+b:b*ng+a;
 const FE=new Uint32Array(nf*4);
 for(let f=0;f<nf;f++)for(let k=0;k<4;k++){const a=F[f*4+k],b=F[f*4+(k+1)%4],key=ek(a,b);let e=em.get(key);if(e===undefined){e=E.length/4;em.set(key,e);E.push(a,b,f,-1)}else E[e*4+3]=f;FE[f*4+k]=e}
 const ne=E.length/4,NG=ng+ne+nf,Q=new Float32Array(NG*3);
 const fo=ng+ne;// puntos de cara
 for(let f=0;f<nf;f++)for(let k=0;k<4;k++){const v=F[f*4+k]*3;for(let c=0;c<3;c++)Q[(fo+f)*3+c]+=P[v+c]*.25}
 const bnd=new Uint8Array(ng),val=new Uint16Array(ng),Fs=new Float32Array(ng*3),Rs=new Float32Array(ng*3),Bs=new Float32Array(ng*3),bc=new Uint8Array(ng);
 for(let e=0;e<ne;e++){const a=E[e*4],b=E[e*4+1],f1=E[e*4+2],f2=E[e*4+3],o=(ng+e)*3;
  if(f2>=0){for(let c=0;c<3;c++)Q[o+c]=(P[a*3+c]+P[b*3+c]+Q[(fo+f1)*3+c]+Q[(fo+f2)*3+c])*.25}
  else{bnd[a]=bnd[b]=1;for(let c=0;c<3;c++){Q[o+c]=(P[a*3+c]+P[b*3+c])*.5;Bs[a*3+c]+=P[b*3+c];Bs[b*3+c]+=P[a*3+c]}bc[a]++;bc[b]++}
  for(let c=0;c<3;c++){const m=(P[a*3+c]+P[b*3+c])*.5;Rs[a*3+c]+=m;Rs[b*3+c]+=m}}
 for(let f=0;f<nf;f++)for(let k=0;k<4;k++){const v=F[f*4+k];val[v]++;for(let c=0;c<3;c++)Fs[v*3+c]+=Q[(fo+f)*3+c]}
 for(let v=0;v<ng;v++){const n=val[v];if(!n){for(let c=0;c<3;c++)Q[v*3+c]=P[v*3+c];continue}
  if(bnd[v]&&bc[v]>=2){for(let c=0;c<3;c++)Q[v*3+c]=.75*P[v*3+c]+.125*Bs[v*3+c]*(2/bc[v])}
  else for(let c=0;c<3;c++)Q[v*3+c]=(Fs[v*3+c]/n+2*Rs[v*3+c]/n+(n-3)*P[v*3+c])/n}
 // pesos: vértice = propio, arista = media de 2, cara = media de 4 (top-4)
 const NI=new Uint16Array(NG*4),NW=new Float32Array(NG*4);NI.set(WI.subarray(0,ng*4));NW.set(WW.subarray(0,ng*4));
 const acc=new Map();const mix=(out,list)=>{acc.clear();const s=1/list.length;for(const v of list)for(let k=0;k<4;k++){const w=WW[v*4+k];if(w>0){const b=WI[v*4+k];acc.set(b,(acc.get(b)||0)+w*s)}}
  const arr=[...acc].sort((x,y)=>y[1]-x[1]).slice(0,4);let t=0;for(const x of arr)t+=x[1];arr.forEach((x,k)=>{NI[out*4+k]=x[0];NW[out*4+k]=x[1]/t})};
 for(let e=0;e<ne;e++)mix(ng+e,[E[e*4],E[e*4+1]]);
 for(let f=0;f<nf;f++)mix(fo+f,[F[f*4],F[f*4+1],F[f*4+2],F[f*4+3]]);
 // vértices de render (geom + uv) y caras nuevas
 const nr=g.length,rg=[],ru=[],rm=new Map();
 for(let r=0;r<nr;r++){rg.push(g[r]);ru.push(UV[r*2],UV[r*2+1])}
 const rk=(a,b)=>a<b?a*nr+b:b*nr+a;const NI2=[];
 for(let f=0;f<nf;f++){const R=[FR[f*4],FR[f*4+1],FR[f*4+2],FR[f*4+3]],ev=[];
  for(let k=0;k<4;k++){const a=R[k],b=R[(k+1)%4],key=rk(a,b);let v=rm.get(key);if(v===undefined){v=rg.length;rm.set(key,v);rg.push(ng+FE[f*4+k]);ru.push((UV[a*2]+UV[b*2])/2,(UV[a*2+1]+UV[b*2+1])/2)}ev.push(v)}
  const fc=rg.length;rg.push(fo+f);ru.push((UV[R[0]*2]+UV[R[1]*2]+UV[R[2]*2]+UV[R[3]*2])/4,(UV[R[0]*2+1]+UV[R[1]*2+1]+UV[R[2]*2+1]+UV[R[3]*2+1])/4);
  for(let k=0;k<4;k++){const q=[R[k],ev[k],fc,ev[(k+3)%4]];NI2.push(q[0],q[1],q[2],q[0],q[2],q[3])}}
 const nIdx=rg.length>65535?new Uint32Array(NI2):new Uint16Array(NI2);
 return {ng:NG,P:Q,g:Uint32Array.from(rg),UVf:Float32Array.from(ru),idx:nIdx,WI:NI,WW:NW}}
function bodyArrays(H,mw,lod){
 let ng=H.nGeom,nr=H.nRender;const q=H.get('pos'),lo=H.pmin,span=H.pmax.map((v,i)=>(v-lo[i])/65535);
 let P=new Float32Array(ng*3);for(let i=0;i<ng;i++)for(let k=0;k<3;k++)P[i*3+k]=lo[k]+q[i*3+k]*span[k];
 for(const m of H.morphs){const w=mw[m.n];if(!w)continue;const d=H.get('m_'+m.n),s=w*m.s;for(let i=0;i<ng*3;i++)P[i]+=d[i]*s}
 const uvq=H.get('uv'),SI0=H.get('si'),SW0=H.get('sw');
 let g=H.get('geom'),idx=H.get('idx'),UVf=new Float32Array(nr*2);for(let i=0;i<nr*2;i++)UVf[i]=uvq[i]/65535;
 let WI=SI0,WW=new Float32Array(ng*4);for(let i=0;i<ng*4;i++)WW[i]=SW0[i]/255;
 if(lod===1){const R=subdivide(ng,P,g,UVf,idx,WI,WW);({ng,P,g,UVf,idx,WI,WW}=R);nr=g.length}
 // normales suaves por vértice geométrico (sin costuras de UV)
 const N=new Float32Array(ng*3);
 for(let t=0;t<idx.length;t+=3){const a=g[idx[t]]*3,b=g[idx[t+1]]*3,c=g[idx[t+2]]*3;
  const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2];
  const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;N[a]+=nx;N[a+1]+=ny;N[a+2]+=nz;N[b]+=nx;N[b+1]+=ny;N[b+2]+=nz;N[c]+=nx;N[c+1]+=ny;N[c+2]+=nz}
 const pos=new Float32Array(nr*3),nor=new Float32Array(nr*3),uv=new Float32Array(nr*2),si=new Uint16Array(nr*4),sw=new Float32Array(nr*4);
 for(let i=0;i<nr;i++){const j=g[i];for(let k=0;k<3;k++){pos[i*3+k]=P[j*3+k]}const nx=N[j*3],ny=N[j*3+1],nz=N[j*3+2],l=Math.hypot(nx,ny,nz)||1;nor[i*3]=nx/l;nor[i*3+1]=ny/l;nor[i*3+2]=nz/l;
  uv[i*2]=UVf[i*2];uv[i*2+1]=UVf[i*2+1];for(let k=0;k<4;k++){si[i*4+k]=WI[j*4+k];sw[i*4+k]=WW[j*4+k]}}
 return {pos,nor,uv,si,sw,idx,P,g:Uint32Array.from(g)}}

/* trabajo pesado (morphs, subdivisión, normales) en un Web Worker para no bloquear el hilo principal */
let WK=null,WKN=0;const WKP=new Map();
function workerSrc(){return [parse.toString(),subdivide.toString(),bodyArrays.toString(),
 "onmessage=e=>{const {id,buf,mw,lod}=e.data;try{const A=bodyArrays(parse(buf),mw,lod);postMessage({id,A},[A.pos.buffer,A.nor.buffer,A.uv.buffer,A.si.buffer,A.sw.buffer,A.idx.buffer,A.P.buffer,A.g.buffer])}catch(err){postMessage({id,err:String(err)})}}"].join('\n')}
function getWorker(){if(WK!==null)return WK;try{const u=URL.createObjectURL(new Blob([workerSrc()],{type:'text/javascript'}));WK=new Worker(u);
  WK.onmessage=e=>{const p=WKP.get(e.data.id);if(!p)return;WKP.delete(e.data.id);e.data.err?p[1](new Error(e.data.err)):p[0](e.data.A)};WK.onerror=e=>{e.preventDefault&&e.preventDefault();const w=WK;WK=false;for(const [k,p] of WKP){WKP.delete(k);p[2]()}try{w.terminate()}catch(_){}}}catch(e){WK=false}return WK}
const idle=()=>new Promise(r=>setTimeout(r,0));
function bodyJob(buf,mw,lod){const w=getWorker();const sync=async()=>{await idle();return bodyArrays(parse(buf),mw,lod)};
 if(!w)return sync();return new Promise((ok,ko)=>{const id=++WKN;WKP.set(id,[ok,ko,()=>sync().then(ok,ko)]);w.postMessage({id,buf:buf.slice(0),mw,lod})})}
async function buildHero(p,tier){
 const sex=p.sex==='m'?'m':'f',lod=1,hi=tier!=='low';
 const [buf,ta,tb,tc]=await Promise.all([fetchBin(`heroe_${sex}0.bin`),texLoad(`tex_${sex}_a${hi?'':'_1k'}.webp`),texLoad(`tex_${sex}_b${hi?'':'_1k'}.webp`),texLoad(`tex_${sex}_c${hi?'':'_1k'}.webp`)]);
 const H=parse(buf),bp=bodyParams(p);
 const mw={'peso+':Math.max(0,bp.peso)*1.7,'peso-':Math.max(0,-bp.peso)*1.4,'musc+':Math.max(0,bp.musc*2-1)*1.8,'musc-':Math.max(0,1-bp.musc*2)*1.2};
 if(window.G3MW)Object.assign(mw,window.G3MW);
 const A=await bodyJob(buf,mw,lod),{pos,nor,uv,si,sw,idx,P,g}=A;
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('normal',new T.BufferAttribute(nor,3));geo.setAttribute('uv',new T.BufferAttribute(uv,2));
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));geo.setAttribute('skinWeight',new T.BufferAttribute(sw,4));geo.setIndex(new T.BufferAttribute(idx,1));
 // esqueleto: reposo sin rotaciones (ejes del mundo) -> autoría de poses sencilla
 const bones=H.bones.map(b=>{const o=new T.Bone();o.name=b.n;return o});
 H.bones.forEach((b,i)=>{const pp=b.p>=0?H.bones[b.p].x:[0,0,0];bones[i].position.set(b.x[0]-pp[0],b.x[1]-pp[1],b.x[2]-pp[2]);if(b.p>=0)bones[b.p].add(bones[i])});
 const skel=new T.Skeleton(bones);
 const mat=heroMaterial(p,ta,tb,tc);
 const mesh=new T.SkinnedMesh(geo,mat);mesh.castShadow=true;mesh.frustumCulled=false;
 mesh.add(bones[0]);mesh.updateMatrixWorld(true);mesh.bind(skel);
 const grp=new T.Group();grp.add(mesh);
 const B={};bones.forEach(b=>B[b.name]=b);
 // ojos (MakeHuman high-poly, CC0) pegados al hueso de la cabeza
 grp.userData={mesh,B,H,sex,P,g,parts:[],eye:+p.eye||0};
 await addEyes(grp,H,B);
 addHair(grp,p,H);
 addShoes(grp,p,H);
 addAcc(grp,p,B);
 const s=bp.h/(sex==='f'?1.60:1.737);grp.scale.setScalar(s);
 grp.userData.rest=bones.map(b=>b.position.clone());
 return grp}
let NOISE=null;
function noiseTex(){if(NOISE)return NOISE;const n=256,a=new Float32Array(n*n);let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 for(let i=0;i<n*n;i++)a[i]=rnd();
 const b=new Float32Array(n*n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){let s=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)s+=a[((y+dy+n)%n)*n+(x+dx+n)%n]*(dx||dy?(dx&&dy?.06:.12):.28);b[y*n+x]=s}
 const d=new Uint8Array(n*n*4);for(let i=0;i<n*n;i++){const v=Math.max(0,Math.min(255,(b[i]-.5)*3.2*255+128));d[i*4]=d[i*4+1]=d[i*4+2]=v;d[i*4+3]=255}
 NOISE=new T.DataTexture(d,n,n);NOISE.wrapS=NOISE.wrapT=T.RepeatWrapping;NOISE.magFilter=T.LinearFilter;NOISE.minFilter=T.LinearMipmapLinearFilter;NOISE.generateMipmaps=true;NOISE.repeat.set(9,9);NOISE.needsUpdate=true;return NOISE}
const TOPC=['#e88aa5','#7a1f17','#2f7d78','#e07a2e','#efe4d6','#22346b','#1d1512','#f2c14e'];
const TOPS=['top','camiseta','tirantes','sin'],BOTS=['mallas','cortos'];
function heroMaterial(p,ta,tb,tc){
 const fem=p.sex!=='m',oc=OUTFIT[p.cls]||OUTFIT.asceta,nz=noiseTex();
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.55,metalness:0,bumpMap:nz,bumpScale:(window.G3BUMP??(coarse?.12:.16)),sheen:.3,sheenRoughness:.55,sheenColor:new T.Color('#ffcfb8')});
 const lin=c=>new T.Color(c).convertSRGBToLinear();
 let top=TOPS.includes(p.top)?p.top:'top';if(fem&&top==='sin')top='top';const bot=BOTS.includes(p.bot)?p.bot:(fem?'mallas':'cortos');
 const tsel=new T.Vector4(top==='top'?1:0,top==='camiseta'?1:0,top==='tirantes'?1:0,0),bsel=new T.Vector2(bot==='mallas'?1:0,bot==='cortos'?1:0);
 const topCol=p.topc!=null&&TOPC[p.topc]?TOPC[p.topc]:oc[0];
 const U={tA:{value:ta},tB:{value:tb},tC:{value:tc},tN:{value:nz},tsel:{value:tsel},bsel:{value:bsel},skinC:{value:lin(SKIN[p.skin]||SKIN[1])},topC:{value:lin(topCol)},botC:{value:lin(p.suit!=null&&SUITC[p.suit]?SUITC[p.suit]:oc[1])},
  hairC:{value:lin(HAIRC[p.hc]||HAIRC[0])},buzz:{value:p.hs==='rapado'?.75:1},lipC:{value:lin(fem?'#b5626b':'#a8706a')}};
 m.userData.U=U;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform sampler2D tA,tB,tC,tN;uniform vec4 tsel;uniform vec2 bsel;uniform vec3 skinC,topC,botC,hairC,lipC;uniform float buzz;varying vec2 vUv2;float gCloth;float gAO;float gSkin;float gHem;`)
  .replace('#include <map_fragment>',`{vec4 a=texture2D(tA,vUv2);vec3 b=texture2D(tB,vUv2).rgb;vec4 cc=texture2D(tC,vUv2);
   float mt=dot(vec4(a.r,cc.r,cc.g,0.),tsel),mb=dot(cc.ba,bsel);
   float mot=texture2D(tN,vUv2*1.3).r*.6+texture2D(tN,vUv2*3.7).r*.4;float por=texture2D(tN,vUv2*9.).r;
   vec3 sk=skinC*(0.9+0.16*mot+0.06*por);
   sk=mix(sk,lipC*(.85+.2*por),b.r*.55);sk=mix(sk,hairC*.6,b.g*.8);sk=mix(sk,hairC*(.7+.6*texture2D(tN,vec2(vUv2.x*60.,vUv2.y*14.)).r),a.a*buzz);
   vec2 kp=vUv2*2048.;float knit=.93+.035*sin(kp.x*1.2566)+.03*sin(kp.y*.8976)+.04*(texture2D(tN,vUv2*14.).r-.5);
   float tm=smoothstep(.35,.65,mt),bm=smoothstep(.35,.65,mb)*(1.-tm);
   float hemT=smoothstep(.45,.6,mt)*(1.-smoothstep(.75,.97,mt)),hemB=smoothstep(.45,.6,mb)*(1.-smoothstep(.75,.97,mb));gHem=max(hemT,hemB);
   vec3 c=mix(sk,topC*knit,tm);c=mix(c,botC*knit,bm);c*=1.-.28*gHem;gCloth=max(tm,bm);gSkin=1.-gCloth;gAO=mix(.25,1.,a.b);
   diffuseColor.rgb=c;}`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.5,.88,gCloth);')
  .replace('#include <aomap_fragment>','#include <aomap_fragment>\n reflectedLight.indirectDiffuse*=gAO;reflectedLight.indirectSpecular*=gAO*mix(1.,.5,gCloth);reflectedLight.directDiffuse*=mix(1.,gAO,.5);')
  .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n reflectedLight.indirectDiffuse+=gSkin*diffuseColor.rgb*vec3(.10,.03,.02)*gAO;');
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vUv2;uniform sampler2D tA,tC;uniform vec4 tsel;uniform vec2 bsel;').replace('#include <uv_vertex>','#include <uv_vertex>\nvUv2=uv;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\n{vec4 a=texture2D(tA,uv);vec4 cc=texture2D(tC,uv);float mt=dot(vec4(a.r,cc.r,cc.g,0.),tsel),mb=dot(cc.ba,bsel);transformed+=objectNormal*(smoothstep(.3,.7,max(mt,mb))*.0028+smoothstep(.3,.7,mt)*.0012);}')};
 m.customProgramCacheKey=()=>'gesta-hero3';return m}
async function addEyes(grp,H,B){
 const P=H.get('eyeP'),UV=H.get('eyeUV'),I=H.get('eyeI');const tex=await texLoad('eye.webp');tex.colorSpace=T.SRGBColorSpace;
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(UV),2));geo.setIndex(new T.BufferAttribute(new Uint16Array(I),1));geo.computeVertexNormals();
 const n=P.length/3,si=new Uint16Array(n*4),sw=new Float32Array(n*4),hi=H.bones.findIndex(b=>b.n==='head');for(let i=0;i<n;i++){si[i*4]=hi;sw[i*4]=1}
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));geo.setAttribute('skinWeight',new T.BufferAttribute(sw,4));
 const m=new T.MeshPhysicalMaterial({map:tex,roughness:.15,clearcoat:1,clearcoatRoughness:.05,alphaTest:.5,transparent:false});
 const ic=new T.Color(EYEC[grp.userData.eye]||EYEC[0]).convertSRGBToLinear();
 m.onBeforeCompile=s=>{s.uniforms.irisC={value:ic};s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 irisC;').replace('#include <map_fragment>','#include <map_fragment>\n{float sat=diffuseColor.r-diffuseColor.b;float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,irisC*(.5+2.2*l),smoothstep(.02,.08,sat));}')};m.customProgramCacheKey=()=>'gesta-eye';
 const e=new T.SkinnedMesh(geo,m);e.frustumCulled=false;e.bind(grp.userData.mesh.skeleton,grp.userData.mesh.bindMatrix);grp.add(e)}
function deq(q,lo,hi,n){const o=new Float32Array(q.length);for(let i=0;i<q.length;i++){const c=i%n;o[i]=lo[c]+q[i]/65535*(hi[c]-lo[c])}return o}
function extraMesh(grp,H,k,mat){const g=new T.BufferGeometry(),p=H.get('x_'+k+'_p'),xr=H.xr&&H.xr[k];
 g.setAttribute('position',new T.BufferAttribute(xr?deq(p,xr[0],xr[1],3):new Float32Array(p),3));const u=H.get('x_'+k+'_uv');g.setAttribute('uv',new T.BufferAttribute(xr?deq(u,xr[2],xr[3],2):new Float32Array(u),2));
 g.setIndex(new T.BufferAttribute(new Uint16Array(H.get('x_'+k+'_i')),1));g.computeVertexNormals();
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(new Uint16Array(H.get('x_'+k+'_si')),4));const w=H.get('x_'+k+'_sw'),wf=new Float32Array(w.length);for(let i=0;i<w.length;i++)wf[i]=w[i]/255;g.setAttribute('skinWeight',new T.BufferAttribute(wf,4));
 const m=new T.SkinnedMesh(g,mat);m.castShadow=true;m.frustumCulled=false;const body=grp.userData.mesh;m.bind(body.skeleton,body.bindMatrix);grp.add(m);grp.userData.parts.push(m);return m}
function hairMaterial(p){const c=new T.Color(HAIRC[p.hc]||HAIRC[0]).convertSRGBToLinear(),nz=noiseTex();
 const m=new T.MeshPhysicalMaterial({color:c,roughness:.38,metalness:0,sheen:.8,sheenRoughness:.35,sheenColor:c.clone().lerp(new T.Color(1,1,1),.35),side:T.DoubleSide});
 m.onBeforeCompile=s=>{s.uniforms.tN={value:nz};
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tN;varying vec2 vUvH;').replace('#include <map_fragment>',`{float s1=texture2D(tN,vec2(vUvH.x*9.,vUvH.y*.35)).r;float s2=texture2D(tN,vec2(vUvH.x*31.,vUvH.y*.9)).r;diffuseColor.rgb*=.45+.9*s1*.5+.7*s2*.5;}`)
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{float h=texture2D(tN,vec2(vUvH.x*40.,vUvH.y*1.2)).r-.5;normal=normalize(normal+h*.35*normalize(cross(normal,vec3(0.,1.,0.))+1e-4));}');
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vUvH;').replace('#include <uv_vertex>','#include <uv_vertex>\nvUvH=uv;')};
 m.customProgramCacheKey=()=>'gesta-hair';return m}
let STRAND=null;
function strandTex(){if(STRAND)return STRAND;const W=128,Hh=512,c=document.createElement('canvas');c.width=W;c.height=Hh;const x=c.getContext('2d');let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 x.clearRect(0,0,W,Hh);for(let i=0;i<260;i++){const px=rnd()*W,len=Hh*(.55+.45*rnd()),l=Math.floor(150+105*rnd()),a=.55+.45*rnd();x.strokeStyle=`rgba(${l},${l},${l},${a})`;x.lineWidth=.8+1.6*rnd();x.beginPath();x.moveTo(px,0);x.bezierCurveTo(px+(rnd()-.5)*8,len*.3,px+(rnd()-.5)*10,len*.7,px+(rnd()-.5)*12,len);x.stroke()}
 // borde suave a los lados
 const g=x.getImageData(0,0,W,Hh);for(let yy=0;yy<Hh;yy++)for(let xx=0;xx<W;xx++){const e=Math.min(xx,W-1-xx)/(W*.18);if(e<1)g.data[(yy*W+xx)*4+3]*=Math.max(0,e)}x.putImageData(g,0,0);
 STRAND=new T.CanvasTexture(c);STRAND.colorSpace=T.SRGBColorSpace;STRAND.anisotropy=4;return STRAND}
function cardMaterial(p){const c=new T.Color(HAIRC[p.hc]||HAIRC[0]).convertSRGBToLinear();
 const m=new T.MeshPhysicalMaterial({color:c.clone().multiplyScalar(1.3),map:strandTex(),alphaTest:.45,alphaToCoverage:!coarse,side:T.DoubleSide,roughness:.55,specularIntensity:.35,sheen:.35,sheenRoughness:.45,sheenColor:c.clone().lerp(new T.Color(1,.92,.85),.25)});
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb*=mix(1.12,.62,smoothstep(.8,1.,vMapUv.y));')};m.customProgramCacheKey=()=>'gesta-cards2';return m}
function addHair(grp,p,H){const hs=p.hs||'corto';if(hs==='rapado')return;const has=k=>H.extra&&H.extra.includes(k);
 const cap=hairMaterial(p);cap.color.multiplyScalar(.7);if(has('cap_recogido'))extraMesh(grp,H,'cap_recogido',cap);
 if(has('cards_'+hs)){const m=extraMesh(grp,H,'cards_'+hs,cardMaterial(p));m.castShadow=true}}
function addShoes(grp,p,H){if(!(H.extra&&H.extra.includes('zapatillas')))return;const oc=OUTFIT[p.cls]||OUTFIT.asceta;
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.6});const up=new T.Color(oc[0]).convertSRGBToLinear();
 m.onBeforeCompile=s=>{s.uniforms.upC={value:up};s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 upC;varying vec2 vUvS;').replace('#include <map_fragment>',`{float h=vUvS.x;vec3 sole=vec3(.92,.9,.88);vec3 upper=mix(vec3(.93,.92,.9),upC,smoothstep(.36,.4,h)*(1.-smoothstep(.62,.66,h))*.9+.0);diffuseColor.rgb=mix(sole,upper,smoothstep(.2,.23,h));diffuseColor.rgb*=mix(.75,1.,smoothstep(.17,.2,h)+smoothstep(.23,.2,h)*.0);}`);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vUvS;').replace('#include <uv_vertex>','#include <uv_vertex>\nvUvS=uv;')};
 m.customProgramCacheKey=()=>'gesta-shoe';extraMesh(grp,H,'zapatillas',m);grp.userData.lift=.012}

/* ---------- escena / render ---------- */
const S={blend:1,pose:'idle',r:null,scene:null,cam:null,hero:null,key:'',dirty:1,rotY:.35,drag:null,anim:null,pose:'idle',t0:0,props:null,el:null};
function init(){if(S.r)return true;try{
 const r=new T.WebGLRenderer({antialias:!coarse,alpha:true,powerPreference:'high-performance'});r.setPixelRatio(Math.min(coarse?1.5:2,devicePixelRatio||1));
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.05;
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.05,30);
 sc.add(new T.HemisphereLight(0xfff1e6,0x6b4a36,.55));
 {const es=new T.Scene();const gg=new T.SphereGeometry(5,32,16),cols=[],pp=gg.attributes.position;for(let i=0;i<pp.count;i++){const y=pp.getY(i)/5;const c=new T.Color().lerpColors(new T.Color('#3a2418'),new T.Color('#fff3e8'),Math.max(0,y*.5+.5));cols.push(c.r,c.g,c.b)}
  gg.setAttribute('color',new T.Float32BufferAttribute(cols,3));es.add(new T.Mesh(gg,new T.MeshBasicMaterial({side:T.BackSide,vertexColors:true})));
  const a=new T.Mesh(new T.PlaneGeometry(3,2),new T.MeshBasicMaterial({color:0xffffff}));a.position.set(2,2.5,3);a.lookAt(0,0,0);es.add(a);
  const b=new T.Mesh(new T.PlaneGeometry(2,3),new T.MeshBasicMaterial({color:0xf4b6c6}));b.position.set(-3,1.5,-2);b.lookAt(0,0,0);es.add(b);
  const pm=new T.PMREMGenerator(r);sc.environment=pm.fromScene(es,.03).texture;pm.dispose()}
 const k=new T.DirectionalLight(0xfff4ea,2.2);k.position.set(1.4,2.8,2.2);k.castShadow=!window.G3NOSH;k.shadow.mapSize.set(coarse?1024:2048,coarse?1024:2048);k.shadow.bias=-.0003;k.shadow.normalBias=.02;k.shadow.radius=5;
 Object.assign(k.shadow.camera,{left:-1.6,right:1.6,top:2.4,bottom:-.6,near:.5,far:8});sc.add(k);
 const rim=new T.DirectionalLight(0xf6b3c6,1.4);rim.position.set(-2,1.8,-2);sc.add(rim);const fill=new T.DirectionalLight(0xffe0c8,.45);fill.position.set(-2,1,2);sc.add(fill);
 const gnd=new T.Mesh(new T.CircleGeometry(1.4,64),new T.ShadowMaterial({opacity:.32}));gnd.rotation.x=-Math.PI/2;gnd.receiveShadow=true;sc.add(gnd);
 S.props=new T.Group();sc.add(S.props);
 Object.assign(S,{r,scene:sc,cam});const c=r.domElement;c.style.cssText='width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab';
 c.addEventListener('pointerdown',e=>{S.drag={x:e.clientX,r:S.rotY};c.setPointerCapture(e.pointerId)});
 c.addEventListener('pointermove',e=>{if(S.drag){S.rotY=S.drag.r+(e.clientX-S.drag.x)*.012;S.dirty=1}});
 const up=()=>{S.drag=null};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
 const loop=t=>{requestAnimationFrame(loop);if(document.hidden||!c.isConnected||!S.hero)return;const moving=!!S.demo||S.blend<1;if(!moving&&!S.drag&&!S.dirty)return;S.dirty=0;tick(t);r.render(sc,cam)};requestAnimationFrame(loop);return true}catch(e){console.warn(e);return false}}
function frame(el,demo){const w=el.clientWidth||300,h=el.clientHeight||380;S.r.setSize(w,h,false);S.cam.aspect=w/h;const mini=el.closest&&el.closest('.mini');
 const f=S.fit||{y:.9,hh:.95,hw:.45},tv=Math.tan(S.cam.fov*Math.PI/360),d=Math.max(f.hh/tv,f.hw/(tv*(w/h)))*1.04;S.cam.position.set(0,f.y+.04,d);S.cam.lookAt(0,f.y,0);if(mini&&!S.demo){let ey=((+(S.prof&&S.prof.h)||170)/100)*.935;if(S.hero&&S.hero.userData.B){S.hero.updateMatrixWorld(true);const v=new T.Vector3();S.hero.userData.B.head.getWorldPosition(v);ey=v.y+.06*S.hero.scale.y}const ty=ey-.1,dd=.3/(Math.tan(S.cam.fov*Math.PI/360)*Math.min(1,w/h));S.cam.position.set(0,ty+.04,dd);S.cam.lookAt(0,ty,0)}S.cam.updateProjectionMatrix()}
function addAcc(grp,p,B){if(!p.acc||p.acc==='nada')return;const head=B.head;const g=new T.Group();
 if(p.acc==='cinta'){const m=new T.MeshStandardMaterial({color:new T.Color((OUTFIT[p.cls]||OUTFIT.asceta)[0]),roughness:.8,side:T.DoubleSide});
  const t=new T.Mesh(new T.CylinderGeometry(.084,.088,.024,48,1,true),m);t.position.set(0,.10,-.008);t.rotation.x=-.32;t.scale.set(.97,1,1.1);g.add(t)}
 else if(p.acc==='gafas'){const m=new T.MeshPhysicalMaterial({color:0x1d1512,roughness:.3,metalness:.2}),gl=new T.MeshPhysicalMaterial({color:0x9fb6c8,roughness:.05,transparent:true,opacity:.35});
  [-1,1].forEach(sx=>{const r=new T.Mesh(new T.TorusGeometry(.017,.0022,8,32),m);r.position.set(sx*.031,.034,.118);g.add(r);const l=new T.Mesh(new T.CircleGeometry(.017,24),gl);l.position.copy(r.position);g.add(l);
   const a=new T.Mesh(new T.CylinderGeometry(.0018,.0018,.095,6),m);a.rotation.x=Math.PI/2;a.position.set(sx*.07,.036,.07);g.add(a)});
  const br=new T.Mesh(new T.CylinderGeometry(.0018,.0018,.026,6),m);br.rotation.z=Math.PI/2;br.position.set(0,.038,.12);g.add(br)}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});head.add(g)}
let building=null;
const SIL='<svg viewBox="0 0 60 150" style="height:78%;opacity:.28;animation:g3p 1.4s ease-in-out infinite alternate" fill="currentColor"><circle cx="30" cy="14" r="10"/><path d="M30 27c-9 0-15 4-16 12l-4 34c-.5 4 5 5 6 1l4-28 1 30-3 58c0 5 7 5 8 1l4-50 4 50c1 4 8 4 8-1l-3-58 1-30 4 28c1 4 6.5 3 6-1l-4-34c-1-8-7-12-16-12z"/></svg>';
const CACHE=new Map();
function showLoading(el,on){let d=el.querySelector('.g3load');if(on&&!d){if(!document.getElementById('g3css')){const s=document.createElement('style');s.id='g3css';s.textContent='@keyframes g3p{from{opacity:.16}to{opacity:.34}}';document.head.appendChild(s)}
  if(getComputedStyle(el).position==='static')el.style.position='relative';d=document.createElement('div');d.className='g3load';d.style.cssText='position:absolute;inset:0;display:flex;align-items:flex-end;justify-content:center;pointer-events:none;color:#6b4a36';d.innerHTML=SIL;el.appendChild(d)}
 else if(!on&&d)d.remove()}
function setHero(g,key){if(S.hero===g)return;if(S.hero)S.scene.remove(S.hero);S.hero=g;S.scene.add(g);S.from=null;S.blend=1;applyPoseNow();S.dirty=1}
function mount(el,p,tier,opts){if(!el||!init())return false;S.el=el;S.prof=p;S.tier=tier;const key=JSON.stringify([p.sex,p.skin,p.hs,p.hc,p.h,p.w,p.cls,p.eye,p.suit,p.acc,p.mus,p.top,p.bot,p.topc,tier]);
 el.innerHTML='';el.appendChild(S.r.domElement);frame(el);S.dirty=1;
 if(key!==S.key){S.key=key;const c=CACHE.get(key);
  if(c){CACHE.delete(key);CACHE.set(key,c);setHero(c,key)}
  else{showLoading(el,true);const my=building=buildHero(p,tier).then(async g=>{try{if(S.r.compileAsync)await S.r.compileAsync(g,S.cam,S.scene)}catch(_){}CACHE.set(key,g);while(CACHE.size>2){const [k0,g0]=CACHE.entries().next().value;CACHE.delete(k0);if(g0!==S.hero)dispose(g0)}
    if(my!==building)return;setHero(g,key);document.querySelectorAll(".g3load").forEach(x=>x.remove())}).catch(e=>{console.warn("Gesta3D",e);document.querySelectorAll(".g3load").forEach(x=>x.remove())})}}
 else if(!S.hero)showLoading(el,true);
 return true}
function dispose(o){o.traverse(x=>{x.geometry&&x.geometry.dispose();if(x.material){(Array.isArray(x.material)?x.material:[x.material]).forEach(m=>m.dispose())}})}
/* ---------- poses (en radianes; reposo = postura A) ----------
 Controles: rt=[x,y,z] rotación de todo el cuerpo (x+ = boca abajo hacia delante), sp=[x,y,z] columna (x+ inclinar adelante),
 hd=[x,y,z] cabeza (x+ mirar abajo), aL/aR={a:abducción lateral,f:flexión adelante,e:codo,t:giro}, lL/lR={f:flexión cadera adelante,a:abducción,k:rodilla,p:punta pie},
 air=elevación extra, g: modo de apoyo ('min' suelo, 'hands' manos a altura fija h, 'root' cadera a altura h) */
const BN={root:'root',sp:['spine04','spine03','spine02','spine01'],lum:'spine05',nk:'neck01',hd:'head'};
const DEF={rt:[0,0,0],sp:[0,0,0],hd:[0,0,0],aL:{a:.12,f:0,e:.15,t:0},aR:{a:.12,f:0,e:.15,t:0},lL:{f:0,a:.04,k:0,p:0},lR:{f:0,a:.04,k:0,p:0},air:0};
const Q1=new T.Quaternion(),E1=new T.Euler();
function P_(o){const r=JSON.parse(JSON.stringify(DEF));for(const k in o){if(o[k]&&typeof o[k]==='object'&&!Array.isArray(o[k])&&r[k]&&typeof r[k]==='object'&&!Array.isArray(r[k]))Object.assign(r[k],o[k]);else r[k]=o[k]}
 if(o.a){Object.assign(r.aL,o.a);Object.assign(r.aR,o.a)}if(o.l){Object.assign(r.lL,o.l);Object.assign(r.lR,o.l)}delete r.a;delete r.l;return r}
function quats(p){// pose -> {hueso: quaternion}
 const q={},e=(x,y,z)=>new T.Quaternion().setFromEuler(E1.set(x,y,z,'XYZ'));
 q.root=e(...p.rt);const n=BN.sp.length;BN.sp.forEach(b=>q[b]=e(p.sp[0]/n,p.sp[1]/n,p.sp[2]/n));
 q.neck01=e(p.hd[0]*.45,p.hd[1]*.45,p.hd[2]*.45);q.head=e(p.hd[0]*.55,p.hd[1]*.55,p.hd[2]*.55);
 for(const [S_,s] of [['L',1],['R',-1]]){const A=p['a'+S_],L=p['l'+S_];
  q['upperarm01.'+S_]=e(-A.f,s*(A.t||0),s*(A.a-.75));q['lowerarm01.'+S_]=e(.8-A.e,0,0);q['wrist.'+S_]=e(A.w||0,0,0);
  q['upperleg01.'+S_]=e(-L.f,s*(L.t||0),s*L.a);q['lowerleg01.'+S_]=e(L.k,0,0);q['foot.'+S_]=e(L.p,0,0)}
 return q}
const PZ={};// poses con nombre (pantalla del héroe)
/* ---------- utilidades de pose ---------- */
const sym=(a,l,o={})=>Object.assign({aL:{...a},aR:{...a},lL:{...l},lR:{...l}},o);
const stand=(o={})=>P_(o);
/* ---------- demos: cada una = props + fotogramas clave [pose, duración transición, pausa] ---------- */
const K=(p,tr=.9,hold=0)=>[P_(p),tr,hold];
const prone=x=>[1.5708+(x||0),0,0],supine=x=>[-1.5708+(x||0),0,0];
const DEMOS={
 idle:{rot:.35,keys:[K({},1.6,0),K({sp:[.02,0,0],aL:{a:.16},aR:{a:.16}},1.6,0)]},
 sentadilla:{keys:[K({a:{f:.2,e:.2}},.2,.3),K({rt:[.55,0,0],sp:[.25,0,0],a:{f:1.45,e:.05},l:{f:1.95,k:2.05,p:-.55,a:.16}},1.3,.25),K({a:{f:.2,e:.2}},1.1,.2)]},
 pistol:{keys:[K({a:{f:1.4,e:0},lL:{f:.05}},.2,.3),K({rt:[.45,0,0],sp:[.35,0,0],a:{f:1.5,e:0},lL:{f:2.1,k:2.3,p:-.6},lR:{f:1.45,k:0,p:.5}},1.6,.2),K({a:{f:1.4,e:0},lR:{f:.6,k:0,p:.4}},1.3,.2)]},
 zancada:{keys:[K({lL:{f:.25},lR:{f:-.25}},.2,.2),K({sp:[-.05,0,0],lL:{f:1.35,k:1.5,p:-.3},lR:{f:-.55,k:1.55,p:.6}},1.2,.2),K({lL:{f:.25},lR:{f:-.25}},1.1,.2)]},
 talones:{keys:[K({},.2,.2),K({l:{p:.55}},.7,.4),K({},.7,.2)]},
 silla:{props:['pared'],rot:1.3,keys:[K({rt:[0,0,0],a:{f:.3},l:{f:1.57,k:1.57,p:0}},.5,2.5),K({sp:[.03,0,0],a:{f:.3},l:{f:1.57,k:1.57,p:0}},1.5,0)]},
 flexion:{rot:1.25,keys:[K({rt:prone(-.05),hd:[.15,0,0],a:{f:1.45,a:.28,e:0},l:{p:-.4}},.2,.2),K({rt:prone(.02),hd:[.15,0,0],a:{f:.9,a:.45,e:1.45},l:{p:-.45}},1.1,.15),K({rt:prone(-.05),hd:[.15,0,0],a:{f:1.45,a:.28,e:0},l:{p:-.4}},.9,.25)]},
 flexionRodillas:{rot:1.25,keys:[K({rt:prone(-.3),hd:[.15,0,0],a:{f:1.25,a:.28,e:0},l:{f:-.35,k:1.6,p:.4}},.2,.2),K({rt:prone(-.1),hd:[.15,0,0],a:{f:.75,a:.45,e:1.4},l:{f:-.1,k:1.6,p:.4}},1.1,.15),K({rt:prone(-.3),hd:[.15,0,0],a:{f:1.25,a:.28,e:0},l:{f:-.35,k:1.6,p:.4}},.9,.25)]},
 flexionInclinada:{rot:1.25,props:['banco@manos'],keys:[K({rt:prone(-.45),hd:[.1,0,0],a:{f:1.2,a:.28,e:0},l:{p:-.4}},.2,.2),K({rt:prone(-.4),a:{f:.65,a:.45,e:1.45},l:{p:-.4}},1.1,.1),K({rt:prone(-.45),hd:[.1,0,0],a:{f:1.2,a:.28,e:0},l:{p:-.4}},.9,.25)]},
 pica:{rot:1.3,keys:[K({rt:[2.2,0,0],sp:[.25,0,0],hd:[.3,0,0],a:{f:2.85,e:0,a:.25},l:{f:1.35,p:-.3}},.2,.2),K({rt:[2.45,0,0],sp:[.25,0,0],hd:[.5,0,0],a:{f:2.4,e:1.5,a:.45},l:{f:1.55,p:-.3}},1.1,.1),K({rt:[2.2,0,0],sp:[.25,0,0],hd:[.3,0,0],a:{f:2.85,e:0,a:.25},l:{f:1.35,p:-.3}},.9,.25)]},
 plancha:{rot:1.25,keys:[K({rt:prone(-.02),hd:[.2,0,0],a:{f:1.57,a:.2,e:1.57},l:{p:-.45}},.4,1.6),K({rt:prone(-.03),sp:[.02,0,0],hd:[.2,0,0],a:{f:1.57,a:.2,e:1.57},l:{p:-.45}},1.6,0)]},
 planchaAlta:{rot:1.25,keys:[K({rt:prone(-.05),hd:[.15,0,0],a:{f:1.45,a:.28,e:0},l:{p:-.4}},.4,1.6),K({rt:prone(-.06),sp:[.02,0,0],hd:[.15,0,0],a:{f:1.45,a:.28,e:0},l:{p:-.4}},1.6,0)]},
 planchaLateral:{rot:.1,keys:[K({rt:[0,0,1.3],aL:{a:3.05,e:0},aR:{a:1.55,e:1.57,f:.05,t:-1.5},lL:{a:-.05},lR:{a:.05},hd:[0,0,-.3]},.6,1.4),K({rt:[0,0,1.3],aL:{a:3.05,e:0},aR:{a:1.55,e:1.57,f:.05,t:-1.5},lL:{a:-.3},lR:{a:.05},hd:[0,0,-.3]},1,.6)]},
 hollow:{rot:1.5,keys:[K({rt:supine(.0),sp:[.25,0,0],hd:[.35,0,0],a:{f:2.6,e:.05},l:{f:.3,p:.6}},.5,1.5),K({rt:supine(.0),sp:[.28,0,0],hd:[.35,0,0],a:{f:2.6,e:.05},l:{f:.35,p:.6}},1.2,0)]},
 deadbug:{rot:1.5,keys:[K({rt:supine(),a:{f:1.57,e:0},l:{f:1.57,k:1.57}},.4,.2),K({rt:supine(),aL:{f:3.0,e:0},aR:{f:1.57,e:0},lL:{f:1.57,k:1.57},lR:{f:.2,k:.1,p:.5}},1,.3),K({rt:supine(),a:{f:1.57,e:0},l:{f:1.57,k:1.57}},1,.2)]},
 dominada:{props:['barra'],g:{mode:'hands',h:2.15},rot:.9,keys:[K({a:{a:.3,f:2.85,e:0},l:{f:.15,k:.35,p:.5}},.3,.3),K({hd:[-.15,0,0],a:{a:.3,f:.55,e:2.45},l:{f:.25,k:.45,p:.5}},1.2,.35),K({a:{a:.3,f:2.85,e:0},l:{f:.15,k:.35,p:.5}},1.3,.2)]},
 colgado:{props:['barra'],g:{mode:'hands',h:2.15},rot:.9,keys:[K({a:{a:.3,f:2.85,e:0},l:{p:.5}},.3,1.5),K({sp:[-.04,0,0],a:{a:.3,f:2.7,e:0},l:{p:.5}},1.4,.2)]},
 elevPiernasColgado:{props:['barra'],g:{mode:'hands',h:2.15},rot:1.3,keys:[K({a:{a:.3,f:2.85,e:0},l:{p:.5}},.3,.2),K({sp:[.2,0,0],a:{a:.3,f:2.75,e:0},l:{f:1.6,p:.5}},1.1,.3),K({a:{a:.3,f:2.85,e:0},l:{p:.5}},1.1,.2)]},
 remoInvertido:{props:['barraBaja'],g:{mode:'hands',h:.95},rot:1.45,keys:[K({rt:supine(.3),a:{f:1.35,a:.3,e:0},l:{p:-.2}},.3,.2),K({rt:supine(.2),a:{f:.45,a:.45,e:1.9},l:{p:-.2}},1,.25),K({rt:supine(.3),a:{f:1.35,a:.3,e:0},l:{p:-.2}},1,.2)]},
 fondos:{props:['paralelas'],g:{mode:'hands',h:1.25},rot:1.3,keys:[K({a:{a:.3,f:-.05,e:0},l:{f:.2,k:.9,p:.5}},.3,.2),K({sp:[.35,0,0],a:{a:.3,f:-.9,e:1.6},l:{f:.3,k:.9,p:.5}},1.1,.2),K({a:{a:.3,f:-.05,e:0},l:{f:.2,k:.9,p:.5}},1,.2)]},
 fondosBanco:{props:['banco@manos'],rot:1.3,keys:[K({a:{a:.2,f:-.55,e:0},l:{f:1.4,k:.0,p:.2}},.3,.2),K({a:{a:.2,f:-1.25,e:1.5},l:{f:1.6,k:.0,p:.2}},1.1,.2),K({a:{a:.2,f:-.55,e:0},l:{f:1.4,k:.0,p:.2}},1,.2)]},
 pesoMuerto:{props:['barra@manos'],rot:1.3,keys:[K({a:{a:.05,f:.1,e:0}},.3,.2),K({rt:[1.15,0,0],sp:[.1,0,0],hd:[-.4,0,0],a:{a:.05,f:1.05,e:0},l:{f:1.35,k:.45,p:-.3,a:.1}},1.3,.2),K({a:{a:.05,f:.1,e:0}},1.2,.3)]},
 rumano:{props:['mancuernas@manos'],rot:1.3,keys:[K({a:{a:.05,f:.1,e:0}},.3,.2),K({rt:[1.1,0,0],hd:[-.35,0,0],a:{a:.05,f:1.0,e:0},l:{f:1.1,k:.15,p:0}},1.4,.2),K({a:{a:.05,f:.1,e:0}},1.2,.3)]},
 sentadillaBarra:{props:['barra@hombros'],keys:[K({a:{a:1.25,f:.2,e:2.3}},.2,.3),K({rt:[.6,0,0],sp:[.25,0,0],hd:[-.3,0,0],a:{a:1.25,f:.2,e:2.3},l:{f:2.0,k:2.05,p:-.55,a:.2}},1.3,.25),K({a:{a:1.25,f:.2,e:2.3}},1.1,.2)]},
 pressBanca:{props:['banco@espalda','barra@manos'],g:{mode:'root',h:.52},rot:1.5,keys:[K({rt:supine(),a:{f:1.5,a:.3,e:0},l:{f:-.45,k:1.7,a:.3}},.3,.2),K({rt:supine(),a:{f:.45,a:.75,e:1.7},l:{f:-.45,k:1.7,a:.3}},1.2,.2),K({rt:supine(),a:{f:1.5,a:.3,e:0},l:{f:-.45,k:1.7,a:.3}},1,.2)]},
 pressMilitar:{props:['barra@manos'],rot:.9,keys:[K({a:{a:.8,f:.9,e:2.3}},.3,.2),K({hd:[-.05,0,0],a:{a:.3,f:2.95,e:.05}},1,.3),K({a:{a:.8,f:.9,e:2.3}},1,.2)]},
 elevLaterales:{props:['mancuernas@manos'],rot:.2,keys:[K({a:{a:.1,e:.25}},.3,.2),K({a:{a:1.5,e:.25}},1,.3),K({a:{a:.1,e:.25}},1,.2)]},
 curl:{props:['mancuernas@manos'],rot:.6,keys:[K({a:{a:.05,e:0,t:.6}},.3,.2),K({a:{a:.05,e:2.2,t:.6}},.9,.3),K({a:{a:.05,e:0,t:.6}},1,.2)]},
 remo:{props:['mancuernas@manos'],rot:1.3,keys:[K({rt:[.9,0,0],hd:[-.4,0,0],a:{a:.1,f:.95,e:0},l:{f:1.0,k:.45,p:-.2}},.3,.2),K({rt:[.9,0,0],hd:[-.4,0,0],a:{a:.25,f:-.2,e:1.7},l:{f:1.0,k:.45,p:-.2}},.9,.3),K({rt:[.9,0,0],hd:[-.4,0,0],a:{a:.1,f:.95,e:0},l:{f:1.0,k:.45,p:-.2}},.9,.2)]},
 puenteGluteo:{rot:1.5,keys:[K({rt:supine(),a:{a:.25,e:0},l:{f:1.1,k:2.0,a:.1}},.3,.2),K({rt:supine(-.45),a:{a:.25,e:0,f:-.45},l:{f:.65,k:1.75,a:.1}},.9,.5),K({rt:supine(),a:{a:.25,e:0},l:{f:1.1,k:2.0,a:.1}},.9,.2)]},
 nordico:{rot:1.5,keys:[K({l:{f:0,k:1.57,p:-.2},a:{f:.5,e:1.3}},.3,.2),K({rt:[1.2,0,0],l:{f:-1.2,k:1.57,p:-.2},a:{f:1.2,e:1.3},hd:[-.2,0,0]},2,.1),K({l:{f:0,k:1.57,p:-.2},a:{f:.5,e:1.3}},.8,.3)]},
 pino:{rot:1.2,keys:[K({rt:[3.1,0,0],hd:[-.35,0,0],a:{f:2.95,a:.25,e:0},l:{p:.6}},.5,1.4),K({rt:[3.12,0,0],hd:[-.35,0,0],a:{f:2.95,a:.25,e:0},lL:{p:.6,f:.03},lR:{p:.6,f:-.03}},1.4,.2)]},
 pinoPared:{props:['paredDetras'],rot:1.2,keys:[K({rt:[3.0,0,0],sp:[-.12,0,0],hd:[-.45,0,0],a:{f:2.95,a:.25,e:0},l:{p:.6}},.5,1.4),K({rt:[3.0,0,0],sp:[-.14,0,0],hd:[-.45,0,0],a:{f:2.95,a:.25,e:0},l:{p:.6}},1.4,.2)]},
 pinoCabeza:{rot:1.2,keys:[K({rt:[2.0,0,0],sp:[.4,0,0],hd:[-.2,0,0],a:{f:1.9,a:.5,e:1.7},l:{f:1.9,k:2.3,p:.6}},.5,.6),K({rt:[3.05,0,0],hd:[-.2,0,0],a:{f:1.9,a:.5,e:1.7},l:{p:.6}},1.6,1),K({rt:[2.0,0,0],sp:[.4,0,0],hd:[-.2,0,0],a:{f:1.9,a:.5,e:1.7},l:{f:1.9,k:2.3,p:.6}},1.4,.3)]},
 cuervo:{rot:1.2,keys:[K({rt:[.9,0,0],sp:[.5,0,0],hd:[-.4,0,0],a:{f:1.25,a:.35,e:.4},l:{f:2.0,k:2.4,a:.45,p:.5}},.5,.3),K({rt:[1.25,0,0],sp:[.55,0,0],hd:[-.5,0,0],a:{f:1.3,a:.35,e:.5},l:{f:2.0,k:2.4,a:.45,p:.6}},1.2,1.4),K({rt:[.9,0,0],sp:[.5,0,0],hd:[-.4,0,0],a:{f:1.25,a:.35,e:.4},l:{f:2.0,k:2.4,a:.45,p:.5}},1,.3)]},
 lsit:{props:['parallettes'],rot:1.35,keys:[K({a:{a:.15,f:-.05,e:0},l:{f:.3,k:.6,p:.5}},.4,.2),K({sp:[.25,0,0],a:{a:.15,f:.1,e:0},l:{f:1.6,k:0,p:.6}},1,1.5),K({a:{a:.15,f:-.05,e:0},l:{f:.3,k:.6,p:.5}},.9,.3)]},
 frontLever:{props:['barra'],g:{mode:'hands',h:2.15},rot:1.4,keys:[K({a:{a:.3,f:2.85,e:0},l:{p:.5}},.4,.3),K({rt:supine(),a:{f:1.57,a:.1,e:0},l:{p:.6}},1.6,1.3),K({a:{a:.3,f:2.85,e:0},l:{p:.5}},1.2,.3)]},
 planche:{props:['parallettes'],rot:1.35,keys:[K({rt:[1.15,0,0],sp:[.5,0,0],a:{f:.9,a:.25,e:0},l:{f:2.3,k:2.4,p:.6}},.5,.4),K({rt:prone(),hd:[-.3,0,0],a:{f:.6,a:.25,e:0},l:{p:.6}},1.6,1.2),K({rt:[1.15,0,0],sp:[.5,0,0],a:{f:.9,a:.25,e:0},l:{f:2.3,k:2.4,p:.6}},1.2,.3)]},
 bandera:{props:['poste'],g:{mode:'hands',h:1.25},rot:.15,keys:[K({rt:[0,0,.35],aL:{a:1.85,e:0},aR:{a:1.3,e:0},l:{p:.5},lR:{a:.2,p:.5}},.4,.3),K({rt:[0,0,1.45],aL:{a:1.6,e:0},aR:{a:1.6,e:0},l:{p:.6,a:.05}},1.6,1.2),K({rt:[0,0,.35],aL:{a:1.85,e:0},aR:{a:1.3,e:0},l:{p:.5},lR:{a:.2,p:.5}},1.2,.3)]},
 dragonFlag:{props:['banco@espalda'],g:{mode:'root',h:.48},rot:1.5,keys:[K({rt:supine(),a:{f:2.9,e:.4},l:{f:1.5,k:1.5}},.4,.2),K({rt:supine(-1.2),a:{f:2.5,e:.4},l:{p:.6}},1.3,.4),K({rt:supine(-.25),a:{f:2.8,e:.4},l:{p:.6}},1.6,.1),K({rt:supine(),a:{f:2.9,e:.4},l:{f:1.5,k:1.5}},.9,.3)]},
 abdominalRueda:{props:['rueda@manos'],rot:1.3,keys:[K({rt:[1.0,0,0],sp:[.5,0,0],a:{f:1.2,e:0},l:{f:-1.0,k:1.57,p:-.3}},.3,.2),K({rt:prone(-.2),a:{f:2.6,e:0},l:{f:-.25,k:1.57,p:-.3}},1.4,.2),K({rt:[1.0,0,0],sp:[.5,0,0],a:{f:1.2,e:0},l:{f:-1.0,k:1.57,p:-.3}},1.2,.3)]},
 puente:{rot:1.4,keys:[K({rt:supine(),a:{f:2.6,e:2.4},l:{f:1.0,k:2.0,a:.1}},.5,.3),K({rt:[-.9,0,0],sp:[-1.6,0,0],hd:[-.6,0,0],a:{f:2.85,a:.3,e:0},l:{f:0,k:1.1,a:.12}},1.6,1.3),K({rt:supine(),a:{f:2.6,e:2.4},l:{f:1.0,k:2.0,a:.1}},1.3,.3)]},
 bajarPuente:{rot:1.4,keys:[K({a:{f:2.9,a:.2,e:0}},.5,.3),K({sp:[-.7,0,0],hd:[-.5,0,0],a:{f:2.9,a:.2,e:0},l:{f:-.35,k:.5}},1.2,.2),K({rt:[-.9,0,0],sp:[-1.6,0,0],hd:[-.6,0,0],a:{f:2.85,a:.3,e:0},l:{f:0,k:1.1,a:.12}},1.3,1),K({a:{f:2.9,a:.2,e:0}},1.8,.3)]},
 splitFrontal:{rot:1.5,keys:[K({aL:{a:.12},aR:{a:.12}},.4,.3),K({sp:[.15,0,0],a:{f:.6,e:.2},lL:{f:1.2,k:1.4},lR:{f:-.6,k:1.4,p:.5}},1.2,.2),K({sp:[0,0,0],hd:[-.12,0,0],a:{a:2.75,f:.25,e:.25},lL:{f:1.57,k:0,p:.65},lR:{f:-1.57,k:0,p:.65}},1.8,1.6),K({aL:{a:.12},aR:{a:.12}},1.6,.3)]},
 spagat:{rot:.1,keys:[K({},.4,.3),K({a:{a:1.5,e:.25},l:{a:.9,p:.6}},1.3,.2),K({hd:[-.1,0,0],a:{a:1.5,f:.15,e:.25},l:{a:1.57,p:.65,t:.6}},1.6,1.6),K({},1.6,.3)]},
 pancake:{rot:.5,keys:[K({a:{f:.3,e:.1},l:{f:1.57,a:.65,p:.6}},.4,.3),K({sp:[1.05,0,0],hd:[.1,0,0],a:{f:2.6,e:.05},l:{f:1.57,a:.75,p:.6}},1.5,1.4),K({a:{f:.3,e:.1},l:{f:1.57,a:.65,p:.6}},1.3,.3)]},
 pinza:{rot:1.5,keys:[K({a:{f:.3,e:.1},l:{f:1.57,p:.6}},.4,.3),K({sp:[1.1,0,0],hd:[.25,0,0],a:{f:1.25,e:.05},l:{f:1.57,p:.6}},1.5,1.4),K({a:{f:.3,e:.1},l:{f:1.57,p:.6}},1.3,.3)]},
 flexTronco:{rot:1.5,keys:[K({},.4,.3),K({rt:[1.2,0,0],sp:[.7,0,0],hd:[.2,0,0],a:{f:1.6,e:.05},l:{f:1.2}},1.6,1.2),K({},1.5,.3)]},
 cobra:{rot:1.45,keys:[K({rt:prone(),a:{f:.5,a:.3,e:2.2},l:{p:.6}},.4,.3),K({rt:prone(),sp:[-1.1,0,0],hd:[-.5,0,0],a:{f:.5,a:.25,e:.2},l:{p:.6}},1.5,1.3),K({rt:prone(),a:{f:.5,a:.3,e:2.2},l:{p:.6}},1.3,.3)]},
 estocadaBaja:{rot:1.5,keys:[K({sp:[.05,0,0],lL:{f:1.35,k:1.5,p:-.25},lR:{f:-.85,k:.6,p:.5},a:{f:.4,e:.3}},.5,.3),K({sp:[-.15,0,0],hd:[-.1,0,0],lL:{f:1.25,k:1.35,p:-.3},lR:{f:-1.15,k:.7,p:.5},a:{a:2.8,f:.2,e:.2}},1.4,1.3),K({sp:[.05,0,0],lL:{f:1.35,k:1.5,p:-.25},lR:{f:-.85,k:.6,p:.5},a:{f:.4,e:.3}},1.3,.3)]},
 arabesque:{rot:1.35,keys:[K({lL:{p:0},lR:{p:.6,f:-.1}},.4,.2),K({sp:[.25,0,0],hd:[-.15,0,0],aL:{f:1.5,a:.15,e:.2},aR:{a:1.4,e:.25,f:.1},lR:{f:-1.57,p:.7}},1.5,.7),K({sp:[1.2,0,0],hd:[-.1,0,0],aL:{f:1.9,a:.1,e:.1},aR:{a:1.4,e:.2,f:.4},lR:{f:-2.75,p:.7}},1.5,.6),K({sp:[.25,0,0],hd:[-.15,0,0],aL:{f:1.5,a:.15,e:.2},aR:{a:1.4,e:.25,f:.1},lR:{f:-1.57,p:.7}},1.5,.2),K({},1.2,.4)]},
 needle:{rot:1.4,keys:[K({},.4,.2),K({sp:[-.2,0,0],aL:{f:2.4,e:.15},aR:{f:-.6,e:.2,a:.3},lR:{f:-1.2,k:1.9,p:.6}},1.5,.5),K({sp:[-.55,0,0],hd:[-.4,0,0],a:{f:3.0,e:1.8,a:.25},lR:{f:-2.3,k:1.8,p:.6}},2,.5),K({sp:[-.8,0,0],hd:[-.5,0,0],a:{f:3.0,e:1.0,a:.2},lR:{f:-2.8,k:.1,p:.7}},2,1.2),K({},1.8,.3)]},
 piernaLado:{rot:.1,keys:[K({},.4,.2),K({sp:[0,0,-.2],aL:{a:1.5,e:.25},aR:{a:2.3,e:.6},lR:{a:2.5,p:.7}},1.6,1.3),K({},1.4,.3)]},
 equilibrio:{rot:.9,keys:[K({},.4,.2),K({a:{a:1.45,e:.2},lR:{f:.9,k:1.6,p:.6}},1.2,1.6),K({},1.2,.3)]},
 hombros:{rot:.6,props:['palo@manos'],keys:[K({a:{a:.55,f:.6,e:0}},.4,.2),K({a:{a:.6,f:3.1,e:0}},1.2,.1),K({a:{a:.6,f:4.6,e:0}},1.1,.3),K({a:{a:.6,f:3.1,e:0}},1.1,.1),K({a:{a:.55,f:.6,e:0}},1.2,.3)]},
 aperturaPecho:{rot:.9,keys:[K({},.4,.2),K({sp:[-.15,0,0],hd:[-.1,0,0],a:{a:.6,f:-.6,e:0,t:-.5}},1.4,1.2),K({},1.2,.3)]},
 psoas:{rot:1.5,keys:[K({lL:{f:1.57,k:1.57,p:-.1},lR:{f:-.3,k:1.57,p:.5},a:{f:.2,e:.4}},.4,.3),K({sp:[-.25,0,0],hd:[-.15,0,0],lL:{f:1.35,k:1.35,p:-.25},lR:{f:-.65,k:1.57,p:.5},a:{a:2.8,e:.2}},1.5,1.3),K({lL:{f:1.57,k:1.57,p:-.1},lR:{f:-.3,k:1.57,p:.5},a:{f:.2,e:.4}},1.3,.3)]},
 cuadriceps:{rot:1.4,keys:[K({},.4,.2),K({aL:{a:1.3,e:.25},aR:{f:-.7,a:.25,e:.3},lR:{f:-.15,k:2.4,p:.6}},1.3,1.5),K({},1.2,.3)]},
 isquios:{rot:1.5,keys:[K({rt:supine(),l:{f:0}},.4,.3),K({rt:supine(),a:{f:1.7,e:.3},lR:{f:1.57,p:.5},lL:{p:.3}},1.4,1.5),K({rt:supine()},1.3,.3)]},
 rana:{rot:1.3,keys:[K({rt:prone(-.6),hd:[.1,0,0],a:{f:1.6,e:1.5},l:{f:.5,a:.4,k:1.5,t:.5}},.5,.3),K({rt:prone(-.1),hd:[.1,0,0],a:{f:1.6,e:1.5},l:{f:.1,a:1.3,k:1.57,t:.8}},1.6,1.4),K({rt:prone(-.6),hd:[.1,0,0],a:{f:1.6,e:1.5},l:{f:.5,a:.4,k:1.5,t:.5}},1.3,.3)]},
 mariposa:{rot:.4,keys:[K({sp:[.15,0,0],a:{f:.7,e:.6},l:{f:1.4,a:.7,k:2.4,t:.9}},.5,.3),K({sp:[.6,0,0],a:{f:.9,e:.4},l:{f:1.4,a:1.15,k:2.4,t:1.1}},1.4,1.2),K({sp:[.15,0,0],a:{f:.7,e:.6},l:{f:1.4,a:.7,k:2.4,t:.9}},1.2,.3)]},
 correr:{rot:1.45,cyc:1,keys:[K({sp:[.15,0,0],aL:{f:-.6,e:1.6},aR:{f:.7,e:1.4},lL:{f:.95,k:.6,p:-.1},lR:{f:-.35,k:1.5,p:.5},air:.03},.33,0),K({sp:[.15,0,0],aL:{f:.7,e:1.4},aR:{f:-.6,e:1.6},lL:{f:-.35,k:1.5,p:.5},lR:{f:.95,k:.6,p:-.1},air:.03},.33,0)]},
 caminar:{rot:1.45,cyc:1,keys:[K({sp:[.03,0,0],aL:{f:-.35,e:.3},aR:{f:.35,e:.4},lL:{f:.4,k:.1},lR:{f:-.3,k:.3,p:.2}},.55,0),K({sp:[.03,0,0],aL:{f:.35,e:.4},aR:{f:-.35,e:.3},lL:{f:-.3,k:.3,p:.2},lR:{f:.4,k:.1}},.55,0)]},
 saltar:{rot:.8,keys:[K({sp:[.15,0,0],rt:[.2,0,0],a:{f:-.4,e:.3},l:{f:.7,k:1.0,p:-.3}},.35,.05),K({a:{f:2.6,e:.1},l:{p:.6},air:.32},.3,.05),K({sp:[.15,0,0],rt:[.2,0,0],a:{f:-.4,e:.3},l:{f:.7,k:1.0,p:-.3}},.35,.4)]},
 comba:{rot:.7,props:['comba'],cyc:1,keys:[K({a:{a:.35,e:.9,f:.2},l:{p:.5,k:.1},air:.06},.22,0),K({a:{a:.35,e:.9,f:.2},l:{p:.2,k:.25},air:0},.22,0)]},
 burpee:{rot:1.3,keys:[K({},.2,.1),K({rt:[.4,0,0],sp:[.3,0,0],a:{f:1.4,e:0},l:{f:2.0,k:2.2,p:-.4}},.5,.05),K({rt:prone(-.05),a:{f:1.45,a:.28,e:0},l:{p:-.4}},.45,.15),K({rt:[.4,0,0],sp:[.3,0,0],a:{f:1.4,e:0},l:{f:2.0,k:2.2,p:-.4}},.45,.05),K({a:{f:2.9,e:.1},l:{p:.6},air:.25},.4,.05),K({},.35,.3)]},
 nadar:{rot:1.2,g:{mode:'root',h:.5},cyc:1,props:['agua'],keys:[K({rt:prone(),hd:[-.3,0,0],aL:{f:3.0,e:.2},aR:{f:-.2,e:.4},lL:{f:.15,p:.7},lR:{f:-.15,p:.7}},.6,0),K({rt:prone(),hd:[-.3,.4,0],aL:{f:-.2,e:.4},aR:{f:3.0,e:.2},lL:{f:-.15,p:.7},lR:{f:.15,p:.7}},.6,0)]},
 voltereta:{rot:1.5,keys:[K({},.3,.2),K({rt:[.6,0,0],sp:[.6,0,0],hd:[.6,0,0],a:{f:1.3,e:.3},l:{f:2.0,k:2.3,p:-.3}},.6,.05),K({rt:[2.6,0,0],sp:[.9,0,0],hd:[.7,0,0],a:{f:1.9,e:.8},l:{f:2.2,k:2.4,p:.5}},.5,0),K({rt:[4.6,0,0],sp:[.8,0,0],hd:[.5,0,0],a:{f:1.4,e:.5},l:{f:2.1,k:2.4,p:.3}},.5,0),K({rt:[6.0,0,0],sp:[.5,0,0],a:{f:1.4,e:.2},l:{f:1.9,k:2.2,p:-.3}},.5,.1),K({rt:[6.283,0,0],a:{f:2.8,e:.1}},.5,.5)]},
 rueda:{rot:.05,keys:[K({a:{a:2.9,e:0},lL:{a:.3},lR:{a:.1}},.3,.2),K({rt:[0,0,-1.6],a:{a:2.9,e:0},l:{a:.9,p:.6}},.5,0),K({rt:[0,0,-3.14],a:{a:2.9,e:0},l:{a:.9,p:.6}},.5,0),K({rt:[0,0,-4.7],a:{a:2.9,e:0},l:{a:.9,p:.6}},.5,0),K({rt:[0,0,-6.283],a:{a:2.9,e:0},lL:{a:.3},lR:{a:.1}},.5,.5)]},
 estirar:{rot:.6,keys:[K({},.4,.2),K({sp:[0,0,.35],aL:{a:2.9,e:.3},aR:{a:.4,e:.2}},1.4,1),K({},1,.2),K({sp:[0,0,-.35],aR:{a:2.9,e:.3},aL:{a:.4,e:.2}},1.4,1),K({},1,.2)]},
 respirar:{rot:.6,keys:[K({sp:[.05,0,0],a:{f:.3,e:.4},l:{f:1.57,a:.6,k:2.5,t:1}},.5,0),K({sp:[-.05,0,0],hd:[-.08,0,0],a:{f:.35,e:.4},l:{f:1.57,a:.6,k:2.5,t:1}},2,1),K({sp:[.05,0,0],a:{f:.3,e:.4},l:{f:1.57,a:.6,k:2.5,t:1}},2,.5)]}
};
/* poses estáticas de la pantalla del héroe (ojo: el hilo de desarrollo usa estas claves) */
const POSEDEF={idle:{},gimnasia:{sp:[.25,0,0],hd:[-.15,0,0],aL:{f:1.5,a:.15,e:.2},aR:{a:1.4,e:.25,f:.1},lR:{f:-1.57,p:.7}},
 flexibilidad:{hd:[-.12,0,0],a:{a:2.75,f:.25,e:.25},lL:{f:1.57,k:0,p:.65},lR:{f:-1.57,k:0,p:.65}},
 calistenia:{rt:[3.1,0,0],hd:[-.35,0,0],a:{f:2.95,a:.25,e:0},l:{p:.6}},
 carrera:{sp:[.15,0,0],aL:{f:-.6,e:1.6},aR:{f:.7,e:1.4},lL:{f:.95,k:.6,p:-.1},lR:{f:-.35,k:1.5,p:.5}},
 fuerza:{a:{a:1.45,f:.1,e:2.0,t:.3},l:{a:.14}},needle:{sp:[-.8,0,0],hd:[-.5,0,0],a:{f:3.0,e:1.0,a:.2},lR:{f:-2.8,k:.1,p:.7}},
 puente:{rt:[-.9,0,0],sp:[-1.6,0,0],hd:[-.6,0,0],a:{f:2.85,a:.3,e:0},l:{f:0,k:1.1,a:.12}},spagat:{hd:[-.1,0,0],a:{a:1.5,f:.15,e:.25},l:{a:1.57,p:.65,t:.6}}};
for(const k in POSEDEF)PZ[k]=P_(POSEDEF[k]);
/* mapa ejercicio -> demo (por palabras clave, en orden) */
const MAP=[[/negativas? (lentas|de 8|lastradas)|negativas desde inversi/,'dominada'],[/mu[nñ]ecas|retracci[oó]n escapular|rotaciones externas/,'hombros'],[/elevaci(ones|[oó]n) activas? de pierna|movimiento de pierna libre/,'piernaLado'],[/arco con apoyo/,'bajarPuente'],[/fortalecimiento de piernas|giro de tronco en cuclillas/,'sentadilla'],[/aterrizaje|entrada con carrerilla/,'saltar'],[/empuje de manos|entrada controlada|separaciones de la pared|elevaci[oó]n de piernas en pared/,'pinoPared'],[/l[ií]nea recta con marca/,'caminar'],[/bandera/,'bandera'],[/dragon/,'dragonFlag'],[/front lever/,'frontLever'],[/planche|pseudo planche/,'planche'],[/l-sit|tuck sit|compresi[oó]n/,'lsit'],[/cuervo|tr[ií]pode/,'cuervo'],
 [/pino de cabeza/,'pinoCabeza'],[/pino.*pared|pared.*pino|pino de espaldas|kickover/,'pinoPared'],[/pino|equilibrio sobre manos|caminar en pino/,'pino'],
 [/muscle-up|dominad|barbilla|transici[oó]n|salto a barra/,'dominada'],[/elevaci[oó]n de (rodillas|piernas).*colgad|colgad.*elevaci/,'elevPiernasColgado'],[/colgado/,'colgado'],
 [/remo australiano|remo invertido/,'remoInvertido'],[/fondos? en banco|fondos de tr[ií]ceps/,'fondosBanco'],[/fondo|paralelas|soporte est[aá]tico|fondos en barra/,'fondos'],
 [/rueda abdominal/,'abdominalRueda'],[/pica/,'pica'],[/rodillas.*flexi|flexi.*rodillas/,'flexionRodillas'],[/flexi.*(pared|inclinad)/,'flexionInclinada'],[/flexion|flexi[oó]n (arquera|a una mano|asim|con mano)|flexiones/,'flexion'],
 [/plancha lateral|copenhague/,'planchaLateral'],[/plancha (alta|con brazos)|toques de hombro|elevaci[oó]n de hombros en plancha|elevaci[oó]n de brazo/,'planchaAlta'],[/plancha/,'plancha'],[/hollow/,'hollow'],[/dead bug|elevaci[oó]n de piernas tumbad|elevaci[oó]n de piernas rectas/,'deadbug'],
 [/burpee/,'burpee'],[/sentadilla con salto|salto|pliom|kip-up|caja/,'saltar'],[/comba|doble/,'comba'],
 [/peso muerto rumano|rumano|buenos d/,'rumano'],[/peso muerto/,'pesoMuerto'],[/press de banca|press con mancuernas|press inclinado|press con (pausa|agarre)/,'pressBanca'],[/press militar|press de hombros|push press/,'pressMilitar'],
 [/elevaciones laterales|face pull/,'elevLaterales'],[/curl n[oó]rdico|bajada lenta de curl|bajadas lentas/,'nordico'],[/curl|tr[ií]ceps/,'curl'],[/remo/,'remo'],
 [/hip thrust|puente de gl[uú]teo|puente de isquios|curl de isquios|hiperext/,'puenteGluteo'],
 [/pistol|a una pierna sent|sentadilla isom[eé]trica con una/,'pistol'],[/silla de pared|isom[eé]trica en pared/,'silla'],[/sentadilla (trasera|frontal|pesada|con pausa|trabajo)|sentadilla b[uú]lgara con peso/,'sentadillaBarra'],
 [/b[uú]lgara|zancada|estocada baja|cosaco/,'zancada'],[/sentadilla/,'sentadilla'],[/tal[oó]n|talones|relev[eé]|puntillas|gemelos/,'talones'],
 [/needle|escorpi[oó]n|rey bailar|paloma|pie (a la frente|por encima)|pierna detr[aá]s/,'needle'],[/arabesque|tendu|penche|penché|elevaci[oó]n (activa )?de pierna atr[aá]s/,'arabesque'],
 [/pierna al lado|battement|y-balance|lateral (activa|de pierna)|estiramiento lateral/,'piernaLado'],
 [/bajar a puente|arco de pie|camello|bajar.*puente|subir y bajar del puente|walkover|inversi[oó]n atr[aá]s/,'bajarPuente'],[/puente|rueda con (rodillas|piernas)|pasos de manos/,'puente'],
 [/oversplit|split|estocada/,'splitFrontal'],[/spagat|straddle/,'spagat'],[/pancake|piernas abiertas/,'pancake'],[/rana/,'rana'],[/mariposa/,'mariposa'],
 [/pinza|flexi[oó]n de tronco|flexi[oó]n de pie/,'pinza'],[/isquios|contraer|pnf/,'isquios'],[/cobra|extensi[oó]n tor[aá]cica|extensi[oó]n de columna/,'cobra'],
 [/psoas|sof[aá]|cadera|gl[uú]teos/,'psoas'],[/cu[aá]driceps/,'cuadriceps'],[/dislocacion|hombros|movilidad de hombros|rotaci[oó]n (interna|externa)|toalla|manos unidas|banda/,'hombros'],[/pecho|dorsal|apertura/,'aperturaPecho'],
 [/voltereta|rodada|rodar|mortal|balanceo/,'voltereta'],[/rueda|rondada|patadas de burro/,'rueda'],[/nado|brazada|tabla|respiraci[oó]n bilateral|pull buoy/,'nadar'],
 [/caminata|caminar|andar/,'caminar'],[/corr|rodaje|tirada|tempo|fartlek|series|intervalos|cuestas|aceleraci|skipping|salidas|taper|ritmo|carrera/,'correr'],
 [/equilibrio|una pierna|ojos cerrados/,'equilibrio'],[/respiraci[oó]n|mantener|core|movilidad/,'respirar']];
function demoFor(name){const n=String(name||'').toLowerCase();for(const [re,k] of MAP)if(re.test(n))return k;return 'estirar'}
/* ---------- aplicar pose ---------- */
const V1=new T.Vector3(),V2=new T.Vector3(),BOX=new T.Box3();
const CONTACT=[['foot.L',.06],['foot.R',.06],['toe3-1.L',.02],['toe3-1.R',.02],['finger3-2.L',.008],['finger3-2.R',.008],['wrist.L',.025],['wrist.R',.025],['lowerleg01.L',.05],['lowerleg01.R',.05],['lowerarm01.L',.04],['lowerarm01.R',.04],['head',-.11],['spine02',.1],['spine04',.1],['root',.08],['upperleg01.L',.07],['upperleg01.R',.07],['neck01',.06]];
function setQ(h,q){const B=h.userData.B;for(const k in q)if(B[k])B[k].quaternion.copy(q[k])}
function blendQ(a,b,t){const o={};for(const k in b)o[k]=a[k]?a[k].clone().slerp(b[k],t):b[k].clone();return o}
function ground(h,mode,air){const B=h.userData.B,r=B.root,rest=h.userData.rest[0];r.position.copy(rest);h.updateMatrixWorld(true);
 const s=h.scale.x;
 if(mode&&mode.mode==='hands'){B['wrist.L'].getWorldPosition(V1);B['wrist.R'].getWorldPosition(V2);V1.add(V2).multiplyScalar(.5);r.position.y+=(mode.h-V1.y)/s;S.anchor=V1.clone().setY(mode.h)}
 else if(mode&&mode.mode==='root'){r.getWorldPosition(V1);r.position.y+=(mode.h-V1.y)/s}
 else{let mn=1e9;for(const [b,rad] of CONTACT){if(!B[b])continue;B[b].getWorldPosition(V1);let y=V1.y-Math.abs(rad)*s;if(b==='head'){V2.set(0,.11,0).applyQuaternion(B.head.getWorldQuaternion(Q1));y=Math.min(V1.y-.1*s,V1.y+V2.y*s)}mn=Math.min(mn,y)}
  r.position.y+=(-mn)/s+(air||0)/s}
 h.updateMatrixWorld(true)}
let PROPS={};const PM={};
function propMat(c,r=.5,m=0){return new T.MeshStandardMaterial({color:c,roughness:r,metalness:m})}
function buildProps(list){S.props.clear();PROPS={};const met=propMat(0xb8b2aa,.3,.9),wood=propMat(0x8a5a3b,.7),pad=propMat(0x2e1e16,.6),wall=propMat(0xefe6dc,.95);
 for(const it of list||[]){const [k,at]=it.split('@');let o=new T.Group();
  if(k==='barra'&&!at){const b=new T.Mesh(new T.CylinderGeometry(.016,.016,1.3,16),met);b.rotation.z=Math.PI/2;o.add(b);[-1,1].forEach(s=>{const p=new T.Mesh(new T.CylinderGeometry(.025,.025,2.3,12),met);p.position.set(s*.65,-1.15,0);o.add(p)})}
  else if(k==='barraBaja'){const b=new T.Mesh(new T.CylinderGeometry(.016,.016,1.2,16),met);b.rotation.z=Math.PI/2;o.add(b);[-1,1].forEach(s=>{const p=new T.Mesh(new T.CylinderGeometry(.025,.025,1,12),met);p.position.set(s*.6,-.5,0);o.add(p)})}
  else if(k==='paralelas'){[-1,1].forEach(s=>{const b=new T.Mesh(new T.CylinderGeometry(.02,.02,1.2,12),met);b.rotation.x=Math.PI/2;b.position.x=s*.25;o.add(b);[-.5,.5].forEach(z=>{const p=new T.Mesh(new T.CylinderGeometry(.022,.022,1.25,10),met);p.position.set(s*.25,-.62,z);o.add(p)})})}
  else if(k==='parallettes'){[-1,1].forEach(s=>{const b=new T.Mesh(new T.CylinderGeometry(.016,.016,.4,12),wood);b.rotation.x=Math.PI/2;b.position.set(s*.22,.12,0);o.add(b);[-.17,.17].forEach(z=>{const p=new T.Mesh(new T.CylinderGeometry(.012,.012,.12,8),met);p.position.set(s*.22,.06,z);o.add(p)})})}
  else if(k==='banco'){const t=new T.Mesh(new T.BoxGeometry(.32,.06,1.1),pad);o.add(t);const l=new T.Mesh(new T.BoxGeometry(.2,1,.8),met);l.geometry.translate(0,-.5,0);l.name='base';o.add(l)}
  else if(k==='barra'&&at){const b=new T.Mesh(new T.CylinderGeometry(.014,.014,1.7,12),met);b.rotation.z=Math.PI/2;o.add(b);[-1,1].forEach(s=>{const d=new T.Mesh(new T.CylinderGeometry(list.includes('banco@espalda')?.15:.21,list.includes('banco@espalda')?.15:.21,.05,32),pad);d.rotation.z=Math.PI/2;d.position.x=s*.62;o.add(d)})}
  else if(k==='mancuernas'){[0,1].forEach(i=>{const g=new T.Group();const h=new T.Mesh(new T.CylinderGeometry(.015,.015,.14,10),met);h.rotation.z=Math.PI/2;g.add(h);[-1,1].forEach(s=>{const d=new T.Mesh(new T.CylinderGeometry(.045,.045,.04,16),pad);d.rotation.z=Math.PI/2;d.position.x=s*.06;g.add(d)});g.userData.i=i;o.add(g)})}
  else if(k==='palo'){const b=new T.Mesh(new T.CylinderGeometry(.012,.012,1.5,10),wood);b.rotation.z=Math.PI/2;o.add(b)}
  else if(k==='rueda'){const w=new T.Mesh(new T.CylinderGeometry(.09,.09,.06,24),pad);w.rotation.z=Math.PI/2;o.add(w)}
  else if(k==='pared'||k==='paredDetras'){const w=new T.Mesh(new T.BoxGeometry(2,2.6,.08),wall);w.receiveShadow=true;w.position.y=1.3;o.add(w)}
  else if(k==='poste'){const p=new T.Mesh(new T.CylinderGeometry(.03,.03,2.6,12),met);p.position.y=1.3;o.add(p)}
  else if(k==='agua'){const w=new T.Mesh(new T.PlaneGeometry(4,4),new T.MeshPhysicalMaterial({color:0x7fc4d8,transparent:true,opacity:.45,roughness:.1,transmission:.3}));w.rotation.x=-Math.PI/2;w.position.y=.5;o.add(w)}
  else if(k==='comba'){const c=new T.Mesh(new T.TorusGeometry(.5,.006,6,48,Math.PI),propMat(0x2e1e16,.6));o.add(c)}
  o.traverse(x=>{if(x.isMesh){x.castShadow=true;x.receiveShadow=true}});o.userData={k,at};S.props.add(o);PROPS[it]=o}}
function placeProps(h,first){if(first)S.props.children.forEach(o=>{if(o.userData.k==='banco')o.userData.fix=1});const B=h.userData.B;const wl=new T.Vector3(),wr=new T.Vector3();B['wrist.L'].getWorldPosition(wl);B['wrist.R'].getWorldPosition(wr);
 const hm=wl.clone().add(wr).multiplyScalar(.5);
 for(const o of S.props.children){const {k,at}=o.userData;
  if(at==='manos'&&k==='banco'){if(first){o.position.set(hm.x,hm.y-.05,hm.z);o.rotation.y=Math.PI/2}}
  else if(at==='espalda'&&k==='banco'){if(first){const p=new T.Vector3();B.spine03.getWorldPosition(p);o.position.set(p.x,p.y-.12,p.z)}}
  if(k==='banco'&&first){const b=o.getObjectByName('base');b.scale.y=Math.max(.05,o.position.y-.03)}
  else if(at==='manos'||at==='hombros'){if(k==='mancuernas'){o.children[0].position.copy(wl).sub(o.position);o.children[1].position.copy(wr).sub(o.position)}
   else if(at==='hombros'){const p=new T.Vector3();B.neck01.getWorldPosition(p);const sq=B.spine01.getWorldQuaternion(new T.Quaternion());o.position.copy(p).add(new T.Vector3(0,-.04,-.075).applyQuaternion(sq));o.rotation.set(0,h.rotation.y,0)}
   else{o.position.copy(hm);const d=wl.clone().sub(wr);o.rotation.set(0,Math.atan2(-d.z,d.x),0);if(k==='rueda'){o.position.y=.09}}}
  else if(k==='barra'||k==='barraBaja'||k==='paralelas'){if(first)o.position.copy(S.anchor||hm)}
  else if(k==='parallettes'){if(first)o.position.set(hm.x,0,hm.z)}
  else if(k==='pared'){if(first){const p=new T.Vector3();B.spine03.getWorldPosition(p);o.position.set(0,0,p.z-.18)}}
  else if(k==='paredDetras'){if(first){const f=new T.Vector3();B['toe3-1.L'].getWorldPosition(f);o.position.set(0,0,Math.min(f.z,hm.z)-.12)}}
  else if(k==='poste'){o.position.set(hm.x,0,hm.z)}
  else if(k==='comba'){o.position.copy(hm);o.rotation.set((S.tt||0)/1000*Math.PI*2/.44,0,0)}}}
/* ---------- reproducción ---------- */
function curPose(){return S.demo?null:PZ[S.pose]||PZ.idle}
function setPose(k){S.pose=PZ[k]?k:'idle';S.demo=null;if(S.props)buildProps([]);S.from=S.hero?snap(S.hero):null;S.blendT0=performance.now();S.blend=0;S.dirty=1;fitCam()}
function snap(h){const o={};for(const k in h.userData.B)o[k]=h.userData.B[k].quaternion.clone();return o}
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function playDemo(el,ex,p,tier){const k=DEMOS[ex]?ex:demoFor(ex);const d=DEMOS[k];
 if(el&&el!==S.el){if(!mount(el,p||S.prof||{},tier||S.tier))return false}
 S.demo={k,d,q:d.keys.map(x=>quats(x[0])),t0:performance.now(),first:1};S.rotY=d.rot??1.1;buildProps(d.props);S.dirty=1;fitCam();return k}
function stopDemo(){S.demo=null;setPose(S.pose||'idle')}
function fitCam(){S.fitPending=1}
function doFit(h){// encuadre según los fotogramas clave
 const d=S.demo?S.demo.d:null,keys=d?d.keys.map(k=>k[0]):[PZ[S.pose]||PZ.idle],B=h.userData.B;const box=new T.Box3();const saveRot=h.rotation.y;h.rotation.y=0;
 for(const kp of keys){setQ(h,quats(kp));ground(h,d&&d.g,kp.air);for(const b in B){B[b].getWorldPosition(V1);box.expandByPoint(V1)}}
 h.rotation.y=saveRot;box.max.y+=.13*h.scale.y;box.min.y=Math.min(box.min.y,0);const c=box.getCenter(new T.Vector3()),sz=box.getSize(new T.Vector3());
 S.fit={y:c.y,hh:sz.y/2+.05,hw:Math.max(Math.hypot(sz.x,sz.z)/2+.06,.3),cx:c.x,cz:c.z};S.fitPending=0;if(S.el)frame(S.el)}
function tick(t){const h=S.hero;if(!h)return;t=S.tt!=null?S.tt:t;h.rotation.y=S.rotY;
 if(S.fitPending)doFit(h);
 if(S.demo){const D=S.demo,ks=D.d.keys;let tot=0;for(const k of ks)tot+=k[1]+k[2];let u=((t-D.t0)/1000)%tot,i=0;
  // fotograma i: transición desde i-1 a i durante k[1] y pausa k[2]
  for(i=0;i<ks.length;i++){const k=ks[i];if(u<k[1]+k[2])break;u-=k[1]+k[2]}i=Math.min(i,ks.length-1);
  const prev=(i-1+ks.length)%ks.length,k=ks[i],a=Math.min(1,u/k[1]);const e=D.d.cyc?(a<.5?2*a*a:1-Math.pow(-2*a+2,2)/2):ease(a);
  setQ(h,blendQ(D.q[prev],D.q[i],e));const air=(ks[prev][0].air||0)*(1-e)+(k[0].air||0)*e;
  // respiración en pausas
  if(u>k[1]){const br=Math.sin((u-k[1])*Math.PI*2/4)*.015;h.userData.B.spine02.quaternion.multiply(Q1.setFromEuler(E1.set(-br,0,0)))}
  ground(h,D.d.g,air);if(D.first){buildProps(D.d.props)}placeProps(h,D.first);D.first=0;return}
 const tgt=quats(PZ[S.pose]||PZ.idle);
 if(S.blend<1&&S.from){S.blend=Math.min(1,(t-S.blendT0)/900);setQ(h,blendQ(S.from,tgt,ease(S.blend)))}else{S.blend=1;setQ(h,tgt)}
 ground(h,null,0)}
function applyPoseNow(){S.from=null;S.blend=1;fitCam()}
window.Gesta3D={mount,init,S,_buildHero:buildHero,setPose,playDemo,stopDemo,demoFor,DEMOS,POSES:PZ,OPTIONS:{top:TOPS,bot:BOTS,topc:TOPC,mus:[0,1],eye:EYEC.length,suit:SUITC.length,acc:['nada','cinta','gafas'],hs:['corto','largo','recogido','rapado']},_at:t=>{S.tt=t*1000;if(S.demo)S.demo.t0=0;tick(S.tt)}};
})();
