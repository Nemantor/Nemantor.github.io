// Cut slices as thin limp leaves: small grids of points held together by lengths, stepped 240 times a second.
// They touch the blade, the meat, the pan, the bread and whatever already lies there. No drawing here.
const Leaves=(K,U)=>{
  const{S,meat,ST,n,KNIFE,PAN}=U,NR=11,NC=4,N=NR*NC,MAX=44,DS=.0125,H0=1/240,PI2=Math.PI*2;
  const tv=[Math.sin(ST.phi),-Math.cos(ST.phi)],cl=(v,a,b)=>v<a?a:v>b?b:v;let seed=5;const rnd=()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296;
  // the pan inside: flat to `flat`, then a flared rim up to r
  const R=PAN.r,FL=PAN.flat,F0=PAN.floor,RISE=PAN.rise,LIP=F0+RISE,rise=r=>r<=FL?0:RISE*Math.pow((r-FL)/(R-FL),1.35);
  // what lies in the pan and on the bread, as heights over a grid
  const G=30,field=half=>({half,h:new Float32Array(G*G),at(x,y){const a=(x/half+1)*.5*G-.5,b=(y/half+1)*.5*G-.5,i=cl(Math.floor(a),0,G-2),j=cl(Math.floor(b),0,G-2),u=cl(a-i,0,1),v=cl(b-j,0,1),h=this.h;return(h[j*G+i]*(1-u)+h[j*G+i+1]*u)*(1-v)+(h[j*G+G+i]*(1-u)+h[j*G+G+i+1]*u)*v;},
    put(x,y,z){const i=Math.floor((x/half+1)*.5*G),j=Math.floor((y/half+1)*.5*G);if(i>=0&&j>=0&&i<G&&j<G&&z>this.h[j*G+i])this.h[j*G+i]=z;},clear(){this.h.fill(0);}});
  const inPan=field(R),onBread=field(.135),BOARD=U.board,TOP=U.breadTop;
  // bowls, cup and the tray with its wraps
  const THINGS=[[.12,-.60,.044,.040],[.155,-.505,.044,.040],[-.02,-.88,.034,.072],[.085,-.80,.103,.0145]];
  // height of whatever is under a point outside the pan
  const RB=.112,breadH=(x,y)=>{const d=Math.hypot(x,y)/RB,a=Math.atan2(y,x);return .0002+.0016*Math.sin(a*5+d*RB*40)*d+.0022*d**6;};
  const cp=Math.cos(ST.phi+Math.PI),sp=Math.sin(ST.phi+Math.PI),ramp=(z,d,k)=>z-d*k;
  const under=(x,y)=>{const bx=x-BOARD[0],by=y-BOARD[1],b=Math.hypot(bx,by);if(b<RB)return TOP+breadH(bx,by)+onBread.at(bx,by);if(b<.142)return Math.max(U.bench+.014,ramp(TOP+.0042,b-RB,.45));
    let z=.0005;if(x>-.855&&x<.205&&y>-.98&&y<-.42)z=U.bench;if(b<.16)z=Math.max(z,ramp(U.bench+.014,b-.142,1));
    const sx=x-ST.spit[0],sy=y-ST.spit[1],s=Math.hypot(sx,sy);if(s<.225){z=Math.max(z,s<.172?.566:s<.19?.394+s:s<.196?.584:ramp(.584,s-.196,1));if(Math.abs(sx*cp+sy*sp)<.156&&Math.abs(sy*cp-sx*sp)<.151)z=Math.max(z,.561);}
    for(const[tx,ty,r,h]of THINGS){const d=Math.hypot(x-tx,y-ty);if(d<r+.02)z=Math.max(z,U.bench+(d<r?h:ramp(h,d-r,1.2)));}return z;};
  const all=[...Array(MAX)].map((_,id)=>({id,st:0,nr:0,x:new Float64Array(N*3),p:new Float64Array(N*3),v:new Float64Array(N*3),a:new Float64Array(N*3),k:new Float64Array(N*3),w:new Float64Array(NR),tone:.5,half:.0015,gap:.0023,lift:0,calm:0,age:0,slick:false,uv:0}));
  let hang=null,hRow=0,maxL=.1,len=0,W0=null,K0=null,C0=null,h0=0,sl0=0;const stat={pan:0,bread:0,miss:0,torn:0,lost:0};
  const take=()=>{let o=all.find(l=>!l.st);if(!o){o=all.filter(l=>l.st===5).sort((a,b)=>b.age-a.age)[0]||all.filter(l=>l.st===3).sort((a,b)=>b.age-a.age)[0];}return o;};
  const loc=(W,x,i,o,j)=>{const a=x[i]-W[9],b=x[i+1]-W[10],c=x[i+2]-W[11];o[j]=W[0]*a+W[3]*b+W[6]*c;o[j+1]=W[1]*a+W[4]*b+W[7]*c;o[j+2]=W[2]*a+W[5]*b+W[8]*c;};
  const glob=(W,q,j,x,i)=>{const a=q[j],b=q[j+1],c=q[j+2];x[i]=W[0]*a+W[1]*b+W[2]*c+W[9];x[i+1]=W[3]*a+W[4]*b+W[5]*c+W[10];x[i+2]=W[6]*a+W[7]*b+W[8]*c+W[11];};
  const pull=(x,a,b,wa,wb,L,k)=>{const dx=x[b]-x[a],dy=x[b+1]-x[a+1],dz=x[b+2]-x[a+2],d=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-9,w=wa+wb;if(!w)return;const f=k*(d-L)/d/w;x[a]+=wa*f*dx;x[a+1]+=wa*f*dy;x[a+2]+=wa*f*dz;x[b]-=wb*f*dx;x[b+1]-=wb*f*dy;x[b+2]-=wb*f*dz;};
  const edge=(L,r,C,h,slope,Wk)=>{for(let c=0;c<NC;c++){const u=(c/(NC-1)-.5)*L.w[r],i=(r*NC+c)*3;L.x[i]=C[0]+tv[0]*u+n[0]*(L.half+.0006);L.x[i+1]=C[1]+tv[1]*u+n[1]*(L.half+.0006);L.x[i+2]=h+slope*u;}};
  const q=new Float64Array(3);
  const sub=(L,h,W,Wk,C,ch,slope,rowL)=>{const{x,p,v,a,k,nr}=L,tied=L===hang,last=nr-1,bl=L.half+.0014;let quick=0,touch=0,ground=0;
    for(let r=0;r<nr;r++){if(tied&&r===last){for(let c=0;c<NC;c++){const i=(r*NC+c)*3;p[i]=x[i];p[i+1]=x[i+1];p[i+2]=x[i+2];}edge(L,r,C,ch,slope);continue;}
      for(let c=0;c<NC;c++){const i=(r*NC+c)*3,d=1-1.5*h;v[i]*=d;v[i+1]*=d;v[i+2]=(v[i+2]-9.81*h)*d;for(let e=0;e<3;e++){p[i+e]=x[i+e];x[i+e]+=v[i+e]*h;}}}
    const m=r=>tied&&r===last?0:1;
    for(let it=0;it<2;it++)for(let r=0;r<nr;r++){const w=L.w[r]/(NC-1);
      for(let c=0;c<NC;c++){const i=(r*NC+c)*3;if(c<NC-1)pull(x,i,i+3,m(r),m(r),w,1);if(r<last){const l=r===last-1?rowL:DS,j=i+NC*3;pull(x,i,j,m(r),m(r+1),l,1);if(c<NC-1){const w2=(L.w[r]+L.w[r+1])/2/(NC-1),dg=Math.hypot(l,w2);pull(x,i,j+3,m(r),m(r+1),dg,.5);pull(x,i+3,j,m(r),m(r+1),dg,.5);}}
        // a leaf bends easily, but doesn't crease
        if(it){if(r<last-1){const l=DS+(r===last-2?rowL:DS),j=i+NC*6;pull(x,i,j,m(r),m(r+2),l,.035);}if(c<NC-2)pull(x,i,i+6,m(r),m(r),2*w,.16);}}}
    if(tied&&last>0)for(let c=0;c<NC;c++){const i=((last-1)*NC+c)*3,e=(last*NC+c)*3,up=.5;   // it leaves the edge upward, along the blade
      const L1=rowL;for(let z=0;z<3;z++){const t=x[e+z]+(z===2?L1*.93:n[z]*L1*.36);x[i+z]+=(t-x[i+z])*up*(L1<DS*.7?1:.22);}}
    for(let r=0;r<nr;r++)for(let c=0;c<NC;c++){const i=(r*NC+c)*3;if(tied&&r===last){loc(W,x,i,a,i);loc(Wk,x,i,k,i);continue;}
      // meat: stay outside the spit
      let press=false,sx=x[i]-ST.spit[0],sy=x[i+1]-ST.spit[1];const sr=Math.hypot(sx,sy);if(sr<.17&&x[i+2]>meat.Z0&&x[i+2]<meat.Z1){const g=((Math.atan2(sy,sx)-meat.turn)/PI2*meat.NT%meat.NT+meat.NT*4)%meat.NT,j=Math.round((x[i+2]-meat.Z0)/(meat.Z1-meat.Z0)*(meat.NZ-1)),mr=meat.r[j*meat.NT+Math.floor(g)%meat.NT]+L.half+.0004;if(sr<mr+.001)press=true;if(sr<mr){const f=mr/sr;x[i]=ST.spit[0]+sx*f;x[i+1]=ST.spit[1]+sy*f;}}
      // blade: stay on its outer face
      loc(Wk,x,i,q,0);if(q[0]>KNIFE.heel-.01&&q[0]<KNIFE.heel+KNIFE.len&&q[2]>KNIFE.edge&&q[2]<KNIFE.edge+KNIFE.wide&&q[1]<bl&&(k[i+1]>-.002||q[1]>-.004)){q[1]=bl;const f=.06;q[0]=k[i]+(q[0]-k[i])*(1-f);glob(Wk,q,0,x,i);}
      // pan, in its own axes, so its movement can't jump past a leaf
      loc(W,x,i,q,0);const r1=Math.hypot(q[0],q[1]),r0=Math.hypot(a[i],a[i+1]);let hit=false;
      if(r1<R+L.half+.002&&q[2]<LIP+.05&&q[2]>F0-.05){const over=r0<R?a[i+2]>=F0+rise(r0)-.003:a[i+2]>=LIP-.001;   // was it above the pan, or beside and below it?
        if(over&&r1<R){const s=F0+rise(r1)+inPan.at(q[0],q[1])+L.lift+L.gap;if(q[2]<s){const pen=s-q[2];q[2]=s;const dx=q[0]-a[i],dy=q[1]-a[i+1],d=Math.hypot(dx,dy)||1e-9,f=Math.min(1,(L.slick?.10:.55)*pen/d);q[0]-=dx*f;q[1]-=dy*f;hit=true;}}
        else if(q[2]<LIP-.001&&(!over||r1>=R)){if(press)q[2]=Math.min(LIP+L.gap,q[2]+.004);else{const f=Math.min(R+L.half+.0021,r1+.006)/r1;q[0]*=f;q[1]*=f;}hit=true;}
        if(hit)glob(W,q,0,x,i);}
      if(!hit){const g=under(x[i],x[i+1])+L.gap+L.lift;if(x[i+2]<g&&p[i+2]>g-.03){const pen=g-x[i+2];x[i+2]=g;const dx=x[i]-p[i],dy=x[i+1]-p[i+1],d=Math.hypot(dx,dy)||1e-9,f=Math.min(1,.75*pen/d);x[i]-=dx*f;x[i+1]-=dy*f;hit=true;ground++;}}
      if(hit)touch++;}
    // where a leaf lies across the lip, lift it onto the lip instead of letting it cut through
    for(let r=0;r<nr;r++)for(let c=0;c<NC;c++){const i=(r*NC+c)*3;for(const j of[c<NC-1?i+3:-1,r<last?i+NC*3:-1]){if(j<0)continue;loc(W,x,i,q,0);const ra=Math.hypot(q[0],q[1]);let za=q[2];loc(W,x,j,q,0);const rb=Math.hypot(q[0],q[1]);let zb=q[2];if(Math.max(za,zb)<F0-.012||Math.min(za,zb)>LIP+.01)continue;
      for(let e=0;e<2;e++){const Rc=e?R+L.half+.0005:R;if((ra<Rc)===(rb<Rc))continue;const u=(Rc-ra)/(rb-ra),zc=za+(zb-za)*u,s=LIP+(e?.0024:L.gap+.0018)-zc;if(s>0&&s<.03){const lift=(o,f)=>{if(tied&&o>=last*NC*3)return;x[o]+=W[2]*s*f;x[o+1]+=W[5]*s*f;x[o+2]+=W[8]*s*f;};lift(i,1);lift(j,1);za+=s;zb+=s;touch++;}}}}
    for(let r=0;r<nr;r++)for(let c=0;c<NC;c++){const i=(r*NC+c)*3;for(let e=0;e<3;e++)v[i+e]=(x[i+e]-p[i+e])/h;const sp=Math.hypot(v[i],v[i+1],v[i+2]);if(sp>4){const f=4/sp;v[i]*=f;v[i+1]*=f;v[i+2]*=f;}
      loc(W,x,i,q,0);const mv=Math.hypot(q[0]-a[i],q[1]-a[i+1],q[2]-a[i+2])/h;quick=Math.max(quick,L.where===3?mv:sp);a[i]=q[0];a[i+1]=q[1];a[i+2]=q[2];loc(Wk,x,i,k,i);}
    L.quick=quick;L.touch=touch;L.ground=ground;};
  // where most of a leaf is: over the pan, on the bread, or elsewhere
  const place=L=>{let pn=0,br=0;for(let i=0;i<L.nr*NC*3;i+=3){if(Math.hypot(L.a[i],L.a[i+1])<R&&L.a[i+2]>F0-.004&&L.a[i+2]<LIP+.09)pn++;else if(Math.hypot(L.x[i]-BOARD[0],L.x[i+1]-BOARD[1])<.135&&L.x[i+2]<TOP+.06)br++;}return pn>=L.nr*NC*.5?3:br>=L.nr*NC*.4?4:5;};
  const rest=(L,w)=>{L.st=w;L.fresh=true;const src=w===3?L.a:L.x,F=w===3?inPan:w===4?onBread:null;if(F)for(let r=0;r<L.nr-1;r++)for(let c=0;c<NC-1;c++){const i=(r*NC+c)*3;for(let a=0;a<=3;a++)for(let b=0;b<=3;b++){const u=a/3,v=b/3,m=e=>(src[i+e]*(1-v)+src[i+3+e]*v)*(1-u)+(src[i+NC*3+e]*(1-v)+src[i+NC*3+3+e]*v)*u,X=m(0),Y=m(1),Z=m(2);
      if(w===3){const r=Math.hypot(X,Y);if(r<R)F.put(X,Y,Z-F0-rise(r)+L.half);}else F.put(X-BOARD[0],Y-BOARD[1],Z-TOP-breadH(X-BOARD[0],Y-BOARD[1])+L.half);}}
    stat[w===3?'pan':w===4?'bread':'miss']++;};
  const tear=()=>{const L=hang;hang=null;L.st=2;stat.torn++;const f=.30+.16*rnd(),s=(rnd()-.5)*.25;for(let i=0;i<L.nr*NC*3;i+=3){L.v[i]+=n[0]*f+tv[0]*s;L.v[i+1]+=n[1]*f+tv[1]*s;L.v[i+2]+=.1;}};
  // one tick of the cook: knife and pan have moved from their last pose to this one
  const step=dt=>{const W1=S.panW,K1=S.knifeW,C1=S.C,h1=S.h,sl1=S.slope||0;W0??=W1;K0??=K1;C0??=C1;h0=h0||h1;
    const b=S.bite;if(S.cutting&&b&&b.g>0&&!hang){const L=take();if(L){hang=L;L.st=1;L.nr=2;L.v.fill(0);L.calm=L.age=L.lift=0;L.slick=false;L.where=0;L.tone=b.cook;L.half=cl(S.thick*.42,.0007,.0024);L.gap=L.half*1.25+.0004;L.uv=rnd();maxL=.068+.06*rnd();len=0;hRow=h1;const w=cl(b.width,.02,.07);L.w[0]=w*.55;L.w[1]=w*.8;edge(L,0,C1,h1+.002,sl1);edge(L,1,C1,h1,sl1);for(let i=0;i<24;i+=3){loc(W1,L.x,i,L.a,i);loc(K1,L.x,i,L.k,i);}}}
    if(hang){const L=hang;if(S.cutting&&b&&b.g>0){L.tone+=(b.cook-L.tone)*.2;const w=cl(b.width,.02,.072);L.w[L.nr-1]+=(w*(1+.12*Math.sin(len*140+L.uv*9))-L.w[L.nr-1])*.35;}
      if(S.phase!=='cut'&&S.phase!=='out')tear();else if(hRow-h1>DS){if(L.nr<NR&&len<maxL){const r=L.nr++;for(let c=0;c<NC*3;c++){L.x[r*NC*3+c]=L.x[(r-1)*NC*3+c];L.v[r*NC*3+c]=0;L.a[r*NC*3+c]=L.a[(r-1)*NC*3+c];L.k[r*NC*3+c]=L.k[(r-1)*NC*3+c];}L.w[r]=L.w[r-1];hRow-=DS;len+=DS;}else tear();}
      if(hang&&S.phase==='out')tear();}
    const ns=Math.max(1,Math.ceil(dt/H0-.01)),h=dt/ns,mix=(A,B,u)=>A.map((v,i)=>v+(B[i]-v)*u);
    const act=all.filter(l=>l.st===1||l.st===2);
    if(act.length)for(let s=1;s<=ns;s++){const u=s/ns,W=mix(W0,W1,u),Wk=mix(K0,K1,u),C=mix(C0,C1,u),ch=h0+(h1-h0)*u,sl=sl0+(sl1-sl0)*u;for(const L of act)if(L.st===1||L.st===2)sub(L,h,W,Wk,C,ch,sl,L===hang?cl(hRow-ch,.0012,DS):DS);}
    for(const L of act){L.age+=dt;if(L.st!==2)continue;L.where=place(L);const n4=L.nr*NC,held=L.where===3?(L.touch-L.ground)/n4:L.ground/n4;L.calm=held>.22&&L.quick<(L.slick?.03:.09)?L.calm+dt:0;
      // a slice only comes to rest on something that carries it; one that gets stuck elsewhere fades out
      if(held>.22&&((L.calm>.12&&!L.slick)||(L.slick&&L.calm>.2&&L.where!==3)||(L.age>1.6&&held>.5&&!L.slick)||(L.age>4&&!L.slick)))rest(L,L.where);else if(L.age>7){L.st=6;L.fade=1;stat.lost++;}}
    for(const L of all){if(L.st===5){L.age+=dt;if(L.age>16){L.st=6;L.fade=1;}}else if(L.st===6){L.fade-=dt*2.5;if(L.fade<=0)L.st=0;}}
    W0=W1;K0=K1;C0=C1;h0=h1;sl0=sl1;};
  // tipping: everything in the pan comes loose, in its layers
  const pour=()=>{const P=all.filter(l=>l.st===3).map(L=>{let z=0;for(let i=2;i<L.nr*NC*3;i+=3)z+=L.a[i];return[z/L.nr/NC,L];}).sort((a,b)=>a[0]-b[0]);inPan.clear();P.forEach(([,L],i)=>{L.st=2;L.slick=true;L.lift=i*.0011;L.calm=L.age=0;L.where=3;for(let j=0;j<L.nr*NC*3;j+=3)glob(W0,L.a,j,L.x,j);L.v.fill(0);});};
  const landed=()=>{for(const L of all)if(L.st===2&&L.slick){L.slick=false;L.calm=0;L.age=0;L.lift=0;}},busy=()=>all.some(l=>l.st===2&&l.where!==3);
  const eat=()=>{for(const L of all)if(L.st===4)L.st=0;onBread.clear();};
  const clearPan=()=>{for(const L of all)if(L.st===3||(L.st===2&&L.where===3))L.st=0;inPan.clear();};
  // What is drawn: a smooth shell over a slice's grid. Each drawn point is an average of grid points, and the inside of the
  // pan is bowl-shaped, so a slice whose grid clears the pan can't show through it.
  const NU=20,NV=6,P=(NU+1)*(NV+1),VERTS=2*P,mid=new Float64Array(P*3),wa=[0,0,0,0],wb=[0,0,0,0],hs=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v);},ns=x=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return hs(i)*(1-u)+hs(i+1)*u;};
  const bs=(f,w)=>{const g=1-f;w[0]=g*g*g/6;w[1]=(3*f*f*f-6*f*f+4)/6;w[3]=f*f*f/6;w[2]=1-w[0]-w[1]-w[3];};
  const shell=(L,src,pos,nor,uv,col,o)=>{const nr=L.nr,e=L.uv*90,W=NV+1,tone=1.35-.73*cl(L.tone,0,1);
    for(let i=0;i<=NU;i++)for(let j=0;j<=NV;j++){const v=2*j/NV-1,rr=i/NU*(nr-1)+(1-i/NU)**6*.55*ns(j*.9+e)*Math.min(1,nr-2),cc=(.5+.5*v*(1-.26*v*v*ns(rr*1.7+(v<0?31:67)+e)))*(NC-1),i0=Math.min(nr-2,Math.floor(rr)),j0=Math.min(NC-2,Math.floor(cc));bs(rr-i0,wa);bs(cc-j0,wb);let X=0,Y=0,Z=0;
      for(let a=0;a<4;a++){const r=cl(i0-1+a,0,nr-1)*NC;for(let b=0;b<4;b++){const w=wa[a]*wb[b],q=(r+cl(j0-1+b,0,NC-1))*3;X+=w*src[q];Y+=w*src[q+1];Z+=w*src[q+2];}}
      const q=(i*W+j)*3;mid[q]=X;mid[q+1]=Y;mid[q+2]=Z;const t=(o+i*W+j)*2,m=t+P*2;uv[t]=uv[m]=j/NV*.45+L.uv;uv[t+1]=uv[m+1]=rr*.115+L.uv*5;
      const c=(o+i*W+j)*3,d=c+P*3,f=tone*(.8+.3*ns(rr*2.3+j*3.1+e))*(1-.34*Math.abs(v)**5);col[c]=.54*f;col[c+1]=.285*f;col[c+2]=.165*f;col[d]=.35*f;col[d+1]=.155*f;col[d+2]=.066*f;}
    for(let i=0;i<=NU;i++)for(let j=0;j<=NV;j++){const A=(Math.min(NU,i+1)*W+j)*3,B=(Math.max(0,i-1)*W+j)*3,C=(i*W+Math.min(NV,j+1))*3,D=(i*W+Math.max(0,j-1))*3;let ax=mid[A]-mid[B],ay=mid[A+1]-mid[B+1],az=mid[A+2]-mid[B+2],bx=mid[C]-mid[D],by=mid[C+1]-mid[D+1],bz=mid[C+2]-mid[D+2];
      const la=Math.hypot(ax,ay,az)||1,lb=Math.hypot(bx,by,bz)||1;ax/=la;ay/=la;az/=la;bx/=lb;by/=lb;bz/=lb;let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;const ln=Math.hypot(nx,ny,nz);if(ln<1e-6){nx=0;ny=0;nz=1;}else{nx/=ln;ny/=ln;nz/=ln;}
      const v=2*j/NV-1,w=2*i/NU-1,v4=v*v*v*v,w8=w**8,t=L.half*(1-.45*v4)*(1-.45*w8),q=(i*W+j)*3;for(let s=0;s<2;s++){const g=s?-1:1,k=(o+s*P+i*W+j)*3;pos[k]=mid[q]+g*t*nx;pos[k+1]=mid[q+1]+g*t*ny;pos[k+2]=mid[q+2]+g*t*nz;
        const ev=v4*Math.sign(v)*1.1,ew=w8*Math.sign(w)*1.1,mx=g*nx+ev*bx+ew*ax,my=g*ny+ev*by+ew*ay,mz=g*nz+ev*bz+ew*az,m=Math.hypot(mx,my,mz)||1;nor[k]=mx/m;nor[k+1]=my/m;nor[k+2]=mz/m;}}};
  const index=()=>{const ix=[],W=NV+1;for(let l=0;l<MAX;l++){const o=l*VERTS;for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){const a=o+i*W+j,b=a+W,c=a+P,d=b+P;ix.push(a,b,a+1,b,b+1,a+1,c,c+1,d,d,c+1,d+1);}
      for(let i=0;i<NU;i++){const a=o+i*W,b=a+W,c=a+NV,d=b+NV;ix.push(a,a+P,b,b,a+P,b+P,c,d,c+P,d,d+P,c+P);}for(let j=0;j<NV;j++){const a=o+j,c=o+NU*W+j;ix.push(a,a+1,a+P,a+P,a+1,a+1+P,c,c+P,c+1,c+P,c+1+P,c+1);}}return ix;};
  return{breadH,THINGS,VERTS,P,shell,index,all,NR,NC,MAX,step,pour,landed,busy,eat,clearPan,stat,inPan,onBread,rise,R,LIP,F0,under,get hang(){return hang;}};
};
if(typeof module!=='undefined')module.exports=Leaves;
