
'use strict';
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];
const glyph={
 run:'M13 4a1.6 1.6 0 1 0 3.2 0A1.6 1.6 0 1 0 13 4M4 10l3-4 5 2 4 4 5-3M12 8l-3 6 6 2 1 6M9 14l-3 5H1',
 watch:'M9 2h6M12 2v3m6 2 2-2M12 6a8 8 0 1 1 0 16 8 8 0 1 1 0-16m0 8 3-4',
 records:'M3 21V11h4v10zm7 0V4h4v17zm7 0V8h4v13z',
 next:'m6 6 6 6-6 6m8-12 6 6-6 6',back:'M21 12H3m7-7-7 7 7 7',
 audio:'M3 9h4l5-5v16l-5-5H3zm12-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
 quiet:'M3 9h4l5-5v16l-5-5H3zm13 1 5 5m-5 0 5-5',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4.8 2.4c-1.4 1-1.8 1.4-1.8 2.6m0 3h.01',
 full:'M3 9V4h6m6 0h6v5m0 6v5h-6m-6 0H3v-5',
 shrink:'M9 3v6H3m12-6v6h6m0 6h-6v6m-6 0v-6H3',
 close:'M6 6l12 12M6 18 18 6',pause:'M8 5v14m8-14v14',
 lock:'M5 10h14v11H5zm3 0V7a4 4 0 1 1 8 0v3m-4 5v2',
 pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0m-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 0:'M1 12l8-7 8 7m-14-1v10h12V11M7 21v-6h4v6m1-14 4-4 7 6m-2-1v10h-3m0-6h.1',
 1:'M2 21h20M4 21V8l5-2v15m0-17 7-2v19m0-12h5v12M12 6v1m0 3v1m0 3v1m-6-4v1m0 3v1m12-4v1m0 3v1',
 2:'M2 9q10-6 20 0l-2 10q-8 4-16 0zm0 0q10 5 20 0M7 12l1 8m9-8-1 8m-4-7v8M4 7V3h4l-1 1m9 2V2h4l-1 1',
 3:'M3 9h18L12 3zM5 11v7m4-7v7m6-7v7m4-7v7M3 18h18M2 21h20',
 4:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20M5 5q7 4 14 0M5 19q7-4 14 0',
 5:'M6 3h12v5q0 7-6 8-6-1-6-8zM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 4v4m-5 1h10'
};
function icon(k){return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${glyph[k]}"/></svg>`}
function button(text,action,style='action'){return `<button data-act="${action}" class="${style}">${text}</button>`}
function primary(text,act){return button(text+icon('next'),act,'action hot')}
const key='sprint-100.1.race',fresh=()=>({s:0,r:0,skills:[0,0,0],extra:0,started:false,complete:false,log:[],pb:null,pr:null,count:0,losses:0});
let d=fresh(),audioOn=false,storageOK=true;
try{let saved=JSON.parse(localStorage.getItem(key));if(saved){d=saved.d;audioOn=saved.audioOn}}catch{storageOK=false}
function save(){
 try{localStorage.setItem(key,JSON.stringify({d,audioOn}))}
 catch{if(storageOK)notify('浏览器无法保存，进度仅在本次游戏有效');storageOK=false}
}
let toastID;
function notify(msg){$('#toast').textContent=msg;$('#toast').hidden=false;clearTimeout(toastID);toastID=setTimeout(()=>$('#toast').hidden=true,2800)}
let ac,master,noiseData,crowd;
function soundOn(){
 if(!audioOn||!window.AudioContext)return;
 if(!ac){
   ac=new AudioContext();master=ac.createGain();master.gain.value=.55;master.connect(ac.destination);
   noiseData=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);
   const data=noiseData.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 }
 if(ac.state==='suspended')ac.resume()
}
function sound(freq,len=.09,vol=.15,delay=0,noise=false){
 if(!audioOn||!ac)return;
 let t=ac.currentTime+delay,a=ac.createGain(),src=noise?ac.createBufferSource():ac.createOscillator();
 if(noise){src.buffer=noiseData;const filter=ac.createBiquadFilter();filter.type='lowpass';filter.frequency.value=freq;src.connect(filter);filter.connect(a)}
 else{src.frequency.setValueAtTime(freq,t);src.frequency.exponentialRampToValueAtTime(freq*.86,t+len);src.connect(a)}
 a.gain.setValueAtTime(vol,t);a.gain.exponentialRampToValueAtTime(.0001,t+len);a.connect(master);src.start(t);src.stop(t+len)
}
function audience(on){
 if(crowd){crowd.src.stop();crowd=null}
 if(!ac||!audioOn||!on)return;
 let src=ac.createBufferSource(),f=ac.createBiquadFilter(),a=ac.createGain();
 src.buffer=noiseData;src.loop=true;f.type='bandpass';f.frequency.value=880;f.Q.value=.72;
 src.connect(f);f.connect(a);a.connect(master);a.gain.value=.012+g.s*.009;src.start();crowd={src,a}
}
let screen='home',g=null,mode='idle',prepared,lastResult,pausedAt;
const panel=$('#panel'),shade=$('#shade');
const keys=`交替按 <kbd>←</kbd> <kbd>→</kbd> 或 <kbd>A</kbd> <kbd>D</kbd>，也可点按左右脚`;
function tool(name,act,k=act){return `<button title="${name}" aria-label="${name}" class="tool" data-act="${act}">${icon(k)}</button>`}
function toolbar(){
 $('#tools').innerHTML=tool(audioOn?'关闭音效':'开启音效','audio',audioOn?'audio':'quiet')+(g?tool('暂停 · Esc','pause'):tool('玩法说明','help'))+tool(document.fullscreenElement?'退出全屏':'全屏','full',document.fullscreenElement?'shrink':'full')
}
function home(){
 stopReplay();
 g=null;mode='idle';screen='home';audience(false);
 $('#home').hidden=false;$('#race').hidden=true;shade.hidden=true;$('#home').inert=false;$('#tools').inert=false;
 $('#start').innerHTML=icon('run')+(d.complete||d.retired?'生涯回顾':d.started?'继续生涯':'开始生涯')+icon('next');
 $('#path').innerHTML=stages.map((a,i)=>button(icon(i)+`<small>${i>d.s?icon('lock'):''}${a.short}</small>`,'stage-'+i,'stop '+(d.complete||i<d.s?'done':i===d.s?'hotspot':''))).join('');
 toolbar()
}
function modal(name,content,close='home',photo=''){
 screen=name;shade.hidden=false;
 $('#home').inert=true;$('#tools').inert=true;
 panel.innerHTML=(close?`<button class="close" aria-label="关闭" data-act="${close}">${icon('close')}</button>`:'')+photo+`<div class="inside">${content}</div>`;
 panel.scrollTop=0;
 (panel.querySelector('.hot')||panel.querySelector('button'))?.focus({preventScroll:true})
}
function head(k,title){return `<div class="eyebrow"><b class="slashes"></b>${k}</div><h2>${title}</h2>`}
function scene(i){return `<div class="scene" style="background-position:center,${i%2*100}% ${Math.floor(i/2)*50}%">${icon('pin')}${stages[i].place}</div>`}
function numbers(values){return `<div class="numbers">${values.map(([k,v])=>`<div><b>${v}</b><small>${k}</small></div>`).join('')}</div>`}
function goal(s,r){
 const a=stages[s],q=a.quota[r],final=r===a.quota.length-1;
 return q===1?'夺得金牌':`前 ${q} 名${final?'进入下一站':'晋级'}`
}
function briefing(s=d.s,practice=false){
 const a=stages[s],locked=s>d.s,r=practice?0:d.r;
 prepared={s,practice};
 const story=locked?`完成${stages[s-1].short}后解锁本站。`:practice?'在这座场地和决赛阵容跑一场。练习成绩单独记录，不影响生涯进度。':r===0&&d.log[0]?.s===s&&d.log[0].age<a.age+d.extra?
 ['这一回，你穿着自己的钉鞋。周教练在终点冲你招了招手。','大巴停在同一个路口。这次，陈野在检录处给你留了一个座位。','还是那条跑道。父亲站在老位置，相机换了一支新镜头。','赛前，陈野递来一只耳机。你们一起看完上次的比赛，谁也没说话。','两年过去，你又走进世锦赛的检录室。这次你听得懂发令员说的每一个词。','四年，换来十秒钟。通道尽头的光涌进来，你把那张旧照片放回包里。'][s]:r===0?a.story:
 (r===a.quota.length-1?'最后一轮。上一轮的成绩已经清零，奖牌只看这一次冲线。':'半决赛检录开始。只有小组前两名能进决赛，最后十米别提前收步。');
 let round=practice?a.quota.length-1:r;
 modal('brief',head(`第 0${s+1} 站　/　${practice?'计时练习':(a.age+d.extra)+' 岁　·　男子 100 米'}`,a.name)+
 `<div class="rounds">${a.quota.map((_,i)=>`<b class="${round===i?'sel':''}">${roundName(s,i)}</b>`).join('')}</div>
 <p>${story}</p><div class="row"><b>${practice?'练习赛':goal(s,round)}</b><span class="hint">${a.times.length+1} 人同场　·　目标每秒 ${a.pace} 次按键</span></div>
 ${locked?'':`<div class="hint">看到「跑！」后${keys}。<br>按重只会掉速。${s===0?'提前按键会重新发令。':'提前起跑将被判抢跑。'}</div>`}
 <div class="actions">${button('返回','home')}${locked?primary('继续生涯','career'):primary(practice?'开始练习':'上跑道','race')}</div>`,'home',scene(s))
}
function help(){
 modal('help',head('HOW TO PLAY','百米怎么跑')+
 `<p><strong>01　等发令</strong><br>穿红衣、头顶有黄色 YOU 标记的是你。听到发令声或看到绿色「跑！」再按第一下。社区赛抢跑会重新发令，之后的正式比赛抢跑会取消本轮资格。</p>
 <p><strong>02　双脚交替</strong><br>${keys}。任一侧都可以先起步，长按无效。下方黄条越满，节奏越好。按重了就换另一侧，别停下来。</p>
 <p><strong>03　冲过终点</strong><br>躯干越线才停表，同成绩按未取整时间判名次。落选可以重跑，也可以加练后从本站第一轮再战。按 Esc 或 P 暂停比赛。</p>
 <div class="hint">本作采用虚构选手和简化晋级赛制。${storageOK?'生涯自动保存在此浏览器。':'本次无法写入本地存档。'}</div>
 <div class="actions">${primary('知道了','home')}</div>`)
}
function records(){
 let rows=d.log.slice(0,10).map(f=>`<tr><td>${f.age} 岁</td><td>${stages[f.s].short} · ${roundName(f.s,f.r)}</td><td>${f.dq?'抢跑':timeText(f.time)+' s'}</td><td>${f.dq?'DQ':'第 '+f.rank+' 名'}</td></tr>`).join('');
 modal('records',head('CAREER RECORDS','生涯档案')+
 numbers([['参赛次数',d.count],['百米最佳 / s',timeText(d.pb)],['练习最佳 / s',timeText(d.pr)]])+
 `<div class="row"><b>${d.complete?'奥运冠军':stages[d.s].short+' · '+(d.retired?'退役':roundName(d.s,d.r))}</b><span>起跑 +${d.skills[0]}　途中跑 +${d.skills[1]}　后程 +${d.skills[2]}</span></div>
 ${rows?`<div class="hint">最近 ${Math.min(10,d.count)} 场正式比赛</div><table>${rows}</table>`:'<p>你的第一张成绩单会留在这里。</p>'}
 <div class="actions">${d.started||d.pr?button('重置存档','reset','link'):''}${primary('返回首页','home')}</div>`)
}
function practiceList(){
 modal('practice',head('TIME TRIAL','选择练习场地')+`<p>已解锁的赛场可反复练习，使用当前训练能力。</p>`+
 stages.map((a,i)=>`<button class="row" style="width:100%;margin:6px 0;${i>d.s?'opacity:.6;border-color:#586984':''}" data-act="stage-${i}" ${i>d.s?'disabled':''}>${icon(i)} ${a.name} ${icon(i>d.s?'lock':'next')}</button>`).join('')+
 `<div class="actions">${button('返回首页','home')}</div>`)
}

