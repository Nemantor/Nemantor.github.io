// Loads the robot, runs the cook, moves the cut leaves about and handles the controls.
{
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const say=t=>{$('wtxt').textContent=t;};
const boot=async saved=>{
  if(!window.THREE)return say('The 3D library did not load. Check the connection and reload.');
  let rec;try{const r=await fetch('robot.json');if(!r.ok)throw 0;const rd=r.body?.getReader();if(!rd)rec=await r.json();else{const parts=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);n+=value.length;say(`Bringing in the robot: ${(n/1e6).toFixed(1)} of 2.4 MB`);$('bar').style.setProperty('--p',Math.min(97,n/2.4e4)+'%');}
    rec=JSON.parse(await new Blob(parts).text());}}catch(e){return say('The robot did not load. Reload to try again.');}
  await new Promise(r=>setTimeout(r,20));
  const T3=THREE,A=Shop(THREE),{V,C,mesh,rnd,lerp,cl}=A,PI=Math.PI;
  let ren;try{ren=new T3.WebGLRenderer({canvas:$('stage'),antialias:true,powerPreference:'high-performance'});}catch(e){return say('This view needs WebGL, which is switched off here.');}
  ren.toneMapping=T3.ACESFilmicToneMapping;ren.toneMappingExposure=.98;ren.shadowMap.enabled=true;ren.shadowMap.type=T3.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;
  const AZ=61*PI/180,sc=new T3.Scene();sc.background=C('#0b3a40');sc.environment=A.envMap(ren);
  Kin.load(rec.filter(r=>r.link));const U=Usta(Kin),{S,meat,ST,n}=U;
  // the scene
  const led=A.ledSet(),bot=A.robot(rec,led);sc.add(bot.root);const shop=A.shop(U,AZ);sc.add(shop.G);
  const dn=A.doner(U);dn.G.position.set(ST.spit[0],ST.spit[1],0);sc.add(dn.G);
  const put=(o,w)=>{o.matrix.set(w[0],w[1],w[2],w[9],w[3],w[4],w[5],w[10],w[6],w[7],w[8],w[11],0,0,0,1);o.matrixWorldNeedsUpdate=true;},lv=Leaves(Kin,U),kn=A.knife(U.KNIFE),pn=A.pan(U.PAN,lv);for(const o of[kn,pn]){o.matrixAutoUpdate=false;sc.add(o);}
  // light: warm lamp overhead, the fire, a little of the robot's own colour
  const key=new T3.DirectionalLight('#ffe3bd',2.0);key.position.set(1.1,-1.9,2.9);key.target.position.set(-.25,-.3,.6);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-1.15,right:1.15,top:1.15,bottom:-1.15,near:.8,far:5.2});key.shadow.bias=-.0004;key.shadow.normalBias=.012;key.shadow.radius=5;sc.add(key,key.target);
  sc.add(new T3.HemisphereLight('#ffeed6','#27504f',.32));
  const fx=ST.spit[0]-n[0]*.165,fy=ST.spit[1]-n[1]*.165,fires=[.76,1.0].map(z=>{const l=new T3.PointLight('#ff7a2a',.5,1.7,1.7);l.position.set(fx,fy,z);sc.add(l);return l;});
  const own=new T3.PointLight('#19d3ff',.35,1.1,2);own.position.set(-.02,-.42,1.12);sc.add(own);
  const wash=new T3.PointLight('#ffd9a0',1.5,3.2,2);wash.position.set(.25,.35,1.75);sc.add(wash);
  // slices: the simulated grids drawn as one mesh in the room and one that rides in the pan
  const mm=A.leafMat(),room=A.leafMesh(lv,mm,sc),ride=A.leafMesh(lv,mm,pn),board=shop.board,top=U.breadTop,bent=new Float64Array(lv.NR*lv.NC*3);let breadS=1,roll=-1,want=false,wraps=0,shown=[];
  const slices=()=>{for(const L of lv.all){const was=L.seen||0,k=!L.st?0:L.st===3?2:1;if(was&&was!==k)(was===2?ride:room).hide(L.id);
      if(k===2){if(L.fresh||was!==2)ride.set(L.id,L,L.a);}
      else if(k&&(L.st<3||L.st===6||L.fresh||was!==1||(L.st===4&&roll>=0))){let src=L.x;const n=L.nr*lv.NC*3;if(L.st===4&&roll>=0){const o=[0,0,0];for(let i=0;i<n;i+=3){bend(L.x[i],L.x[i+1],L.x[i+2],o);bent[i]=o[0];bent[i+1]=o[1];bent[i+2]=o[2];}src=bent;}
        else if(L.st===6){const c=[0,0,0],f=Math.max(.02,L.fade);for(let i=0;i<n;i++)c[i%3]+=L.x[i]*3/n;for(let i=0;i<n;i++)bent[i]=c[i%3]+(L.x[i]-c[i%3])*f;src=bent;}room.set(L.id,L,src);}
      L.fresh=false;L.seen=k;}};
  // bread, wraps
  // Rolling up: the sides fold in, then the bread rolls toward the viewer. Bread and slices go through the same bend, so the filling stays inside.
  const er=[Math.cos(AZ),Math.sin(AZ)],ec=[Math.sin(AZ),-Math.cos(AZ)],RB=.112,FR=.0075,FA=.066,TK=.0058,R0=.0025,ease=u=>{u=cl(u);return u*u*(3-2*u);};
  const bend=(x,y,z,o)=>{const dx=x-board[0],dy=y-board[1];let a=dx*er[0]+dy*er[1],s=dx*ec[0]+dy*ec[1],h=z-top;
    const th=3.05*ease(roll/.45),e=Math.abs(a)-FA;if(e>0&&th>0){const g=Math.sign(a),hh=Math.min(h,FR*.85),q=Math.min(e/FR,th),ex=Math.max(0,e-FR*th);a=g*(FA+(FR-hh)*Math.sin(q)+ex*Math.cos(q));h=FR-(FR-hh)*Math.cos(q)+ex*Math.sin(q);}
    const go=ease((roll-.35)/.85),La=2*RB*go,sf=La-RB;if(La>0&&s<sf){const Ro=Math.sqrt(R0*R0+La*TK/PI),ro=Math.sqrt(R0*R0+Math.max(0,La-sf+s)*TK/PI),q=2*PI/TK*(Ro-ro),r=Math.max(ro*.1,ro-h);s=sf-r*Math.sin(q);h=Ro-r*Math.cos(q);}
    s-=.024*go;o[0]=board[0]+a*er[0]+s*ec[0];o[1]=board[1]+a*er[1]+s*ec[1];o[2]=top+h;};
  const bt=A.bread(),lav=A.lavash(bt,lv.breadH,[board[0],board[1],top],er,ec);sc.add(lav);const tr=shop.tray,slot=c=>{const row=c<4?0:c<7?1:c<9?2:3,k=c-[0,4,7,9][row],m=[4,3,2,1][row];const f=(k-(m-1)/2)*.0435;return V(tr[0]+f*Math.sin(AZ),tr[1]-f*Math.cos(AZ),shop.T+.0265+row*.037);};
  const fly=[];const addWrap=made=>{const w=A.wrap(bt,mm);w.rotation.z=AZ;w.position.set(board[0]+.088*ec[0],board[1]+.088*ec[1],top+.0205);sc.add(w);if(shown.length>9){for(const o of shown)fly.push({o,t:0,from:o.position.clone(),to:o.position.clone().add(V(.75,-.55,.1)),gone:true});shown=[];}   // a full tray goes out
    fly.push({o:w,t:-.05,from:w.position.clone(),to:slot(shown.length)});shown.push(w);if(made)wraps++;};
  const flat=(x,y,z,o)=>{const u=cl(breadS),e=Math.max(.001,1-(1-u)**3);o[0]=board[0]+(x-board[0])*e;o[1]=board[1]+(y-board[1])*e;o[2]=top+(z-top)*e;};
  const bake=dt=>{if(want&&roll<0&&breadS>=1&&!lv.busy()){want=false;if(lv.all.some(l=>l.st===4))roll=0;}
    if(roll>=0){roll+=dt;if(roll>1.25){roll=-1;lv.eat();addWrap(true);breadS=-.25;lav.bend(flat);}else lav.bend(bend);}else if(breadS<1){breadS=Math.min(1,breadS+dt*1.6);lav.bend(flat);}
    for(const f of[...fly]){f.t+=dt*1.25;const u=cl(f.t),e=u*u*(3-2*u);f.o.position.lerpVectors(f.from,f.to,e);f.o.position.z+=Math.sin(PI*u)*(f.gone?.2:.11);if(f.gone)f.o.scale.setScalar(1-.98*cl(u*1.6-.6));if(f.t>=1){fly.splice(fly.indexOf(f),1);if(f.gone){sc.remove(f.o);f.o.traverse(m=>m.geometry?.dispose());}}}};
  // steam
  const puffT=A.tex(64,64,(c,w)=>{const g=c.createRadialGradient(w/2,w/2,1,w/2,w/2,w/2);g.addColorStop(0,'rgba(255,248,236,.5)');g.addColorStop(1,'rgba(255,248,236,0)');c.fillStyle=g;c.fillRect(0,0,w,w);}),puffs=[...Array(9)].map((_,i)=>{const s=new T3.Sprite(new T3.SpriteMaterial({map:puffT,transparent:true,depthWrite:false,opacity:0,blending:T3.AdditiveBlending}));sc.add(s);return{s,t:i/9*4,a:rnd()*6};});
  const steam=dt=>{for(const p of puffs){p.t+=dt;if(p.t>4){p.t=0;p.a=rnd()*6.28;}const u=p.t/4;p.s.position.set(ST.spit[0]+Math.cos(p.a)*.09+.03*Math.sin(p.t*1.7+p.a),ST.spit[1]+Math.sin(p.a)*.09,1.0+u*.6);p.s.scale.setScalar(.1+u*.24);p.s.material.opacity=.1*Math.sin(PI*u);}};
  // ---- camera: fits robot and grill into the free part of the screen, then the viewer may turn it
  const cam=new T3.PerspectiveCamera(27,1,.1,14),view={az:AZ,el:.155,zoom:1,az0:AZ,el0:.155,z0:1,x:0,y:0},KEY=[[0,.12,1.335],[.16,.12,0],[-.16,.12,0],[.2,-.2,0],[.24,.02,1.0],[.13,.27,.6],[-.13,.27,.6],[-.86,-.62,1.24],[-.78,-.72,1.24],[-.85,-.98,.0],[.2,-.98,0],[.2,-.98,.5]];let W=1,H=1,free={t:80,b:120};
  const aim=()=>{const dirv=(az,el)=>V(Math.sin(az)*Math.cos(el),-Math.cos(az)*Math.cos(el),Math.sin(el)),f=dirv(AZ,.155),r=V(Math.cos(AZ),Math.sin(AZ),0),up=V().crossVectors(f,r);const fh=Math.max(140,H-free.t-free.b),ty=Math.tan(cam.fov*PI/360),tx=ty*W/H,ky=fh/H*.985,kx=Math.min(1,(W-20)/W);
    let lo=[9,9],hi=[-9,-9];for(const k of KEY){const p=V(...k),a=p.dot(r),b=p.dot(up);lo=[Math.min(lo[0],a),Math.min(lo[1],b)];hi=[Math.max(hi[0],a),Math.max(hi[1],b)];}
    let ca=(lo[0]+hi[0])/2,cb=(lo[1]+hi[1])/2,D=0;const T=V().addScaledVector(r,ca).addScaledVector(up,cb);for(const k of KEY){const p=V(...k).sub(T),d=p.dot(f);D=Math.max(D,Math.abs(p.dot(r))/(tx*kx)+d,Math.abs(p.dot(up))/(ty*ky)+d);}
    const d=D/view.zoom;const g=dirv(view.az,view.el);const tgt=T.clone();if(view.zoom>1){const to=V(S.C[0]*.8,S.C[1]*.8,.93);tgt.lerp(to,cl((view.zoom-1)/1.2));}
    cam.position.copy(tgt).addScaledVector(g,d);cam.up.set(0,0,1);cam.lookAt(tgt);cam.aspect=W/H;cam.setViewOffset(W,H,0,Math.round((free.b-free.t)/2),W,H);cam.updateProjectionMatrix();};
  let dprMax=Math.min(devicePixelRatio||1,2),dpr=dprMax;const size=()=>{W=innerWidth;H=innerHeight;ren.setPixelRatio(dpr);ren.setSize(W,H,false);free.t=document.querySelector('header').offsetHeight+6;free.b=$('bar2').offsetHeight+10;$('hint').style.bottom=free.b+'px';shop.hi.position.z=W>H?.42:0;if(W>H)free.t=16;aim();
    // where the tiles would end up behind the title, they move up out of the picture, and the lamplight on the wall there dims
    wash.intensity=1.5;if(W<=H){shop.hi.updateWorldMatrix(true,false);const y=z=>(1-shop.hi.localToWorld(V(0,0,z)).project(cam).y)/2*H,a=y(1.625),b=y(1.345);if(a<free.t){shop.hi.position.z=cl(.28*b/(b-a)+.02,0,1.7);wash.intensity=.5;}}};
  const st=$('stage'),pt=new Map();let touched=false,pinch=0;
  st.addEventListener('pointerdown',e=>{pt.set(e.pointerId,[e.clientX,e.clientY]);st.setPointerCapture(e.pointerId);touched=true;pinch=0;$('hint').hidden=true;});
  st.addEventListener('pointermove',e=>{const o=pt.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size===1){view.az0=cl(view.az0-dx*.006,AZ-1.25,AZ+1.2);view.el0=cl(view.el0+dy*.005,.02,1.05);}else{const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)view.z0=cl(view.z0*d/pinch,.75,3.6);pinch=d;}});
  for(const k of['pointerup','pointercancel'])st.addEventListener(k,e=>{pt.delete(e.pointerId);pinch=0;});
  st.addEventListener('wheel',e=>{e.preventDefault();touched=true;view.z0=cl(view.z0*Math.exp(-e.deltaY*.0012),.75,3.6);},{passive:false});st.addEventListener('dblclick',()=>{view.az0=AZ;view.el0=.155;view.z0=1;});
  // ---- controls
  const set={th:3,sp:1,led:0,...(saved||{})},COL=[['Rainbow',null],['Turquoise','#19d3ff'],['Pomegranate','#ff2f62'],['Pepper green','#6dff3c'],['Saffron','#ffa21f']];
  $('led').innerHTML=COL.map(([t,c],i)=>`<button id="led${i}" title="${t}" aria-label="${t} light" aria-pressed="false" style="--c:${c||'conic-gradient(#ff3b3b,#ffd23b,#4dff5a,#2bd9ff,#6a5bff,#ff3bd0,#ff3b3b)'}"><i></i></button>`).join('');
  const pick=i=>{set.led=i;COL.forEach((_,k)=>$('led'+k).setAttribute('aria-pressed',k===i));led.u.uRain.value=COL[i][1]?0:1;if(COL[i][1])led.u.uCol.value.set(COL[i][1]);};COL.forEach((_,i)=>$('led'+i).onclick=()=>pick(i));
  const th=()=>{set.th=+$('th').value;S.thick=set.th/1000;$('tho').textContent=set.th+' mm';},sp=()=>{set.sp=+$('sp').value;S.speed=set.sp;$('spo').textContent=set.sp+'×';};$('th').value=set.th;$('sp').value=set.sp;$('th').oninput=th;$('sp').oninput=sp;th();sp();pick(set.led);
  let run=!calm;const play=()=>{$('play').textContent=run?'Pause':'Play';};$('play').onclick=()=>{run=!run;play();};play();
  let sum=0,land=1;const fresh=()=>{land=0;sum+=meat.grams;U.fresh();dn.up(0,meat.NT-1);dn.cooks();};$('fresh').onclick=fresh;
  $('lb').onclick=()=>{const o=$('load').hidden;$('load').hidden=!o;$('lb').setAttribute('aria-pressed',o);};
  const JN=[['Shoulder pitch',63],['Shoulder roll',63],['Arm turn',63],['Elbow',63],['Wrist turn',28],['Grip pitch',56]];$('load').insertAdjacentHTML('beforeend',JN.map(([t],i)=>`<div><span>${t}</span><span id="j${i}"></span><s id="b${i}"></s></div>`).join(''));const jl=JN.map(()=>0);
  // ---- sound: sizzling fat and the blade, made from noise
  let au=null;const sound=on=>{if(on&&!au){const c=new(window.AudioContext||webkitAudioContext)(),len=c.sampleRate*3,b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;const cr=c.createBuffer(1,len,c.sampleRate),e=cr.getChannelData(0);let k=0;for(let i=0;i<len;i++){if(Math.random()<.0011)k=.25+Math.random();k*=.988;e[i]=(Math.random()*2-1)*k;}
      const src=(buf,f,q,g)=>{const s=c.createBufferSource();s.buffer=buf;s.loop=true;const fl=c.createBiquadFilter();fl.type='bandpass';fl.frequency.value=f;fl.Q.value=q;const v=c.createGain();v.gain.value=g;s.connect(fl).connect(v).connect(m);s.start();return[v,fl];};const m=c.createGain();m.gain.value=0;m.connect(c.destination);src(b,6200,.5,.028);src(cr,5200,.6,.2);const[kg,kf]=src(b,3400,1.1,0);au={c,m,kg,kf};}
    if(au){au.c.resume?.();au.m.gain.setTargetAtTime(on?1:0,au.c.currentTime,.12);au.on=on;}$('snd').setAttribute('aria-pressed',on);};$('snd').onclick=()=>sound(!au?.on);
  // ---- frame
  let last=0,t=0,frame=0,slow=0,busy=false,cookN=0;const kgT=g=>g<1000?Math.round(g)+' g':(g/1000).toFixed(2)+' kg';
  const tick=dt=>{const d=dt*S.speed;U.step(dt);
    if(S.event==='pour')lv.pour();
    if(S.event==='passEnd'&&U.thinnest()<.084)fresh();
    if(S.cutting||S.shaved)dn.up(meat.dirty[0],meat.dirty[1]);dn.G.rotation.z=meat.turn;if((cookN++&3)===0)dn.cooks();
    put(kn,S.knifeW);put(pn,S.panW);lv.step(d);if(S.event==='ready'){lv.landed();want=true;}bake(d);steam(d);};
  const draw=dt=>{if(run||!calm)t+=dt;Kin.pose(S.base,S.q);bot.place(Kin.L);slices();led.u.uT.value=t;led.u.uBeat.value+=((S.cutting?Math.abs(Math.cos(S.saw)):0)-led.u.uBeat.value)*Math.min(1,dt*6);own.color.copy(led.at(1.05,0));
    const fl=1+.05*Math.sin(t*9.1)+.04*Math.sin(t*23.7);fires.forEach((l,i)=>l.intensity=.5*fl*(1+.05*Math.sin(t*13+i*2)));shop.fire.color.setScalar(1.75*fl);
    const drift=touched||calm?0:.055*Math.sin(t*.23);view.az+=(view.az0+drift-view.az)*Math.min(1,dt*8);view.el+=(view.el0-view.el)*Math.min(1,dt*8);view.zoom+=(view.z0-view.zoom)*Math.min(1,dt*8);aim();S.viewer=[cam.position.x,cam.position.y,cam.position.z];if(frame%2===0)ren.shadowMap.needsUpdate=true;if(land<1){land=Math.min(1,land+dt*1.9);const e=1-(1-land)**3;dn.G.position.z=.32*(1-e);}ren.render(sc,cam);
    if(frame%6===0){$('kg').textContent=kgT(sum+meat.grams);$('wr').textContent=wraps;if(!$('load').hidden){const l=U.loads();l.forEach((v,i)=>{jl[i]+=(v-jl[i])*.35;$('j'+i).textContent=`${jl[i].toFixed(0)} / ${JN[i][1]} Nm`;$('b'+i).style.setProperty('--v',Math.min(100,jl[i]/JN[i][1]*100)+'%');});}
      if(au?.on){const c=au.c.currentTime,v=S.cutting?Math.abs(S.go*Math.cos(S.saw)):0;au.kg.gain.setTargetAtTime(run?v*.085:0,c,.03);au.kf.frequency.setTargetAtTime(2600+1700*v,c,.04);}}frame++;};
  const loop=now=>{requestAnimationFrame(loop);if(document.hidden)return;const raw=(now-last)/1000||0;last=now;const dt=Math.min(.05,raw);if(run){const k=dt*S.speed>.025?2:1;for(let i=0;i<k;i++)tick(dt/k);}draw(dt);
    // slow device: draw fewer pixels
    if(raw<.5&&frame>40){slow=slow*.95+raw*.05;if(slow>.03&&dpr>1&&frame%50===0){dpr=Math.max(1,dpr-.35);size();}}};
  // start mid-cut, with a few leaves in the pan and wraps on the tray
  U.step(0);for(let i=0;i<4;i++)addWrap();for(const f of fly.splice(0))f.o.position.copy(f.to);
  S.speed=1;for(let i=0;i<480;i++)tick(.02);meat.grams=0;S.speed=set.sp;
  dn.up(0,meat.NT-1);dn.cooks();$('tally').hidden=$('deck').hidden=false;$('wait').remove();$('hint').hidden=false;setTimeout(()=>{$('hint').hidden=true;},9000);size();addEventListener('resize',size);new ResizeObserver(size).observe($('deck'));document.fonts?.ready.then(size);
  window.claude?.hot?.snapshot?.(()=>({th:set.th,sp:set.sp,led:set.led}));
  if(/shot/.test(location.search)){window.usta={S,U,tick,draw,view,cam,ren,size,meat,lv,dn,get roll(){return roll;}};draw(0);return;}
  requestAnimationFrame(n=>{last=n;loop(n);});};
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);
}
