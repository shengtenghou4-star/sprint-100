'use strict';
const stages=[
 {short:'社区赛',name:'青禾社区运动会',place:'青禾中学操场',age:16,quota:[3],pace:4,base:12.22,times:[12.54,13.04,13.68,14.09,14.63],
 story:'校门口的报名表上还空着一格。你借来一双钉鞋，填了名字。终点有人掐表，区体校的周教练也在。',
 loss:'志愿者开始收锥桶了，你还坐在跑道边解鞋带。周教练递来一张纸条，上面写着晨练的时间。',
 win:'奖品是一条毛巾。回家时，你把区体校的试训通知叠了两折，仔细夹在毛巾里。'},
 {short:'城市赛',name:'市青少年田径赛',place:'江州市体育场',age:17,quota:[4,3],pace:4.6,base:11.30,times:[11.41,11.6,11.84,11.99,12.15,12.34,12.52],
 story:'一年的晨训换来一件印着区名的背心。隔壁道的陈野已经拿过两次市冠军。今天，先争一个决赛席位。',
 loss:'大巴开走时，你隔着车窗看见陈野还在练起跑。回到学校，你把闹钟提前了半小时。',
 win:'省队夏训名单贴了出来。陈野的名字排在上面，你的名字紧挨着他。'},
 {short:'省级赛',name:'省田径锦标赛',place:'临川体育中心',age:19,quota:[3,2],pace:5.2,base:10.54,times:[10.65,10.78,10.89,10.97,11.02,11.14,11.2],
 story:'暑训结束，你第一次和成年组选手站上同一条起跑线。省队只留两个集训名额。看台上，父亲举着一台旧相机。',
 loss:'父亲拍糊了冲线的瞬间，倒是把你一个人走回起点的背影拍得很清楚。那张照片后来一直贴在宿舍里。',
 win:'报到那天，父亲帮你搬完最后一箱行李。临走前他问，全国赛能在电视上看吗？'},
 {short:'全国赛',name:'全国田径冠军赛',place:'首都国家体育场',age:21,quota:[3,2],pace:5.8,base:10.04,times:[10.13,10.21,10.25,10.29,10.35,10.4,10.49],
 story:'省队两年的力量训练终于见效。检录处，你和陈野碰了碰拳。转播镜头第一次对准你，家里的电视机早就打开了。',
 loss:'采访区的灯亮了一整晚，没有人拦住你。深夜，陈野发来两段慢放视频，圈出了你们抬头的那一瞬间。',
 win:'接下来的几站积分赛，你都跑进了前列。出征名单公布那天，周教练把你当年的报名表发到了群里。'},
 {short:'世锦赛',name:'世界田径锦标赛',place:'海湾国际体育场',age:23,quota:[3,2,3],pace:6.4,base:9.84,times:[9.8,9.89,9.96,10.01,10.05,10.09,10.15],
 story:'第一次穿着国家队背心走进检录室。身旁是录像里看过无数次的对手。三轮比赛，目标是站上领奖台。',
 loss:'混采区有人问，差这么一点，遗憾吗？你点了点头。第二天清晨，训练场上的第一排脚印是你的。',
 win:'奖牌放进背包的那一刻，你才发现手还在抖。次年的选拔赛，你拿到了奥运会的百米入场券。'},
 {short:'奥运会',name:'奥运会 · 男子百米',place:'奥林匹克体育场',age:24,quota:[3,2,1],pace:7,base:9.72,times:[9.807,9.833,9.856,9.882,9.91,9.93,9.966],
 story:'检录证背面，夹着青禾中学操场的旧照片。走出隧道，几万人的声音一下涌进来。路还是一百米。',
 loss:'散场后你又回到看台。手机里，周教练只发来一条语音。“明早睡个好觉。想跑了，操场见。”',
 win:'你披着国旗绕过弯道。看台上，父亲终于拍清了一张照片。几周后，你把金牌带回青禾中学，让起跑线上的孩子们轮流戴了戴。'}
];
const roundName=(s,r)=>['预赛','半决赛','决赛'][3-stages[s].quota.length+r];
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const rnd=(a,b)=>a+Math.random()*(b-a);
const timeText=t=>Number.isFinite(t)?(Math.ceil(t*100-1e-7)/100).toFixed(2):'—';
const localNames=[['李广','郭强','杜航','周杰','赵齐'],['陈野','周祺','吴越','宋凯','齐辰','何浩','邓宁'],['陈野','向阳','吴越','蒋承','邓宁','楚天','韩川'],['许峥','陈野','卢嘉','何北','齐远','段翔','向阳']];
const globalNames=['格兰特','布鲁克斯','莫约','科林斯','阿德耶','麦克雷','罗西'];
const countries=['JAM','USA','RSA','GBR','NGR','CAN','ITA'];
// Integrate acceleration from the blocks and a modest late loss of speed.
function curve(t,tau,fade){
  const u=Math.min(t,11);
  return u-tau*(1-Math.exp(-u/tau))-fade*Math.max(u-6,0)**2/2+(t-u)*(1-5*fade);
}
function splitAt(a,line){
 let lo=a.reaction,hi=a.target;
 for(let k=0;k<30;k++){
  const mid=(lo+hi)/2;
  if(curve(mid-a.reaction,a.tau,a.fade)*a.peak>=line)hi=mid;else lo=mid;
 }
 return hi;
}
function buildRace(s,r,skills,practice){
 const event=stages[s],n=event.times.length+1,player=3,wind=Math.round(rnd(-12,18))/10;
 const rows=[], earlier=event.quota.length-r-1;
 const rivals=event.times.map((v,i)=>({v,i})); 
 for(let j=rivals.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[rivals[j],rivals[k]]=[rivals[k],rivals[j]]}
 const bonus=skills.reduce((a,b)=>a+b,0)*.013;
 for(let lane=0;lane<n;lane++){
  const me=lane===player, rival=me?null:rivals.pop(),id=rival?.i;
  const reaction=me?Infinity:rnd(.123,.194)+(5-s)*rnd(0,.022);
  const tau=me?1.33-skills[0]*.025:rnd(1.22,1.46),fade=me?.021-skills[2]*.003:rnd(.014,.032);
  const target=Math.max(9.66,(me?event.base-bonus:rival.v+earlier*(.098+(5-s)*.02)+rnd(-1,1)*[.1,.08,.045,.035,.022,.016][s])-.046*wind);
  const peak=100/curve(target-(me?.16:reaction),tau,fade);
  rows.push({lane,me,id,name:me?'你':s<4?localNames[s][id]:globalNames[id],country:s<4?'':me?'CHN':countries[id],
    reaction,tau,fade,target,peak,x:0,v:0,finish:Infinity,cycle:0,splits:[]});
 }
 return {s,r,skills:[...skills],practice,wind,player,rows,p:rows[player],t:0,last:-10,foot:-1,steps:0,miss:0,chain:0,best:0,frames:[],
  effort:1,hz:0,peak:0,quality:0,penalty:0,warning:0,late:0,intervals:[],pace:event.pace,quota:event.quota[r]};
}
function rankOf(g){
 return 1+g.rows.filter(a=>a.finish<g.p.finish||(g.p.finish===Infinity&&a.x>g.p.x)).length;
}
function step(g,foot){
 if(isFinite(g.p.finish)||g.t-g.last<.047)return;
 if(foot===g.foot){
   g.miss++;g.chain=0;g.penalty=Math.min(.066,g.penalty+.026);g.late=g.t+.32;
   return false;
 }
 let gap=g.t-g.last;
 if(!g.steps)g.p.reaction=Math.max(.1,g.t);
 else{
  g.intervals.push(Math.min(.85,gap));
  if(g.intervals.length>5)g.intervals.shift();
  let avg=g.intervals.reduce((a,b)=>a+b)/g.intervals.length;
  g.hz=1/avg;
  let jitter=g.intervals.reduce((sum,v)=>sum+Math.abs(v-avg),0)/g.intervals.length/avg;
  g.quality=clamp((g.hz/g.pace-.50)*2)*.80+.20*clamp(1-(jitter-.12)*1.8);
  if(gap>2/g.pace)g.chain=0;
 }
 g.last=g.t;g.steps++;g.foot=foot;g.best=Math.max(g.best,++g.chain);
 return true;
}
function integrate(g,dt){
 const old=g.t;g.t+=dt;
 const gap=g.t-g.last,zone=g.p.x<30?0:g.p.x<70?1:2;
 const grace=(1.32+g.skills[zone]*.035)/g.pace;
 let power=(g.steps<2?1:1-(1-g.quality)*(.24-.02*g.skills[zone]))-g.penalty;
 power*=Math.exp(-Math.max(0,gap-grace)*2.7);
 g.penalty*=Math.exp(-dt*4);
 g.effort+=(power-g.effort)*(1-Math.exp(-dt*(power>g.effort?5:3)));
 if(!g.steps)g.effort=1;
 for(const a of g.rows){
   const u=Math.max(0,g.t-a.reaction),u0=Math.max(0,old-a.reaction);
   if(!u)continue;
   const prev=a.x;
   if(a.finish<Infinity){
     a.v*=Math.exp(-dt*.85);a.x+=dt*a.v;
   }else{
     const dist=t=>curve(t,a.tau,a.fade);
     const dx=(dist(u)-dist(u0))*a.peak*(a.me?g.effort:1);
     a.x+=dx;a.v=dx/dt;
     if(a.me)g.peak=Math.max(a.v,g.peak);
     const line=[30,60,80,100][a.splits.length];
     if(a.x>=line){
       const t=old+dt*(line-prev)/dx;a.splits.push(t);
       if(line===100)a.finish=t;
     }
   }
   a.cycle+=(a.x-prev)/(3.55+clamp(a.v/12)*1.38);
 }
 if(g.p.x>83&&g.t<g.p.finish+.32){
   g.frames.push({t:g.t,rows:g.rows.map(a=>({lane:a.lane,me:a.me,id:a.id,x:a.x,v:a.v,cycle:a.cycle}))});
   if(g.frames.length>300)g.frames.shift();
 }
}
function advance(g,until){
 while(until>g.t+1e-8)integrate(g,Math.min(1/120,until-g.t));
}