let readyAt,setAt,goAt,gunAt,previousMode,token=0;
const pads=$$('[data-step]');
function cue(msg,go=false){$('#cue').textContent=msg;$('#cue').className=go?'go':''}
function countdown(warn=false){
 mode='marks';readyAt=performance.now();setAt=readyAt+(warn?1550:1250);goAt=setAt+rnd(950,1850);
 cue(warn?'抢跑 · 重新就位':'各就位');sound(warn?185:460,.26);
}
function launch(){
 const {s,practice}=prepared;
 g=buildRace(s,practice?stages[s].quota.length-1:d.r,d.skills,practice);
 if(!practice){d.started=true;save()}
 screen='race';shade.hidden=true;$('#tools').inert=false;$('#home').hidden=true;$('#race').hidden=false;
 toolbar();fit();document.activeElement?.blur();
 $('#meet').innerHTML=`${stages[s].short}　/　${practice?'练习':roundName(s,g.r)}<small>${practice?'男子 100 米':goal(s,g.r)}　·　风速 ${g.wind>0?'+':''}${g.wind.toFixed(1)} m/s</small>`;
 pads.forEach(e=>e.className='');countdown();audience(true);loop(++token)
}
function tick(now){
 if(mode==='marks'&&now>=setAt){mode='set';cue('预备');sound(600,.16)}
 if(mode==='set'&&now>=goAt){
   mode='running';gunAt=now;cue('跑！',true);sound(3800,.3,.85,0,true);sound(115,.22,.6);
   if(crowd)crowd.a.gain.setTargetAtTime(.035+g.s*.012,ac.currentTime,.3)
 }
 if(mode!=='running')return;
 const t=(now-gunAt)/1000;
 advance(g,t);
 if(isFinite(g.p.finish)){
  mode='finished';cue(`第 ${rankOf(g)} 名`,rankOf(g)<=g.quota);
  if(crowd)crowd.a.gain.setTargetAtTime(.16,ac.currentTime,.2);
  sound(790,.26);sound(1040,.3,.15,.13);
 }else if(g.t>.68){
  cue(!g.steps?'左右交替按键':g.t-g.last>1.1?'继续交替按键':'')
 }
 if(!isFinite(g.p.finish)&&g.t-(g.steps?g.last:0)>12)pauseGame()
}
function dashboard(){
 const p=g.p;
 $('#clock').textContent=(isFinite(p.finish)?timeText(p.finish):g.t.toFixed(2))+' s';
 $('#progress i').style.width=clamp(p.x,0,100)+'%';
 $('#stats').innerHTML=`<span><b>${Math.floor(Math.min(100,p.x))}</b> / 100 m</span><span><b>${p.v.toFixed(1)}</b> m/s</span><span>第 <b>${rankOf(g)}</b> 名</span>`;
 $('#beat i').style.width=100*(g.steps?g.quality*clamp(g.effort+.03):0)+'%';
 let hz=Math.min(g.hz,1/Math.max(.001,g.t-g.last));
 $('#feedback').textContent=mode==='finished'?'已冲线':mode!=='running'?'等待发令 · 绿灯再按':g.t<g.late?'同侧重复 · 换另一脚':!g.steps?'左右交替 · 不要长按':`${hz.toFixed(1)} / ${g.pace} 次每秒　·　${g.quality>.92&&hz>=g.pace*.94?'节奏极佳':hz<g.pace*.94?'加快交替':'稳住节奏'}　×${g.chain}`;
 pads.forEach((e,i)=>{e.classList.toggle('next',g.foot!==-1&&g.foot!==i);e.classList.toggle('hit',g.foot===i&&g.t-g.last<.092)})
}
function loop(id){
 if(id!==token||screen!=='race'||!g)return;
 const now=performance.now();
 if(mode==='finished'){
  advance(g,(now-gunAt)/1000);
  if(g.t-g.p.finish>.87){finish(false);return}
 }else tick(now);
 render(g,mode!=='marks');dashboard();
 requestAnimationFrame(()=>loop(id))
}
function press(foot){
 if(screen!=='race'||mode==='finished')return;
 const now=performance.now();
 if(mode==='set'||mode==='marks'){
    if(mode==='marks'&&now-readyAt<420)return;
    if(g.s===0||g.practice)countdown(true);
    else finish(true);
    return
 }
 tick(now);if(mode!=='running')return;
 const good=step(g,foot);
 if(good){sound(135+foot*15,.085,.095);sound(730,.07,.13,0,true)}
 else if(good===false)sound(92,.14,.11)
}
function pauseGame(){
 if(screen!=='race'||mode==='finished')return;
 pausedAt=performance.now();previousMode=mode;mode='paused';audience(false);token++;
 modal('pause',head('PAUSE','比赛暂停')+`<p>${keys}。${previousMode==='running'?'继续后直接恢复跑动。':'继续后重新发令。'}</p><div class="actions">${button('退出本场','home')}${primary('继续比赛','resume')}</div>`,'resume')
}
function resume(){
 screen='race';shade.hidden=true;$('#tools').inert=false;
 mode=previousMode;
 if(mode!=='running')countdown();else gunAt+=performance.now()-pausedAt;
 audience(true);loop(++token)
}
function finish(dq){
 mode='results';token++;audience(false);
 const {s,r,p,practice,quota}=g,a=stages[s],final=r===a.quota.length-1;
 for(const x of g.rows)if(!x.me){
  x.finish=x.target;
  x.splits=[30,60,80].map(m=>splitAt(x,m)).concat(x.target);
 }
 const order=g.rows.slice().sort((x,y)=>x.finish-y.finish),rank=order.indexOf(p)+1;
 const passed=!dq&&rank<=quota,won=passed&&final&&s===5;
 const pbKey=practice?'pr':'pb',newPB=!dq&&(!d[pbKey]||p.finish<d[pbKey]);
 if(newPB)d[pbKey]=p.finish;
 if(!practice){
  d.count++;
  d.log.unshift({s,r,age:a.age+d.extra,dq,time:dq?null:p.finish,rank,gap:dq?null:p.finish-order[quota-1].finish});d.log.length=Math.min(d.log.length,40);
  if(passed){
   if(won)d.complete=true;
   else if(final){d.s++;d.r=0}
   else d.r++
  }else d.losses++
 }
 save();lastResult={dq,s,r,p,practice,quota,a,order,rank,passed,won,final,newPB};
 if(dq||(!practice&&!passed)){sound(275,.3);sound(185,.55,.15,.24)}
 else [523,659,784,1046].forEach((n,i)=>sound(n,.44,.12,i*.115));
 resultView(false)
}

