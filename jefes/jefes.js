/* Kalura · combates contra jefes. Usa el THREE global (r158) y el renderizador y el héroe de Gesta3D.
   API: Jefes.lista(id) · precarga(id) · abrir(el,{id,perfil,hp,modo,aire}) · golpe({pat,fuerza,hp,cae}) · libera() · pausa(b) · suelta() · toma(el,perfil,aire) · cerrar()
   Mientras está abierto, window.G3STOP detiene el bucle de Gesta3D; al cerrar todo vuelve a su sitio.
   Los jefes se esculpen y hornean con las fuentes de gesta/jefes/fuente (ver LEEME.md). */
(function(){
'use strict';
const BASE=document.currentScript&&document.currentScript.src?new URL('./',document.currentScript.src).href:'./jefes/';
const calma=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const lerp=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
let T,G,S;
/* ---------- fichas: luz, color y rasgos de cada jefe ---------- */
const JEFES={
 coloso:{alto:3.15,luz:'#ff5a14',luz2:'#ffb04a',glow:2.4,pt:0.5,niebla:'#23140f',dens:.050,cielo:'#4a3a38',suelo:'#1a100d',key:['#fff0e2',3.3,[2.6,4.6,3.6]],rim:['#ff6a2a',3.4,[-2.8,2.6,-3.6]],fill:['#8fa2cc',1.1],part:['brasa','#ff8a3c'],trozo:'#3a3431',polvo:'#8a7468',z:0,peso:1.35,foco:[0,2.05,.35]},
 bruja:{alto:3.2,luz:'#3df58c',luz2:'#c8ffd8',glow:1.4,pt:0.35,niebla:'#16221b',dens:.070,cielo:'#2e4436',suelo:'#0d1410',key:['#dfeecb',2.1,[2.4,4.8,3.4]],rim:['#9fd8c4',2.2,[-3,2.4,-3.4]],fill:['#5a7f8c',.6],part:['espora','#9dffbd'],trozo:'#4a3826',polvo:'#6d7f66',z:0,peso:1,foco:[0,1.95,.2]},
 wyrm:{alto:3.35,luz:'#ff5f96',luz2:'#ffe0ea',glow:1.7,pt:0.7,niebla:'#6e5a4e',dens:.045,cielo:'#b79a83',suelo:'#4a392e',key:['#ffe2bd',3.1,[3.0,3.6,2.8]],rim:['#ffb7a0',2.4,[-3,2.8,-3.2]],fill:['#9aa7c4',.6],part:['arena','#ffe3c2'],trozo:'#c9b793',polvo:'#d9c0a2',z:-.25,peso:1.15,foco:[0,1.95,.1]},
 caballero:{alto:3.05,metal:1,luz:'#4aa0ff',luz2:'#d6ebff',glow:2.3,pt:0.45,niebla:'#141a26',dens:.055,cielo:'#2b3a55',suelo:'#0c0f16',key:['#e6ecff',3.0,[-2.2,4.8,3.2]],rim:['#6fa8ff',3.6,[3,2.8,-3.4]],fill:['#ffb98a',.45],part:['copo','#cfe2ff'],trozo:'#5b616b',polvo:'#7d879a',z:0,peso:1,foco:[0,1.95,.1]}};
/* ---------- carga ---------- */
const datos={},tx={};
const trae=(n,c)=>fetch(BASE+n).then(r=>{if(!r.ok)throw new Error(n+' '+r.status);return c==='j'?r.json():r.blob()});
const bmp=b=>createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'}).catch(()=>createImageBitmap(b));
function tex(n,srgb,rep){return tx[n]||(tx[n]=trae(n).then(b=>bmp(b).then(im=>[im,b])).then(([im,b])=>{const t=new T.Texture(im);t.userData.re=()=>bmp(b).then(n=>{t.image=n;t.needsUpdate=true});t.flipY=false;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=4;t.minFilter=T.LinearMipmapLinearFilter;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true;return t}).catch(e=>{delete tx[n];throw e}))}
const b64=(s,C)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new C(u.buffer)};
function carga(id){return datos[id]||(datos[id]=Promise.all([trae(id+'.json','j'),tex(id+'_c.webp',1),tex(id+'_n.webp'),tex(id+'_o.webp'),tex('suelo_'+id+'_c.webp',1,1),tex('suelo_'+id+'_n.webp',0,1),tex('fondo_'+id+'.webp',1,1)]).then(([j,c,n,o,sc,sn,f])=>({j,c,n,o,sc,sn,f})).catch(e=>{delete datos[id];throw e}))}
/* ---------- malla del jefe ---------- */
const RUIDO=`float cbh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float cbn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(cbh(i),cbh(i+vec3(1,0,0)),f.x),mix(cbh(i+vec3(0,1,0)),cbh(i+vec3(1,1,0)),f.x),f.y),mix(mix(cbh(i+vec3(0,0,1)),cbh(i+vec3(1,0,1)),f.x),mix(cbh(i+vec3(0,1,1)),cbh(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
function material(d,F){const u={uL:{value:new T.Color(F.luz)},uL2:{value:new T.Color(F.luz2)},uG:{value:F.glow},uF:{value:0},uD:{value:-.1},uH:{value:0},uT:{value:0},uP:{value:new T.Vector3()}};
 const m=new T.MeshStandardMaterial({map:d.c,normalMap:d.n,roughnessMap:d.o,metalnessMap:d.o,roughness:1,metalness:F.metal?1:0,envMapIntensity:F.metal?1.9:1.1});m.userData.u=u;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vO;uniform vec3 uL,uL2;uniform vec3 uP;uniform float uG,uF,uD,uH,uT;${RUIDO}`)
   .replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
    float dz=0.;if(uD>-.05){float q=cbn(vO*5.)*.55+cbn(vO*17.)*.3+cbn(vO*47.)*.15+(1.-vO.y/3.4)*.35;dz=q-uD*1.45;if(dz<0.)discard;}`)
   .replace('#include <emissivemap_fragment>',`float em=max(0.,texture2D(roughnessMap,vRoughnessMapUv).r-.07)*1.075;
    float vn=abs(cbn(vO*5.3+3.)+.35*cbn(vO*15.)-.675);float vena=smoothstep(.022,.0,vn)*smoothstep(.42,.72,cbn(vO*1.9+9.)+uH*.5-.25)*smoothstep(.15,.8,uH);
    float dv=abs(dot(normalize(vViewPosition),normal));em*=mix(1.,.35+.9*dv*dv,step(.9,em));
    float late=.82+.18*sin(uT*2.1+vO.y*2.);
    totalEmissiveRadiance+=mix(uL,uL2,em*em*.8)*em*uG*late+mix(uL,uL2,.35)*vena*2.6*late;
    float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.);float cp=exp(-pow(distance(-vViewPosition,uP)*1.9,2.));totalEmissiveRadiance+=uL2*uF*(cp*(.35+1.1*fr)+.035*fr);
    if(uD>-.05)totalEmissiveRadiance+=mix(uL,uL2,.6)*smoothstep(.11,0.,dz)*6.+uL2*.25*smoothstep(-.05,.3,uD);`)};
 m.customProgramCacheKey=()=>'jefe1';return m}
function arma(d,F){const j=d.j,g=new T.BufferGeometry(),p=b64(j.p,Uint16Array),n=new Float32Array(p.length);for(let i=0;i<p.length;i++)n[i]=p[i]/65535*j.esc+j.min[i%3];
 g.setAttribute('position',new T.BufferAttribute(n,3));g.setAttribute('normal',new T.BufferAttribute(b64(j.n,Int8Array),3,true));g.setAttribute('uv',new T.BufferAttribute(b64(j.uv,Uint16Array),2,true));
 g.setAttribute('skinIndex',new T.BufferAttribute(b64(j.si,Uint8Array),4));g.setAttribute('skinWeight',new T.BufferAttribute(b64(j.sw,Uint8Array),4,true));g.setIndex(new T.BufferAttribute(b64(j.i,Uint16Array),1));
 const B=j.huesos.map(h=>{const b=new T.Bone();b.name=h[0];return b}),by={};j.huesos.forEach((h,i)=>{const q=h[2]>=0?j.huesos[h[2]][1]:[0,0,0];B[i].position.set(h[1][0]-q[0],h[1][1]-q[1],h[1][2]-q[2]);B[i].userData.p0=B[i].position.clone();if(h[2]>=0)B[h[2]].add(B[i]);by[h[0]]=B[i]});
 const m=new T.SkinnedMesh(g,material(d,F));m.add(B[0]);m.updateMatrixWorld(true);m.bind(new T.Skeleton(B));m.frustumCulled=false;m.castShadow=m.receiveShadow=true;
 m.customDepthMaterial=undefined;return {m,by,u:m.material.userData.u}}
/* ---------- movimiento: giros por hueso [x,y,z] en radianes sobre la pose de reposo ----------
 x+ inclina hacia delante, y+ gira hacia su izquierda, z+ ladea. «y» y «zz» desplazan todo el cuerpo; «ag» agacha. */
const A={
 coloso:{
  idle:t=>({torso:[.10+.035*Math.sin(t*1.25),.03*Math.sin(t*.6),0],pecho:[.03*Math.sin(t*1.25+.5),0,.02*Math.sin(t*.7)],cabeza:[-.04+.03*Math.sin(t*1.25+1),.12*Math.sin(t*.43),0],brazoL:[-.12+.05*Math.sin(t*1.25+.6),0,.05],brazoD:[-.12+.05*Math.sin(t*1.25+.9),0,-.05],anteL:[-.18+.05*Math.sin(t*1.25+1.2),0,0],anteD:[-.18+.05*Math.sin(t*1.25+1.5),0,0],y:.012*Math.sin(t*1.25),ag:.10}),
  dolor:[[.10,{torso:[-.34,.28,.10],pecho:[-.12,.1,0],cabeza:[-.35,.3,.15],brazoL:[.35,0,.45],brazoD:[.1,0,-.55],anteL:[-.5,0,0],anteD:[-.7,0,0],zz:-.22,ag:.16}],[.42,{torso:[.24,.05,0],cabeza:[.25,0,0],brazoL:[-.1,0,.15],brazoD:[-.2,0,-.15],zz:-.14,ag:.24}],[.95,{}]],
  ruge:[[.45,{torso:[.24,0,0],cabeza:[.30,0,0],brazoL:[-.5,0,-.1],brazoD:[-.5,0,.1],anteL:[-.7,0,0],anteD:[-.7,0,0],ag:.30}],[.85,{torso:[-.30,0,0],pecho:[-.14,0,0],cabeza:[-.42,0,0],mand:[.42,0,0],brazoL:[-.1,0,.95],brazoD:[-.1,0,-.95],anteL:[-1.0,0,0],anteD:[-1.0,0,0],ag:.05}],[1.6,{torso:[-.33,0,0],pecho:[-.14,0,0],cabeza:[-.45,.1,0],mand:[.48,0,0],brazoL:[-.15,0,1.05],brazoD:[-.15,0,-1.05],anteL:[-1.1,0,0],anteD:[-1.1,0,0],ag:.05}],[2.2,{}]],
  ataca:[[.65,{torso:[-.30,-.45,0],pecho:[-.10,-.2,0],cabeza:[.15,.45,0],brazoD:[-2.5,0,-.35],anteD:[-.7,0,0],brazoL:[-.3,0,.4],ag:.02}],[.82,{torso:[-.32,-.48,0],pecho:[-.10,-.2,0],cabeza:[.15,.45,0],brazoD:[-2.7,0,-.35],anteD:[-.8,0,0],brazoL:[-.3,0,.4],ag:.02}],[.98,{torso:[.62,.30,0],pecho:[.28,.15,0],cabeza:[-.5,-.2,0],brazoD:[-1.15,0,.05],anteD:[-.1,0,0],brazoL:[.3,0,.5],anteL:[-.6,0,0],zz:.30,ag:.45,hit:1}],[1.45,{torso:[.60,.26,0],pecho:[.26,.15,0],cabeza:[-.5,-.2,0],brazoD:[-1.1,0,.05],anteD:[-.1,0,0],brazoL:[.3,0,.5],anteL:[-.6,0,0],zz:.30,ag:.45}],[2.2,{}]],
  cae:[[.25,{torso:[-.35,.2,0],cabeza:[-.4,.2,0],brazoL:[.2,0,.6],brazoD:[.2,0,-.6],zz:-.25,ag:.2}],[1.0,{torso:[.42,0,0],pecho:[.25,0,0],cabeza:[.45,0,0],brazoL:[-.35,0,.10],brazoD:[-.35,0,-.10],anteL:[-.1,0,0],anteD:[-.1,0,0],zz:-.15,ag:.95}]]},
 caballero:{
  idle:t=>({torso:[.05+.02*Math.sin(t*1.4),-.16+.03*Math.sin(t*.5),0],pecho:[.02,-.06,0],cabeza:[.05,.22+.06*Math.sin(t*.5+1),.03*Math.sin(t*.37)],brazoD:[-.30+.03*Math.sin(t*1.4),0,-.12],anteD:[-.30,0,0],brazoL:[.12+.03*Math.sin(t*1.4+.5),0,.12],anteL:[-.42,0,0],musloL:[-.22,.12,.06],piernaL:[.20,0,0],musloD:[.16,-.2,-.08],piernaD:[.10,0,0],capa1:[.05+.03*Math.sin(t*1.1),0,.02*Math.sin(t*.8)],capa2:[.05+.05*Math.sin(t*1.1-.7),0,.04*Math.sin(t*.8-.6)],capa3:[.08*Math.sin(t*1.1-1.5),0,.06*Math.sin(t*.8-1.2)],arma:[.12,0,0],y:.03+.018*Math.sin(t*1.4)}),
  dolor:[[.09,{torso:[-.36,.42,.08],pecho:[-.12,.2,0],cabeza:[-.30,.4,.2],brazoL:[.3,0,.75],brazoD:[.4,0,-.5],anteL:[-.8,0,0],zz:-.34,capa1:[-.35,0,0],capa2:[-.4,0,0],ag:.12}],[.40,{torso:[.22,.1,0],cabeza:[.25,0,0],brazoL:[-.2,0,.2],zz:-.26,capa1:[.3,0,0],capa2:[.35,0,0],ag:.32}],[.95,{}]],
  ruge:[[.5,{torso:[-.05,.1,0],brazoD:[-1.35,0,.25],anteD:[-1.2,0,.35],arma:[-1.25,0,0],cabeza:[.1,-.1,0],brazoL:[-.7,0,-.1],anteL:[-1.3,0,-.4]}],[1.5,{torso:[-.10,.1,0],brazoD:[-1.4,0,.25],anteD:[-1.25,0,.35],arma:[-1.3,0,0],cabeza:[-.12,-.1,0],brazoL:[-.7,0,-.1],anteL:[-1.35,0,-.4]}],[2.1,{}]],
  ataca:[[.6,{torso:[-.18,-.62,0],pecho:[0,-.3,0],cabeza:[.1,.7,0],brazoD:[-2.55,0,-.5],anteD:[-.9,0,0],arma:[-.9,0,0],brazoL:[-1.0,0,.3],capa1:[.2,0,0]}],[.76,{torso:[-.20,-.66,0],pecho:[0,-.3,0],cabeza:[.1,.7,0],brazoD:[-2.7,0,-.5],anteD:[-1.0,0,0],arma:[-1.0,0,0],brazoL:[-1.0,0,.3]}],[.92,{torso:[.42,.62,0],pecho:[.15,.3,0],cabeza:[-.3,-.5,0],brazoD:[-1.05,0,.35],anteD:[-.1,0,0],arma:[-.25,0,0],brazoL:[.6,0,.6],zz:.55,ag:.38,capa1:[-.5,0,0],capa2:[-.5,0,0],hit:1}],[1.4,{torso:[.38,.7,0],pecho:[.15,.3,0],cabeza:[-.3,-.5,0],brazoD:[-.8,0,.45],anteD:[-.1,0,0],arma:[-.1,0,0],brazoL:[.5,0,.6],zz:.5,ag:.36,capa1:[.2,0,0]}],[2.15,{}]],
  cae:[[.25,{torso:[-.3,.3,0],cabeza:[-.3,.3,0],brazoL:[.2,0,.7],zz:-.3,ag:.2}],[1.0,{torso:[.38,.1,0],pecho:[.2,0,0],cabeza:[.5,0,0],brazoD:[-.75,0,-.1],anteD:[-.35,0,0],arma:[.75,0,0],brazoL:[-.3,0,.15],anteL:[-.4,0,0],zz:-.15,ag:1.0}]]},
 bruja:{
  idle:t=>({raiz:[0,.04*Math.sin(t*.5),.015*Math.sin(t*.9)],torso:[.06+.03*Math.sin(t*.9),.05*Math.sin(t*.45),.03*Math.sin(t*.7)],pecho:[.03,0,.02*Math.sin(t*.7+.5)],cabeza:[.08+.04*Math.sin(t*.8),.16*Math.sin(t*.38),.10*Math.sin(t*.53)],mand:[.06+.05*Math.sin(t*1.7),0,0],brazoL:[-.25+.10*Math.sin(t*.8),0,.15+.06*Math.sin(t*.6)],anteL:[-.35+.12*Math.sin(t*.8+.8),0,0],manoL:[-.1+.18*Math.sin(t*.8+1.4),0,.1*Math.sin(t)],brazoD:[.04*Math.sin(t*.7),0,0],falda1:[.02*Math.sin(t*.9+1),0,.03*Math.sin(t*.7)],falda2:[.03*Math.sin(t*.9),0,.03*Math.sin(t*.7+1)],y:.05+.035*Math.sin(t*.9)}),
  dolor:[[.10,{torso:[-.42,.35,.18],pecho:[-.2,.1,.05],cabeza:[-.45,.4,.35],mand:[.45,0,0],brazoL:[.2,0,1.0],anteL:[-.5,0,0],brazoD:[.25,0,-.35],falda1:[.25,0,0],zz:-.35}],[.45,{torso:[.28,0,-.1],cabeza:[.30,-.1,-.2],mand:[.15,0,0],brazoL:[-.7,0,.1],anteL:[-.7,0,0],zz:-.24,falda1:[-.1,0,0]}],[1.0,{}]],
  ruge:[[.6,{torso:[.18,0,0],cabeza:[.2,0,0],brazoL:[-.6,0,.1],brazoD:[-.2,0,0],y:-.03}],[1.1,{torso:[-.25,0,0],pecho:[-.12,0,0],cabeza:[-.30,0,.1],mand:[.55,0,0],brazoL:[-1.7,0,.65],anteL:[-.5,0,0],manoL:[-.5,0,0],brazoD:[-.95,0,-.25],anteD:[.35,0,0],arma:[.62,0,0],y:.18}],[1.9,{torso:[-.28,.05,0],pecho:[-.12,0,0],cabeza:[-.32,0,-.1],mand:[.6,0,0],brazoL:[-1.8,0,.75],anteL:[-.5,0,0],manoL:[-.6,0,0],brazoD:[-1.0,0,-.25],anteD:[.35,0,0],arma:[.65,0,0],y:.2}],[2.6,{}]],
  ataca:[[.75,{torso:[-.20,.40,0],cabeza:[.1,-.3,0],brazoD:[-1.35,0,-.35],anteD:[.2,0,0],arma:[1.0,0,0],brazoL:[-.4,0,.4],y:.14}],[.92,{torso:[-.22,.42,0],cabeza:[.1,-.3,0],brazoD:[-1.45,0,-.35],anteD:[.2,0,0],arma:[1.05,0,0],brazoL:[-.4,0,.4],y:.16}],[1.08,{torso:[.40,-.25,0],pecho:[.15,0,0],cabeza:[-.35,.2,0],mand:[.5,0,0],brazoD:[-1.35,0,.1],anteD:[.1,0,0],arma:[1.75,0,0],brazoL:[.3,0,.7],zz:.35,y:-.02,hit:1}],[1.6,{torso:[.36,-.22,0],pecho:[.15,0,0],cabeza:[-.3,.2,0],mand:[.3,0,0],brazoD:[-1.3,0,.1],anteD:[.1,0,0],arma:[1.7,0,0],brazoL:[.3,0,.6],zz:.33,y:-.02}],[2.4,{}]],
  cae:[[.25,{torso:[-.4,.3,.15],cabeza:[-.4,.3,.2],mand:[.5,0,0],brazoL:[.2,0,.9],zz:-.3}],[1.2,{torso:[.48,0,0],pecho:[.30,0,0],cabeza:[.35,0,.1],mand:[.1,0,0],brazoL:[-.35,0,-.05],anteL:[-.2,0,0],y:-.30,zz:-.1}]]},
 wyrm:{
  idle:t=>{const s=(k,f=.75)=>Math.sin(t*f+k);return{c22:[.02*s(0),.03*s(.4,.5),0],c25:[.025*s(.5),.03*s(.8,.5),.02*s(0,.5)],c28:[.03*s(1),.03*s(1.2,.5),.025*s(.4,.5)],c31:[.03*s(1.5),.03*s(1.6,.5),.03*s(.8,.5)],c34:[.04*s(2),.05*s(2,.5),.03*s(1.2,.5)],c37:[-.05*s(2.5),.08*s(2.4,.5),0],cabeza:[.10+.05*s(3),.10*s(2.8,.5),.05*s(1,.4)],mand:[.12+.07*s(0,1.5),0,0],brazoL:[.08*s(1),0,.05*s(2)],brazoD:[.08*s(1.6),0,-.05*s(2.6)],anteL:[-.1+.08*s(2),0,0],anteD:[-.1+.08*s(2.6),0,0],manoL:[.12*s(3),0,0],manoD:[.12*s(3.4),0,0],c14:[0,.03*s(0,.6),0],c9:[0,.07*s(-.8,.6),0],c4:[0,.14*s(-1.6,.6),0]}},
  dolor:[[.10,{c25:[-.10,.06,.05],c28:[-.14,.10,.06],c31:[-.16,.12,.08],c34:[-.16,.12,.1],c37:[-.1,.1,.1],cabeza:[-.35,.3,.3],mand:[.55,0,0],brazoL:[.3,0,.7],brazoD:[.3,0,-.7],anteL:[-.4,0,0],anteD:[-.4,0,0],c9:[0,.15,0],c4:[0,.3,0]}],[.5,{c25:[.05,0,0],c28:[.08,0,-.04],c31:[.10,-.05,-.06],c34:[.12,-.05,-.08],cabeza:[.25,-.2,-.2],mand:[.2,0,0],brazoL:[-.2,0,.1],brazoD:[-.2,0,-.1]}],[1.05,{}]],
  ruge:[[.6,{c25:[-.05,0,0],c28:[-.08,0,0],c31:[-.10,0,0],c34:[-.15,0,0],cabeza:[.35,0,0],brazoL:[-.3,0,0],brazoD:[-.3,0,0]}],[1.05,{c25:[.05,0,0],c28:[.05,0,0],c31:[.08,0,0],c34:[.14,0,0],c37:[.05,0,0],cabeza:[-.45,0,0],mand:[.95,0,0],brazoL:[.2,0,.8],brazoD:[.2,0,-.8],anteL:[-.7,0,0],anteD:[-.7,0,0]}],[1.9,{c25:[.05,0,0],c28:[.05,.04,0],c31:[.08,.06,0],c34:[.15,.1,0],c37:[.05,.05,0],cabeza:[-.5,-.1,.1],mand:[1.0,0,0],brazoL:[.2,0,.85],brazoD:[.2,0,-.85],anteL:[-.7,0,0],anteD:[-.7,0,0]}],[2.6,{}]],
  ataca:[[.65,{c22:[-.06,0,0],c25:[-.12,0,0],c28:[-.14,-.05,0],c31:[-.14,-.05,0],c34:[-.10,0,0],cabeza:[.35,.1,0],mand:[.3,0,0],brazoL:[-.9,0,.4],brazoD:[-.9,0,-.4]}],[.82,{c22:[-.06,0,0],c25:[-.13,0,0],c28:[-.15,-.05,0],c31:[-.15,-.05,0],c34:[-.12,0,0],cabeza:[.4,.1,0],mand:[.95,0,0],brazoL:[-1,0,.4],brazoD:[-1,0,-.4]}],[.97,{c22:[.16,0,0],c25:[.24,0,0],c28:[.26,0,0],c31:[.22,0,0],c34:[.10,0,0],c37:[-.15,0,0],cabeza:[-.62,0,0],mand:[.9,0,0],brazoL:[.3,0,.4],brazoD:[.3,0,-.4],hit:1}],[1.08,{c22:[.16,0,0],c25:[.24,0,0],c28:[.26,0,0],c31:[.22,0,0],c34:[.12,0,0],c37:[-.15,0,0],cabeza:[-.6,.1,.1],mand:[.05,0,0],brazoL:[.3,0,.4],brazoD:[.3,0,-.4]}],[1.5,{c22:[.10,0,0],c25:[.16,0,0],c28:[.18,0,0],c31:[.14,0,0],cabeza:[-.4,.1,.1],mand:[.1,0,0]}],[2.3,{}]],
  cae:[[.25,{c25:[-.10,.1,0],c28:[-.14,.1,.05],c31:[-.16,.1,.08],c34:[-.16,.1,.1],cabeza:[-.4,.3,.3],mand:[.6,0,0],brazoL:[.3,0,.7],brazoD:[.3,0,-.7]}],[1.3,{c22:[.22,0,0],c25:[.30,.05,.05],c28:[.30,.05,.08],c31:[.26,.05,.08],c34:[.20,.05,.05],c37:[.1,0,0],cabeza:[-.35,.1,.15],mand:[.25,0,0],brazoL:[-.5,0,.3],brazoD:[-.5,0,-.3],anteL:[.2,0,0],anteD:[.2,0,0]}]]}};
/* ---------- golpes del héroe (formato de demos de Gesta3D); todos salen de la guardia y vuelven a ella ---------- */
const DEF=()=>({rt:[0,0,0],sp:[0,0,0],hd:[0,0,0],aL:{a:.17,f:.03,e:.22,t:0},aR:{a:.17,f:.03,e:.22,t:0},lL:{f:0,a:.02,k:0,p:0,t:.14},lR:{f:0,a:.02,k:0,p:0,t:.14},air:0});
const P=o=>{const r=DEF();for(const k in o){if(k==='a'||k==='l'){Object.assign(r[k+'L'],o[k]);Object.assign(r[k+'R'],o[k])}}for(const k in o){if(k==='a'||k==='l')continue;if(o[k]&&typeof o[k]==='object'&&!Array.isArray(o[k])&&r[k])Object.assign(r[k],o[k]);else r[k]=o[k]}return r};
const GU={rt:[.06,-.45,0],sp:[.16,-.10,0],hd:[-.08,.42,0],aL:{a:.22,f:1.05,e:1.75,t:.2},aR:{a:.20,f:.62,e:2.05,t:.2},lL:{f:.42,k:.42,p:-.06,a:.10,t:.1},lR:{f:-.28,k:.38,p:.10,a:.12,t:.35},g:1},gu=o=>P({...JSON.parse(JSON.stringify(GU)),...o});
/* [pose, transición, pausa]; hit = segundos hasta el impacto; av = metros que avanza */
const V=(k,i,av,o={})=>{let t=0;for(let j=0;j<=i;j++)t+=k[j][1]+(j<i?k[j][2]:0);return{keys:k,hit:t-.015,av,...o}};
const GOLPES={
 empuje:V([[gu({rt:[.10,.05,0],sp:[.30,.1,0],a:{a:.35,f:.35,e:2.1,t:.1},l:{},lL:{f:.75,k:.95,p:-.05,a:.1},lR:{f:-.15,k:.75,p:.15,a:.1}}),.30,.08],[gu({rt:[.30,-.1,0],sp:[.05,0,0],hd:[-.3,.1,0],a:{a:.12,f:1.62,e:.06,t:.1},lL:{f:.95,k:.85,p:-.2,a:.08},lR:{f:-.62,k:.12,p:.45,a:.1,t:.2},g:.05}),.13,.26],[gu({}),.5,.02]],1,1.15,{onda:1}),
 tiron:V([[gu({rt:[.18,.30,0],sp:[.42,.45,.10],aR:{a:.35,f:-.45,e:1.7,t:.1},aL:{a:.3,f:.8,e:1.9,t:.1},lL:{f:1.0,k:1.25,p:-.1,a:.12},lR:{f:.10,k:1.1,p:.3,a:.12}}),.32,.08],[gu({rt:[-.10,-.75,0],sp:[-.18,-.45,-.08],hd:[-.25,.6,0],aR:{a:.15,f:2.55,e:.75,t:.1},aL:{a:.4,f:.2,e:1.9,t:.1},lL:{f:.18,k:.12,p:.5,a:.05},lR:{f:-.12,k:.35,p:.6,a:.05},air:.34}),.16,.14],[gu({lL:{f:.6,k:.75,p:-.05,a:.1},lR:{f:-.1,k:.6,p:.1,a:.1}}),.36,.02],[gu({}),.3,.02]],1,1.35),
 pierna:V([[gu({sp:[.35,0,0],a:{a:.35,f:-.7,e:.4},lL:{f:1.25,k:1.55,p:-.2,a:.12},lR:{f:.65,k:1.6,p:.1,a:.12}}),.30,.05],[gu({rt:[-.15,-.2,0],sp:[-.30,0,0],hd:[-.1,.2,0],a:{a:.25,f:2.95,e:.75,t:0},lL:{f:.9,k:1.7,p:.5,a:.1},lR:{f:.2,k:1.7,p:.6,a:.1},air:1.05}),.36,.03],[gu({rt:[.42,-.1,0],sp:[.45,0,0],hd:[-.5,.1,0],a:{a:.15,f:1.05,e:.15,t:0},lL:{f:1.35,k:1.35,p:-.3,a:.18},lR:{f:.55,k:1.6,p:.3,a:.18}}),.17,.36],[gu({}),.55,.02]],2,1.05,{onda:1.5,alto:1}),
 core:V([[gu({rt:[0,.9,0],sp:[.1,.45,0],aL:{a:.3,f:1.0,e:1.7},aR:{a:.5,f:.3,e:1.5},lL:{f:.35,k:.35,p:-.05,a:.1},lR:{f:-.1,k:.45,p:.3,a:.1}}),.28,.03],[gu({rt:[-.18,-1.15,.38],sp:[-.05,-.35,-.25],hd:[0,.9,0],aL:{a:.7,f:.5,e:1.2},aR:{a:.9,f:-.4,e:.5},lL:{f:.05,k:.12,p:-.05,a:.05},lR:{f:.55,k:.06,p:.7,a:1.35,t:-.2},F1:'L'}),.19,.16],[gu({}),.50,.02]],1,1.25),
 flex:V([[gu({rt:[-.05,-.2,0],aL:{a:.6,f:.5,e:.8},aR:{a:.7,f:-.2,e:.6},lL:{f:.1,k:.2,p:-.05,a:.05},lR:{f:-.55,k:.8,p:.5,a:.05}}),.24,.02],[gu({rt:[-.22,-.15,0],sp:[-.05,0,0],aL:{a:1.0,f:.3,e:.3},aR:{a:1.1,f:-.1,e:.3},lL:{f:-.20,k:.05,p:.10,a:.0,t:.05},lR:{f:2.70,k:.02,p:.6,a:.05,t:.0},F1:'L'}),.26,.10],[gu({rt:[.18,-.3,0],sp:[.25,0,0],aL:{a:.6,f:.6,e:.9},aR:{a:.7,f:-.4,e:.6},lL:{f:.05,k:.35,p:-.2,a:.05},lR:{f:1.15,k:.05,p:.2,a:.05,t:.0},F1:'L'}),.14,.18],[gu({}),.52,.02]],2,1.25,{alto:1}),
 acro:V([[gu({rt:[0,.6,0],sp:[.2,.5,0],aL:{a:.6,f:.6,e:1.0},aR:{a:.6,f:-.3,e:1.0},lL:{f:.7,k:.9,p:-.1,a:.1},lR:{f:.1,k:.9,p:.1,a:.1}}),.24,.02],[gu({rt:[-.1,-1.6,0],sp:[0,-.2,0],a:{a:.25,f:.7,e:2.0},lL:{f:.3,k:.4,p:.6,a:.05},lR:{f:.7,k:1.2,p:.6,a:.1},air:.42}),.17,0],[gu({rt:[-.1,-3.1,0],sp:[.05,-.2,0],hd:[0,-.7,0],a:{a:.4,f:.4,e:1.7},lL:{f:.2,k:.5,p:.6,a:.05},lR:{f:.3,k:1.1,p:.6,a:.4},air:.62}),.15,0],[gu({rt:[-.12,-4.75,.30],sp:[0,-.2,-.2],hd:[0,-.3,0],aL:{a:.8,f:.4,e:.9},aR:{a:.9,f:-.4,e:.5},lL:{f:.35,k:.8,p:.6,a:.05},lR:{f:.6,k:.05,p:.7,a:1.30,t:-.2},air:.58}),.14,.10],[gu({rt:[.06,-6.73,0],lL:{f:.7,k:.85,p:-.1,a:.1},lR:{f:-.05,k:.8,p:.1,a:.1}}),.34,.03],[gu({rt:[.06,-6.733,0]}),.3,0]],3,1.4),
 cardio:V([[gu({rt:[.35,-.1,0],sp:[.1,0,0],hd:[-.25,.1,0],aL:{a:.15,f:-.7,e:1.5},aR:{a:.15,f:.9,e:1.6},lL:{f:1.25,k:1.35,p:.1,a:.02},lR:{f:-.45,k:.35,p:.55,a:.02}}),.20,0],[gu({rt:[.35,-.1,0],sp:[.1,0,0],hd:[-.25,.1,0],aR:{a:.15,f:-.7,e:1.5},aL:{a:.15,f:.9,e:1.6},lR:{f:1.25,k:1.35,p:.1,a:.02},lL:{f:-.45,k:.35,p:.55,a:.02}}),.18,0],[gu({rt:[-.10,-.15,0],sp:[-.05,0,0],aL:{a:.3,f:.9,e:1.7},aR:{a:.4,f:-.3,e:1.4},lR:{f:2.05,k:1.95,p:.5,a:.02},lL:{f:-.15,k:.2,p:.6,a:.02},air:.42}),.17,.14],[gu({}),.52,.02]],2,1.5),
 final:V([[gu({rt:[.25,.5,0],sp:[.45,.6,.1],hd:[-.35,-.5,0],aR:{a:.5,f:-.9,e:1.5,t:.1},aL:{a:.3,f:1.0,e:1.4},lL:{f:1.15,k:1.35,p:-.1,a:.15},lR:{f:-.05,k:1.25,p:.25,a:.15}}),.45,.55],[gu({rt:[-.1,-.2,0],sp:[-.25,.4,0],aR:{a:.7,f:2.4,e:1.4,t:.1},aL:{a:.5,f:1.5,e:.4},lL:{f:.9,k:1.5,p:.5,a:.1},lR:{f:-.3,k:1.1,p:.6,a:.1},air:1.15}),.38,.05],[gu({rt:[.42,-.8,0],sp:[.30,-.5,0],hd:[-.4,.6,0],aR:{a:.12,f:1.50,e:.05,t:.1},aL:{a:.5,f:-.5,e:1.5},lL:{f:.6,k:.9,p:.4,a:.1},lR:{f:-.6,k:.6,p:.6,a:.1},air:.62}),.15,.20],[gu({sp:[.35,0,0],a:{a:.4,f:.3,e:.6},lL:{f:1.35,k:1.6,p:-.2,a:.15},lR:{f:.3,k:1.8,p:.4,a:.15}}),.32,.30],[gu({}),.6,.02]],2,1.35,{onda:1.8,alto:1})};
GOLPES.flex.hit-=.095;
const OTRAS={
 guardia:[[gu({sp:[.20,-.10,0],aL:{a:.24,f:1.0,e:1.8,t:.2},aR:{a:.22,f:.58,e:2.1,t:.2},lL:{f:.48,k:.54,p:-.06,a:.10,t:.1},lR:{f:-.24,k:.46,p:.08,a:.12,t:.35}}),.55,.02],[gu({}),.55,.02]],
 esquiva:[[gu({sp:[.45,0,0],a:{a:.3,f:.4,e:1.8},lL:{f:1.2,k:1.5,p:-.2,a:.12},lR:{f:.35,k:1.45,p:.1,a:.12}}),.20,0],[gu({rt:[-.25,-.3,0],sp:[.1,0,0],a:{a:.55,f:.6,e:1.0},lL:{f:.75,k:.5,p:.4,a:.1},lR:{f:.35,k:.7,p:.6,a:.1},air:.42}),.20,.02],[gu({sp:[.40,0,0],aL:{a:.4,f:.9,e:1.6},aR:{a:.6,f:-.3,e:.6},lL:{f:1.25,k:1.35,p:-.2,a:.15},lR:{f:.05,k:1.5,p:.4,a:.2}}),.20,.40],[gu({}),.45,.02]],
 victoria:[[P({sp:[.12,0,0],hd:[.15,0,0],a:{a:.2,f:.2,e:.6},l:{a:.10,t:.25}}),.7,.3],[P({sp:[-.12,0,0],hd:[-.22,0,0],aR:{a:.25,f:2.95,e:.12},aL:{a:.25,f:.25,e:1.5},l:{a:.13,t:.25},g:1}),.55,3.2],[P({sp:[-.10,0,0],hd:[-.18,0,0],aR:{a:.27,f:2.92,e:.15},aL:{a:.25,f:.25,e:1.5},l:{a:.13,t:.25},g:1}),1.2,3]]};
/* ---------- escena ---------- */
let E=null;const listo={};const C1=()=>new T.Color();
function redondo(st){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);for(const [p,v] of st)g.addColorStop(p,`rgba(255,255,255,${v})`);x.fillStyle=g;x.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);return t}
function humo(){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');for(let i=0;i<46;i++){const a=Math.random()*6.28,r=Math.random()*34,q=12+Math.random()*20,X=64+Math.cos(a)*r,Y=64+Math.sin(a)*r,g=x.createRadialGradient(X,Y,0,X,Y,q);g.addColorStop(0,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}return new T.CanvasTexture(c)}
/* partículas: un solo búfer en la CPU; tipo 0 chispa, 1 humo */
function particulas(n,mapa,add){const g=new T.BufferGeometry(),p=new Float32Array(n*3),c=new Float32Array(n*4),z=new Float32Array(n);g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('col',new T.BufferAttribute(c,4));g.setAttribute('tam',new T.BufferAttribute(z,1));
 const m=new T.ShaderMaterial({uniforms:{m:{value:mapa},h:{value:500}},transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,vertexShader:'attribute vec4 col;attribute float tam;varying vec4 v;uniform float h;void main(){v=col;vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(tam*h/max(.3,-q.z),h*.9);}',fragmentShader:'uniform sampler2D m;varying vec4 v;void main(){float a=texture2D(m,gl_PointCoord).a*v.a;if(a<.004)discard;gl_FragColor=vec4(v.rgb,a);\n#include <colorspace_fragment>\n}'});
 const o=new T.Points(g,m);o.frustumCulled=false;return {o,n,p,c,z,L:Array.from({length:n},()=>({v:0})),i:0,g,
  suelta(q){const k=this.i=(this.i+1)%n;Object.assign(this.L[k],{t:0,v:1,x:0,y:0,z:0,vx:0,vy:0,vz:0,g:0,fr:0,s0:.05,s1:0,a:1,r:1,gg:1,b:1},q);return this.L[k]},
  paso(dt){let viva=0;for(let k=0;k<n;k++){const q=this.L[k];if(!(q.v>0)){z[k]=0;c[k*4+3]=0;continue}q.t+=dt;const u=q.t/q.v;if(u>=1){q.v=0;z[k]=0;c[k*4+3]=0;continue}viva++;const f=Math.exp(-q.fr*dt);q.vx*=f;q.vy=q.vy*f-q.g*dt;q.vz*=f;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;if(q.g>0&&q.y<.02&&q.vy<0){q.y=.02;q.vy*=-.35;q.vx*=.6;q.vz*=.6}
    p[k*3]=q.x;p[k*3+1]=q.y;p[k*3+2]=q.z;z[k]=lerp(q.s0,q.s1,u);const a=q.a*(u<.12?u/.12:1-Math.max(0,(u-.35)/.65));c[k*4]=q.r;c[k*4+1]=q.gg;c[k*4+2]=q.b;c[k*4+3]=a}
   g.attributes.position.needsUpdate=g.attributes.col.needsUpdate=g.attributes.tam.needsUpdate=true;return viva}}}
function entorno(F){const k=S.r,es=new T.Scene(),gg=new T.SphereGeometry(5,24,16),pp=gg.attributes.position,a=C1().set(F.suelo),b=C1().set(F.cielo),c=C1().set(F.niebla),co=[];for(let i=0;i<pp.count;i++){const y=pp.getY(i)/5,q=c.clone().lerp(y<0?a:b,Math.abs(y));co.push(q.r*1.7,q.g*1.7,q.b*1.7)}
 gg.setAttribute('color',new T.Float32BufferAttribute(co,3));es.add(new T.Mesh(gg,new T.MeshBasicMaterial({side:T.BackSide,vertexColors:true})));const L=(w,h,x,y,z,col,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:C1().set(col).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)};
 L(2.4,3,...F.key[2].map(v=>v*.8),F.key[0],5);L(2.6,3.4,...F.rim[2].map(v=>v*.9),F.rim[0],4);L(2,2,-3.4,1,2.2,F.fill[0],1.6);const g=new T.PMREMGenerator(k),t=g.fromScene(es,.03).texture;g.dispose();return t}
function monta(id,d){const F=JEFES[id],sc=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.1,60),fog=C1().set(F.niebla);sc.fog=new T.FogExp2(fog,F.dens);sc.background=fog;sc.environment=entorno(F);
 sc.add(new T.HemisphereLight(C1().set(F.cielo).multiplyScalar(1.5),C1().set(F.suelo),1.1));
 const k=new T.DirectionalLight(F.key[0],F.key[1]);k.position.set(...F.key[2]).multiplyScalar(1.6);k.target.position.set(0,1,1);k.castShadow=true;k.shadow.mapSize.set(1536,1536);k.shadow.bias=-.0006;k.shadow.normalBias=.025;k.shadow.radius=4;Object.assign(k.shadow.camera,{left:-3.4,right:3.4,top:3.8,bottom:-3.2,near:.5,far:18});sc.add(k,k.target);
 const rim=new T.DirectionalLight(F.rim[0],F.rim[1]);rim.position.set(...F.rim[2]);const fill=new T.DirectionalLight(F.fill[0],F.fill[1]);fill.position.set(-2.6,1.4,4);sc.add(rim,fill);
 const pt=new T.PointLight(F.luz,0,7,1.6);pt.position.set(...F.foco);sc.add(pt);
 // suelo con relieve suave y borde que se funde en la niebla
 const gg=new T.PlaneGeometry(36,36,72,72);gg.rotateX(-Math.PI/2);{const p=gg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z-1);p.setY(i,(Math.sin(x*1.3+z*.7)*Math.cos(z*1.1-x*.4)*.16+Math.sin(x*.5+2)*Math.sin(z*.6)*.35)*ss(3.2,9,r))}gg.computeVertexNormals();const uv=gg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i)/4.2,p.getZ(i)/4.2)}
 const su=new T.Mesh(gg,new T.MeshStandardMaterial({map:d.sc,normalMap:d.sn,roughness:id==='bruja'?.42:.92,metalness:0,normalScale:new T.Vector2(1.2,1.2)}));su.receiveShadow=true;sc.add(su);
 // fondo cilíndrico
 const fo=new T.Mesh(new T.CylinderGeometry(26,26,20.8,48,1,true),new T.MeshBasicMaterial({map:d.f,side:T.BackSide,fog:false,depthWrite:false}));{const u=fo.geometry.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,1-u.getY(i))}fo.position.y=6.2;fo.renderOrder=-5;sc.add(fo);{const N=48,p=[],u=[],ix=[];for(let i=0;i<=N;i++){const a=i/N*Math.PI*2;for(const [r,y,v] of[[26,16.6,.004],[17,27,.10],[0,32,.16]]){p.push(Math.sin(a)*r,y,Math.cos(a)*r);u.push(i/N,v)}}for(let i=0;i<N;i++)for(let k=0;k<2;k++){const q=i*3+k;ix.push(q,q+1,q+3,q+1,q+4,q+3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);const m=new T.Mesh(g,new T.MeshBasicMaterial({map:d.f,side:T.DoubleSide,fog:false,depthWrite:false}));m.renderOrder=-6;sc.add(m)}
 const J=arma(d,F),gr=new T.Group();gr.add(J.m);gr.position.z=F.z;sc.add(gr);const hh=new T.Group();sc.add(hh);
 const chispa=redondo([[0,1],[.25,.8],[.55,.18],[1,0]]),pa=particulas(260,chispa,true),hu=particulas(60,E_.humo||(E_.humo=humo()),false);sc.add(hu.o,pa.o);
 // halos de los ojos y del pecho: dan sensación de resplandor sin posproceso
 const halo=[];const H=(h,p,s,a)=>{const m=new T.Sprite(new T.SpriteMaterial({map:chispa,color:F.luz,transparent:true,opacity:a,blending:T.AdditiveBlending,depthWrite:false}));m.scale.setScalar(s);const b=J.by[h];m.position.set(...p).sub(huesoPos(d.j,h));b.add(m);halo.push([m,a])};
 for(const h of HALOS[id])if(h[1])H(...h);
 // onda y destello
 const onda=new T.Mesh(new T.RingGeometry(.72,1,64),new T.MeshBasicMaterial({color:F.polvo,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));onda.rotation.x=-Math.PI/2;onda.position.y=.03;sc.add(onda);
 const des=new T.Sprite(new T.SpriteMaterial({map:chispa,color:'#ffd9e4',transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,depthTest:false}));sc.add(des);
 // estela del golpe
 const N=18,eg=new T.BufferGeometry();eg.setAttribute('position',new T.BufferAttribute(new Float32Array(N*6),3));eg.setAttribute('color',new T.BufferAttribute(new Float32Array(N*8),4));{const ix=[];for(let i=0;i<N-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);eg.setIndex(ix)}
 const est=new T.Mesh(eg,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));est.frustumCulled=false;est.visible=false;sc.add(est);
 // cascotes
 const ro=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({color:F.trozo,roughness:.9,metalness:id==='caballero'?.8:0,flatShading:true}),42);ro.castShadow=false;ro.frustumCulled=false;ro.count=0;sc.add(ro);
 return {id,F,sc,cam,J,gr,hh,pa,hu,halo,onda,des,est,N,ro,RO:[],pt,su,fo,k,rim,O:{}}}
const E_={};const HALOS={coloso:[['cabeza',[.135,2.86,.86],.36,.7],['cabeza',[-.135,2.86,.86],.36,.7],['torso',[0,2.05,.55],1.9,.16]],bruja:[['cabeza',[.06,2.50,.30],.26,.8],['cabeza',[-.06,2.50,.30],.26,.8],['arma',[-.69,2.36,.57],1.35,.42]],
 wyrm:[['ojo'],['ojo2'],['c28',[-.05,2.2,.05],1.25,.5]],caballero:[['cabeza',[.05,2.58,.16],.26,.8],['cabeza',[-.05,2.58,.16],.26,.8],['torso',[0,2.3,.1],1.0,.14]]};
const huesoPos=(j,h)=>new T.Vector3(...j.huesos.find(x=>x[0]===h)[1]);
/* ---------- héroe ---------- */
function demo(k){const c=E.O;if(c.hero!==S.hero){for(const x in c)delete c[x];c.hero=S.hero}
 if(!c[k]){const n='jefe_'+k;if(!G.DEMOS[n])G.DEMOS[n]={rot:0,gr:1,capa:1,keys:(OTRAS[k]||GOLPES[k].keys)};G.playDemo(null,n);const D=S.demo;D.dur=D.d.keys.reduce((s,x)=>s+x[1]+x[2],0);G._tick?(S.fitPending=0,G._tick(performance.now())):(S.fitPending=0,G._at(0));c[k]=S.demo}return c[k]}
function heroe(k){const D=demo(k);S.demo=D;E.hk=k;E.ht=0}
function meteHeroe(){if(!S.hero||S.hero.parent===E.hh)return !!S.hero;for(const o of[...E.hh.children])if(!S.blob.includes(o))E.hh.remove(o);E.hh.add(S.hero);S.blob.forEach(b=>E.hh.add(b));S.hero.traverse(o=>{if(o.isMesh)o.frustumCulled=false});return true}
/* ---------- animación del jefe ---------- */
const HU={};
function pose(id,clip,t){const K=A[id][clip];let i=0;while(i<K.length&&t>K[i][0])i++;if(i>=K.length)return[K[K.length-1][1],K[K.length-1][1],1];const a=i?K[i-1]:[0,{}],b=K[i],u=(t-a[0])/(b[0]-a[0]);return[a[1],b[1],b[1].hit?u*u*u:ss(0,1,u)]}
function animaJefe(t,dt){const J=E.J,id=E.id,base=A[id].idle(t*(E.furia?1.45:1)),q=E.jc?pose(id,E.jc,E.jt):null;const peso=E.jc==='cae'?ss(0,.6,E.jt):0;
 for(const n in J.by){const b=J.by[n],i=base[n]||Z0,x=q&&q[0][n]||Z0,y=q&&q[1][n]||Z0,k=1-peso*.75,e=q?q[2]:0,s=E.res[n]||(E.res[n]=[0,0,0]);b.rotation.set(i[0]*k+lerp(x[0],y[0],e)+s[0],i[1]*k+lerp(x[1],y[1],e)+s[1],i[2]*k+lerp(x[2],y[2],e)+s[2],'YXZ');s[0]*=Math.exp(-9*dt);s[1]*=Math.exp(-9*dt);s[2]*=Math.exp(-9*dt)}
 const g=(k,d=0)=>(base[k]||0)*(1-peso)+(q?lerp(q[0][k]||0,q[1][k]||0,q[2]):0);
 // agacharse: el muslo se adelanta, la rodilla cierra y la cadera baja para que el pie no se mueva
 const a=g('ag');let y=g('y');if(J.by.musloL&&a){const h=J.by.musloL.position,l1=.52,l2=E.id==='coloso'?.5:.62;for(const s of['L','D']){J.by['muslo'+s].rotation.x-=a;J.by['pierna'+s].rotation.x+=a*1.9;J.by['pie'+s].rotation.x-=a*.9}y-=l1*(1-Math.cos(a))+l2*(1-Math.cos(a*.9))}
 const r=J.by.raiz,p=r.userData.p0;r.position.set(p.x,p.y+y,p.z);E.gr.position.z=E.F.z+g('zz')+E.emp;E.emp*=Math.exp(-2.2*dt)}
const Z0=[0,0,0];
/* ---------- cámara ---------- */
const PL={ // [posición, mira]; se ajustan a la proporción del recuadro
 base:[[1.55,1.62,6.35],[-.16,1.62,0]],lado:[[4.0,1.15,2.5],[-.1,1.45,.75]],bajo:[[1.55,.38,3.9],[-.2,1.85,0]],lado2:[[-3.7,1.5,2.7],[.1,1.45,.7]],alto:[[1.9,3.5,4.5],[0,1.2,.4]],jefe:[[.9,1.35,4.9],[0,1.85,0]],cara:[[.55,2.15,2.6],[0,2.35,.2]],fin:[[1.5,.95,6.4],[0,1.55,.6]],gloria:[[.75,1.0,5.3],[0,1.12,1.5]]};
/* Caja del jefe en reposo, medida sobre la malla ya articulada. */
function caja(e){const m=e.J.m,n=m.geometry.attributes.position.count,b=new T.Box3(),v=new T.Vector3();e.sc.updateMatrixWorld(true);m.skeleton.update();for(let i=0;i<n;i+=23)b.expandByPoint(m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld));return b}
/* Aleja y centra la cámara lo justo para que jefe y héroe quepan en la parte libre del recuadro (aire = px tapados arriba y abajo). */
function encuadra(P,M,as,h){const b=E.caja,d=X3.copy(P).sub(M).normalize(),R=E_.r||(E_.r=new T.Vector3()),U=E_.u||(E_.u=new T.Vector3()),q=E_.p||(E_.p=new T.Vector3());R.set(d.z,0,-d.x).normalize();U.crossVectors(d,R);
 const tn=Math.tan(19*Math.PI/180),[ar,ab]=E.aire||[0,0],f=E.modo==='ficha',tt=tn*(1-2*Math.min(.4,ar/h+.035)),tb=-tn*(1-2*Math.min(.6,ab/h+.01)),tx=tn*as*.97;let xa=-1e9,xb=1e9,ya=-1e9,yb=1e9;
 const mete=(x,y,z)=>{q.set(x,y,z);const u=q.dot(R),v=q.dot(U),w=q.dot(d);xa=Math.max(xa,u+tx*w);xb=Math.min(xb,u-tx*w);ya=Math.max(ya,v+tt*w);yb=Math.min(yb,v+tb*w)};
 const y0=f?.45:.1,my=b.max.y+.06,z=(b.min.z+b.max.z)/2,an=as<.8?(f?.74:.88):1;for(const x of[b.min.x*an,b.max.x*an])for(const y of[y0,my])mete(x,y,z);if(E.modo!=='solo')for(const x of[-.32,.32])for(const y of[f?.75:.05,1.75])mete(x+HX-(f?.2:0),y,HZ+(f?.9:0));
 const D=Math.max((xa-xb)/(2*tx),(ya-yb)/(tt-tb)),cx=(xa+xb)/2,ks=f?.9:.5,cy=(ya-tt*D)*ks+(yb-tb*D)*(1-ks);M.set(0,0,0).addScaledVector(R,cx).addScaledVector(U,cy);P.copy(M).addScaledVector(d,D);if(P.y<.3){M.y+=.3-P.y;P.y=.3}}
const AUTO={base:1,jefe:1,fin:1};
function camara(dt,t){const c=E.cam,el=S.r.domElement,w=el.clientWidth||1,h=el.clientHeight||1,as=w/h;const p=PL[E.pl]||PL.base,k=as<.62?1.24:as<.8?1.10:as<1.05?1.0:1.10;const a=E.va||(E.va={p:new T.Vector3(),m:new T.Vector3(),n:0});
 const P=X1.set(...p[0]),M=X2.set(...p[1]),r=E.gira||0;if(!AUTO[E.pl]){P.sub(M).multiplyScalar(as>1.05?1.42:Math.min(1.1,k)).add(M);if(as>1.05&&E.pl!=='gloria'&&E.pl!=='cara'){M.y+=.30;P.y+=.12}if(as<.62){const b=E.pl==='gloria'?.62:.42;M.y-=b;P.y=Math.max(.35,P.y-b*.55)}}
 if(r){const x=P.x-M.x,z=P.z-M.z;P.x=M.x+x*Math.cos(r)+z*Math.sin(r);P.z=M.z-x*Math.sin(r)+z*Math.cos(r)}
 if(AUTO[E.pl])encuadra(P,M,as,h);
 if(!calma()){P.x+=.10*Math.sin(t*.31);P.y+=.05*Math.sin(t*.47)}
 const f=a.n?1-Math.exp(-dt*(E.cv||3.2)):1;a.n=1;a.p.lerp(P,f);a.m.lerp(M,f);c.position.copy(a.p);if(E.sac>.001&&!calma()){const s=E.sac;c.position.x+=s*Math.sin(t*61)*.06;c.position.y+=s*Math.sin(t*73+1)*.07;E.sac*=Math.exp(-6.5*dt)}
 c.lookAt(a.m);const fv=E.pl==='cara'?34:38;if(c.aspect!==as||c.fov!==fv){c.aspect=as;c.fov=fv;c.updateProjectionMatrix()}
 const H=S.r.domElement.height/(2*Math.tan(c.fov*Math.PI/360));E.pa.o.material.uniforms.h.value=E.hu.o.material.uniforms.h.value=H}
const corte=(pl,v)=>{if(calma()&&!['base','fin','gloria'].includes(pl))return;E.pl=pl;E.cv=v||3.2;if(v===0){E.va.n=0}};
/* ---------- efectos ---------- */
const R=(a=1)=>(Math.random()*2-1)*a;let X1,X2,X3;
function impacto(p,f,o={}){const F=E.F,c=C1().set(o.col||F.luz2),c2=C1().set('#ff9dbb');
 for(let i=0;i<34+40*f;i++){const v=2+5*Math.random()*(.6+f),a=Math.random()*6.283,b=R(1),m=Math.random()<.4?c2:c;E.pa.suelta({x:p.x,y:p.y,z:p.z,vx:Math.cos(a)*v*.8,vy:b*v*.7+1.2,vz:Math.sin(a)*v*.5+1.3,g:6,fr:1.6,v:.35+Math.random()*.6,s0:.05+.05*Math.random()*(1+f),s1:0,r:m.r*2.4,gg:m.g*2.4,b:m.b*2.4})}
 const q=C1().set(F.polvo);for(let i=0;i<7+6*f;i++)E.hu.suelta({x:p.x+R(.25),y:p.y+R(.3),z:p.z+R(.2),vx:R(1.2),vy:.3+Math.random()*.6,vz:.5+R(.8),fr:2.2,v:.9+Math.random()*.7,s0:.3,s1:1.0+f*.4,a:.34,r:q.r,gg:q.g,b:q.b});
 E.des.position.copy(p);E.desT=0;E.desF=.8+f*.8;E.J.u.uF.value=1.0+f*.5;E.pi=p.clone();E.sac=Math.max(E.sac,.45+f*.75);E.freno=calma()?0:.07+.05*f;
 for(let i=0;i<8+12*f;i++)E.RO.push({p:new T.Vector3(p.x+R(.2),p.y+R(.25),p.z+R(.1)),v:new T.Vector3(R(2.4),1.2+Math.random()*2.6,.8+Math.random()*2.4),r:new T.Euler(R(3),R(3),0),w:R(9),s:.018+.045*Math.random()*Math.random()*(1+f),t:0});while(E.RO.length>42)E.RO.shift()}
function ondaSuelo(x,z,f){E.onda.position.set(x,.04,z);E.ondaT=0;E.ondaF=f;const q=C1().set(E.F.polvo);for(let i=0;i<18;i++){const a=i/18*6.283,v=2.2+Math.random();E.hu.suelta({x:x+Math.cos(a)*.3,y:.1,z:z+Math.sin(a)*.3,vx:Math.cos(a)*v*f,vy:.25+.3*Math.random(),vz:Math.sin(a)*v*f,fr:2.6,v:1.1+Math.random()*.6,s0:.25,s1:.95,a:.30,r:q.r,gg:q.g,b:q.b})}}
function ambiente(dt){const F=E.F,[tp,col]=F.part,c=C1().set(col);E.amb=(E.amb||0)+dt*(tp==='copo'?22:tp==='arena'?34:16);while(E.amb>1){E.amb--;const b={x:R(4.5),z:R(4)-0,r:c.r,gg:c.g,b:c.b,v:3.5+Math.random()*2.5};
  if(tp==='brasa')Object.assign(b,{y:.05,vx:.2+R(.25),vy:.5+Math.random()*.7,vz:R(.2),s0:.035+.03*Math.random(),s1:.01,r:c.r*2,gg:c.g*2,b:c.b*2});else if(tp==='espora')Object.assign(b,{y:.2+Math.random()*2,vx:R(.12),vy:.06+Math.random()*.14,vz:R(.12),s0:.05,s1:.03,a:.7});
  else if(tp==='arena')Object.assign(b,{x:-5,y:.1+Math.random()*2.6*Math.random(),vx:2.4+Math.random()*1.4,vy:R(.12),vz:R(.2),s0:.022,s1:.02,a:.55});else Object.assign(b,{y:3.8,vx:.25+R(.2),vy:-.55-Math.random()*.3,vz:R(.2),s0:.035,s1:.03,a:.75});E.pa.suelta(b)}
 E.nie=(E.nie||0)+dt*1.3;if(E.nie>1){E.nie=0;const q=C1().set(F.niebla).lerp(C1().set(F.cielo),.5);E.hu.suelta({x:R(5),y:.15+Math.random()*.3,z:-2.5+R(2),vx:.16+R(.1),v:6,s0:2.2,s1:3.4,a:F.dens>.06?.30:.20,r:q.r,gg:q.g,b:q.b})}}
function estela(dt){const k=E.ek;const e=E.est;if(!k){if(e.visible&&(E.eo-=dt*4)<=0)e.visible=false}
 const U=S.hero&&S.hero.userData.B;if(k&&U){const b=U[k];b.getWorldPosition(X1);const b0=b.parent;b0.getWorldPosition(X2);X2.lerp(X1,.55);const H=E.eh;H.unshift([X1.clone(),X2.clone()]);if(H.length>E.N)H.pop();E.eo=1;e.visible=H.length>2}
 if(e.visible){const P=e.geometry.attributes.position,Q=e.geometry.attributes.color,H=E.eh,c=C1().set('#ff8fb4');for(let i=0;i<E.N;i++){const h=H[Math.min(i,H.length-1)]||[X1,X1],a=Math.pow(1-i/E.N,1.6)*E.eo*(i<H.length?1:0);P.setXYZ(i*2,h[0].x,h[0].y,h[0].z);P.setXYZ(i*2+1,h[1].x,h[1].y,h[1].z);Q.setXYZW(i*2,c.r*1.6,c.g*1.6,c.b*1.6,a*.85);Q.setXYZW(i*2+1,c.r,c.g,c.b,0)}P.needsUpdate=Q.needsUpdate=true}}
/* ---------- guion ---------- */
const HX=-.42,HZ=2.5;const en=(s,f)=>E.cola.push({t:E.t+s,f});
function clip(c){E.jc=c;E.jt=0}
function golpeHeroe(o){const pat=o.final?'final':GOLPES[o.pat]?o.pat:'empuje',Q=GOLPES[pat],f=cl(o.fuerza??.5);const n=E.n=(E.n||0)+1;E.ocup=1;
 const lado=n%2?'lado':'lado2',tot=()=>demo(pat).dur;heroe(pat);E.hz={t0:0,ida:Q.hit*.9,av:Q.av,hit:Q.hit,fin:tot()};corte(o.final?'bajo':n%3===0?'bajo':lado,o.final?3:5);
 E.ek=pat==='core'||pat==='flex'||pat==='acro'||pat==='cardio'?'foot.R':'wrist.R';E.eh=[];
 en(Q.hit,()=>{const p=X3.set(0,(Q.alto?1.75:1.5)+(o.final?.3:0),E.F.z+.62);impacto(p,o.final?1.3:f);if(Q.onda)ondaSuelo(0,1.0,Q.onda*(.7+f*.5));clip(o.cae?'cae':'dolor');E.emp-=.10+.15*f;if(o.hp!=null)E.hp=o.hp;E.furia=E.hp<.4&&E.hp>0;if(o.alHit)o.alHit()});
 if(o.final&&!calma()){en(Q.hit-.38,()=>{E.lento=.35});en(Q.hit+.5,()=>{E.lento=1})}
 en(Q.hit+.28,()=>{E.ek=null});en(tot()-.05,()=>corte(o.cae?'jefe':'base',2.4));en(tot(),()=>{heroe('guardia');E.hz=null;E.ocup=0;o.luego&&o.luego()})}
function ataqueJefe(){if(!E||E.ocup||E.caido)return;E.ocup=1;const K=A[E.id].ataca,h=K.find(k=>k[1].hit)[0],fin=K[K.length-1][0];clip('ataca');en(h-.34,()=>{heroe('esquiva');E.hz={esq:1,t0:0}});
 en(h,()=>{ondaSuelo(0,1.75,1.1);E.sac=Math.max(E.sac,.7);const p=X3.set(0,.25,1.75);for(let i=0;i<20;i++){const a=Math.random()*6.28,v=1+3*Math.random(),c=C1().set(E.F.luz2);E.pa.suelta({x:p.x,y:p.y,z:p.z,vx:Math.cos(a)*v,vy:1+2*Math.random(),vz:Math.sin(a)*v,g:6,fr:1,v:.6,s0:.06,s1:0,r:c.r*2,gg:c.g*2,b:c.b*2})}});
 en(h-.34+demo('esquiva').dur,()=>{heroe('guardia');E.hz=null});en(fin,()=>{clip(null);E.ocup=0})}
/* ---------- bucle ---------- */
function paso(now,real){const e=E;real=Math.min(.05,real);let dt=real*(e.lento??1);if(e.freno>0){e.freno-=real;dt*=.06}e.t+=dt;const t=e.t;
 for(let i=0;i<e.cola.length;i++)if(e.cola[i].t<=t){const f=e.cola.splice(i--,1)[0].f;f();if(E!==e)return}
 if(e.jc){e.jt+=dt;const K=A[e.id][e.jc];if(e.jc!=='cae'&&e.jt>K[K.length-1][0])e.jc=null}
 const u=e.J.u;u.uT.value=t;u.uF.value*=Math.exp(-7*dt);u.uH.value=lerp(u.uH.value,cl(1-e.hp),1-Math.exp(-2*dt));const g=e.F.glow*(e.caido?.55:e.furia?1.5:1);u.uG.value=lerp(u.uG.value,g*(e.jc==='ruge'?1.5:1),1-Math.exp(-4*dt));
 animaJefe(t,dt);const lat=.85+.15*Math.sin(t*2.1);e.pt.intensity=(e.F.pt+u.uF.value*9+(e.libT!=null?5*Math.sin(Math.PI*cl(e.libT/2.6)):0))*lat*e.F.glow;for(const [m,a] of e.halo){m.material.opacity=a*lat*(e.furia?1.3:1)*(e.libT!=null?Math.max(0,1-e.libT/1.6):e.caido?.6:1)}
 if(e.libT!=null){e.libT+=dt;const k=cl(e.libT/2.6);u.uD.value=lerp(-.04,1.12,k);if(k<.96)for(let i=0;i<5;i++){const c=C1().set(Math.random()<.5?e.F.luz2:'#ffd3df');e.pa.suelta({x:R(.7),y:lerp(3,.3,k)+R(.35),z:e.F.z+R(.5),vx:R(.4),vy:.7+Math.random()*1.4,vz:R(.4),fr:.4,v:1.2+Math.random()*1.2,s0:.05+.05*Math.random(),s1:.01,r:c.r*2,gg:c.g*2,b:c.b*2})}if(k>.55)e.J.m.castShadow=false;if(k>=1)e.J.m.visible=false}
 // héroe
 if(meteHeroe()&&e.modo!=='solo'){if(!S.demo||S.demo!==e.O[e.hk]||e.O.hero!==S.hero){const ht=e.ht;heroe(e.hk||'guardia');e.ht=ht||0}
  e.ht+=dt;const D=S.demo;let c=e.ht;if(e.hk!=='guardia')c=Math.min(c,D.dur-.001);const f=e.modo==='ficha';let z=HZ+(f?.9:0),x=HX-(f?.2:0);if(e.hz){const h=e.hz,q=e.ht;if(h.esq){z=HZ+.55*ss(.12,.45,q)*(1-ss(.85,1.4,q))}else{const k=ss(.05,h.ida,q)*(1-ss(h.hit+.32,h.fin-.05,q));z=HZ-h.av*k+(h.av>1.3?0:0);x=lerp(HX,-.05,k)}}
  if(e.vic){const k=ss(0,.9,e.t-e.vic);x=lerp(HX,0,k);z=lerp(HZ,1.5,k)}
  e.hh.position.set(x,0,z);e.hh.rotation.y=e.vic?Math.PI*(1-.82*ss(.2,1.2,e.t-e.vic)):Math.PI+.10;S.rotY=0;S.fitPending=0;S.ctr=[0,0];S.scene=e.sc;S.cam=e.cam;S.clock=c*1000;e.hh.visible=true;if(G._tick)G._tick(now)}else e.hh.visible=e.modo!=='solo'&&!!S.hero;
 e.sc.updateMatrixWorld();if(e.pi)u.uP.value.copy(e.pi).applyMatrix4(e.cam.matrixWorldInverse);estela(dt);
 if(e.ondaT!=null){e.ondaT+=dt;const k=e.ondaT/.75;e.onda.visible=k<1;if(k<1){e.onda.scale.setScalar(.3+3.2*e.ondaF*(1-Math.pow(1-k,2.4)));e.onda.material.opacity=.55*(1-k)}else e.ondaT=null}else e.onda.visible=false;
 if(e.desT!=null){e.desT+=dt+real*.3;const k=e.desT/.22;e.des.visible=k<1;if(k<1){e.des.scale.setScalar(e.desF*(1.1+1.6*k));e.des.material.opacity=1-k}else e.desT=null}else e.des.visible=false;
 for(let i=e.RO.length-1;i>=0;i--){const q=e.RO[i];q.t+=dt;q.v.y-=9*dt;q.p.addScaledVector(q.v,dt);if(q.p.y<q.s*.6){q.p.y=q.s*.6;q.v.multiplyScalar(.35);q.v.y=Math.abs(q.v.y)*.6;q.w*=.5}q.r.x+=q.w*dt;if(q.t>3.2)e.RO.splice(i,1)}
 const M=E_.m4||(E_.m4=new T.Matrix4()),Qn=E_.q||(E_.q=new T.Quaternion()),Sc=E_.s||(E_.s=new T.Vector3());e.ro.count=e.RO.length;e.RO.forEach((q,i)=>{Sc.set(q.s,q.s*.75,q.s*1.2).multiplyScalar(q.t>2.6?Math.max(0,(3.2-q.t)/.6):1);e.ro.setMatrixAt(i,M.compose(q.p,Qn.setFromEuler(q.r),Sc))});e.ro.instanceMatrix.needsUpdate=true;
 if(!calma())ambiente(dt);e.pa.paso(dt);e.hu.paso(dt);camara(real,t);
 if(!e.ocup&&!e.caido&&e.modo!=='solo'&&!calma()&&t>e.sig){e.sig=t+9+Math.random()*5;e.modo==='ficha'||Math.random()<.35?clip('ruge'):ataqueJefe()}
 if(G._tick||e.modo==='solo'||!S.hero)S.r.render(e.sc,e.cam);else G._at(S.clock/1000)}
function bucle(now){if(!E)return;E.raf=requestAnimationFrame(bucle);if(document.hidden||E.quieto||window.CBSTOP){E.ult=now;return}
 // en espera basta con 30 imágenes por segundo: menos calor y batería
 const tranq=!E.ocup&&!E.cola.length&&E.libT==null&&E.jc==null;if(tranq&&now-E.ult<30)return;const d=(now-E.ult)/1000;E.ult=now;if(!tranq&&d<.25){E.nf++;if(d>.036)E.lentos++;if(E.nf>=40){if(E.lentos>24&&!E.pr&&S.r.getPixelRatio()>1){E.pr0=S.r.getPixelRatio();E.pr=Math.max(1,E.pr0*.66);S.r.setPixelRatio(E.pr);const el=S.el;S.r.setSize(el.clientWidth,el.clientHeight,false)}E.nf=E.lentos=0}}paso(now,d)}
function desecha(e){e.sc.traverse(o=>{if(o.parent&&hijoDe(o,e.hh))return;if(o.geometry)o.geometry.dispose();const m=o.material;if(m)(Array.isArray(m)?m:[m]).forEach(x=>x.dispose())});e.sc.environment&&e.sc.environment.dispose();e.J.m.skeleton.dispose();e.k.shadow.map&&e.k.shadow.map.dispose()}
const hijoDe=(o,p)=>{while(o){if(o===p)return true;o=o.parent}return false};
function coge(){const e=E,c=S.r.domElement;e.prev={scene:S.scene,cam:S.cam};let x0=null;e.dn=v=>{x0=[v.clientX,e.gira]};e.mv=v=>{if(x0){e.gira=x0[1]-(v.clientX-x0[0])*.008;if(e.modo!=='solo')e.gira=cl(e.gira,-.9,.9)}};e.upp=()=>{x0=null};
 c.addEventListener('pointerdown',e.dn);c.addEventListener('pointermove',e.mv);c.addEventListener('pointerup',e.upp);c.addEventListener('pointercancel',e.upp);
 window.G3STOP=true;Jefes.activo=true;e.quieto=false;e.va=null;if(!e.caja){animaJefe(0,.001);e.caja=caja(e)}e.ult=performance.now();if(e.pr)S.r.setPixelRatio(e.pr);paso(performance.now(),.001);if(E===e)e.raf=requestAnimationFrame(bucle)}
function deja(){const e=E,c=S.r.domElement;cancelAnimationFrame(e.raf);c.removeEventListener('pointerdown',e.dn);c.removeEventListener('pointermove',e.mv);c.removeEventListener('pointerup',e.upp);c.removeEventListener('pointercancel',e.upp);if(e.pr)S.r.setPixelRatio(e.pr0);
 S.scene=e.prev.scene;S.cam=e.prev.cam;if(S.hero)S.scene.add(S.hero);S.blob.forEach(b=>S.scene.add(b));S.demo=null;S.rot0=null;S.rotY=.35;S.static=null;S.drag=null;S.now=null;Jefes.activo=false;window.G3STOP=false;G.setPose('idle');S.fitPending=1;S.dirty=1}
/* ---------- API ---------- */
const Jefes=window.Jefes={activo:false,JEFES,
 lista:id=>!!JEFES[id],
 precarga(id){T=window.THREE;return JEFES[id]&&T?carga(id).then(()=>true,()=>false):Promise.resolve(false)},
 /* el: recuadro; modo: 'combate', 'ficha' (héroe en guardia ante el jefe, sin golpes) o 'solo' (jefe sin héroe, para retratos); aire: [px tapados arriba, px tapados abajo] */
 async abrir(el,{id,perfil,hp=1,modo='combate',entra=false,aire}={}){T=window.THREE;G=window.Gesta3D;if(!T||!G||!JEFES[id])return false;const turno=Jefes._t=(Jefes._t||0)+1;let d;try{d=await carga(id)}catch(e){console.warn('Jefes',e);return false}if(turno!==Jefes._t||!el.isConnected)return false;
  if(E)Jefes.cerrar(true);S=G.S;if(!G.mount(el,perfil||S.prof||{},'low'))return false;X1=X1||new T.Vector3();X2=X2||new T.Vector3();X3=X3||new T.Vector3();
  const e=monta(id,d);try{if(S.r.compileAsync)await Promise.race([S.r.compileAsync(e.sc,e.cam),new Promise(r=>setTimeout(r,2500))])}catch(_){}
  if(turno!==Jefes._t||!el.isConnected){desecha(e);return false}
  E=Object.assign(e,{el,modo,hp,t:0,cola:[],res:{},sac:0,emp:0,jc:null,jt:0,hk:'guardia',ht:0,ult:performance.now(),aire,pl:modo==='combate'?'base':'jefe',sig:7,furia:hp<.4&&hp>0,gira:0,lentos:0,nf:0});E.J.u.uH.value=cl(1-hp);if(hp<=0){E.caido=true;clip('cae');E.jt=9}
  if(entra&&hp>0)clip('ruge');if(modo!=='solo'){const f=modo==='ficha',l=new T.PointLight('#ffe2c8',f?7:9,f?3.2:3.4,1.6);l.position.set(f?-.1:-.5,f?2.1:2.2,f?4.6:4.2);e.sc.add(l)}coge();return true},
 /* lo llama Gesta3D al recuperar WebGL: iOS borra los ImageBitmap y el mapa de entorno */
 repara(){const e=E,l=Object.values(tx).map(p=>p.then(t=>t.userData.re()).catch(()=>{}));if(e&&S)e.sc.environment=entorno(e.F);
  // en pausa el bucle no pinta: un fotograma cuando las texturas ya están
  Promise.all(l).then(()=>{if(E&&E===e&&e.quieto&&Jefes.activo)S.r.render(e.sc,e.cam)})},
 suelta(){if(E&&Jefes.activo)deja()},
 toma(el,perfil,aire){if(!E)return false;if(aire)E.aire=aire;if(Jefes.activo&&el===S.el)return true;if(!G.mount(el,perfil||S.prof,'low'))return false;E.el=el;E.cola=[];E.ocup=0;E.hz=null;E.ek=null;E.lento=1;if(E.jc!=='cae')E.jc=null;E.hk='guardia';E.ht=0;E.pl=E.modo==='combate'?'base':'jefe';if(!Jefes.activo)coge();return true},
 /* una serie = un golpe. fuerza 0-1, hp = vida que queda (0-1), cae = el jefe se arrodilla */
 golpe(o={}){if(!E||E.caido)return false;if(!S.hero)return false;E.cola=[];E.lento=1;E.ocup=0;E.jc=null;E.sig=E.t+6+Math.random()*3;E.gira=0;const cae=o.cae||o.hp===0;golpeHeroe({...o,cae,final:o.final||cae});if(cae)E.caido=true;return true},
 /* victoria: la piedra se vuelve luz y el guardián queda libre */
 libera(){if(!E)return 0;const e=E;e.caido=true;if(e.jc!=='cae'){clip('cae')}corte('fin',1.6);en(e.jt>1?.3:1.3,()=>{E.libT=0});en(2.6,()=>{E.vic=E.t;heroe('victoria');corte('gloria',1.3)});return 5.2},
 pausa(b){if(E)E.quieto=!!b},
 cerrar(cambia){if(!cambia)Jefes._t=(Jefes._t||0)+1;if(!E)return;if(Jefes.activo)deja();const e=E;E=null;desecha(e)},
 _paso:(s)=>{let n=Math.ceil(s/.033);while(n-->0&&E)paso(performance.now(),s/Math.ceil(s/.033))},get _E(){return E}};
})();
