'use strict';
const course=new Image();course.src='assets/venues.png';
const canvas=document.getElementById('canvas'),ctx=canvas.getContext('2d',{alpha:false});
const outfits=['#0d6bf1','#ffc514','#21b891','#ff3021','#763cde','#11bdec','#f1f4f9','#ff801e'];
const skins=['#ed9d63','#c27146','#f5b57a','#ffa967','#b46741','#eea569','#df804f','#f5b881'];
const frames=[
 [12,46],[-27,41],[-42,19],[-34,2],
 [-23,6],[-7,17],[14,25],[30,35]
];
// Pose table uses foot position relative to hip. Two-link joints keep limbs at constant length.
function pose(c){
 let f=c%1*frames.length,i=Math.floor(f),p=frames[i],q=frames[(i+1)%frames.length];
 return p.map((v,j)=>v+(q[j]-v)*(f-i));
}
function joint(x,y,u,v,len,dir){
 let dx=u-x,dy=v-y,d=Math.max(.01,Math.hypot(dx,dy)),k=Math.sqrt(Math.max(0,len*len-d*d/4))/d*dir;
 return [(u+x)/2+k*dy,(v+y)/2-k*dx];
}
function mix(x,y,k){return x+(y-x)*k}
function poly(color,...xy){
 ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(xy[0],xy[1]);
 for(let i=2;i<xy.length;i+=2)ctx.lineTo(xy[i],xy[i+1]);ctx.closePath();ctx.fill()
}
function ellipse(x,y,rx,ry,color,rot=0){
 ctx.beginPath();ctx.ellipse(x,y,rx,ry,rot,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()
}
function segment(x,y,u,v,r1,r2,color){
 const angle=Math.atan2(v-y,u-x),l=Math.hypot(v-y,u-x);
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);
 ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(0,-r1);
 ctx.quadraticCurveTo(l*.41,-r1*1.2,l,-r2);ctx.arc(l,0,r2,-Math.PI/2,Math.PI/2);
 ctx.lineTo(0,r1);ctx.arc(0,0,r1,Math.PI/2,Math.PI*1.5);ctx.fill();ctx.restore();
}
function athlete(a,g,x,y,size,set){
 const me=a.me,l=a.lane,col=outfits[l],dark='#111930',skin=g.s>=4&&!me&&a.id<6?'#a55b39':skins[l],
 shade=skin==='#a55b39'?'#5e3027':'#ac5336',spike=me?'#ffed42':l%2?'#d8f7ff':'#10152c';
 let k=clamp(a.x/1.1),run=clamp(a.v/3),c=a.cycle+.075;
 const lean=.16+.73*Math.exp(-a.x/6)+(a.x>97?clamp(1-Math.abs(100-a.x)/2.6)*.34:0);
 let hipX=mix(-31,-Math.sin(lean)*27,k),hipY=mix(set?-37:-27,-52+3.6*Math.cos(4*Math.PI*(c-.05))*run,k);
 const angle=mix(set?1.67:1.36,lean,k);
 let sx=hipX+Math.sin(angle)*29,sy=hipY-Math.cos(angle)*29;
 ctx.save();ctx.translate(x,y);ctx.scale(size,size);
 ellipse(hipX-7,0,38-9*k,4.3,'#25082750');ellipse(hipX,0,22,2,'#16021740');
 if(me){ellipse(hipX,1,36,4,'#ffcf254d');poly('#ffda32',hipX-40,1,hipX+28,1,hipX+20,3,hipX-43,3)}
 function leg(near){
  let p=pose(c+(near?0:.5)),ax=mix(near?-49:-66,hipX+p[0]*run+(near?8:-8)*(1-run),k),
  ay=mix(-6,Math.min(-4,hipY+mix(46,p[1],run)),k),[kx,ky]=joint(hipX,hipY,ax,ay,24.6,1);
  const t=near?skin:shade;
  segment(kx,ky,ax,ay,3.9,2.15,t);segment(kx,ky,kx*.62+ax*.38,ky*.62+ay*.38,3.4,4,t);
  segment(hipX,hipY,kx,ky,7.6,4.1,t);
  segment(hipX,hipY,mix(hipX,kx,.6),mix(hipY,ky,.6),8.4,6.3,near?'#182339':'#10172b');
  if(near)segment(hipX-3,hipY-1,mix(hipX,kx,.54)-3,mix(hipY,ky,.54),1.3,1,col);
  ctx.save();ctx.translate(ax,ay);ctx.rotate(mix(.78,(ax<hipX-10?.84:-.08)*run,k));
  poly(spike,-4,-2,2,-1,6,1,13,2,14,4,10,5,-4,5);poly('#fff',-4,3,14,3,12,4.6,-4,5);ctx.restore()
 }
 function arm(near){
  let phase=c+(near?0:.5),w=Math.sin(phase*Math.PI*2+.04);
  let swing=mix(0,w*1.14-.17,k),ex=sx+17*Math.sin(swing),ey=sy+17*Math.cos(swing);
  let bend=swing+1.42-.32*Math.max(0,-w);
  let wx=mix(near?-2:-6,ex+16*Math.sin(bend),k),wy=mix(-3,ey+16*Math.cos(bend),k);
  ex=mix((wx+sx)/2-2,ex,k);ey=mix((wy+sy)/2,ey,k);
  let t=near?skin:shade;
  segment(sx,sy,ex,ey,5.2,3.08,t);segment(ex,ey,wx,wy,3.45,1.94,t);
  segment(wx,wy,wx+mix(1,5*Math.sin(bend),k),wy+mix(2.5,5*Math.cos(bend),k),2.35,1.5,t);
  if(near){segment(sx-1,sy-3,ex-1,ey-2,1.3,.42,'#ffdb9e90');ellipse(sx,sy,5,4,t)}
 }
 arm(false);leg(false);leg(true);
 ctx.save();ctx.translate(hipX,hipY);ctx.rotate(angle);
 segment(0,-27,1,-37,5,4,shade);
 poly(col,-8,0,-7,-11,-11,-24,-8,-32,4,-34,11,-25,8,-12,7,0);
 poly('#0003',-8,0,-7,-14,-10,-26,3,-10,-5,-5,5,-2);
 poly(me?'#ffd73d':'#ffffffbb',-8,-6,8,-20,8,-16,-8,-4);
 poly('#ffffff90',-6,-32,4,-34,9,-28,3,-32);
 ctx.translate(2,-40);ctx.rotate(-angle*.42);
 poly(skin,-7,-6,5,-7,7,-3,7,0,9,3,7,3,6,8,2,9,-6,5);
 poly(dark,-7,5,-10,-3,-9,-6,-12,-8,-6,-8,-8,-11,-2,-10,3,-12,3,-10,9,-9,7,-6,9,-5,4,-4,0,-5,-2,1,-4,0);
 ellipse(-3,1,1.7,2,skin);poly(dark,2,-2,7,-1,6,.5,4,.4);poly('#fff8',-8,-7,1,-9,-3,-7);
 ctx.restore();arm(true);ctx.restore();
 return [x+sx*size,y+(sy-24)*size]
}
let W,H,ratio;
function fit(){
 W=canvas.clientWidth;H=canvas.clientHeight;ratio=Math.min(devicePixelRatio||1,2);
 if(!W||!H)return;
 canvas.width=W*ratio;canvas.height=H*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);
}
function label(text,x,y,size,color,font='Bahnschrift, Arial'){
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.font='bold '+size+'px '+font;ctx.fillText(text,x,y)
}
function render(g,set){
 if(!W||!H)return;
 const n=g.rows.length,s=g.s,top=H*.32,bottom=H*.855,depth=bottom-top;
 const scale=Math.min(H*.088,W*.105),span=Math.min(W*.24,H*.49);
 const cam=g.p.x, center=W*(.32+.21*clamp(cam/12)+.1*clamp((cam-90)/10));
 const Y=f=>top+depth*(.85*f+.15*f*f),X=(m,f)=>center+(.5-f)*span+(m-cam)*scale*(.85+f*.3);
 const bgW=Math.max(W*(s===5?1.12:.65),top*2.42),bgX=(W-bgW)/2+bgW*(.24-.48*clamp(cam/100));
 ctx.fillStyle='#417cb2';ctx.fillRect(0,0,W,top+1);
 if(course.naturalWidth)for(let j=-1;j<=1;j++){
  ctx.save();ctx.translate(bgX+bgW*(j===0?0:j+1),0);ctx.scale(j===0?1:-1,1);
  ctx.drawImage(course,768*(s%2)+2,Math.floor(s/2)*341+3,764,334,-1,-.055*H,bgW+2,top+.055*H);
  ctx.restore();
 }
 ctx.fillStyle='#70b852';ctx.fillRect(0,top-4,W,5);
 const blue=s===4,night=s===5;
 const track=blue?['#446bb1','#3e60a5']:night?['#934052','#a44557']:['#cb5141','#d55a46'];
 ctx.fillStyle=track[0];ctx.fillRect(0,top,W,H-top);
 for(let i=0;i<n;i++){
   let f=i/n,l=(i+1)/n,mid=(i+.5)/n;
   ctx.fillStyle=track[i%2];ctx.fillRect(0,Y(f),W,Y(l)-Y(f)+.5);
   if(g.player===i){ctx.fillStyle='#ffbf1d50';ctx.fillRect(0,Y(f),W,Y(l)-Y(f))}
   ctx.fillStyle='#fffbeaaf';ctx.fillRect(0,Y(f),W,Math.max(1,H*.0026));
   for(let m=Math.floor(cam/5)*5-20;m<=cam+28;m+=5){
    if(m<0||m>100)continue;
    let x=X(m,f);
    if(m===0||m===100){
      const w=Math.max(3,H*.008);
      poly('#fff',x,Y(f),x+w,Y(f),X(m,l)+w,Y(l),X(m,l),Y(l));
      ctx.save();ctx.translate(X(m===0?-2.3:1.4,mid),Y(mid));ctx.transform(1,0,-span/depth*.62,.9,0,0);
      label(i+1,0,0,Math.min(W*.043,depth/n*.68),'#fffc','Impact');ctx.restore()
    }else{
      poly(m%10?'#fff9':'#ffe68a',x-3,Y(f),x+3,Y(f),X(m,f+.013)+3,Y(f+.013),X(m,f+.013)-3,Y(f+.013))
    }
   }
   if(X(0,mid)>-50){
    const x=X(0,mid),y=Y(mid),b=scale*.82;
    poly('#354059',x-b*1.48,y,x-b*.57,y,x-b*.6,y+4,x-b*1.46,y+4);
    for(const a of [.96,1.29])poly('#d5deed',x-b*a,y,x-b*(a+.12),y-b*.22,x-b*(a+.21),y-b*.21,x-b*(a+.1),y)
   }
 }
 for(let m=0;m<=100;m+=10){
  const x=X(m,0),y=top-4,w=H*.053;
  if(x<-w||x>W+w)continue;
  poly('#0b203c',x-w,y,x-w*.82,y-w*.72,x+w,y-w*.72,x+w*.82,y);
  label(m+' M',x,y-w*.32,w*.44,'#fff')
 }
 let flag;
 for(let a of g.rows){
   let f=(a.lane+.5)/n,x=X(a.x,f),y=Y(f),sz=scale*.0177*(.85+.3*f);
   if(x<-130||x>W+140)continue;
   const pt=athlete(a,g,x,y,sz,set);
   if(a.me)flag=pt;
 }
 if(flag){
  let [x,y]=flag,b=Math.max(12,Math.min(H*.022,W*.032));
  y-=b*.34;poly('#ffda28',x-b*1.33,y-b*1.42,x+b*1.33,y-b*1.42,x+b*1.33,y,x+b*.36,y,x,y+b*.4,x-b*.36,y,x-b*1.33,y);
  label('YOU',x,y-b*.64,b*.95,'#101935','Impact')
 }
 const gr=ctx.createLinearGradient(0,bottom-4,0,H*.92);
 gr.addColorStop(0,'#05163000');gr.addColorStop(1,'#051327');ctx.fillStyle=gr;ctx.fillRect(0,bottom-4,W,H-bottom+4)
}