function stopReplay(){
 if(screen!=='replay')return;
 token++;$('#replay')?.remove();$('#tools').hidden=false;$('#dashboard').hidden=false;
 cue('');render(g,true);dashboard()
}
function replay(){
 if(!g?.frames.length)return;
 const id=++token,start=performance.now(),t0=g.p.finish-1;
 const frames=g.frames;
 if(screen!=='replay'){
  screen='replay';shade.hidden=true;$('#tools').hidden=true;$('#dashboard').hidden=true;
  $('#race').insertAdjacentHTML('beforeend','<div id="replay">'+button('再看一次','replay')+primary('返回成绩单','rank')+'</div>')
 }
 function draw(now){
  if(token!==id)return;
  const t=Math.min(g.p.finish,t0+(performance.now()-start)*.00025);
  let frame=frames.find(f=>f.t>=t)||frames.at(-1);
  const p=frame.rows[g.player];
  render({...g,rows:frame.rows,p},true);
  $('#clock').textContent=t.toFixed(3)+' s';
  $('#progress i').style.width=clamp(p.x,0,100)+'%';
  cue(t>=g.p.finish?'冲线 · 第 '+lastResult.rank+' 名':'冲线回放　×0.25');
  if(t<g.p.finish)requestAnimationFrame(draw)
 }
 draw(start)
}
function retire(){
 d.retired=true;save();
 const f=d.log[0],medal=f.s===5&&f.r===2&&!f.dq&&f.rank<=3;
 const line=f.dq?'最后一场比赛，计时器没有为你走动。':`最后一次冲线，你跑了 ${timeText(f.time)} 秒。离${f.s===5&&f.r===2?'金牌':'晋级'}还差 ${Math.max(.001,f.gap).toFixed(3)} 秒。`;
 modal('retire',head('尾声　/　'+stages[f.s].short,medal?'带着'+(f.rank===2?'银牌':'铜牌')+'回家':'起跑线的另一边')+
 numbers([['退役年龄',f.age],['正式比赛',d.count],['个人最佳 / s',timeText(d.pb)]])+
 `<p>${line}${medal?'父亲把领奖的照片洗了两份。一份留在家里，一份寄给了周教练。':'回青禾的那趟车上，你把比赛录像看了很多遍。窗外天亮了，你才把手机收起来。'}</p>
 <p>第二年春天，你接过周教练的秒表。报名表上还空着一格。一个孩子站在场边，低头看着自己的帆布鞋。</p>
 <h2>“穿多大？我借你一双。”</h2>
 <div class="hint">退役结局已保存。你仍可以复出，回到退役前的那场比赛。</div>
 <div class="actions">${button('复出再战','return')}${primary('返回首页','home')}</div>`,'home',scene(0))
}
function resultView(detail){
 stopReplay();
 const {dq,s,r,p,practice,quota,a,order,rank,passed,won,final,newPB}=lastResult;
 const title=practice?'练习结束':dq?'抢跑犯规':won?'奥运冠军':passed?(final?'成功晋级':'进入'+roundName(s,r+1)):s===5&&final&&rank<=3?(rank===2?'奥运银牌':'奥运铜牌'):'遗憾止步';
 const diff=p.finish-order[quota-1].finish;
 const reason=dq?'发令前起跑，取消本场资格。下次等绿色「跑！」出现再按键。':practice?'练习成绩不计入正式生涯。':passed?final?a.win:`小组第 ${rank} 名，拿到了${roundName(s,r+1)}席位。下一轮的对手会更快。`:
 `离${quota===1?'金牌':'晋级'}还差 ${Math.max(.001,diff).toFixed(3)} 秒。${a.loss}`;
 const data=order.map((e,i)=>`<tr class="${e.me?'mine':''}"><td>${i+1}</td><td>${e.lane+1}</td><td>${e.name} ${e.country}</td><td>${e.reaction.toFixed(3)}</td><td>${timeText(e.finish)}${!practice&&i<quota?'　✓':''}</td></tr>`).join('');
 let info='';
 if(!dq){
  let rival=order[passed||practice?(rank===1?1:0):quota-1];
  let last=0;
  const parts=p.splits.map((v,i)=>{let row=`<tr><td>${[30,60,80,100][i]} m</td><td>${v.toFixed(3)}</td><td>${(v-last).toFixed(3)}</td><td>${(v-rival.splits[i]>=0?'+':'')+(v-rival.splits[i]).toFixed(3)}</td></tr>`;last=v;return row}).join('');
  let tip=p.reaction>.32?'起跑慢了。预备时把两根手指搭在键上，看到绿灯立刻按第一下。':g.miss>3?'同一侧重复按得有些多，试试放慢一点，左右手保持均匀。':g.steps/(p.finish-p.reaction)<g.pace*.94?'交替频率偏低。别等按键完全弹起才换手，最后二十米保持频率。':'节奏不错。下次试着在第一步后就跟上目标频率，跑过终点再放松。';
  info=`<div class="tabs">${button('本场排名','rank',detail?'':'sel')}${button('分段复盘','split',detail?'sel':'')}${button('冲线回放','replay','')}</div>`+
    (detail?`<table><tr><th>距离</th><th>累计 / s</th><th>分段 / s</th><th>对${rival.name} / s</th></tr>${parts}</table>
    <p class="hint">最高速度 ${g.peak.toFixed(2)} m/s　·　连续交替 ${g.best} 次　·　重复 ${g.miss} 次<br>${tip}</p>`:
    `<table><tr><th>名次</th><th>道次</th><th>选手</th><th>反应 / s</th><th>成绩 / s</th></tr>${data}</table>`)
 }
 let choices=practice?primary('再练一次','race'):passed?primary(won?'回顾生涯':'继续生涯',won?'ending':'career'):(d.skills.some(v=>v<3)&&d.extra+[1,1,1,1,2,4][s]<=14?button('休赛期加练','train'):'')+primary('重跑本轮','race');
 if(!practice&&!passed&&s>=3)info+=button('选择退役 · 回到青禾','retire','link epilogue');
 modal('result',head(`${a.short}　/　${practice?'计时练习':roundName(s,r)}${newPB?'　·　个人最佳':''}`,title)+
 (!dq?numbers([['名次',rank+' / '+g.rows.length],['成绩 / s',timeText(p.finish)],['反应 / s',p.reaction.toFixed(3)] ]):'')+
 `<p>${reason}</p><div class="actions">${button('首页','home','link')}${choices}</div>${info}`,'home')
}
function training(){
 const years=[1,1,1,1,2,4][d.s];
 modal('train',head('OFF SEASON','休赛期加练')+
 `<p>选择一项专项训练，提升对应赛段的速度和容错。${years} 年后，你将从${stages[d.s].short}第一轮重新出发。每项最多加练 3 次。</p>`+
 ['起跑加速　0–30 m','途中跑　30–70 m','冲刺耐力　70–100 m'].map((v,i)=>`<button class="row" style="width:100%" ${d.skills[i]>=3?'disabled':''} data-act="skill-${i}">${v}<b>${d.skills[i]===3?'已满':d.skills[i]+' → '+(d.skills[i]+1)}</b></button>`).join('')+
 `<div class="actions">${button('返回成绩单','rank')}</div>`,'rank')
}
function ending(){
 modal('ending',head('OLYMPIC CHAMPION','从青禾中学，到世界之巅')+
 numbers([['起跑年龄',16],['夺冠年龄',24+d.extra],['个人最佳 / s',timeText(d.pb)]])+
 `<p>从第一次穿上借来的钉鞋，到站上奥运会最高领奖台，你参加了 ${d.count} 场比赛，其中 ${d.losses} 次没能过关。那张旧照片背后，又多了一行字。</p><h2>“明早，操场见。”</h2>
 <div class="actions">${button('生涯档案','records')}${primary('返回首页','home')}</div>`,'home',scene(5))
}
function action(act){
 if(act==='audio'){audioOn=!audioOn;soundOn();if(master)master.gain.value=audioOn?.55:0;if(g&&screen==='race')audience(true);toolbar();save();sound(640);return}
 soundOn();if(act!=='race'&&act!=='resume')sound(540,.065,.075);
 if(act.startsWith('stage-')){let i=+act.split('-')[1];briefing(i,i<d.s||d.complete||(d.retired&&i===d.s)||screen==='practice');return}
 if(act.startsWith('skill-')){
   let i=+act.split('-')[1];if(screen!=='train'||d.skills[i]>=3)return;
   d.skills[i]++;d.extra+=[1,1,1,1,2,4][d.s];d.r=0;save();briefing();return
 }
 switch(act){
  case 'home':home();break;
  case 'help':help();break;
  case 'career':d.retired?retire():d.complete?ending():briefing();break;
  case 'retire':retire();break;
  case 'return':d.retired=false;save();briefing();break;
  case 'replay':replay();break;
  case 'practice':d.s>0?practiceList():briefing(0,true);break;
  case 'records':records();break;
  case 'race':launch();break;
  case 'pause':pauseGame();break;
  case 'resume':resume();break;
  case 'split':resultView(true);break;
  case 'rank':resultView(false);break;
  case 'train':training();break;
  case 'ending':ending();break;
  case 'reset':modal('reset',head('RESET','清空全部生涯和练习成绩？')+'<p>清空后无法恢复。</p><div class="actions">'+button('确认清空','erase')+primary('保留存档','records')+'</div>','records');break;
  case 'erase':d=fresh();save();home();break;
  case 'full':if(!document.fullscreenEnabled){notify('当前浏览器无法进入全屏');break}
   (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>notify('当前浏览器无法进入全屏'));break
 }
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b)action(b.dataset.act)});
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.code==='Escape'||e.code==='KeyP'){
   if(e.repeat)return;
   if(screen==='replay')resultView(false);
   else if(screen==='race')pauseGame();
   else if(screen==='pause')resume();
   else if(screen!=='home'&&e.code==='Escape')action(panel.querySelector('.close')?.dataset.act||'home');
   return
 }
 if(screen==='race'){
  const k=['ArrowLeft','ArrowRight','KeyA','KeyD'].indexOf(e.code);
  if(k!==-1){e.preventDefault();if(!e.repeat)press(k%2)}
 }else if((e.code==='Enter'||e.code==='Space')&&!e.repeat&&document.activeElement.tagName!=='BUTTON'){
  e.preventDefault();(screen==='home'?$('#start'):panel.querySelector('.hot'))?.click()
 }
});
pads.forEach((b,i)=>b.addEventListener('pointerdown',e=>{e.preventDefault();press(i)}));
window.addEventListener('blur',pauseGame);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame()});
window.addEventListener('resize',()=>{if(g){fit();render(g,mode!=='marks')}});
document.addEventListener('fullscreenchange',toolbar);
$$('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)));
$('.wind').innerHTML=Array.from({length:16},()=>`<i style="top:${rnd(4,85)}%;animation-delay:-${rnd(0,7)}s;animation-duration:${rnd(3,8)}s"></i>`).join('');
home();
