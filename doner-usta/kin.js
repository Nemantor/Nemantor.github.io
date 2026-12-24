// The robot's joints: forward and inverse kinematics on the real origins, axes and limits. Metres, Z up, the robot faces -Y.
const Kin=(()=>{
  // a frame is 12 numbers: rotation row by row, then position
  const I=()=>[1,0,0,0,1,0,0,0,1,0,0,0];
  const mul=(a,b,o=new Array(12))=>{for(let i=0;i<3;i++){const x=a[i*3],y=a[i*3+1],z=a[i*3+2];
    for(let j=0;j<3;j++)o[i*3+j]=x*b[j]+y*b[3+j]+z*b[6+j]; o[9+i]=x*b[9]+y*b[10]+z*b[11]+a[9+i];}return o;};
  const rot=(ax,q,p=[0,0,0])=>{const[x,y,z]=ax,c=Math.cos(q),s=Math.sin(q),t=1-c;return[t*x*x+c,t*x*y-s*z,t*x*z+s*y,t*x*y+s*z,t*y*y+c,t*y*z-s*x,t*x*z-s*y,t*y*z+s*x,t*z*z+c,...p];};
  const pt=(a,v)=>[a[0]*v[0]+a[1]*v[1]+a[2]*v[2]+a[9],a[3]*v[0]+a[4]*v[1]+a[5]*v[2]+a[10],a[6]*v[0]+a[7]*v[1]+a[8]*v[2]+a[11]];
  const dir=(a,v)=>[a[0]*v[0]+a[1]*v[1]+a[2]*v[2],a[3]*v[0]+a[4]*v[1]+a[5]*v[2],a[6]*v[0]+a[7]*v[1]+a[8]*v[2]];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b,k=1)=>[a[0]+k*b[0],a[1]+k*b[1],a[2]+k*b[2]],norm=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l];};
  let L={},order=[];
  const load=meta=>{L={};order=[];for(const m of meta){L[m.link]={...m,o:m.o.map(v=>v/1000),com:m.com.map(v=>v/1000),W:I(),q:0};order.push(m.link);}return L;};
  const GRIP=.084;   // the jaws close round a bar this far from the finger axis
  const ARM=s=>['shoulder','arm_top','arm','forearm','palm'].map(n=>s+n);
  // all link frames from the joint angles
  const pose=(base,q)=>{for(const n of order){const l=L[n];if(!l.parent){mul(base,[1,0,0,0,1,0,0,0,1,...ROOT],l.W);continue;}
    const p=L[l.parent].W;if(!l.axis){mul(p,[1,0,0,0,1,0,0,0,1,...l.o],l.W);continue;}l.q=q[n]??l.q;mul(p,rot(l.axis,l.q,l.o),l.W);}};
  const ROOT=[0,.086,.7];
  // one arm: joints 0-4, then both fingers turning together. tool = frame of what it holds, in the grip's axes (x along the bar)
  const arm=(s,chest,q,tool,jac)=>{const J=[],names=ARM(s);let W=chest;
    for(let i=0;i<5;i++){const l=L[names[i]];W=mul(W,rot(l.axis,q[i],l.o));if(jac)J.push([dir(W,l.axis),[W[9],W[10],W[11]]]);}
    const f=L[s+'finger_a'];W=mul(W,rot([1,0,0],q[5],f.o));if(jac)J.push([dir(W,[1,0,0]),[W[9],W[10],W[11]]]);
    W=mul(W,[1,0,0,0,1,0,0,0,1,0,0,-GRIP]);W=mul(W,tool);return[W,J];};
  const limits=s=>[...ARM(s).map(n=>L[n].range),[-80*Math.PI/180,80*Math.PI/180]];
  // rows: list of [weight, error, row of 6]
  const solve6=(A,b)=>{const n=6,M=A.map((r,i)=>[...r,b[i]]);for(let i=0;i<n;i++){let p=i;for(let k=i+1;k<n;k++)if(Math.abs(M[k][i])>Math.abs(M[p][i]))p=k;[M[i],M[p]]=[M[p],M[i]];
    const d=M[i][i]||1e-12;for(let j=i;j<=n;j++)M[i][j]/=d;for(let k=0;k<n;k++)if(k!==i){const f=M[k][i];if(f)for(let j=i;j<=n;j++)M[k][j]-=f*M[i][j];}}return M.map(r=>r[n]);};
  // target: {p, x, z?, wx, wz} : tool origin at p, tool x along x, tool z along z (weights set how strictly)
  const ik=(s,chest,q0,tool,t,it=12,damp=2e-4,home=null,wh=0)=>{let q=q0.slice();const lim=limits(s),M=t.margin??.03;let e2=1e9;
    for(let k=0;k<it;k++){const[W,J]=arm(s,chest,q,tool,true),P=[W[9],W[10],W[11]],rows=[];
      const ep=sub(t.p,P);for(let a=0;a<3;a++)rows.push([1,ep[a],J.map(([ax,o])=>cross(ax,sub(P,o))[a])]);
      for(const[want,w,col]of[[t.x,t.wx??.25,0],[t.z,t.wz??.25,2],[t.y,t.wy??.25,1]]){if(!want||!w)continue;const have=[W[col],W[3+col],W[6+col]],er=sub(want,have);for(let a=0;a<3;a++)rows.push([w,er[a],J.map(([ax])=>cross(ax,have)[a])]);}
      e2=0;const A=[...Array(6)].map((_,i)=>[...Array(6)].map((_,j)=>i===j?damp:0)),b=Array(6).fill(0);
      for(const[w,er,r]of rows){e2+=w*w*er*er;for(let i=0;i<6;i++){b[i]+=w*w*r[i]*er;for(let j=0;j<6;j++)A[i][j]+=w*w*r[i]*r[j];}}
      if(home)for(let i=0;i<6;i++){A[i][i]+=wh;b[i]+=wh*(home[i]-q[i]);}
      const d=solve6(A,b);let big=0;for(let i=0;i<6;i++){const st=Math.max(-.35,Math.min(.35,d[i]));q[i]=Math.max(lim[i][0]+M,Math.min(lim[i][1]-M,q[i]+st));big=Math.max(big,Math.abs(st));}
      if(big<1e-6)break;}
    const[W]=arm(s,chest,q,tool);return{q,W,err:Math.hypot(...sub(t.p,[W[9],W[10],W[11]])),ax:t.x?Math.acos(Math.min(1,dot(t.x,[W[0],W[3],W[6]]))):0,az:t.z?Math.acos(Math.min(1,dot(t.z,[W[2],W[5],W[8]]))):0,ay:t.y?Math.acos(Math.min(1,dot(t.y,[W[1],W[4],W[7]]))):0,
      room:Math.min(...q.map((v,i)=>Math.min(v-lim[i][0],lim[i][1]-v)))};};
  // legs: soles flat on the floor at foot y, body leaning by `lean` about x, hips at height and depth
  const LEG={hip:[.072,0,.676],a:Math.hypot(.011,.28),d:Math.atan2(.011,.28),b:.2,ankle:.196};
  // base frame that puts the hip axis at (y,z) with the body leaning forward by `lean`
  const base=(y,z,lean)=>{const R=rot([1,0,0],lean),h=dir(R,[0,0,LEG.hip[2]]);return[...R.slice(0,9),0,y-h[1],z-h[2]];};
  // hip, knee and ankle angles that keep both soles flat, for the hips at (y,z) and the ankles at (ay, .196)
  const legs=(y,z,lean,ay)=>{const dy=ay-y,dz=LEG.ankle-z,a=LEG.a,b=LEG.b,r=Math.max(.12,Math.min(Math.hypot(dy,dz),a+b-1e-5)),g=Math.atan2(dy,-dz),ac=v=>Math.acos(Math.max(-1,Math.min(1,v)));
    const thigh=g-ac((a*a+r*r-b*b)/(2*a*r))+LEG.d,shank=g+ac((b*b+r*r-a*a)/(2*b*r));return{thigh_top:lean-thigh,shank:thigh-shank,foot:shank};};
  const com=()=>{let m=0,c=[0,0,0];for(const n of order){const l=L[n];m+=l.kg;c=add(c,pt(l.W,l.com),l.kg);}return[c.map(v=>v/m),m];};
  return{I,mul,rot,pt,dir,cross,dot,sub,add,norm,load,pose,arm,ik,limits,base,legs,com,LEG,GRIP,ARM,get L(){return L;}};
})();
if(typeof module!=='undefined')module.exports=Kin;
