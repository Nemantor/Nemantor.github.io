// What the cook does: the meat on the spit, and where knife, pan, body and head go. No drawing here.
const Usta=(K=>{
  const D=Math.PI/180,{add,sub,dot,cross,norm,mul,rot,pt,dir}=K;
  const lerp=(a,b,u)=>a+(b-a)*u,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ez=u=>{u=cl(u);return u*u*u*(u*(u*6-15)+10);};
  // where it stands: found by searching for the stance with the most room at every joint
  const ST={phi:18.9*D,spit:[-.495,-.535],top:1.05,bot:.71,y0:.017,z0:.655,z1:.526,l0:1.2*D,l1:21.8*D,panDrop:.14,panLow:.605,panOut:.13};
  const n=[Math.cos(ST.phi),Math.sin(ST.phi),0];                  // from the spit to the cut, level
  const KNIFE={heel:.095,len:.52,wide:.045,edge:-.024},PAN={reach:.27,r:.124,flat:.088,floor:-.0066,rise:.019},bench=.5,board=[-.115,-.70],breadTop=.5165;
  const mountR=rot([1,0,0],158*D),mountL=rot([1,0,0],-97*D);
  const seedR=[-52.8,-46.7,-38.6,79.2,17.3,-20.1].map(v=>v*D),seedL=[-70,-12.6,71,81,114,-3.4].map(v=>v*D);
  // ---- the meat: a grid of radii round the spit, thinner wherever the blade has been
  const NT=168,NZ=132,Z0=.60,Z1=1.115;let seed=7;const rnd=()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296;
  const meat={NT,NZ,Z0,Z1,r:new Float32Array(NT*NZ),cook:new Float32Array(NT*NZ),fresh:new Float32Array(NT*NZ),turn:0,grams:0,dirty:[0,NT-1],
    zOf:j=>Z0+(Z1-Z0)*j/(NZ-1),
    profile(z){const u=(z-Z0)/(Z1-Z0);return(.107+.029*ez(u/.74))*(1-.16*ez((u-.86)/.14));},
    reset(){const lay=[...Array(140)].map(()=>rnd()),bump=[...Array(9)].map(()=>[rnd()*6.283,1+Math.floor(rnd()*5),rnd()*9,rnd()]);
      for(let j=0;j<NZ;j++){const z=this.zOf(j),L=(z-Z0)/.0052,i0=Math.floor(L),f=L-i0,la=lerp(lay[i0%140],lay[(i0+1)%140],f*f*(3-2*f));
        for(let i=0;i<NT;i++){const a=i/NT*6.28318;let b=0;for(const[p,k,q,w]of bump)b+=w*Math.sin(k*a+p+q*z*6);
          const jag=Math.sin(a*23+lay[i0%140]*40)*.5+Math.sin(a*41+lay[(i0+3)%140]*70)*.5;
          const k=j*NT+i;this.r[k]=this.profile(z)+(la-.5)*.0068+b*.00085+jag*.0011;this.cook[k]=.62+.3*la+.06*b;this.fresh[k]=0;}}
      this.grams=0;this.dirty=[0,NT-1];},
    // how far out the meat stands toward the cut, at each height
    reach(out){const c=this.at();for(let j=0;j<NZ;j++){let m=0;for(let d=-16;d<=16;d++){const i=(c+d+NT*2)%NT;m=Math.max(m,this.r[j*NT+i]*Math.cos(d*6.28318/NT));}out[j]=m;}
      for(let k=0;k<3;k++)for(let j=1,p=out[0];j<NZ-1;j++){const v=(p+2*out[j]+out[j+1])/4;p=out[j];out[j]=v;}return out;},
    at(){return Math.round((ST.phi-this.turn)/6.28318*NT)%NT;},
    // blade plane at distance d[j] from the axis, edge now at height h, tilted by slope: everything above it goes
    cut(d,h0,h1,slope){const c0=(ST.phi-this.turn)/6.28318*NT,c=Math.round(c0),da=6.28318/NT,dz=(Z1-Z0)/(NZ-1);let g=0,lo=9,hi=-9,ck=0,cn=0;
      const j0=Math.max(0,Math.floor((h1-.03-Z0)/dz)),j1=Math.min(NZ-1,Math.ceil((h0+.03-Z0)/dz));
      for(let j=j0;j<=j1;j++){const z=this.zOf(j);for(let k=-20;k<=20;k++){const a=(c+k-c0)*da,i=((c+k)%NT+NT)%NT,q=j*NT+i,R=this.r[q],e=h1+R*Math.sin(a)*slope;if(z<e||z>h0+.02)continue;
        const lim=d[j]/Math.cos(a);if(R>lim){const dv=(R*R-lim*lim)/2*da*dz;g+=dv*1.05e6;ck+=this.cook[q]*dv;cn+=dv;this.r[q]=lim;this.cook[q]=.1+.08*rnd();this.fresh[q]=1;lo=Math.min(lo,k);hi=Math.max(hi,k);}}}
      this.grams+=g;if(hi>=lo)this.dirty=[c+lo-1,c+hi+1];return{g,width:hi>=lo?(hi-lo+1)*da*d[Math.floor((j0+j1)/2)]:0,cook:cn?ck/cn:.5};},
    // the blade is flat and 45 mm tall, the meat behind it is round: whatever would stick out through the steel comes off too
    shave(W){const da=6.28318/NT,dz=(Z1-Z0)/(NZ-1),c=Math.round((ST.phi-this.turn)/da),z0=W[11]+W[6]*.3+W[8]*KNIFE.edge,j0=Math.max(0,Math.floor((z0-.05-Z0)/dz)),j1=Math.min(NZ-1,Math.ceil((z0+.11-Z0)/dz));let lo=99,hi=-99;
      for(let k=-30;k<=30;k++){const i=((c+k)%NT+NT)%NT,a=(c+k)*da+this.turn,ca=Math.cos(a),sa=Math.sin(a),g=W[1]*ca+W[4]*sa;if(g<.3)continue;for(let j=j0;j<=j1;j++){const q=j*NT+i,R=this.r[q],x=ST.spit[0]+R*ca-W[9],y=ST.spit[1]+R*sa-W[10],z=this.zOf(j)-W[11],u=W[0]*x+W[3]*y+W[6]*z;if(u<KNIFE.heel-.02||u>KNIFE.heel+KNIFE.len+.01)continue;
          const w=W[2]*x+W[5]*y+W[8]*z;if(w<KNIFE.edge||w>KNIFE.edge+KNIFE.wide+.003)continue;const v=W[1]*x+W[4]*y+W[7]*z,over=v+.0002;if(over<=0||over>.03)continue;const n=R-over/g;{const g=(R*R-n*n)/2*da*dz*1.05e6;this.grams+=g;this.extra=(this.extra||0)+g;}this.r[q]=n;this.cook[q]=Math.min(this.cook[q],.16);this.fresh[q]=1;lo=Math.min(lo,k);hi=Math.max(hi,k);}}
      return hi<lo?null:[c+lo-1,c+hi+1];},
    // the burner stands on the far side of the spit
    heat(dt){const a0=ST.phi+Math.PI-this.turn;for(let i=0;i<NT;i++){const f=Math.max(0,Math.cos(i/NT*6.28318-a0));const g=dt*(.0035+.05*f*f);for(let j=0;j<NZ;j++){const q=j*NT+i,c=this.cook[q];this.cook[q]=c+g*Math.max(.05,1.05-c);if(this.fresh[q]>0)this.fresh[q]=Math.max(0,this.fresh[q]-dt*.12);}}}};
  const reach=new Float32Array(NZ),plan=new Float32Array(NZ),goal=new Float32Array(NZ);   // plan: how far out the blade runs at each height
  const planAt=h=>{const f=cl((h-Z0)/(Z1-Z0))*(NZ-1),j=Math.min(NZ-2,Math.floor(f));return lerp(plan[j],plan[j+1],f-j);};
  // ---- the motion
  const S={q:{},R:seedR.slice(),L:seedL.slice(),u:0,off:.07,saw:0,t:0,phase:'up',p:0,pass:0,thick:.003,speed:1,busy:false,edge:null,cutting:false,panW:null,knifeW:null,look:[0,.3],lookAt:null,slip:0,worst:{err:0,room:9},w:0,tip:0,body:[ST.y0,ST.z0,ST.l0],portion:0,event:null,turnTo:0};
  // how far from the spit the pan must stay so that its rim clears every bump of the meat, seen from direction a at pan height z
  const clear=(z,a)=>{const j0=Math.max(0,Math.floor((z-.013-Z0)/(Z1-Z0)*(NZ-1))),j1=Math.min(NZ-1,Math.ceil((z+.019-Z0)/(Z1-Z0)*(NZ-1))),c=Math.round((a-meat.turn)/6.28318*NT),q=(PAN.r+.0022+.004)**2;let m=.1;
    for(let k=-26;k<=26;k++){const i=((c+k)%NT+NT)%NT,A=k*6.28318/NT,cs=Math.cos(A),sn=Math.sin(A);let r=0;for(let j=j0;j<=j1;j++)r=Math.max(r,meat.r[j*NT+i]);const y=r*sn;m=Math.max(m,r*cs+Math.sqrt(Math.max(0,q-y*y)));}return m;};
  const dump=[-.005,-.56,.715];
  const setPlan=()=>{meat.reach(reach);for(let j=0;j<NZ;j++)goal[j]=reach[j]-S.thick;};
  const thinnest=()=>{let m=9;for(let j=0;j<NZ;j++){const z=meat.zOf(j);if(z<ST.top&&z>ST.bot+.05){meat.r;m=Math.min(m,reach[j]);}}return m;};
  const step=(dt0)=>{const dt=dt0*S.speed;S.t+=dt;S.event=null;const T={cut:5.2,out:.35,up:1.65,in:.45};S.p+=dt;S.cutting=false;if(S.phase!=='cut'){const k=Math.min(1,dt*10);for(let j=0;j<NZ;j++)plan[j]+=(goal[j]-plan[j])*k;}
    // phases of one pass: in, cut, out, up. After every third pass the pan is emptied while the knife waits at the top.
    if(S.phase==='in'){S.off=lerp(.055,0,ez(S.p/T.in));S.u=0;if(S.p>=T.in){S.phase='cut';S.p=0;S.off=0;plan.set(goal);}}
    else if(S.phase==='cut'){const v=S.p/T.cut,h0=lerp(ST.top,ST.bot,S.u);S.u=cl(v);const h1=lerp(ST.top,ST.bot,S.u);S.cutting=true;const c=meat.cut(plan,h0,h1,S.slope||0);S.bite=c;if(S.p>=T.cut){S.phase='out';S.p=0;S.event='passEnd';S.pass++;S.portion++;}}
    else if(S.phase==='out'){S.off=lerp(0,.055,ez(S.p/T.out));if(S.p>=T.out){S.phase='up';S.p=0;S.uFrom=S.u;S.turnFrom=meat.turn;S.turnTo=meat.turn+S.stepAng;}}
    else if(S.phase==='up'){const v=S.p/T.up;S.off=.055;S.u=(S.uFrom??0)*(1-ez(v));meat.turn=lerp(S.turnFrom??meat.turn,S.turnTo,ez(S.p/(T.up*1.05)));
      if(S.p>=T.up*1.05){if(S.portion>=3){S.phase='empty';S.p=0;}else{setPlan();S.phase='in';S.p=0;}}}
    else if(S.phase==='empty'){S.u=0;S.off=.055;const a=S.p;S.w=ez(a/1.15)*(1-ez((a-2.5)/1.1));S.tip=ez((a-1.15)/.55)*(1-ez((a-2.2)/.5));if(a>1.35&&!S.poured){S.poured=true;S.event='pour';}if(a>3.7){S.w=S.tip=0;S.poured=false;S.portion=0;setPlan();S.phase='in';S.p=0;S.event='ready';}}
    meat.heat(dt);
    // knife: long strokes along the blade while it sinks. Between cuts the hand slides forward, or the elbow would run out of bend
    const sawing=S.phase==='cut'?ez(S.p/.5)*(1-ez((S.p-T.cut+.45)/.45)):0;if(S.phase==='in')S.saw=-Math.PI/2;S.saw+=dt*2*Math.PI*.95*sawing;
    S.go=sawing;const s=lerp(.13,.25+.125*Math.sin(S.saw),sawing);S.along=s;
    const h=lerp(ST.top,ST.bot,S.u),d=planAt(h)+S.off,C=[ST.spit[0]+n[0]*d,ST.spit[1]+n[1]*d,h+(S.phase==='up'||S.phase==='empty'?.0:0)];S.C=C;S.h=h;
    // body sinks and leans with the knife, a little late
    const k=1-Math.exp(-dt*(S.phase==="up"?16:5)),B=[ST.y0+.02*S.u,lerp(ST.z0,ST.z1,S.u),lerp(ST.l0,ST.l1,S.u)];S.body=S.body.map((v,i)=>v+(B[i]-v)*k);
    const base=K.base(...S.body),chest=mul(base,[1,0,0,0,1,0,0,0,1,0,.086,.757]);S.base=base;
    const toolR=mul(mountR,[1,0,0,0,1,0,0,0,1,KNIFE.heel+s,0,KNIFE.edge]);
    // the blade lies on the meat, so it leans with the spit's taper
    let ln=-1;{const p0=planAt(h);for(let z=.014;z<.047;z+=.004)ln=Math.max(ln,(planAt(Math.min(Z1,h+z))-p0)/z);}ln=cl(ln,-.25,.4)*(S.phase==='cut'||S.phase==='in'?1:.6);S.lean=(S.lean??ln)+(ln-(S.lean??ln))*Math.min(1,dt*9);const yn=norm([n[0],n[1],-S.lean]);
    let r=K.ik('r_',chest,S.R,toolR,{p:C,y:yn,wy:.25,z:norm([n[0]*S.lean,n[1]*S.lean,1]),wz:.02,margin:.03},9,3e-4);S.R=r.q;S.worst.err=Math.max(S.worst.err,r.err);S.worst.room=Math.min(S.worst.room,r.room);S.errR=r.err;S.slope=r.W[8]?r.W[6]/Math.hypot(r.W[0],r.W[3]):0;
    S.knifeW=mul(r.W,[1,0,0,0,1,0,0,0,1,-(KNIFE.heel+s),0,-KNIFE.edge]);
    S.shaved=S.phase==='up'||S.phase==='empty'?null:meat.shave(S.knifeW);if(S.shaved&&S.cutting)S.shaved=[Math.min(S.shaved[0],meat.dirty[0]),Math.max(S.shaved[1],meat.dirty[1])];if(S.shaved)meat.dirty=S.shaved;
    // pan: follows under the edge, or goes to the table and tips
    const pz=Math.max(ST.panLow,h-ST.panDrop),pr=clear(pz,ST.phi),c0=[ST.spit[0]+n[0]*pr,ST.spit[1]+n[1]*pr,Math.max(ST.panLow,h-ST.panDrop)],w=S.w;
    const P0=[0,1,2].map(i=>lerp(c0[i],dump[i],w));P0[2]+=.05*Math.sin(Math.PI*w);S.panP=S.panP?S.panP.map((v,i)=>v+(P0[i]-v)*(1-Math.exp(-dt*14))):P0;
    {const x=S.panP[0]-ST.spit[0],y=S.panP[1]-ST.spit[1],d=Math.hypot(x,y),r=d<.33?clear(S.panP[2],Math.atan2(y,x)):0;if(d<r){S.panP[0]+=x*(r/d-1);S.panP[1]+=y*(r/d-1);}}
    const yw=S.panW?norm([S.panW[1],S.panW[4],0]):[-.8,-.5,0],tp=S.tip*62*D,up=[yw[0]*Math.sin(tp),yw[1]*Math.sin(tp),Math.cos(tp)];
    const toolL=mul(mountL,[1,0,0,0,1,0,0,0,1,0,PAN.reach,.02]);r=K.ik('l_',chest,S.L,toolL,{p:S.panP,z:up,wz:.25,margin:.03},9,3e-4);S.L=r.q;S.panW=r.W;S.errL=r.err;S.tiltL=r.az;S.roomL=r.room;
    // head looks at the cut, and at the pan when it pours
    const hd=pt(chest,[0,.008-.086,1.113-.757]),aim=S.phase==='empty'&&S.p>2.35&&S.viewer?S.viewer:S.w>.35?dump:add(C,[0,0,.02]),v=dir([base[0],base[3],base[6],base[1],base[4],base[7],base[2],base[5],base[8],0,0,0],sub(aim,hd));
    const pan=Math.atan2(v[0],-v[1]),til=-Math.atan2(v[2],Math.hypot(v[0],v[1]));S.look=[S.look[0]+(pan-S.look[0])*Math.min(1,dt*3.5),S.look[1]+(cl(til,-.45,.6)-S.look[1])*Math.min(1,dt*3.5)];
    const q=S.q,g=K.legs(...S.body,-.011),nm=['shoulder','arm_top','arm','forearm','palm'];
    for(const a of['l_','r_']){for(const j in g)q[a+j]=g[j];const A=a==='l_'?S.L:S.R;nm.forEach((m,i)=>q[a+m]=A[i]);q[a+'finger_a']=A[5];q[a+'finger_b']=-A[5];q[a+'hip']=q[a+'thigh']=q[a+'wheel']=0;}
    q.neck=S.look[0];q.head=S.look[1];return S;};
  // torque each joint of the cutting arm holds: weight of everything beyond it, the knife and the push of the cut
  const loads=()=>{const names=K.ARM('r_'),L=K.L,g=9.81,out=[];const parts=[...names,'r_finger_a','r_finger_b'].map(m=>[pt(L[m].W,L[m].com),L[m].kg]);const kn=pt(S.knifeW,[.2,0,0]);
    const F=S.cutting?add([dir(S.knifeW,[1,0,0])[0]*-14*Math.sign(Math.cos(S.saw)),dir(S.knifeW,[1,0,0])[1]*-14*Math.sign(Math.cos(S.saw)),9],n,6):[0,0,0];
    names.concat('grip').forEach((m,i)=>{const W=m==='grip'?L.r_finger_a.W:L[m].W,o=[W[9],W[10],W[11]],ax=m==='grip'?dir(W,[1,0,0]):dir(W,L[m].axis);let t=[0,0,0];
      parts.forEach(([c,kg],j)=>{if(j>=(m==='grip'?5:i))t=add(t,cross(sub(c,o),[0,0,-kg*g]));});t=add(t,cross(sub(kn,o),[0,0,-.42*g]));if(S.cutting)t=add(t,cross(sub(S.C,o),F));out.push(Math.abs(dot(t,ax)));});return out;};
  S.stepAng=19*D;meat.reset();setPlan();plan.set(goal);S.turnTo=0;S.phase='in';
  return{S,ST,n,KNIFE,PAN,bench,board,breadTop,meat,step,loads,planAt,setPlan,thinnest,dump,D,fresh(){meat.reset();setPlan();if(S.phase==='cut'||S.phase==='in'){S.phase='out';S.p=0;}}};
});
if(typeof module!=='undefined')module.exports=Usta;
