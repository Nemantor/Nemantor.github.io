// Draws the shop, the robot and the döner. Z is up, metres; the robot faces -Y.
const Shop=(THREE=>{
  THREE.Object3D.DEFAULT_UP.set(0,0,1);
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),C=c=>new THREE.Color(c),PI=Math.PI,lerp=(a,b,u)=>a+(b-a)*u,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  let sd=11;const rnd=()=>(sd=(sd*1664525+1013904223)>>>0)/4294967296;
  const std=(color,roughness,metalness=0,more={})=>new THREE.MeshStandardMaterial({color,roughness,metalness,...more});
  const mesh=(g,m,p,parent,o={})=>{const k=new THREE.Mesh(g,m);if(p)k.position.set(...p);if(o.r)k.rotation.set(...o.r);if(o.s)k.scale.set(...o.s);k.castShadow=o.cast!==false;k.receiveShadow=o.get!==false;parent&&parent.add(k);return k;};
  const cyl=(r1,r2,h,n=32,open=false)=>new THREE.CylinderGeometry(r1,r2,h,n,1,open).rotateX(PI/2);              // along z
  const lathe=(pts,n=48)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),n).rotateX(PI/2);
  const rbox=(x,y,z,r=.006)=>{const s=new THREE.Shape(),a=x/2-r,b=y/2-r;s.moveTo(-a,-b-r);s.lineTo(a,-b-r);s.absarc(a,-b,r,-PI/2,0);s.lineTo(a+r,b);s.absarc(a,b,r,0,PI/2);s.lineTo(-a,b+r);s.absarc(-a,b,r,PI/2,PI);s.lineTo(-a-r,-b);s.absarc(-a,-b,r,PI,PI*1.5);
    const e=Math.min(r*.6,z*.2),g=new THREE.ExtrudeGeometry(s,{depth:z-2*e,bevelEnabled:true,bevelThickness:e,bevelSize:e,bevelOffset:-e,bevelSegments:2,curveSegments:5});g.translate(0,0,-z/2+e);return g;};
  const tex=(w,h,draw,rep,srgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep);}return t;};

  // ---------------------------------------------------------------- robot
  const bytes=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a.buffer;};
  const robot=(rec,led)=>{
    const meta=rec.filter(r=>r.link),geo={};for(const r of rec)if(r.part){const q=new Int16Array(bytes(r.p)),n=new Int8Array(bytes(r.q)),i=new Uint16Array(bytes(r.i));(geo[r.part]??=[]).push({mat:r.mat,q,n,i,s:r.s,o:r.o});}
    const M={skin:std('#f1ece1',.4,0,{envMapIntensity:.85}),metal:std('#c6cad0',.34,.92),drive:std('#3c4148',.48,.55),alu:std('#d3d6da',.36,.85),bolt:std('#70757c',.4,.9),rubber:std('#1d1f22',.82),red:std('#d3202f',.4),yellow:std('#f5b915',.5),orange:std('#e8762b',.7)};
    const byName=Object.fromEntries(meta.map(m=>[m.link,m])),groups={},root=new THREE.Group();
    for(const m of meta){const mir=m.items==='mirror',items=mir?byName['l_'+m.link.slice(2)].items:m.items,acc={};
      for(const[pn,...f]of items)for(const g of geo[pn]){const a=acc[g.mat]??={p:[],n:[],i:[],c:0},N=g.q.length/3,k=mir?-1:1;
        for(let v=0;v<N;v++){const x=g.o[0]+g.q[v*3]*g.s,y=g.o[1]+g.q[v*3+1]*g.s,z=g.o[2]+g.q[v*3+2]*g.s,nx=g.n[v*3]/127,ny=g.n[v*3+1]/127,nz=g.n[v*3+2]/127;
          a.p.push(k*(f[0]*x+f[3]*y+f[6]*z+f[9])/1e3,(f[1]*x+f[4]*y+f[7]*z+f[10])/1e3,(f[2]*x+f[5]*y+f[8]*z+f[11])/1e3);a.n.push(k*(f[0]*nx+f[3]*ny+f[6]*nz),f[1]*nx+f[4]*ny+f[7]*nz,f[2]*nx+f[5]*ny+f[8]*nz);}
        for(let t=0;t<g.i.length;t+=3){const A=g.i[t]+a.c,B=g.i[t+1]+a.c,D=g.i[t+2]+a.c;mir?a.i.push(A,D,B):a.i.push(A,B,D);}a.c+=N;}
      const G=new THREE.Group();G.matrixAutoUpdate=false;root.add(G);groups[m.link]=G;
      for(const k in acc){const a=acc[k],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(a.n,3));g.setIndex(a.i);
        if(k==='led'){for(const[grow,al]of[[0,1],[.004,.42],[.0095,.2],[.02,.075]]){const l=new THREE.Mesh(g,led.mat(grow,al));l.renderOrder=grow?5:0;G.add(l);}}else mesh(g,M[k],null,G);}}
    return{root,groups,M,meta,place(L){for(const k in groups){const w=L[k].W;groups[k].matrix.set(w[0],w[1],w[2],w[9],w[3],w[4],w[5],w[10],w[6],w[7],w[8],w[11],0,0,0,1);groups[k].matrixWorldNeedsUpdate=true;}}};};
  // light lines: hue runs along the body; the glow is the same strip, grown and faint
  const ledSet=()=>{const u={uT:{value:0},uCol:{value:C('#19d3ff')},uRain:{value:1},uBeat:{value:0},uGain:{value:1}};
    const hue=`vec3 hsv(float h){vec3 p=abs(fract(h+vec3(0.,2./3.,1./3.))*6.-3.);return clamp(p-1.,0.,1.);}
      vec3 ledCol(vec3 w){float h=fract(w.z*.55-w.x*.35-uT*.11);vec3 a=hsv(h);a=mix(a,vec3(1.),.02);float s=.72+.28*sin(w.z*9.-uT*3.2);return mix(uCol*s,a*(.82+.18*s),uRain)*(1.+.5*uBeat);}`;
    return{u,mat:(grow,al)=>new THREE.ShaderMaterial({uniforms:{...u,uGrow:{value:grow},uA:{value:al}},transparent:grow>0,depthWrite:!grow,blending:grow?THREE.AdditiveBlending:THREE.NormalBlending,
      vertexShader:`uniform float uGrow;varying vec3 vW;varying float vF;void main(){vec4 w=modelMatrix*vec4(position+normal*uGrow,1.);vW=w.xyz;vec3 n=normalize(mat3(modelMatrix)*normal);vF=abs(dot(n,normalize(cameraPosition-w.xyz)));gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader:`uniform float uT,uRain,uBeat,uA,uGain;uniform vec3 uCol;varying vec3 vW;varying float vF;${hue}
      void main(){vec3 c=ledCol(vW);c=c/(.35+.65*max(c.r,max(c.g,c.b)));gl_FragColor=uA>.9?vec4(mix(c,vec3(1.),.16)*uGain,1.):vec4(c*c*uA*uGain*smoothstep(0.,.75,vF)*1.25,1.);
      }`}),
      at(z,x){const T=u.uT.value;if(!u.uRain.value)return u.uCol.value.clone();const h=((z*.55-x*.35-T*.11)%1+1)%1;return new THREE.Color().setHSL(h,1,.55);}};};

  // ---------------------------------------------------------------- the knife: 52 cm carbon-steel blade, round tip, walnut handle
  const knife=K=>{const G=new THREE.Group(),L=K.len,W=K.wide,x0=K.heel,N=46,zc=K.edge+W/2;
    const prof=x=>{const w=lerp(W,W*.93,x/L)/2,r=w,e=L-r;let k=1;if(x>e)k=Math.sqrt(Math.max(0,1-((x-e)/r)**2));return[zc+w*k-(W/2-w)*0,zc-w*k];};
    const body=[],bev=[],bn=[],vn=[],xs=[...Array(N+1)].map((_,i)=>i<30?L*.955*i/30:L*.955+L*.045*Math.sin((i-30)/(N-30)*PI/2));
    const strip=(P,NN,side,za,zb,ta,tb)=>{for(let i=0;i<N;i++){const q=[[xs[i],za],[xs[i+1],za],[xs[i+1],zb],[xs[i],zb]].map(([x,f],k)=>{const[t,b]=prof(x),h=t-b,z=typeof f==='number'?t-h*f:Math.min(t,b+f.up);return[x0+x,side*(k<2?ta:tb),z];});
        const o=side>0?[0,1,2,0,2,3]:[0,2,1,0,3,2];for(const k of o){P.push(...q[k]);const s=(ta-tb)/.012;const n=V(0,side,-s*(za===0?.25:1)).normalize();NN.push(n.x,n.y,n.z);}}};
    for(const s of[1,-1]){strip(body,bn,s,0,{up:.0085},.00125,.00095);strip(bev,vn,s,{up:.0085},1,.00095,.00004);}
    // spine
    for(let i=0;i<N;i++){const a=prof(xs[i])[0],b=prof(xs[i+1])[0],p=[[x0+xs[i],.00125,a],[x0+xs[i+1],.00125,b],[x0+xs[i+1],-.00125,b],[x0+xs[i],-.00125,a]];for(const k of[0,2,1,0,3,2]){body.push(...p[k]);bn.push(0,0,1);}}
    const mk=(p,n)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));return g;};
    const grain=tex(1024,96,(c,w,h)=>{c.fillStyle='#d5dade';c.fillRect(0,0,w,h);for(let i=0;i<900;i++){c.fillStyle=`rgba(${rnd()<.5?'255,255,255':'60,70,78'},${.03+rnd()*.05})`;c.fillRect(0,rnd()*h,w,.6+rnd());}
      for(let i=0;i<26;i++){const x=rnd()*w,y=rnd()*h,r=20+rnd()*90,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${rnd()<.5?'86,92,112':'112,96,80'},.12)`);g.addColorStop(1,'rgba(90,90,100,0)');c.fillStyle=g;c.fillRect(0,0,w,h);}});
    const bg=mk(body,bn),uv=[];for(let i=0;i<body.length;i+=3)uv.push((body[i]-x0)/L,(body[i+2]-zc)/W+.5);bg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    mesh(bg,new THREE.MeshStandardMaterial({map:grain,roughness:.34,metalness:.62,side:THREE.DoubleSide}),null,G);mesh(mk(bev,vn),std('#ffffff',.16,.7,{side:THREE.DoubleSide}),null,G);
    // maker's stamp by the heel
    const st=tex(256,96,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#23282c';c.font='700 52px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText('USTA',w/2,h*.42);c.font='600 22px Georgia,serif';c.fillText('KARBON ÇELİK',w/2,h*.8);});
    for(const s of[1,-1]){const g=new THREE.PlaneGeometry(.062,.0235).applyMatrix4(new THREE.Matrix4().makeBasis(V(-s,0,0),V(0,0,1),V(0,s,0)));mesh(g,new THREE.MeshBasicMaterial({map:st,transparent:true,opacity:.7,depthWrite:false}),[x0+.052,s*.00138,zc+.005],G,{cast:false,get:false});}
    // handle: two walnut scales on the tang, brass rivets and bolster
    const wood=tex(512,128,(c,w,h)=>{c.fillStyle='#6b3f22';c.fillRect(0,0,w,h);for(let i=0;i<150;i++){c.strokeStyle=`rgba(${rnd()<.6?'40,20,8':'150,96,54'},${.12+rnd()*.25})`;c.lineWidth=.6+rnd()*2;c.beginPath();const y=rnd()*h,a=4+rnd()*7,f=rnd()*6;c.moveTo(0,y);for(let x=0;x<=w;x+=16)c.lineTo(x,y+Math.sin(x*.012+f)*a);c.stroke();}});
    const xa=-.103,xb=.083,NS=26,NR=20,p=[],u2=[],ix=[];for(let i=0;i<=NS;i++){const f=i/NS,x=lerp(xa,xb,f),end=Math.min(1,Math.sqrt(Math.min(f*9,(1-f)*14,1))),hh=(.0142+.003*Math.exp(-(((f-.03)/.1)**2))+.0012*Math.sin(f*PI*2.2))*end,tt=.0108*end;
      for(let j=0;j<=NR;j++){const a=j/NR*2*PI,ca=Math.cos(a),sa=Math.sin(a),e=.82;p.push(x,Math.sign(ca)*Math.abs(ca)**e*tt,Math.sign(sa)*Math.abs(sa)**e*hh-.0015*Math.exp(-(((f-.02)/.12)**2)));u2.push(f*1.4,j/NR);}}
    for(let i=0;i<NS;i++)for(let j=0;j<NR;j++){const a=i*(NR+1)+j,b=a+NR+1;ix.push(a,a+1,b,b,a+1,b+1);}
    const hg=new THREE.BufferGeometry();hg.setAttribute('position',new THREE.Float32BufferAttribute(p,3));hg.setAttribute('uv',new THREE.Float32BufferAttribute(u2,2));hg.setIndex(ix);hg.computeVertexNormals();
    mesh(hg,new THREE.MeshStandardMaterial({map:wood,roughness:.45}),null,G);
    mesh(rbox(.186,.0026,.0262,.0012),std('#b9bec3',.3,.9),[(xa+xb)/2,0,0],G);
    for(const x of[-.09,-.03,.03,.079])mesh(cyl(.0036,.0036,.0226,14).rotateX(PI/2),std('#d6a64a',.28,.95),[x,0,0],G);
    mesh(rbox(.013,.0085,.032,.002),std('#d6a64a',.28,.95),[.0885,0,-.001],G);
    return G;};

  // copper catch pan, tinned inside, on a cross grip for the left jaws
  const pan=(P,lv)=>{const G=new THREE.Group(),R=P.r,cop=std('#c8693a',.26,.95),tin=std('#d9d8d2',.3,.9,{side:THREE.DoubleSide}),F=P.floor,L=lv.LIP,wall=1.3e-3,ins=[],out=[];
    // inside: the very curve the slices rest on; outside: the same, one sheet thickness lower
    for(let i=0;i<=16;i++){const r=P.flat*.97+(R-P.flat*.97)*i/16,e=1e-4,z=F+lv.rise(r),k=(lv.rise(Math.min(R,r+e))-lv.rise(r-e))/(Math.min(R,r+e)-r+e),n=Math.hypot(1,k);ins.push([r,z]);out.push([r+k/n*wall,z-wall/n]);}
    const bead=[];for(let i=0;i<=10;i++){const a=(-.75+i*.175)*PI;bead.push([R+.0007+.0015*Math.cos(a+PI/2),L-.0015+.0015*Math.sin(a+PI/2)]);}
    mesh(lathe([[0,F-wall],...out],72),new THREE.MeshStandardMaterial({color:'#c8693a',roughness:.26,metalness:.95,side:THREE.DoubleSide}),null,G);
    mesh(lathe([...ins].reverse().concat([[0,F]]),72),tin,null,G);mesh(lathe([...bead,bead[0]],72),new THREE.MeshStandardMaterial({color:'#c8693a',roughness:.26,metalness:.95,side:THREE.DoubleSide}),null,G);
    const y0=.062,y1=P.reach,dz=.02+F-wall-.0022,len=y1-y0;mesh(rbox(.024,len,.0045,.002),std('#b7bcc2',.3,.92),[0,-(y0+y1)/2,F-wall-.0022-dz/2],G,{r:[Math.atan2(dz,len),0,0]});
    mesh(cyl(.0152,.0152,.172,24).rotateY(PI/2),std('#7a4a28',.5),[0,-P.reach,-.02],G);for(const s of[-1,1])mesh(cyl(.0165,.0165,.006,24).rotateY(PI/2),cop,[s*.086,-P.reach,-.02],G);
    return G;};

  // ---------------------------------------------------------------- the meat
  const NOISE=`float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
    float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
  const MEAT=`// stacked leaves of meat and fat, about 5 mm each, wavy; browning by how long this spot has faced the fire
    vec2 lay(vec3 q){float w=ns(q*vec3(.034,.034,.012))*8.+ns(q*vec3(.12,.12,.05)+7.)*2.6,z=(q.z+w)/5.4;z+=.3*sin(z*1.9);return vec2(floor(z),fract(z));}
    float mhgt(vec3 q){vec2 l=lay(q);float gap=smoothstep(0.,.24,l.y)*smoothstep(1.,.74,l.y);return gap*.75+ns(q*vec3(.42,.42,.75)+l.x*3.)*.5+ns(q*vec3(.15,.15,.22)+l.x*11.)*.55;}
    vec4 meat(vec3 p,float cook,float fresh,float px){vec3 q=p*1000.;vec2 l=lay(q);float r1=h31(vec3(l.x,3.7,1.1)),r2=h31(vec3(l.x,9.1,4.3)),fine=1.-smoothstep(.9,2.6,px);
      float gap=mix(.86,smoothstep(0.,.2,l.y)*smoothstep(1.,.78,l.y),.35+.65*fine),fib=ns(q*vec3(.42,.42,.9)+l.x*3.),mar=ns(q*vec3(.13,.13,.3)+l.x*11.),blot=ns(q*vec3(.03,.03,.022)+20.),blo2=ns(q*vec3(.075,.075,.06)+50.);
      float fat=clamp(smoothstep(.84,.92,r1)*.7+smoothstep(.66,.8,mar)*.7,0.,1.);
      float c=cook+(blot-.5)*.62+(blo2-.5)*.34+(r2-.5)*.16+(fib-.5)*.16;c=mix(c,cook*.9+(r2-.5)*.2+(mar-.5)*.2,fresh);
      vec3 raw=vec3(.58,.25,.165),done=vec3(.40,.165,.062),brown=vec3(.215,.072,.022),chr=vec3(.06,.022,.01);
      vec3 col=mix(raw,done,smoothstep(.05,.4,c));col=mix(col,brown,smoothstep(.42,.9,c));col=mix(col,chr,smoothstep(.98,1.42,c));
      vec3 fc=mix(vec3(.74,.46,.26),vec3(.56,.27,.085),smoothstep(.1,.9,c));col=mix(col,fc,fat*(1.-smoothstep(1.,1.35,c))*.62);
      col*=mix(.56,1.,gap)*(.84+.32*fib);return vec4(col,mix(.58,.24,clamp(fat*.6+smoothstep(.45,.8,blo2)*.6,0.,1.)));}`;
  const doner=(U)=>{const m=U.meat,{NT,NZ}=m,pos=new Float32Array(NT*NZ*3),nor=new Float32Array(NT*NZ*3),ck=new Float32Array(NT*NZ*2),ix=[];
    for(let j=0;j<NZ-1;j++)for(let i=0;i<NT;i++){const a=j*NT+i,b=j*NT+(i+1)%NT;ix.push(a,b,b+NT,a,b+NT,a+NT);}
    const g=new THREE.BufferGeometry(),A=(n,a,k)=>{const b=new THREE.BufferAttribute(a,k);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,b);return b;},aP=A('position',pos,3),aN=A('normal',nor,3),aC=A('aCook',ck,2);g.setIndex(ix);
    const cs=[...Array(NT)].map((_,i)=>[Math.cos(i/NT*2*PI),Math.sin(i/NT*2*PI)]);
    const up=(a,b)=>{if(b-a>=NT){a=0;b=NT-1;}for(let k=a;k<=b;k++){const i=((k%NT)+NT)%NT;for(let j=0;j<NZ;j++){const q=(j*NT+i)*3,r=m.r[j*NT+i];pos[q]=r*cs[i][0];pos[q+1]=r*cs[i][1];pos[q+2]=m.zOf(j);}}
      const dz=(m.Z1-m.Z0)/(NZ-1);for(let k=a-1;k<=b+1;k++){const i=((k%NT)+NT)%NT,l=(i+NT-1)%NT,h=(i+1)%NT;for(let j=0;j<NZ;j++){const o=j*NT,r=m.r[o+i],dr=(m.r[o+h]-m.r[o+l])/(4*PI/NT)/r,j0=Math.max(0,j-1),j1=Math.min(NZ-1,j+1),ds=(m.r[j1*NT+i]-m.r[j0*NT+i])/((j1-j0)*dz);
        const c=cs[i][0],s=cs[i][1],nx=c+dr*s,ny=s-dr*c,nz=-ds,e=Math.hypot(nx,ny,nz),q=(o+i)*3;nor[q]=nx/e;nor[q+1]=ny/e;nor[q+2]=nz/e;}}aP.needsUpdate=aN.needsUpdate=true;};
    const cooks=()=>{for(let k=0;k<NT*NZ;k++){ck[k*2]=m.cook[k];ck[k*2+1]=m.fresh[k];}aC.needsUpdate=true;};
    const mt=std('#ffffff',.5);mt.onBeforeCompile=s=>{s.vertexShader='attribute vec2 aCook;varying vec2 vCk;varying vec3 vD;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCk=aCook;vD=position;');
      s.vertexShader=s.vertexShader.replace('varying vec3 vD;','varying vec3 vD;varying vec3 vNo;').replace('vD=position;','vD=position;vNo=normal;');
      s.fragmentShader='uniform mat3 normalMatrix;varying vec2 vCk;varying vec3 vD;varying vec3 vNo;\n'+NOISE+MEAT+'\n'+s.fragmentShader.replace('#include <color_fragment>','float mpx=length(fwidth(vD))*1000.;vec4 mt=meat(vD,vCk.x,vCk.y,mpx);diffuseColor.rgb=mt.rgb;').replace('#include <roughnessmap_fragment>','float roughnessFactor=mt.a;')
        .replace('#include <normal_fragment_maps>',`{vec3 q=vD*1000.,No=normalize(vNo);float e=max(.6,mpx*.8),h0=mhgt(q);vec3 g=vec3(mhgt(q+vec3(e,0.,0.)),mhgt(q+vec3(0.,e,0.)),mhgt(q+vec3(0.,0.,e)))-h0;g/=e;g-=No*dot(g,No);float k=mix(1.15,.5,vCk.y)*(1.-smoothstep(1.6,4.5,mpx)*.75);normal=normalize(normalMatrix*normalize(No-g*k));}`);};
    const G=new THREE.Group();mesh(g,mt,null,G);up(0,NT-1);cooks();g.boundingSphere=new THREE.Sphere(V(0,0,.86),.4);
    // spit, discs, tail fat, tomato and long green peppers on top
    const st=std('#c9cdd2',.25,.95);mesh(rbox(.011,.011,.74,.001),st,[0,0,.93],G);mesh(cyl(.095,.095,.006,48),st,[0,0,.597],G);
    const cap=[];for(let i=0;i<=9;i++){const a=i/9*PI/2;cap.push([.098*Math.cos(a)+.004,1.112+.024*Math.sin(a)]);}const fatG=lathe([[.0,1.105],[.1,1.105],...cap,[0,1.136]],44),fp=fatG.attributes.position;for(let i=0;i<fp.count;i++){const a=Math.atan2(fp.getY(i),fp.getX(i)),k=1+.05*Math.sin(a*3+1)+.035*Math.sin(a*7);fp.setX(i,fp.getX(i)*k);fp.setY(i,fp.getY(i)*k);}fatG.computeVertexNormals();
    mesh(fatG,std('#dcae6c',.34),null,G);
    const tom=new THREE.SphereGeometry(.036,28,20),tp=tom.attributes.position;for(let i=0;i<tp.count;i++){const a=Math.atan2(tp.getX(i),tp.getZ(i)),y=tp.getY(i);const k=1+.045*Math.cos(a*5)*(1-Math.abs(y)/.036);tp.setXYZ(i,tp.getX(i)*k,y*.82,tp.getZ(i)*k);}tom.rotateX(PI/2);tom.computeVertexNormals();
    mesh(tom,std('#d2301c',.24),[0,0,1.163],G);const gr=std('#3f8a2b',.3);
    for(let i=0;i<3;i++){const a=i*2.1+.4,cv=new THREE.CatmullRomCurve3([V(0,0,1.2),V(.028*Math.cos(a),.028*Math.sin(a),1.207),V(.062*Math.cos(a+.25),.062*Math.sin(a+.25),1.2),V(.09*Math.cos(a+.5),.09*Math.sin(a+.5),1.183)]);const t=new THREE.TubeGeometry(cv,18,.0085,9),p=t.attributes.position,c=cv.getSpacedPoints(18);for(let k=0;k<p.count;k++){const s=Math.floor(k/10),f=s/18,o=c[s],w=(1-.75*f*f)*(f<.05?.8:1);p.setXYZ(k,o.x+(p.getX(k)-o.x)*w,o.y+(p.getY(k)-o.y)*w,o.z+(p.getZ(k)-o.z)*w);}t.computeVertexNormals();mesh(t,gr,null,G);}
    mesh(cyl(.0035,.013,.018,14),std('#4f9a36',.4),[0,0,1.216],G);
    return{G,up,cooks,mat:mt};};
  // thin leaves of cut meat: the one still hanging on the blade, and those that have dropped
  const leafMat=()=>{const t=tex(128,128,(c,w,h)=>{c.fillStyle='#d8c9c0';c.fillRect(0,0,w,h);for(let i=0;i<260;i++){const k=rnd();c.strokeStyle=k<.4?`rgba(104,58,34,${.1+rnd()*.24})`:k<.75?`rgba(246,226,196,${.08+rnd()*.2})`:`rgba(66,34,18,${.1+rnd()*.22})`;c.lineWidth=.8+rnd()*3;const y=rnd()*h,x=rnd()*w;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+14,y+(rnd()-.5)*8,x+18+rnd()*34,y+(rnd()-.5)*7);c.stroke();}for(let i=0;i<34;i++){c.fillStyle=`rgba(48,18,8,${.12+rnd()*.25})`;c.beginPath();c.ellipse(rnd()*w,rnd()*h,2+rnd()*9,1.5+rnd()*5,rnd()*3,0,7);c.fill();}},[1,1]);
    return std('#ffffff',.36,0,{vertexColors:true,side:THREE.DoubleSide,map:t});};
  const leafMesh=(lv,mat,parent)=>{const V=lv.VERTS,n=lv.MAX*V,g=new THREE.BufferGeometry(),at=(k,s)=>{const b=new THREE.BufferAttribute(new Float32Array(n*s),s);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,b);return b;},p=at('position',3),q=at('normal',3),u=at('uv',2),c=at('color',3);g.setIndex(lv.index());
    const m=mesh(g,mat,null,parent);m.frustumCulled=false;const mark=(id,l)=>{for(const b of l){b.addUpdateRange(id*V*b.itemSize,V*b.itemSize);b.needsUpdate=true;}};
    return{mesh:m,set(id,L,src){lv.shell(L,src,p.array,q.array,u.array,c.array,id*V);mark(id,[p,q,u,c]);},hide(id){p.array.fill(0,id*V*3,(id+1)*V*3);mark(id,[p]);}};};

  // ---------------------------------------------------------------- the shop
  const tulip=(c,s,k)=>{c.save();c.scale(s,s);c.fillStyle=k.a;c.beginPath();c.moveTo(0,-46);c.bezierCurveTo(26,-30,30,2,0,22);c.bezierCurveTo(-30,2,-26,-30,0,-46);c.fill();c.fillStyle=k.b;for(const m of[1,-1]){c.beginPath();c.moveTo(m*4,20);c.bezierCurveTo(m*34,6,m*34,-26,m*22,-44);c.bezierCurveTo(m*16,-24,m*8,-8,m*4,20);c.fill();}c.fillStyle=k.c;c.beginPath();c.ellipse(0,-10,5,13,0,0,7);c.fill();c.restore();};
  const iznik=(c,w,h)=>{c.fillStyle='#f6f1e4';c.fillRect(0,0,w,h);const k={a:'#d8412f',b:'#1c4fa0',c:'#f6f1e4'};c.translate(w/2,h/2);
    for(let i=0;i<4;i++){c.save();c.rotate(i*PI/2);c.strokeStyle='#17808a';c.lineWidth=w*.014;c.lineCap='round';for(const m of[1,-1]){c.beginPath();c.moveTo(0,-w*.1);c.bezierCurveTo(m*w*.16,-w*.16,m*w*.2,-w*.3,m*w*.36,-w*.36);c.stroke();c.save();c.translate(m*w*.2,-w*.25);c.rotate(m*.9);c.fillStyle='#17808a';c.beginPath();c.moveTo(0,-w*.1);c.quadraticCurveTo(w*.055,0,0,w*.075);c.quadraticCurveTo(-w*.055,0,0,-w*.1);c.fill();c.restore();}
      c.translate(0,-w*.31);tulip(c,w/330,k);c.restore();}
    c.fillStyle='#1c4fa0';c.beginPath();for(let i=0;i<16;i++){const a=i*PI/8,r=i%2?w*.085:w*.125;c.lineTo(r*Math.cos(a),r*Math.sin(a));}c.fill();c.fillStyle='#d8412f';c.beginPath();c.arc(0,0,w*.055,0,7);c.fill();c.fillStyle='#f6f1e4';c.beginPath();c.arc(0,0,w*.022,0,7);c.fill();
    for(let i=0;i<4;i++){c.save();c.rotate(i*PI/2);c.translate(-w/2,-h/2);c.fillStyle='#1c4fa0';c.beginPath();c.moveTo(0,0);c.arc(0,0,w*.17,0,PI/2);c.fill();c.fillStyle='#f6f1e4';c.beginPath();c.moveTo(0,0);c.arc(0,0,w*.11,0,PI/2);c.fill();c.fillStyle='#d8412f';c.beginPath();c.moveTo(0,0);c.arc(0,0,w*.055,0,PI/2);c.fill();c.restore();}
    c.setTransform(1,0,0,1,0,0);c.strokeStyle='rgba(120,130,130,.65)';c.lineWidth=w*.012;c.strokeRect(0,0,w,h);};
  const shop=(U,az)=>{const G=new THREE.Group(),ec=[Math.sin(az),-Math.cos(az)],er=[Math.cos(az),Math.sin(az)],c0=[-.27,-.27],R=new THREE.Group();R.position.set(c0[0]-ec[0]*1.25,c0[1]-ec[1]*1.25,0);R.rotation.z=az;G.add(R);      // room axes: x right on screen, -y toward the viewer
    // wall: glazed turquoise brick, a band of painted tiles, plaster above
    const br=tex(512,512,(c,w,h)=>{c.fillStyle='#0a3a40';c.fillRect(0,0,w,h);const bw=128,bh=64;for(let r=0;r<8;r++)for(let k=-1;k<5;k++){const x=k*bw+(r%2?bw/2:0),y=r*bh,t=rnd(),g=c.createLinearGradient(x,y,x,y+bh);const L=23+t*7,H=185+t*6;g.addColorStop(0,`hsl(${H} 72% ${L+5}%)`);g.addColorStop(.5,`hsl(${H} 74% ${L-1}%)`);g.addColorStop(1,`hsl(${H+3} 78% ${L-7}%)`);c.fillStyle=g;c.fillRect(x+2.5,y+2.5,bw-5,bh-5);}},[11,6.1875]);
    const wallM=new THREE.MeshStandardMaterial({map:br,roughness:.24});const flat=(w,h)=>new THREE.PlaneGeometry(w,h).rotateX(PI/2);
    mesh(flat(7,3.06),wallM,[0,0,1.53],R,{cast:false});const hi=new THREE.Group();R.add(hi);   // the band and plaster can move up when the screen is wide
    const iz=tex(384,384,iznik,[7/.25,1]);mesh(flat(7,.25),new THREE.MeshStandardMaterial({map:iz,roughness:.22}),[0,-.004,1.485],hi,{cast:false});
    const cop=std('#b8683a',.35,.9);for(const z of[1.355,1.615])mesh(rbox(7,.018,.014,.004),cop,[0,-.008,z],hi,{cast:false});
    mesh(flat(7,1.8),std('#0e464d',.85),[0,-.002,2.51],hi,{cast:false});
    const br2=br.clone();br2.repeat.set(5,2.75);br2.needsUpdate=true;for(const s of[-1,1]){const w=mesh(flat(3.4,3.4),new THREE.MeshStandardMaterial({map:br2,roughness:.24}),[s*2.75,-1.7,1.7],R,{cast:false});w.rotation.z=-s*PI/2;br2.repeat.set(5.3,6.6);}
    // floor: cement tiles
    const fl=tex(512,512,(c,w,h)=>{c.fillStyle='#b9a27c';c.fillRect(0,0,w,h);const s=w/2;for(let a=0;a<2;a++)for(let b=0;b<2;b++){c.save();c.translate((a+.5)*s,(b+.5)*s);c.fillStyle='#3d7274';c.beginPath();for(let i=0;i<16;i++){const t=i*PI/8+PI/16*0,r=i%2?s*.29:s*.44;c.lineTo(r*Math.cos(t),r*Math.sin(t));}c.fill();c.fillStyle='#b9a27c';c.beginPath();for(let i=0;i<16;i++){const t=i*PI/8,r=i%2?s*.17:s*.27;c.lineTo(r*Math.cos(t),r*Math.sin(t));}c.fill();c.fillStyle='#9a5038';c.beginPath();c.arc(0,0,s*.09,0,7);c.fill();for(let i=0;i<4;i++){c.save();c.rotate(i*PI/2);c.translate(-s/2,-s/2);c.fillStyle='#9a5038';c.beginPath();c.moveTo(0,0);c.lineTo(s*.2,0);c.lineTo(0,s*.2);c.fill();c.restore();}c.strokeStyle='rgba(60,45,30,.55)';c.lineWidth=3;c.strokeRect(-s/2,-s/2,s,s);c.restore();}
      for(let i=0;i<2600;i++){c.fillStyle=`rgba(${rnd()<.5?'255,255,255':'40,30,20'},${rnd()*.07})`;c.fillRect(rnd()*w,rnd()*h,2+rnd()*5,2+rnd()*5);}},[11,11]);
    const F=mesh(new THREE.PlaneGeometry(5.6,5.6),new THREE.MeshStandardMaterial({map:fl,roughness:.42,color:'#c9c2b6'}),[0,-2.8,0],R,{cast:false});F.rotation.set(0,0,0);
    // worktop with a slatted front, along the robot's front
    const steel=std('#c4c9ce',.28,.92),wd=tex(256,512,(c,w,h)=>{c.fillStyle='#8a5530';c.fillRect(0,0,w,h);for(let i=0;i<120;i++){c.strokeStyle=`rgba(${rnd()<.6?'58,30,12':'190,130,80'},${.1+rnd()*.2})`;c.lineWidth=.7+rnd()*2.4;const x=rnd()*w,f=rnd()*9;c.beginPath();c.moveTo(x,0);for(let y=0;y<=h;y+=20)c.lineTo(x+Math.sin(y*.011+f)*5,y);c.stroke();}}),wm=new THREE.MeshStandardMaterial({map:wd,roughness:.55});
    const B=new THREE.Group();B.position.set(-.325,-.70,0);G.add(B);mesh(rbox(1.06,.56,.026,.008),steel,[0,0,.487],B);mesh(new THREE.BoxGeometry(.98,.48,.43),std('#0e4a51',.5),[0,0,.255],B);
    for(let i=0;i<9;i++)mesh(rbox(.004,.042,.4,.0015),wm,[.492,-.21+i*.0525,.258],B);for(let i=0;i<19;i++)mesh(rbox(.042,.004,.4,.0015),wm,[-.468+i*.052,-.242,.258],B);
    mesh(new THREE.BoxGeometry(.93,.43,.04),std('#17191b',.7),[0,0,.02],B);
    // grill: burner tower behind the meat, drip tray, motor, top bearing
    const S=U.ST.spit,n=U.n,Q=new THREE.Group();Q.position.set(S[0],S[1],0);Q.rotation.z=U.ST.phi+PI;G.add(Q);   // grill axes: +x from the spit to the burner
    mesh(rbox(.31,.30,.062,.012),steel,[0,0,.53],Q);mesh(lathe([[0,.5605],[.186,.5605],[.2,.58],[.1985,.5835],[.195,.584],[.19,.584],[.186,.581],[.176,.569],[.172,.5665],[.165,.566],[0,.566]],72),steel,null,Q);mesh(cyl(.032,.042,.03,28),std('#8f959b',.35,.9),[0,0,.578],Q);
    for(const y of[-.09,-.045])mesh(cyl(.013,.013,.016,20).rotateY(PI/2),std('#22262a',.5),[-.16,y,.532],Q);
    const hx=.205;mesh(rbox(.05,.36,.66,.01),std('#a9afb5',.34,.92),[hx+.045,0,.885],Q);for(const s of[-1,1])mesh(rbox(.09,.004,.63,.0015),steel,[hx-.012,s*.186,.885],Q,{r:[0,0,s*-.42]});
    const cer=tex(256,128,(c,w,h)=>{c.fillStyle='#ff6a12';c.fillRect(0,0,w,h);const g=c.createRadialGradient(w/2,h/2,8,w/2,h/2,w*.56);g.addColorStop(0,'#ffd27a');g.addColorStop(.45,'#ff9a3a');g.addColorStop(1,'#e2400a');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='rgba(120,22,0,.55)';for(let y=0;y<16;y++)for(let x=0;x<33;x++){c.beginPath();c.arc(x*8+(y%2?4:0),y*8+4,1.9,0,7);c.fill();}});
    const fire=new THREE.MeshBasicMaterial({map:cer,color:C('#ffffff').multiplyScalar(1.9)});const panels=[];for(let i=0;i<4;i++){const z=.655+i*.153;mesh(rbox(.012,.292,.132,.004),std('#7d8388',.5,.8),[hx+.018,0,z],Q);const m=mesh(new THREE.PlaneGeometry(.272,.112),fire,[hx+.0113,0,z],Q,{cast:false,get:false});m.rotation.set(PI/2,-PI/2,0,'ZXY');m.rotation.set(0,0,0);m.geometry=new THREE.PlaneGeometry(.272,.112).rotateX(PI/2).rotateZ(-PI/2);panels.push(m);}
    const wire=std('#8a9096',.35,.9);for(let i=0;i<16;i++)mesh(cyl(.0014,.0014,.3,6).rotateX(PI/2),wire,[hx-.006,0,.6+i*.0385],Q,{cast:false});for(const y of[-.12,0,.12])mesh(cyl(.0016,.0016,.62,6),wire,[hx-.0075,y,.885],Q,{cast:false});
    mesh(rbox(hx+.07,.03,.014,.004),steel,[(hx+.02)/2,0,1.262],Q);mesh(cyl(.017,.017,.034,24),std('#8f959b',.3,.9),[0,0,1.262],Q);mesh(rbox(.03,.03,.09,.004),steel,[hx+.045,0,1.235],Q);
    // on the worktop: flatbread board, copper tray for the wraps, bowls, ayran cup, jar of pickled peppers
    const T=.5;const board=[-.115,-.70];mesh(cyl(.142,.142,.014,56),new THREE.MeshStandardMaterial({map:wd,roughness:.5}),[board[0],board[1],T+.007],G);
    const tray=[.085,-.80];mesh(lathe([[0,0],[.088,0],[.1,.012],[.103,.0135],[.1,.0145],[.086,.003],[0,.003]],56),new THREE.MeshStandardMaterial({color:'#c8693a',roughness:.24,metalness:.95,side:THREE.DoubleSide}),[tray[0],tray[1],T],G);
    const bowl=(x,y,col,rough)=>{mesh(lathe([[0,.0],[.022,0],[.026,.004],[.041,.026],[.044,.036],[.0415,.036],[.036,.026],[0,.018]],40),new THREE.MeshStandardMaterial({map:tex(256,64,(c,w,h)=>{c.fillStyle='#f6f1e4';c.fillRect(0,0,w,h);for(let i=0;i<10;i++){c.save();c.translate((i+.5)*w/10,h*.52);tulip(c,.36,i%2?{a:'#d8412f',b:'#17808a',c:'#f6f1e4'}:{a:'#1c4fa0',b:'#17808a',c:'#f6f1e4'});c.restore();}}),roughness:.25,side:THREE.DoubleSide}),[x,y,T],G);
      const g=new THREE.SphereGeometry(.0385,24,8,0,2*PI,0,PI/2).rotateX(PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)*.34*(1+.35*(rnd()-.5)));g.computeVertexNormals();mesh(g,std(col,rough),[x,y,T+.026],G);};
    bowl(.12,-.60,'#b3230f',.8);bowl(.155,-.505,'#7d1f4c',.55);
    mesh(lathe([[0,0],[.026,0],[.028,.005],[.03,.05],[.034,.072],[.0325,.072],[.028,.05],[0,.05]],40),new THREE.MeshStandardMaterial({color:'#c8693a',roughness:.28,metalness:.95,side:THREE.DoubleSide}),[-.02,-.88,T],G);mesh(cyl(.0305,.03,.004,28),std('#fbf8f0',.5),[-.02,-.88,T+.062],G);
    // a copper lamp over the counter
    const lamp=(x,y,z)=>{const L=new THREE.Group();L.position.set(x,y,z);R.add(L);mesh(lathe([[.02,.1],[.03,.095],[.07,.05],[.115,.0],[.112,-.002],[.066,.046],[.02,.09]],44),new THREE.MeshStandardMaterial({color:'#bf6236',roughness:.3,metalness:.9,side:THREE.DoubleSide}),null,L);mesh(new THREE.SphereGeometry(.034,20,14),new THREE.MeshBasicMaterial({color:C('#ffe2ad').multiplyScalar(2.6)}),[0,0,.012],L,{cast:false,get:false});mesh(cyl(.003,.003,1.2,8),std('#22262a',.6),[0,0,.7],L,{cast:false});};
    lamp(.02,-.55,1.70);hi.add(R.children[R.children.length-1]);
    // soft dark patches where things meet the floor and the worktop
    const blot=tex(128,128,(c,w)=>{const g=c.createRadialGradient(w/2,w/2,2,w/2,w/2,w/2);g.addColorStop(0,'rgba(0,0,0,.62)');g.addColorStop(.55,'rgba(0,0,0,.28)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,w,w);}),bm=new THREE.MeshBasicMaterial({map:blot,transparent:true,depthWrite:false});
    const dark=(x,y,z,a,b)=>mesh(new THREE.PlaneGeometry(a,b),bm,[x,y,z],G,{cast:false,get:false});dark(.075,-.055,.002,.26,.36);dark(-.075,-.055,.002,.26,.36);dark(-.325,-.70,.002,1.35,.86);dark(S[0],S[1],T+.001,.52,.52);dark(board[0],board[1],T+.0012,.34,.34);dark(tray[0],tray[1],T+.0012,.26,.26);
    return{G,R,hi,fire,Q,T,board,tray,hx,wood:wd};};
  // round flatbread with brown spots, and the finished wrap
  const bread=()=>tex(256,256,(c,w,h)=>{c.fillStyle='#ecd3a2';c.fillRect(0,0,w,h);for(let i=0;i<170;i++){const x=rnd()*w,y=rnd()*h,r=2+rnd()*9,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${rnd()<.35?'98,52,20':'186,126,64'},${.25+rnd()*.4})`);g.addColorStop(1,'rgba(190,130,70,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);}},[1,1]);
  const lavash=(t,H,at,er,ec)=>{const N=72,M=20,R=.112,b=[],uv=[],ix=[];for(let i=0;i<=N;i++){const s=-R*Math.cos(PI*i/N),w=Math.sqrt(Math.max(0,R*R-s*s));for(let j=0;j<=M;j++){const a=w*(2*j/M-1),x=a*er[0]+s*ec[0],y=a*er[1]+s*ec[1];b.push(at[0]+x,at[1]+y,at[2]+H(x,y));uv.push(x/R*.5+.5,y/R*.5+.5);if(i<N&&j<M){const k=i*(M+1)+j;ix.push(k,k+M+1,k+1,k+1,k+M+1,k+M+2);}}}
    const g=new THREE.BufferGeometry(),p=new THREE.BufferAttribute(new Float32Array(b),3).setUsage(THREE.DynamicDrawUsage);g.setAttribute('position',p);g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:t,roughness:.75,side:THREE.DoubleSide})),o=[0,0,0];m.frustumCulled=false;m.castShadow=m.receiveShadow=true;
    m.bend=f=>{for(let i=0;i<b.length;i+=3){f(b[i],b[i+1],b[i+2],o);p.array[i]=o[0];p.array[i+1]=o[1];p.array[i+2]=o[2];}p.needsUpdate=true;g.computeVertexNormals();};return m;};
  const wrap=(t,mm)=>{const G=new THREE.Group(),L=.15,pts=[];for(let i=0;i<=14;i++){const u=i/14;pts.push([.0205*(u<.08?Math.sqrt(u/.08)*.8+.2:1)*(1+.05*Math.sin(u*8)),-L/2+u*L]);}
    const g=lathe(pts,26).rotateY(PI/2);const m=mesh(g,new THREE.MeshStandardMaterial({map:t,roughness:.72,side:THREE.DoubleSide}),null,G);m.receiveShadow=true;
    mesh(lathe([[.0,-.079],[.0212,-.077],[.0222,-.04],[.0222,-.004],[.0215,-.003]],26).rotateY(PI/2),std('#e8e2d3',.6,0,{side:THREE.DoubleSide}),null,G);mesh(lathe([[.0223,-.03],[.0225,-.03],[.0225,-.018],[.0223,-.018]],26).rotateY(PI/2),std('#d8412f',.6,0,{side:THREE.DoubleSide}),null,G);
    const f=new THREE.SphereGeometry(.0188,18,10),p=f.attributes.position,c=[];for(let i=0;i<p.count;i++){const k=1+.22*(rnd()-.5);p.setXYZ(i,p.getX(i)*k*.62,p.getY(i)*k,p.getZ(i)*k);const e=rnd();e<.72?c.push(.26+.12*e,.1+.04*e,.04):e<.86?c.push(.62,.1,.05):c.push(.3,.42,.1);}f.setAttribute('color',new THREE.Float32BufferAttribute(c,3));f.computeVertexNormals();mesh(f,mm,[L/2-.004,0,0],G);return G;};

  const envMap=ren=>{const s=new THREE.Scene(),box=(x,y,z,p,c,k)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(x,y,z),new THREE.MeshBasicMaterial({color:C(c).multiplyScalar(k)}));m.position.set(...p);s.add(m);};
    s.add(new THREE.Mesh(new THREE.BoxGeometry(12,12,7).translate(0,0,1.8),new THREE.MeshBasicMaterial({color:C('#3a5a5c').multiplyScalar(.62),side:THREE.BackSide})));
    box(12,12,.1,[0,0,-1.6],'#7a6248',.6);box(3.6,2.2,.1,[1,-2,5],'#ffe9c8',9);box(.1,3.4,2.2,[5.6,-1,2],'#fff1dc',5);box(3,.1,1.8,[1.5,-5.7,2.2],'#fdf4e6',4.2);box(.1,1.4,2,[-5.6,-2.4,1.2],'#ff7a22',5);
    box(5.5,.1,1.5,[1.6,5.7,1.9],'#f3f6f4',3.6);box(2.4,.1,1.3,[-3.6,5.7,1.6],'#bfe3e4',2.4);box(.1,2.2,1.4,[-5.6,2.6,2.2],'#fff0da',2.6);
    const p=new THREE.PMREMGenerator(ren),t=p.fromScene(s,.035).texture;p.dispose();return t;};
  return{robot,ledSet,knife,pan,doner,leafMat,leafMesh,shop,bread,lavash,wrap,envMap,mesh,std,tex,V,C,rnd,lerp,cl};
});
