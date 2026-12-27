// 遊戲引擎：只處理狀態與規則，不碰畫面，可在 Node 中執行測試
const E=(()=>{
let G=null;
const R=Math.random, ri=(a,b)=>a+Math.floor(R()*(b-a+1)), pick=a=>a[Math.floor(R()*a.length)],
 cl=(v,a,b)=>Math.max(a,Math.min(b,v)), avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0, sum=a=>a.reduce((x,y)=>x+y,0);
const uid=()=>++G.uid;
const RG=['kr','jp','sea','we'];
let fx=()=>{};
const art=id=>G.artists.find(a=>a.id==id), grp=id=>G.groups.find(g=>g.id==id), stf=id=>G.staff.find(s=>s.id==id);
const mem=g=>g.m.map(art).filter(Boolean), live=g=>mem(g).filter(a=>!a.off);
const gf=g=>sum(RG.map(r=>g.fans[r]));
const fans=()=>sum(G.groups.map(gf));
const date=(d=G.day)=>({y:Math.floor(d/336)+1,m:Math.floor(d%336/28)+1,w:Math.floor(d%28/7)+1,d:d%7});
const RMAX=5,LVX=[0,1,2,3,3.7,4.4]; // 4、5 級的加成遞減
const roomLv=t=>LVX[Math.max(0,...G.rooms.map(r=>r&&r.t==t?r.lv:0))];
const roleSk=r=>{const s=G.staff.filter(x=>x.role==r&&!x.study).map(x=>x.sk).sort((a,b)=>b-a);return s.length?Math.min(110,s[0]+sum(s.slice(1))*.08):0};
const log=(t,c='')=>{G.log.unshift({d:G.day,t,c});G.log.length>60&&G.log.pop()};
// 會跳視窗的事件進 G.queue；CARD 這幾種第一次才跳，之後改成不暫停的小卡片，記在 G.news（最近 20 則）
// 自己管的團滿 3 團後，回歸和演唱會結果也改用小卡片。G.pop 為真時全部跳視窗；q 為真時只留紀錄、不出卡片
const CARD=['over','deal','aceann','aceend','bigre','clash','tour','stage'],
 isCard=e=>['release','show'].includes(e.k)?!e.r?.debut&&G.groups.filter(g=>g.debut&&!g.ai?.on).length>=3:CARD.includes(e.f||e.k)&&!e.one,
 news=e=>{e.id=uid();e.day=G.day;G.news=[e,...(G.news||[])].slice(0,20)},
 push=e=>{if(!G.pop&&isCard(e)){const k=e.f||e.k,F=G.fst=G.fst||{};if(F[k]||['release','show'].includes(k))return news(e);F[k]=1;e.fst=1}e.id=uid();G.queue.push(e)};
const money=(n,cat)=>{n=Math.round(n);G.money+=n;G.led[cat]=(G.led[cat]||0)+n;if(n>0)G.inc+=n;else G.exp-=n};
const pay=(n,cat)=>{if(G.money<n)return false;money(-n,cat);return true};
// 團體收入：先還清培訓與製作債務，之後依分成比例付給藝人
// 給星光點：代管中的團打折，不滿一點的存進 G.spf
const addSp=(n,g)=>{if(g?.ai?.on)n*=D.star.ai;const v=(G.spf||0)+n,w=Math.floor(v+1e-6);G.spf=Math.max(0,v-w);G.sp+=w};
const earn=(g,n,cat)=>{money(n,cat);if(!g)return;g.total+=n;g.mi=(g.mi||0)+n;if(g.ai?.on){money(-n*.05,'經紀人代管獎金');g.mi-=n*.05}g.debt-=n;if(g.debt<0){money(g.debt*g.cut,'藝人分成');g.mi+=g.debt*g.cut;mem(g).forEach(a=>a.str=cl(a.str-g.cut*4,0,100));g.debt=0}};
const invest=(g,n)=>{if(g){g.debt+=n;g.mi=(g.mi||0)-n}};
// 規模成本：粉絲越多，製作與宣傳的行情越高
const scale=g=>g?Math.max(1,(gf(g)/2e5)**.6):1;
const mg=k=>(G.mega[k]?.lv||0), asset=()=>sum(Object.entries(G.mega).map(([k,m])=>m.inv*(k=='space'?1.15:1)))+sum(G.subs.map(s=>s.v));
const rev12=()=>sum(G.hist.slice(-12).map(h=>h.inc))+G.inc;
const value=()=>Math.round(Math.max(0,G.money)*.6+asset()*.95+rev12()*3+fans()*.9+D.offices[G.office].c*.7);
const rank=()=>{if(!G.rivals.length)return 1;const v=value(),n=G.rivals.filter(r=>r.v>v).length;return n<G.rivals.length?n+1:Math.max(n+1,Math.min(100,Math.round(n+1+Math.log(Math.min(...G.rivals.map(r=>r.v))/Math.max(v,3000))*24)))};
const maxGrp=()=>D.offices[G.office].grp+(G.st.label?4:0);

// 依星探能力與地點挑一位還沒登場的真實藝人；該地區沒人了就從全名單找
const STK=['vo','da','ra','vi','ch'];
function pickReal(o){
 const used=new Set([...G.artists,...G.cands].map(a=>a.n)),Z=D.zone,aim=6.9+(o.sk||20)/36;
 const free=ROSTER.filter(r=>!r.left&&!used.has(r.n)&&!rtWait(r.n)&&(!o.g||r.g==o.g)),local=free.filter(r=>o.nat=='mix'||(Z[o.nat]||['kr']).includes(r.nat)),l=(local.length?local:free).map(r=>{const top=avg(r.p.slice().sort((a,b)=>b-a).slice(0,3)),fit=sum(STK.map((k,i)=>((o.b||{})[k]||0)*(r.p[i]-6)));return[r,(Math.exp(-((top-aim)**2)*1.2)+.05)*Math.exp(fit/30),top]});
 let t=R()*sum(l.map(x=>x[1]));for(const x of l){t-=x[1];if(t<=0)return x}return l[l.length-1]||null}
const topOf=r=>avg(r.p.slice().sort((a,b)=>b-a).slice(0,3));
// 退役藝人：告別後一年內不會出現在招募，之後以年輕的版本重新出現，潛力升一級、四維 +5；原本是 S 級的改成四維 +10
// G.rt 以姓名記錄 {d 退役日, p 當時潛力, g 團名, w 大賞數, c 第幾次, l 1 是續約時離開}。加成只看上一次的潛力，不累加能力
const RTY=336,rtWait=n=>{const x=G.rt?.[n];return x?Math.max(0,x.d+RTY-G.day):0},potG=p=>p>1.45?'S':p>1.2?'A':p>.95?'B':p>.75?'C':'D';
const toRt=(g,ms,w,l=0)=>{G.rt=G.rt||{};for(const a of ms)if(a.real)G.rt[a.n]={d:G.day,p:a.pot,g:g.n,w,c:a.rn?.c||1,l}};
function again(a){const x=G.rt?.[a.n];if(!x)return a;const s=potG(x.p)=='S',b=s?10:5;a.pot=s?x.p:Math.min(1.8,x.p+.25);STK.forEach(k=>a[k]=Math.min(85,a[k]+b));a.rn={c:x.c+1,b,p0:potG(x.p),p1:potG(a.pot),g:x.g,w:x.w};return a}
function mkArtist(o={}){
 const rr=o.who?[o.who,0,topOf(o.who)]:pickReal(o);if(rr){const[r,,top]=rr,a={id:uid(),n:r.n,g:r.g,nat:r.nat,real:1,src:r.src,pf:r.p,age:ri(18,20)};STK.forEach((k,i)=>a[k]=Math.round(cl(1+r.p[i]*2.9+ri(-3,3)+(o.sk||0)*.17+((o.b||{})[k]||0)*.6,5,78)));
  return again(Object.assign(a,{fit:ri(22,45),la:r.nat=='kr'?ri(0,15):ri(35,55),pot:cl(.72+(top-7)*.2+(R()-.5)*.3+(o.sk||0)*.003+(o.pot||0)+(o.luck&&R()<.18?.3:0)+(G.st.acad?.12:0)+mg('school')*.02,.6,1.8),sta:100,str:o.ex?35:ri(5,15),pop:0,tr:r.tr||pick(Object.keys(D.traits)),gid:0,join:G.day,sched:null,off:null,jobs:[],look:lookOf(r)}))}
 const g=o.g||(R()<.5?'f':'m');let nat='kr';
 if(o.nat=='jp')nat='jp';else if(o.nat=='sea')nat=pick(['th','tw']);else if(o.nat=='we')nat=pick(['us','us','au']);else if(o.nat=='mix')nat=pick(['kr','jp','th','tw','us','au']);
 const used=new Set([...G.artists,...G.cands].map(a=>a.n));let n,k=0;
 do{n=nat=='kr'?pick([...D.sur])+pick(g=='f'?D.fn:D.mn):pick(D.for[nat][g])}while(used.has(n)&&k++<30);
 const sk=o.sk||0,b=o.b||{},st=x=>Math.round(cl(ri(8,26)+sk*.17+(b[x]||0)+(R()<.12?14:0),5,78));
 const pot=cl(.6+R()*.55+sk*.004+(o.pot||0)+(G.st.acad?.12:0)+(o.luck&&R()<.18?.45:0),.5,1.8);
 return{id:uid(),n,g,nat,age:ri(16,20),vo:st('vo'),da:st('da'),ra:st('ra'),vi:st('vi'),ch:st('ch'),fit:ri(20,45),la:nat=='kr'?ri(0,15):ri(35,55),pot,
  sta:100,str:o.ex?35:ri(5,15),pop:0,tr:pick(Object.keys(D.traits)),gid:0,join:G.day,sched:null,off:null,jobs:[],
  look:{h:ri(0,9),s:ri(0,2),c:ri(0,7),hs:ri(0,4),g}}}
const mkStaff=(role,lo,hi,sx=pick(['f','m']))=>({id:uid(),n:pick([...D.sur])+pick(D.staffn[sx]),role,sk:ri(lo,hi),gid:0,focus:'all',cd:0,task:null,study:0,look:{h:ri(0,3),s:ri(0,2),c:ri(0,7),hs:ri(0,4),g:sx}});
const wage=s=>Math.round((130+s.sk*3.4+Math.max(0,s.sk-45)**1.7*1.1)*(1+G.office*.3));
const pscore=a=>avg([a.vo,a.da,a.ra,a.vi,a.ch].sort((x,y)=>y-x).slice(0,3));
// 四維平均：聲樂、舞蹈、饒舌、視覺。35 可出道、45 即戰力（門檻依 test/debut.js 模擬訂定）
const quad=a=>(a.vo+a.da+a.ra+a.vi)/4;
const PL=k=>G.pol[k]?D.pols[k]:null;
const signFee=a=>Math.round((100+pscore(a)**1.6*1.2*a.pot)*(1+(PL('elite')?.c||0))/10)*10;

function create(name){
 G={v:2,uid:0,name:name||'星途娛樂',a0:0,day:0,money:60000,rep:50,office:0,rooms:[{t:'office',lv:1,x:0,y:0},{t:'dance',lv:1,x:4,y:0}],deco:[{t:'plant',x:0,y:7}],sp:0,cmb:[],seen:{},evl:[],tips:{},tut:0,staff:[],artists:[],cands:[],groups:[],offers:[],log:[],queue:[],
  rel:{tv:10,brand:5,fest:15,sea:0,digi:10},st:{},rivals:D.rivals.map(([n,v])=>({n,v})),hist:[],led:{},lastLed:{},inc:0,exp:0,releases:[],known:{},
  trend:{g:0,c:0},sched:'VDVDAXX',mission:0,mv:1,loan:0,bail:0,ended:false,pol:{},auto:true,flags:{jobs:0,wins:0,shows:0,awards:0,disband:0},mega:{},subs:[],trophy:{},awE:[]};
 G.ao=D.aces.list.map(x=>R()*x[1].length|0);newTrend();scan(true);
 const s=mkStaff('scout',22,28),m=mkStaff('mgr',24,30);G.staff.push(s,m);
 for(const g of['f','f']){const a=mkArtist({g,sk:20});a.pot=Math.max(a.pot,1);G.artists.push(a)}
 log('公司成立！兩名練習生願意跟著你打拼。','good');
  return G}
function newTrend(){G.trend={g:ri(0,8),c:ri(0,8)}}

// ---- 每日 ----
const schedOf=a=>a.sched||(a.gid?grp(a.gid).sched:G.sched);
const cur=(jobs,d=G.day)=>jobs.find(j=>j.d0<=d&&d<j.d0+j.days);
function activity(a,d=G.day){
 if(a.off)return{k:'off'};const g=a.gid&&grp(a.gid);
 const j=cur(a.jobs,d)||(g&&cur(g.jobs,d));if(j)return{k:'job',j};
 if(g&&g.promo&&g.promo.left>0&&[3,6].includes(d%7))return{k:'show'};
 return{k:schedOf(a)[d%7]}}
// 健康管理師：全員活動時少扣體力，能力 100 時 -20%
const careK=()=>1-Math.min(1,roleSk('care')/100)*.2;
function doDay(a){
 const ac=activity(a),g=a.gid&&grp(a.gid),fitF=(1.35-a.fit/160)*(a.tr=='frail'?1.25:1)*careK();
 let ds=4+roomLv('cafe')*1.5+cb('sta')+dc('vend')*.5+dc('onggi')*.5+dc('sofa')*.2,S=D.stress,dst=-a.str*(roomLv('care')*S.room+roleSk('care')*S.care)-cb('calm')-dc('plant')*.15-dc('sofa')*.2;
 if(g&&mem(g).some(x=>x.tr=='sunny'))dst-=.6;
 dst+=(PL('img')?.str||0)+(PL('save')?.str||0);
 if(ac.k=='off'){a.sta=cl(a.sta+12,0,100);a.str=cl(a.str-5,0,100);if(a.off.until<=G.day){log(`${a.n}${a.off.why=='兵役'?'退伍':'恢復活動'}了！`,'good');a.off=null}return}
 if(ac.k=='job'||ac.k=='show'){ds-=17*fitF;dst+=3.2;a.pop+=.15}
 else{const A=D.acts[ac.k];
  if(ac.k=='X'){ds+=A.sta*(1+roomLv('dorm')*.18+cb('rest'))*(a.tr=='sleepy'?1.4:1);dst-=(S.rest+S.pct*a.str)*(1+roomLv('dorm')*S.dorm)}
  else{ds+=A.sta*fitF;dst+=A.str*(a.tr=='hard'?1.2:1)*(G.pol.night?1.25:1);
   if(ac.k=='S'){if(g&&g.debut){addFans(g,(6+gf(g)**.72*.05)*(1+roleSk('pd')/120+roomLv('content')*.2)*(a.tr=='fan'?2:1)*(.6+a.ch/100)/Math.sqrt(g.m.length)*.7);a.pop+=.1}}
   else{const rl=roomLv(A.room),cap=ac.k=='G'||ac.k=='L'?100:a.pf&&STK.includes(A.s)?cl(50+a.pot*30+(a.pf[STK.indexOf(A.s)]-7)*7,50,100):cl(50+a.pot*36,60,100),v=a[A.s],apt=a.pf&&STK.includes(A.s)?.2+a.pf[STK.indexOf(A.s)]*.115:1;
    let gain=.95*apt*a.pot*(rl?1+(rl-1)*.18:.6)*(1+roleSk(A.role)/130)*Math.max(.04,1-v/cap)*(1+cb('train')+exN('mic')*.01+dc('juke')*.015+mg('school')*.05)*(G.st.acad?1.15:1)*(G.pol.night?1.2:1)*(!a.gid&&PL('elite')?1+D.pols.elite.g:1)*(a.tr=='hard'?1.2:1)*(ac.k=='L'&&a.tr=='lang'?2:1)*(a.sta<25?.4:1)*(a.str>70?.6:1);
    const o=Math.floor(v);a[A.s]=Math.min(100,v+gain);const w=Math.floor(a[A.s]);if(w>o){if(Math.floor(w/D.star.step)>Math.floor(o/D.star.step))addSp(D.star.train,grp(a.gid));if(R()<.6)fx('up',a.id,D.acts[ac.k].n+' +1')}}}}
 if(g&&g.proj)ds-=2;
 a.sta=cl(a.sta+ds,0,100);a.str=cl(a.str+dst,0,100);
 if(a.sta<8&&R()<.12){a.off={why:'過勞休養',until:G.day+ri(7,16)};a.str+=5;G.rep=cl(G.rep-2,0,100);log(`${a.n}體力歸零，暫停活動休養。`,'bad');push({k:'info',f:'over',an:a.n,dd:a.off.until-G.day,t:'團員過勞了',x:`${a.n}${a.real?'體力歸零，需要休養一陣子':'因為體力透支被送醫，需要休養一陣子'}。粉絲在網路上要求公司保障休息時間。\n\n名聲 -2。請檢查課表，每週至少留兩天休息。`,aid:a.id})}
 else if(a.str>92&&R()<.05){if(!a.gid){G.artists=G.artists.filter(x=>x!=a);log(`${a.n}${a.real?'結束了培訓合約':'壓力太大，離開了公司'}。`,'bad');push({k:'info',t:'練習生離開',x:`${a.real?`${a.n}決定結束培訓合約，另尋發展。`:`${a.n}留下一封信：「謝謝大家，但我撐不下去了。」`}\n\n壓力超過 90 會有人離開，記得安排休息或聘請健康管理師。`,look:a.look})}
  else{a.off={why:a.real?'長假休息':'心理休養',until:G.day+ri(21,42)};a.str=55;log(`${a.n}暫停活動休息。`,'bad');push({k:'info',t:'暫停活動公告',x:a.real?`${a.n}的壓力值過高，公司安排了一段長假。`:`${a.n}出現焦慮症狀，經與家人討論後暫停活動，專心休養。`,aid:a.id})}}
}
const capK=n=>1+(crew(n)-1)*D.crew.cap; // 成員多，能打動的族群也更廣
const CAP={kr:2.5e6,jp:4e6,sea:1.1e7,we:1.6e7}; // 單一團體在各市場的飽和上限
// 全團外語平均帶來的海外漲粉加成，只加不扣，滿分 +30%
const langAvg=ms=>ms.length?avg(ms.map(a=>a.la)):0,langK=ms=>1+langAvg(ms)*.003;
function addFans(g,n,bias){
 n*=(.7+G.rep/160)*(n>0?(1+mg('media')*.04)*(1+(PL('fan')?.f||0)):1);const ps=PL('sea');const ms=mem(g),w={kr:.62,jp:.13,sea:.17,we:.08},la=langAvg(ms)/100,lk=langK(ms),sz=gf(g);
 w.jp+=ms.filter(a=>a.nat=='jp').length*.05+la*.05;w.sea+=ms.filter(a=>D.zone.sea.includes(a.nat)).length*.05+la*.05;w.we+=ms.filter(a=>D.zone.we.includes(a.nat)).length*.05+la*.1+Math.min(.3,sz/2e7);
 if(sz>5e5)w.kr*=.6;if(bias)w[bias]+=.8;const t=sum(Object.values(w));
 for(const r of RG)g.fans[r]=Math.max(0,g.fans[r]+n*w[r]/t*(n>0?Math.max(0,1-(g.fans[r]/CAP[r]/capK(ms.length))**.6):1)*(n>0&&r!='kr'?lk:1)*(n>0&&ps?(r=='kr'?1-ps.k:1+ps.o):1)*(n>0&&r=='jp'&&G.st.japan?1.6:1)*(n>0&&r=='we'&&G.st.usa?1.8:1));g.peak=Math.max(g.peak||0,gf(g))}

// ---- 星探 ----
function sendScout(sid,lid,rep,sex=''){const s=stf(sid),l=D.locs.find(x=>x.id==lid);if(!s||s.task||s.study||G.office+1<l.o)return'現在不能派遣';if(!pay(l.c,'星探'))return'資金不足';s.sex=sex;s.rp=null;s.task={l:lid,left:l.days,rep:!!rep,g:sex};return''}
// 指定招募：鎖定一位藝人，成功率看星探能力、公司名聲與對方實力
const tgtCost=r=>Math.round(600*2.2**(topOf(r)-5)/10)*10;
const SIN=30; // 招募誠意：每一級花這麼多星光點，該次成功率 +10%
const tgtP=(s,r,sin)=>Math.min(.95,(+sin||0)*.1+cl(.08+s.sk/100*.95+G.rep/600+G.office*.03-(topOf(r)-6)*.13,.03,.95));
const sinNeed=(s,r)=>Math.ceil((.95-tgtP(s,r))*10-1e-9); // 加到最高 95% 需要幾級，超過的不收
// 自動重複派遣：名額滿了或資金不夠就關掉
const full=()=>G.artists.length>=D.offices[G.office].tr;
const repSet=(sid,on)=>{const t=stf(sid)?.task;if(!t||t.who)return'這名星探現在沒有在外面找人';if(on&&full())return'藝人名額已滿，先空出名額才能自動重複';t.rep=!!on;return''};
const REPN=8; // 資金低於幾趟的費用就停
const repWhy=l=>full()?'藝人名額已滿':G.money<=l.c*REPN?`資金低於 ${REPN} 趟的費用（${fmt(l.c*REPN)}）`:'';
// 簽滿的當下就說明：自動重複停下來，還在外面的星探帶回來的人會簽不下
function repStop(){const S=G.staff.filter(s=>s.role=='scout'),off=S.filter(s=>s.task?.rep||s.rp),out=S.filter(s=>s.task);for(const s of off){if(s.task)s.task.rep=false;s.rp=null}
 if(!off.length&&!out.length)return;const x=[off.length?`${off.map(s=>s.n).join('、')}的自動重複已關閉，不會再自動出門。`:'',...out.map(s=>`${s.n}還在${s.task.who?'':'外面找人：'}${taskN(s.task)}，${s.task.left} 天後回來，帶回的人現在簽不下。`),'可以先搬到更大的據點，或和藝人解約。'].join('');
 log(`藝人名額已滿。${off.length?`${off.map(s=>s.n).join('、')}的自動重複已關閉。`:''}`,'info');push({k:'info',t:`藝人名額已滿（${G.artists.length} / ${D.offices[G.office].tr}）`,x})}
// 自動重複：等玩家看完這批候選人，確認還有名額和資金才再出門
function repGo(){for(const s of G.staff)if(s.rp&&!G.queue.some(e=>e.k=='cands'&&e.staff==s.id&&e.ids.some(i=>G.cands.some(a=>a.id==i)))){const t=s.rp,l=D.locs.find(x=>x.id==t.l);s.rp=null;const off=repWhy(l)||sendScout(s.id,t.l,true,t.g);if(off){log(`${off}，${s.n}的自動重複已關閉。`,'info');push({k:'info',t:'星探這次沒有再出門',x:`${off}，${s.n}的自動重複已關閉。之後可以到「團隊」重新派任務。`,staff:s.id})}}}
function sendTarget(sid,n,sin){const s=stf(sid),r=ROSTER.find(x=>x.n==n&&!x.left);if(!s||s.task||s.study||!r)return'現在不能派遣';if([...G.artists,...G.cands].some(a=>a.n==n))return'已經在公司了';if(rtWait(n))return`${n}剛退役，還要 ${Math.ceil(rtWait(n)/28)} 個月才會重新出現`;if(G.staff.some(x=>x.task?.who==n))return'已有星探在接觸';sin=Math.min(+sin||0,sinNeed(s,r));if(G.sp<sin*SIN)return'星光點不足';if(!pay(tgtCost(r),'星探'))return'資金不足';G.sp-=sin*SIN;s.task={who:n,left:12,sin};return''}
const taskN=t=>t.who?`接觸${t.who}`:D.locs.find(l=>l.id==t.l).n;
function scoutBack(s){
 if(s.task.who){const r=ROSTER.find(x=>x.n==s.task.who),win=R()<tgtP(s,r,s.task.sin);s.task=null;s.sk=Math.min(99,s.sk+.6);if([...G.artists,...G.cands].some(a=>a.n==r.n))return;
  if(win){const a=mkArtist({who:r,sk:s.sk});G.cands.push(a);push({k:'cands',ids:[a.id],loc:`${r.src} ${r.n} 的約談`,staff:s.id});log(`${s.n}說服了${r.n}前來面談。`,'good')}else{log(`${s.n}沒能約到${r.n}，下次再試。`,'info');push({k:'info',f:'deal',an:r.n,t:'這次沒有談成',x:`${r.n}目前沒有加入的打算。星探能力、公司名聲和據點越好，成功率越高，隨時可以再試一次。`,staff:s.id})}return}
 const t=s.task,l=D.locs.find(x=>x.id==t.l);s.task=null;s.sk=Math.min(99,s.sk+.5);
 const n=l.num||(R()<s.sk/130?2:1),c=[];for(let i=0;i<n;i++){const a=mkArtist({g:t.g||undefined,b:l.b,pot:l.pot,sk:s.sk,nat:l.nat,luck:l.luck,ex:l.id=='ex'});c.push(a);G.cands.push(a)}
 let off='';if(t.rep){off=repWhy(l);if(!off)s.rp={l:l.id,g:t.g}}
 if(off)log(`${off}，${s.n}的自動重複已關閉。`,'info');push({k:'cands',ids:c.map(a=>a.id),loc:l.n,staff:s.id,off})}
function sign(id){const a=G.cands.find(x=>x.id==id);if(!a)return'';if(G.artists.length>=D.offices[G.office].tr)return'藝人名額已滿，請先升級據點';if(!pay(signFee(a),'簽約'))return'資金不足';G.cands=G.cands.filter(x=>x!=a);a.join=G.day;G.artists.push(a);log(`簽下練習生${a.n}。`,'good');if(full())repStop();return''}
// 只婉拒這一批，其他星探同一天帶回來、還沒看過的人要留著
const dropCands=ids=>{G.cands=ids?G.cands.filter(a=>!ids.includes(a.id)):[];repGo()};
// 解約：練習生直接離開；團員離開會影響團體，最後一人離開時團體解散
const REL={fan:.08,str:10,rep:2};
function release(id){
 const a=art(id);if(!a)return;const g=a.gid&&grp(a.gid);G.artists=G.artists.filter(x=>x!=a);if(!g){log(`與練習生${a.n}解約。`);return}
 g.m=g.m.filter(x=>x!=a.id);G.offers=G.offers.filter(o=>o.aid!=a.id);
 if(g.debut)G.rep=cl(G.rep-REL.rep,0,100);log(`${a.n} 與公司解約，離開 ${g.n}。`,'bad');
 if(!mem(g).length){disband(g.id);return}
 if(g.lead==a.id)g.lead=mem(g).slice().sort((x,y)=>y.age-x.age)[0].id;
 mem(g).forEach(x=>x.str=Math.max(x.str,Math.min(85,x.str+REL.str)));if(g.debut)for(const r of RG)g.fans[r]*=1-REL.fan}

// ---- 員工 ----
function recruit(role,ch){const c=D.channels[ch];if(G.office+1<c.o)return'據點等級不足';if(G.staff.length>=D.offices[G.office].staff)return'員工名額已滿，請先升級據點';if(!pay(c.c,'招募'))return'資金不足';G.hire=[0,1,2].map(()=>mkStaff(role,c.lo,c.hi));return''}
function hire(id){const s=(G.hire||[]).find(x=>x.id==id);if(!s)return'';G.staff.push(s);G.hire=null;log(`${D.roles[s.role].n}${s.n}加入公司。`,'good');if(s.role=='mgr'){const g=G.groups.find(g=>!G.staff.some(x=>x.role=='mgr'&&x.gid==g.id));if(g)s.gid=g.id}return''}
const fire=id=>{const s=stf(id);if(s){money(-wage(s)*2,'資遣費');G.staff=G.staff.filter(x=>x!=s)}};
const studyCost=s=>Math.round(s.sk*s.sk*.6+200);
function study(id){const s=stf(id);if(s.study||s.task)return'目前沒空';if(s.sk>=99)return'能力已達頂點';if(!pay(studyCost(s),'進修'))return'資金不足';s.study=10;return''}
function mgrAct(sid,aid){const s=stf(sid),A=D.mgrActs.find(x=>x.id==aid);if(s.study)return'進修中，結束後才能安排';if(s.cd>0)return`${s.cd} 天後才能再安排`;if(!pay(A.c,'公關費'))return'資金不足';s.cd=7;s.sk=Math.min(99,s.sk+.3);
 if(A.rel)G.rel[A.rel]=cl(G.rel[A.rel]+A.v*(.6+s.sk/100),0,100);else{const g=grp(s.gid);(g?mem(g):G.artists).forEach(a=>a.str=cl(a.str-15,0,100))}return''}

// 動用人情：把高人脈換成一次性的大機會
const FAV_MIN=80,FAV_COST=50;
const favOff=(k,g)=>!g?.debut?'尚未出道':g.fv?.[k]?'已安排，等待使用':G.rel[k]<FAV_MIN?`關係需達 ${FAV_MIN}`:g.hiatus&&k=='brand'?'活動暫停中':'';
function favor(k,gid){
 const g=grp(gid),e=favOff(k,g),F=D.favors[k];if(e)return e;
 if(k=='brand'){
  const f=gf(g),j=D.jobs.filter(j=>j.cat==k&&!j.solo&&f>=j.min).sort((a,b)=>b.min-a.min)[0];
  G.offers.unshift({id:uid(),n:j.n,cat:k,days:j.days,s:j.s,r:j.r,fan:j.fan,gid:g.id,aid:0,exp:G.day+21,d0:freeDay(g,j.days,G.day+2),fee:Math.round(j.fee*(1+f/20000)**.44*(1+cb('fee'))*2/10)*10})
 }else if(k=='sea'){const n=(600+gf(g)*.02)/3;for(const r of['jp','sea','we'])addFans(g,n,r)}
 else{(g.fv=g.fv||{})[k]=1;if(k=='fest')g.cool={}}
 G.rel[k]-=FAV_COST;log(`動用${D.rel[k]}的人情，為 ${g.n} 爭取到「${F.n}」！`,'good');return''}

// ---- 通告 ----
function weekOffers(){
 G.offers=G.offers.filter(o=>o.exp>G.day&&grp(o.gid)&&(!o.aid||art(o.aid)));
 for(const s of G.staff.filter(s=>s.role=='mgr'&&s.gid&&!s.study)){
  const g=grp(s.gid);if(!g||!g.debut||g.hiatus)continue;
  if(s.focus=='care'){mem(g).forEach(a=>a.str=cl(a.str-6-s.sk*.08,0,100));continue}
  const f=gf(g),n=1+(R()<s.sk/60?1:0)+(R()<s.sk/120?1:0);
  for(let i=0;i<n;i++){
   const cat=s.focus!='all'&&R()<.8?s.focus:pick(Object.keys(D.rel));
   G.rel[cat]=cl(G.rel[cat]+.5+s.sk*.008,0,100);if(cat=='brand'&&G.rl&&aces().length&&R()<AC.brand[G.rl]*(G.rel.brand>=80?.5:1)){log(`${g.n} 的一支代言被 ${pick(aces()).n} 搶走了。`);continue}
   const c=D.jobs.filter(j=>j.cat==cat&&f>=j.min);if(!c.length)continue;
   if(R()>.45+G.rel[cat]/130+G.rep/400)continue;
   const j=R()<.65?c.sort((a,b)=>b.min-a.min)[ri(0,Math.min(2,c.length-1))]:pick(c);
   const o={id:uid(),n:j.n,cat,days:j.days,s:j.s,r:j.r,fan:j.fan,gid:g.id,aid:0,exp:G.day+10,
    fee:Math.round(j.fee*(1+f/20000)**.44*(.75+s.sk/140+G.rel[cat]/300+roomLv('meeting')*.06)*(1+cb('fee')+dc('lamp')*.01+mg('film')*.08)*(.85+R()*.3)/10)*10};
   if(j.solo){const m=live(g);if(!m.length)continue;m.sort((a,b)=>b[j.s]+b.pop-a[j.s]-a.pop);o.aid=m[ri(0,Math.min(1,m.length-1))].id}
   o.d0=freeDay(g,o.days,G.day+ri(2,7),o.aid);G.offers.push(o)}
  if(G.auto||g.ai?.on){let k=0;for(const o of G.offers.filter(o=>o.gid==g.id).sort((a,b)=>b.fee/b.days-a.fee/a.days)){
    const a=o.aid?[art(o.aid)]:live(g);if(avg(a.map(x=>x.sta))>45&&avg(a.map(x=>x.str))<65&&k+o.days<=3){o.au=1;accept(o.id);k+=o.days}}}}}
function freeDay(g,n,d,aid){for(let k=0;k<60;k++,d++){let ok=1;for(let i=0;i<n&&ok;i++){if(cur(g.jobs,d+i)||(g.promo&&d+i<=G.day+g.promo.left&&[3,6].includes((d+i)%7)))ok=0;for(const a of aid?[art(aid)]:mem(g))if(a&&cur(a.jobs,d+i))ok=0}if(ok)return d}return d}
// 邀約實際會排在哪一天：避開已排定的行程和打歌日
const offerDay=(o,g=grp(o.gid))=>freeDay(g,o.days,Math.max(o.d0,G.day+1),o.aid);
function accept(id){const o=G.offers.find(x=>x.id==id);if(!o)return'';const g=grp(o.gid);if(!g)return'';o.d0=offerDay(o,g);G.offers=G.offers.filter(x=>x!=o);(o.aid?art(o.aid):g).jobs.push(o);return''}
const reject=id=>{G.offers=G.offers.filter(x=>x.id!=id)};
function finishJob(g,o,a){
 const ms=a?[a]:live(g),k=avg(ms.map(m=>m[o.s])),f=gf(g),q=.6+k/100*.8+(R()-.5)*.2;
 if(!ms.length){log(`無人能出席「${o.n}」，行程取消。`,'bad');G.rep=cl(G.rep-1,0,100);return}
 earn(g,o.fee*(a?1.2:1),'通告');addFans(g,(25+f**.8*.03)*o.fan*q,o.r);
 ms.forEach(m=>m.pop+=o.fan*.35*(m.tr=='star'?2:1));G.flags.jobs++;addSp(o.au&&!g.ai?.on?D.star.auto:D.star.job,g);fx('coin',ms[0].id,'+'+fmt(o.fee));
 log(`${a?a.n:g.n}完成「${o.n}」${k>70?'，現場反應熱烈':k<30?'，表現有些生澀':''}。`)}

// ---- 團體 ----
// 隨機團名：避開現有團、名人堂，以及最近出現過的 60 個
function newName(){const ban=new Set([...G.groups.map(g=>g.n),...(G.hof||[]).map(h=>h.n)]),l=D.gname.filter(n=>!ban.has(n)),f=l.filter(n=>!(G.gnr||[]).includes(n)),n=pick(f.length?f:l.length?l:D.gname);G.gnr=[...(G.gnr||[]),n].slice(-60);return n}
function mkGroup(o){
 const ms=o.m.map(art);if(!ms.length||ms.length>MAXM)return`請選 1 到 ${MAXM} 人`;if(G.groups.length>=maxGrp())return'團體數已達上限，請升級據點';
 if(o.surv){if(G.rel.tv<30)return'電視台關係需要 30';if(!pay(30000,'生存節目'))return'資金不足'}
 const g={id:uid(),n:o.n||newName(),m:o.m.slice(),color:o.color||0,lead:ms.slice().sort((a,b)=>b.age-a.age)[0].id,sched:o.sched||'VDRDAXX',fans:{kr:0,jp:0,sea:0,we:0},jobs:[],debut:0,made:G.day,proj:null,promo:null,show:null,cool:{},cut:.2,debt:sum(ms.map(a=>(G.day-a.join)/28*60))|0,total:0,yq:[],ysale:0,n_rel:0,last:G.day,wins:0,aw:[],end:0};
 ms.forEach(a=>{a.gid=g.id;a.sched=null});G.groups.push(g);
 if(o.surv){invest(g,30000);addFans(g,12000+G.rel.tv*200);g.hype=1.4;log(`生存選秀節目「${g.n} 誕生記」播出，話題不斷！`,'good')}
 const m=G.staff.find(s=>s.role=='mgr'&&!s.gid);if(m)m.gid=g.id;
 log(`新團體 ${g.n} 正式成立。`,'good');return''}
const MAXM=12;
const gtype=g=>{const m=mem(g);return m.length==1?'個人歌手':m.every(a=>a.g=='f')?'女團':m.every(a=>a.g=='m')?'男團':'混聲團體'};
function positions(g){const m=mem(g),t=k=>m.slice().sort((a,b)=>b[k]-a[k])[0],r={};if(!m.length)return r;const add=(a,s)=>(r[a.id]=r[a.id]||[]).push(s);
 if(art(g.lead))add(art(g.lead),'隊長');add(t('vo'),'主唱');add(t('da'),'主舞');add(t('ra'),'主饒舌');add(t('vi'),'門面');if(m.length>2)add(m.slice().sort((a,b)=>a.age-b.age||b.join-a.join)[0],'忙內');return r}
// 解散後成員留在公司，重新成為練習生；壓力增加，但不會因此直接超過 85（92 以上才可能離開）
const DIS_STR=30;
// 名人堂：出道過的團體解散後仍保留紀錄。hm 是最近一次發片時的成員，全員離開時也查得到
const hofOf=g=>({n:g.n,color:g.color,debut:g.debut,end:0,peak:Math.max(g.peak||0,gf(g)),best:g.best||null,wins:g.wins,aw:g.aw.slice(),n_rel:g.n_rel,m:(mem(g).length?mem(g):[]).map(a=>({n:a.n,look:a.look}))});
function disband(id){const g=grp(id);if(!g)return;if(g.debut){const h=hofOf(g);if(!h.m.length)h.m=g.hm||[];h.end=G.day;(G.hof=G.hof||[]).unshift(h);hofTrim()}G.staff.forEach(s=>s.gid==id&&(s.gid=0));const ms=mem(g);ms.forEach(a=>{a.gid=0;a.jobs=[];a.sched=null;a.join=G.day;a.str=Math.max(a.str,Math.min(85,a.str+DIS_STR))});G.groups=G.groups.filter(x=>x!=g);G.offers=G.offers.filter(o=>o.gid!=id);G.flags.disband++;log(`${g.n} 解散了${ms.length?`，${ms.length} 位成員回到練習生班`:''}。`,'bad')}

// 告別演唱會：出道滿 7 年可辦（跟第一次合約到期同一天）。收入是近一年平均月收入的 2 倍，三成粉絲支持下一個出道的新團，團體進傳奇紀念館，藝人離開公司
const BYE_OPT='籌備告別演唱會',BYE={y:7,k:2,fan:.3,cap:3e7,sp:50},BIGA=x=>/大賞$|年度(藝人|歌曲|專輯|製作)$|得獎$/.test(x),exOf=h=>h.aw.some(BIGA)?'cup':h.wins>=10?'mic':'stick',museum=()=>(G.hof||[]).filter(h=>h.bye),exN=k=>museum().filter(h=>h.ex==k).length;
// 名人堂最多留 60 筆，告別的團不算在內，永久保留
const hofTrim=()=>{let n=0;G.hof=G.hof.filter(h=>h.bye||++n<=60)};
function byeOff(g){if(!g?.debut)return'還沒出道';const w=g.debut+BYE.y*336-G.day;return w>0?`出道滿 ${BYE.y} 年才能舉辦，還要 ${Math.ceil(w/28)} 個月`:g.proj||g.show?'先完成目前的企劃或演出':G.crisis?'倒閉危機中不能舉辦':awN(g.id)?'已經報名年末典禮，等頒獎結束再辦':!mem(g).length?'沒有成員':''}
function byePlan(g){const m=g.mh||[],inc=Math.round(Math.max(0,m.length?sum(m)/m.length:0)*BYE.k),f=gf(g),k=Math.min(BYE.fan,BYE.cap/Math.max(1,f)),leg={};let n=0;for(const r of RG)n+=leg[r]=Math.round(g.fans[r]*k);return{inc,leg,n,sp:BYE.sp}}
function farewell(id){const g=grp(id),no=byeOff(g);if(no)return no;const p=byePlan(g),ms=mem(g),h=hofOf(g);h.end=G.day;h.bye=1;h.ex=exOf(h);const w=h.aw.filter(BIGA).length;
 G.hof=[h,...(G.hof||[])];hofTrim()
 money(p.inc,'告別演唱會');addSp(p.sp);G.leg=G.leg||{};for(const r of RG)G.leg[r]=(G.leg[r]||0)+p.leg[r];
 toRt(g,ms,w);
 const ids=ms.map(a=>a.id);G.artists=G.artists.filter(a=>a.gid!=id);G.staff.forEach(s=>s.gid==id&&(s.gid=0));G.groups=G.groups.filter(x=>x!=g);G.offers=G.offers.filter(o=>o.gid!=id&&!ids.includes(o.aid));G.queue=G.queue.filter(q=>!(q.k=='choice'&&(q.gid==id||q.ctx?.gid==id||ids.includes(q.aid)||ids.includes(q.ctx?.aid))));G.flags.disband++;
 log(`${g.n} 舉辦告別演唱會，進入傳奇紀念館。`,'good');push({k:'bye',h,inc:p.inc,n:p.n,sp:p.sp,y0:g.debut});return''}

// ---- 新歌 ----
// 新鮮度：離上張作品越近，漲粉與銷量越少，隔 90 天以上才有完整效果
const FRESH=90,fresh=(g,d=G.day)=>g.debut?cl(((d-g.last)/FRESH)**1.8,.08,1):1;
// 人數效果：成員越多，入坑點與小卡收藏越多。5 人為基準
const crew=n=>n<5?1-(5-n)*D.crew.lo:1+(n-5)*D.crew.hi;
const projCost=(o,g)=>Math.round((D.types[o.type].c+D.prods[o.prod].c+D.mvs[o.mv].c+sum(o.mkt.map(i=>D.mkts[i].c)))*scale(g));
// 回歸造勢：花星光點，該張作品漲粉 +15%。花費隨團體粉絲數提高
const pushCost=g=>Math.round(D.push.c*Math.max(1,(gf(g)/D.push.f)**D.push.k));
// 全團休養：每團每 30 天一次
const restCost=g=>mem(g).length*8,restWait=g=>Math.max(0,(g.rs||-99)+30-G.day);
function restGrp(gid){const g=grp(gid);if(!g)return'';if(restWait(g))return`還要 ${restWait(g)} 天才能再休養`;if(G.sp<restCost(g))return'星光點不足';G.sp-=restCost(g);g.rs=G.day;for(const a of mem(g)){a.sta=cl(a.sta+30,0,100);a.str=cl(a.str-20,0,100)}log(`${g.n} 全團休養，體力 +30、壓力 -20。`,'good');return''}
// 自動命名：從符合概念和曲風的歌名裡抽，同團用過的不再抽，其他團最近 60 首也避開
function autoTitle(g,o){
 const used=g.tt||[],all=[...D.titles.c[o.concept],...D.titles.g[o.genre]],own=all.filter(t=>!used.includes(t)),fresh=own.filter(t=>!(G.tt||[]).includes(t));
 return pick(fresh.length?fresh:own.length?own:all.filter(t=>!used.slice(-20).includes(t)))}
function startProj(gid,o){
 const g=grp(gid),c=projCost(o,g);if(g.proj)return'已有作品製作中';if(g.show)return'演唱會籌備中';if(!live(g).length)return'沒有可活動的團員';if(o.push&&G.sp<pushCost(g))return'星光點不足';const pc=o.push?pushCost(g):0;if(!pay(c,'唱片製作'))return'資金不足';G.sp-=pc;invest(g,c);
 g.lastO={type:o.type,genre:o.genre,concept:o.concept,prod:o.prod,mv:o.mv,mkt:o.mkt.slice()};const T=D.types[o.type];g.proj={...o,title:o.title||autoTitle(g,o),ph:0,left:Math.ceil(T.days/5),pt:{song:0,dance:0,vis:0,buzz:0},cnt:{song:0,dance:0,vis:0,buzz:0}};
 (g.tt=g.tt||[]).push(g.proj.title);G.tt=[...(G.tt||[]),g.proj.title].slice(-60);
 log(`${g.n} 開始製作${T.n}「${g.proj.title}」。`);return''}
function projDay(g){
 const p=g.proj,ms=live(g);if(!ms.length)return;
 const top=(k,n=3)=>avg(ms.map(a=>typeof k=='function'?k(a):a[k]).sort((a,b)=>b-a).slice(0,n)),mood=1-Math.max(0,avg(ms.map(a=>a.str))-50)/160;
 const mix=(sk,m,b)=>(sk*.45+m*.55)*mood+b+ri(-5,7);
 const add=(k,v)=>{p.pt[k]+=v;p.cnt[k]++;if(R()<.5)fx('pt',pick(ms).id,{song:'歌',dance:'舞',vis:'美',buzz:'話'}[k]+'+'+Math.round(v/6),k)};
 const s=roleSk,v=a=>Math.max(a.vo,a.ra);
 if(p.ph==0)add('song',mix(s('ar'),top(v),roomLv('vocal')*2));
 if(p.ph==1)add('song',mix(s('ar'),top(v),roomLv('vocal')*4));
 if(p.ph==2)add('dance',mix(s('train'),top('da'),roomLv('dance')*3));
 if(p.ph==3)add('vis',mix(s('style'),top('vi'),roomLv('style')*3));
 if(p.ph==4)add('buzz',mix((s('mkt')+s('pd')*.35)/1.2,top('ch'),roomLv('content')*3));
 if(--p.left<=0){p.ph++;p.left=Math.ceil(D.types[p.type].days/5);if(p.ph>4)drop(g)}}
function drop(g){
 const p=g.proj,T=D.types[p.type],ms=live(g),a=k=>p.cnt[k]?p.pt[k]/p.cnt[k]:0;g.proj=null;
 let P=D.prods[p.prod],song=a('song')+cb('song')+mg('lab')*1.5+P.q+T.q+(P.self?avg(ms.map(m=>Math.max(m.ra,m.vo)))*.1+ms.filter(m=>m.tr=='compose').length*5:0)+(G.st.pub?4:0),
  dance=a('dance')+cb('dance')+T.q,vis=a('vis')+cb('vis')+D.mvs[p.mv].q+(G.st.world?5:0),buzz=a('buzz')+cb('buzz')+(ms.some(m=>m.tr=='rebel')?3:0)+sum(p.mkt.map(i=>D.mkts[i].buzz||0))*.6+(G.st.world?5:0);
 const af=D.aff[p.genre][p.concept],tr=(p.genre==G.trend.g)+(p.concept==G.trend.c),rep=g.lastC==p.concept&&g.lastG==p.genre,fr=fresh(g),cw=crew(mem(g).length),rush=fr<.95;
 G.known[p.genre+'-'+p.concept]=1;
 let q0=(song*.36+dance*.24+vis*.24+buzz*.16)*[.84,1,1.1,1.22][af]*(1+tr*.05)*(rep?.92:1)*(fr<.7?.93:1)*(.95+R()*.1),q=q0>60?60+(q0-60)*.55:q0;
 const debut=!g.debut,f0=gf(g),scores=[0,0,0,0].map(()=>cl(Math.round(q/9.5+(R()-.5)*1.6),1,10));
 if(debut){g.debut=G.day||1;g.end=G.day+7*336}
 let leg=0;if(debut&&G.leg){for(const r of RG){const v=Math.max(0,Math.min(G.leg[r]||0,CAP[r]*capK(ms.length)-g.fans[r]));g.fans[r]+=v;leg+=v}G.leg=null}
 const luck=R()<.05?2.2:1;
 let nf=(P.push?1.15:1)*(g.fv?.tv?1.2:1)*(q/50)**2.2*(900+G.rep*12+f0**.87*.34)*(g.hype||1)*fr*cw*luck*(1+buzz/200);g.hype=1;
 const share=G.groups.filter(x=>x.debut).length;if(!G.st.label&&share>3)nf*=.9;
 addFans(g,nf,T.we||p.mkt.some(i=>D.mkts[i].we)?'we':0);
 const f=gf(g),sale=1+sum(p.mkt.map(i=>D.mkts[i].sale||0))+(g.fv?.digi?.15:0)+(P.sale||0)+(D.mvs[p.mv].sale||0);
 const copies=Math.round((soft(f,1e6,.78)**.96*.24+soft(f0,1e6,.78)*.04)*T.sale*fr*cw*sale*(q/60)**.8*(.9+R()*.2)*(g.lt||1)),stream=Math.round((.4+fr*.6)*soft(f,1e6,.8)**.93*(song/60)*900/10000*(G.st.pub?1.6:1)*(T.id=='single'||T.we?1.7:1)*(g.fv?.digi?1.5:1)*(1+(P.sale||0)+(D.mvs[p.mv].sale||0)));
 earn(g,copies*.85,'專輯');earn(g,stream,'音源');
 g.n_rel++;g.lq=q;g.qs=[q,...(g.qs||[])].slice(0,3);g.last=G.day;g.lastC=p.concept;g.lastG=p.genre;g.yq.push(q);g.ysale+=copies;
 g.promo={left:T.promo*7,q,fr,title:p.title,tv:g.fv?.tv};if(g.fv)g.fv.tv=g.fv.digi=0;ms.forEach(m=>{m.pop+=q/25;m.str=cl(m.str+3,0,100)});
 const chart=cl(Math.round(130-q*.75-Math.log10(f+1)*11+ri(-6,8)),1,100);
 const we=g.fans.we,bb=we>4e5?cl(Math.round(150-q*.6-Math.log10(we)*13+ri(-8,8)),1,200):0;
 G.rep=cl(G.rep+(q>70?2:q>45?.5:-1)+sum(p.mkt.map(i=>D.mkts[i].rep||0)),0,100);
 const r={g:g.n,gid:g.id,t:p.title,type:T.n,genre:p.genre,concept:p.concept,q:Math.round(q),pt:{song:Math.round(song),dance:Math.round(dance),vis:Math.round(vis),buzz:Math.round(buzz)},scores,copies,stream,nf:Math.round(f-f0),chart,bb,day:G.day,af,debut,luck:luck>1,rep,rush,fr:Math.round(fr*100)};
 if(copies>=(g.best?.copies||0))g.best={t:p.title,copies,q:Math.round(q),day:G.day};g.hm=mem(g).map(a=>({n:a.n,look:a.look}));
 addSp(Math.round(q/4),g);G.releases.unshift(r);G.releases.length>40&&G.releases.pop();if(!g.ai?.on||debut)push({k:'release',r,gid:g.id,leg:Math.round(leg)});
 log(`${g.n}${debut?'以':'帶著'}「${p.title}」${debut?'出道':'回歸'}，首週銷量 ${num(copies)} 張。`,'good');
 if(p.mkt.some(i=>D.mkts[i].shady)&&R()<.4-roleSk('pr')/400){G.rep=cl(G.rep-18,0,100);addFans(g,-f*.12);push({k:'info',t:'囤積疑雲爆發',x:`網友發現「${p.title}」凌晨的收聽曲線異常，媒體連日追打，主管機關也介入調查。\n\n名聲 -18，粉絲流失約一成。`,gid:g.id})}}
function promoDay(g){
 const P=g.promo;P.left--;const f=gf(g);
 if([3,6].includes(G.day%7)){addFans(g,(20+f**.8*.04)*(P.q/50)*(P.fr??1));if(live(g).length)earn(g,30,'通告');
  if(G.day%7==6){const s=P.q*.55+Math.log10(f+1)*11+R()*18+(P.tv?8:0),ace=aceNow(),need=(ace&&!aceSlip(g)?Math.max(88,ace):88)+R()*18+(1-(P.fr??1))*14;if(ace>88)clash(g,P,s,need,f);if(s>need){g.wins++;G.flags.wins++;G.rep=cl(G.rep+1,0,100);addFans(g,(f*.015+100)*(P.fr??1));log(`${g.n}「${P.title}」拿下音樂節目一位！`,'good');
   if(!g.ai?.on&&(g.wins==1||g.wins%10==0))push({k:'stage',one:g.wins==1,s:P.title,t:g.wins==1?'首座音樂節目一位！':`第 ${g.wins} 座一位！`,x:`「${P.title}」拿下本週冠軍。${art(g.lead)?.n||'隊長'}哽咽著感謝社長、經紀人和粉絲，安可舞台全場合唱。`,gid:g.id})}}}
 if(P.left<=0)g.promo=null}

// ---- 演唱會 ----
const demand=(g,v)=>Math.round(g.fans[v.r]*.05*(1+(crew(mem(g).length)-1)*D.crew.show)*(1+Math.min(.5,g.n_rel*.05))*(g.fv?.fest?1.2:1));
const showCost=(v,n)=>Math.round(v.c*n*.92);
function startShow(gid,vid,n){const g=grp(gid),v=D.venues.find(x=>x.id==vid);if(!g.debut)return'尚未出道';if(g.show||g.proj)return'已有其他企劃進行中';if(!live(g).length)return'沒有可活動的團員';if((g.cool[v.r]||0)>G.day)return'這個地區最近才辦過';const c=showCost(v,n);if(!pay(c,'演唱會'))return'資金不足';invest(g,c);
 const d0=freeDay(g,n,G.day+21);g.show={vid,n,d0};g.jobs.push({n:v.n+'演唱會',days:n,d0,show:1});g.cool[v.r]=G.day+140;log(`${g.n} 宣布將在${v.n}開唱 ${n} 場！`,'good');return''}
// ---- 世界巡演 ----  一次串起多個大場館，沿用演唱會的流程一站接一站進行
const venue=id=>D.venues.find(v=>v.id==id);
const tourVs=()=>D.venues.filter(v=>v.cap>=D.tour.cap);
const tourOff=g=>{const T=D.tour,w=(g.td??-999)+T.wait-G.day;return!g.debut?'尚未出道':G.office<T.office?`搬進${D.offices[T.office].n}後開放`:gf(g)<T.fans?`團體粉絲需要 ${num(T.fans)}`:w>0?`還要 ${w} 天才能再巡演`:g.show||g.proj?'已有其他企劃進行中':!live(g).length?'沒有可活動的團員':''};
function tourPlan(g,ids,n){
 const T=D.tour,seen={};let pv='',sta=0;const l=ids.map(id=>{const v=venue(id),far=pv&&pv!=v.r;sta+=T.sta+(far?T.move:0);const d=demand(g,v)*(seen[v.r]?T.same:1);seen[v.r]=1;pv=v.r;return{v,rate:Math.min(1,d/v.cap/n)}});
 return{l,sta,cost:Math.round(sum(l.map(x=>showCost(x.v,n)))*T.disc),days:T.lead+ids.length*n+Math.max(0,ids.length-1)*(T.gap-1),regions:Object.keys(seen).length}}
function startTour(gid,ids,n){
 const g=grp(gid),T=D.tour,e=g?tourOff(g):'找不到團體';if(e)return e;if(ids.length<T.min||ids.length>T.max)return`請選 ${T.min} 到 ${T.max} 站`;if(ids.some(id=>!tourVs().some(v=>v.id==id&&v.o<=G.office+1)))return'場館尚未開放';const p=tourPlan(g,ids,n);if(p.regions<2)return'至少要跨 2 個地區';if(!pay(p.cost,'演唱會'))return'資金不足';invest(g,p.cost);
 g.td=G.day;tourStop(g,{l:ids.slice(),n,i:0,seen:{},rev:0,cost:p.cost,sold:0,seats:0,f0:gf(g),pv:''},T.lead);log(`${g.n} 宣布展開世界巡演，共 ${ids.length} 站！`,'good');return''}
function tourStop(g,t,wait){const v=venue(t.l[t.i]),d0=freeDay(g,t.n,G.day+wait);g.show={vid:v.id,n:t.n,d0,tour:t};g.jobs.push({n:v.n+'巡演',days:t.n,d0,show:1})}
function tourNext(g,t,v,ms,money,sold,seats){
 const T=D.tour,far=t.pv&&t.pv!=v.r;t.rev+=money;t.sold+=sold;t.seats+=seats;ms.forEach(a=>{a.sta=cl(a.sta-T.sta-(far?T.move:0),0,100);a.str=cl(a.str+T.str,0,100)});t.seen[v.r]=1;t.pv=v.r;g.cool[v.r]=G.day+140;
 if(++t.i<t.l.length){tourStop(g,t,T.gap);return}
 for(const r in g.fans)g.fans[r]=Math.round(g.fans[r]*(1+T.fin));G.rep=cl(G.rep+3,0,100);addSp(20,g);G.flags.tours=(G.flags.tours||0)+1;g.tours=(g.tours||0)+1;
 log(`${g.n} 完成 ${t.l.length} 站世界巡演！`,'good');if(!g.ai?.on)push({k:'tour',gid:g.id,g:g.n,l:t.l,sold:t.sold,seats:t.seats,rev:t.rev,cost:t.cost,nf:Math.round(gf(g)-t.f0)})}
function endShow(g){
 const s=g.show,T=s.tour,v=venue(s.vid),ms=live(g);g.show=null;const dm=Math.round(demand(g,v)*(T&&T.seen[v.r]?D.tour.same:1)),up=T?1+D.tour.mul:1,seats=v.cap*s.n,sold=Math.min(seats,dm),rate=sold/seats;if(g.fv)g.fv.fest=0;
 const pf=1-(PL('fan')?.m||0),q=avg(ms.map(a=>(a.vo+a.da+a.ch)/3))||10,tix=Math.round(pf*(1-(PL('cheap')?.t||0))*sold*(v.cap<2000?5:v.cap<10000?8:10.5)*.72*(1+mg('arena')*.1)*up),md=Math.round(pf*sold*2.6*up*(1+mg('arena')*.1)*(G.st.stick?1.3:1)*(1+cb('merch'))*(1+roleSk('mkt')/200));
 earn(g,tix,'演唱會');earn(g,md,'周邊');const n0=gf(g);addFans(g,(1+(PL('cheap')?.f||0))*sold*(.06+q/900)+n0*.01*rate,v.r);G.flags.shows++;if(v.id=='dome'&&rate>=.95)G.flags.dome=true;if(rate>.95)G.rep=cl(G.rep+2,0,100);
 ms.forEach(a=>{a.pop+=3*rate;a.str=cl(a.str-(T?0:6*rate),0,100)});
 if(!g.ai?.on&&!T)push({k:'show',t:rate>=1?'門票全數售罄！':rate>.6?'演唱會圓滿落幕':'空位有點明顯……',v:v.n,n:s.n,sold,seats,tix,md,nf:Math.round(gf(g)-n0),gid:g.id});log(`${g.n} 在${v.n}演出 ${s.n} 場，售票率 ${Math.round(rate*100)}%。`,rate>.6?'good':'bad');
 if(T)tourNext(g,T,v,ms,tix+md,sold,seats)}

// ---- 隨機事件 ----
const pf=()=>Math.min(1,roleSk('pr')/100);
const evScale=()=>(1+fans()/50000)**.4;
const evMoney=m=>{const v=m*evScale();return Math.round(v/(Math.abs(v)>1e4?1000:Math.abs(v)>1e3?100:10))*(Math.abs(v)>1e4?1000:Math.abs(v)>1e3?100:10)};
const guard=v=>v<0?v*(1-pf()*.7):v;
// 影響成功率的能力：[名稱, 數值 0 到 100]
function evBy(o,c){
 const g=c.gid&&grp(c.gid),a=c.aid&&art(c.aid),s=c.sid&&stf(c.sid),l=g&&art(g.lead),k=o.pr?'pr':o.by;if(!k)return null;
 const r=k=='rep'?['公司名聲',G.rep]:k=='self'?['員工能力',s?s.sk:0]:D.stats[k]?[`${a?a.n:'藝人'}的${D.stats[k]}`,a?a[k]:0]:k=='lead'?['隊長的綜藝感',l?l.ch:0]:k=='lang'?['全團外語平均',g?langAvg(mem(g)):0]:k=='quad'?['團體四維平均',g?avg(mem(g).map(quad)):0]:[D.roles[k].n+'能力',roleSk(k)];
 return[r[0],cl(r[1]||0,0,100)]}
const evP=(o,c)=>{const b=evBy(o,c);return cl(o.p+(b?o.pr?b[1]*.0035:(b[1]-50)*.006:0),.05,.95)};
const evTxt=(s,c)=>s.replace(/\{a\}/g,c.an||'').replace(/\{g\}/g,c.gn||'').replace(/\{s\}/g,c.sn||'');
function evCtx(E){
 if(E.need=='a'||E.need=='g'){const l=G.groups.filter(g=>g.debut&&gf(g)>=(E.min||0)&&live(g).length);if(!l.length)return null;const ok=x=>E.need!='a'||E.safe||!x.real,l2=l.filter(g=>live(g).some(ok));if(!l2.length)return null;const g=pick(l2),a=pick(live(g).filter(ok));if(E.c&&!E.c({g,a}))return null;return{gid:g.id,gn:g.n,...(E.need=='a'?{aid:a.id,an:a.n}:{})}}
 if(E.need=='t'){const l=G.artists.filter(a=>!a.gid&&!a.off&&(E.safe||!a.real));if(!l.length)return null;const a=pick(l);return{aid:a.id,an:a.n}}
 if(E.need=='s'){if(!G.staff.length)return null;const s=pick(G.staff);if(E.c&&!E.c({s}))return null;return{sid:s.id,sn:D.roles[s.role].n+s.n}}
 return E.c&&!E.c({})?null:{}}
// 由同一份效果資料產生說明文字，確保選項上寫的就是實際會發生的
function effText(e,c){
 const o=[],sg=(n,v,u='')=>{v=Math.round(v*10)/10;if(v)o.push(`${n} ${v>0?'+':''}${v}${u}`)},g=c.gid&&grp(c.gid);
 if(e.m)o.push(`資金 ${e.m>0?'+':''}${fmt(evMoney(e.m))}`);
 if(e.f||e.n){const v=(g?gf(g):fans())*guard(e.f||0)+(g||G.groups.some(x=>x.debut)?e.n||0:0);if(v)o.push(`粉絲約 ${v>0?'+':''}${num(v)}`)}
 sg('名聲',guard(e.r||0));const who=c.an||'當事人';
 sg(who+'壓力',e.s||0);sg(who+'體力',e.t||0);sg(who+'人氣',e.p||0);sg('全團壓力',e.gs||0);sg('全團體力',e.gt||0);sg('全公司壓力',e.as||0);sg('全公司體力',e.at||0);
 if(e.h)sg('下張作品漲粉',(e.h-1)*100,'%');if(e.rel)sg(D.rel[e.rel[0]]+'關係',e.rel[1]);sg('星光點',e.sp||0);sg('員工能力',e.sk||0);
 if(e.off)o.push(`${who}停工 ${e.off[1]} 天`);if(e.quit)o.push((c.an||c.sn||'對方')+'離開公司');return o.join('、')||'沒有影響'}
function applyEff(e,c){
 const g=c.gid&&grp(c.gid),a=c.aid&&art(c.aid),s=c.sid&&stf(c.sid),ad=(l,k,v)=>l.forEach(x=>x[k]=cl(x[k]+v,0,100));
 if(e.m)money(evMoney(e.m),'突發事件');
 if(e.f||e.n){const l=g?[g]:G.groups.filter(x=>x.debut);for(const q of l){const v=gf(q)*guard(e.f||0)+(e.n||0)/l.length,t=gf(q);for(const k of RG)q.fans[k]=Math.max(0,q.fans[k]+v*(t?q.fans[k]/t:k=='kr'?1:0))}}
 if(e.r)G.rep=cl(G.rep+guard(e.r),0,100);if(a){if(e.s)ad([a],'str',e.s);if(e.t)ad([a],'sta',e.t);if(e.p)a.pop+=e.p;if(e.off)a.off={why:e.off[0],until:G.day+e.off[1]}}
 if(g){if(e.gs)ad(mem(g),'str',e.gs);if(e.gt)ad(mem(g),'sta',e.gt);if(e.h)g.hype=(g.hype||1)*e.h}
 if(e.as)ad(G.artists,'str',e.as);if(e.at)ad(G.artists,'sta',e.at);if(e.rel)G.rel[e.rel[0]]=cl(G.rel[e.rel[0]]+e.rel[1],0,100);
 if(e.sp)G.sp+=e.sp;if(e.sk&&s)s.sk=Math.min(99,s.sk+e.sk);
 if(e.quit){if(s)G.staff=G.staff.filter(x=>x!=s);else if(a&&!a.gid)G.artists=G.artists.filter(x=>x!=a)}}
// 代管團的隨機事件由經紀人處理：能力越高，越常選到整體影響最好的選項
const effU=(e,c)=>{if(!e)return 0;const g=c.gid&&grp(c.gid),f=(g?gf(g):fans());return (e.m?evMoney(e.m)/Math.max(3000,G.money*.05):0)*2+(e.f||0)*100+(e.n?Math.min(10,(e.n)/(f+1)*100):0)+(e.r||0)*.8-(e.s||0)*.1-(e.gs||0)*.2+(e.gt||0)*.1+(e.p||0)*.1+(e.sp||0)*.1-(e.off?e.off[1]*.25:0)-(e.quit?40:0)};
const evBest=e=>{const O=EVENTS[e.ev].o.map(o=>{const p=o.p?evP(o,e.ctx):1;return p*effU(o.e,e.ctx)+(o.p?(1-p)*effU(o.fe,e.ctx):0)});return O.indexOf(Math.max(...O))};
const evAuto=e=>{const m=mgrOf(grp(e.gid)),i=R()<(m?m.sk:40)/100?evBest(e):ri(0,e.opts.length-1),op=e.opts[i],[tx,ef]=resolve(e,i).split('\n\n');
 news({k:'auto',t:e.t,x:e.x,op,tx,ef:ef||'',an:e.ctx.an||'',gn:e.ctx.gn,aid:e.aid,gid:e.gid,q:!/停工|離開公司/.test(ef||'')})};
function randomEv(){
 const mo=date().m,l=[];for(const k in EVENTS){const v=EVENTS[k];if(G.evl.includes(k)||(v.mo&&!v.mo.includes(mo)))continue;const c=evCtx(v);if(c)l.push([k,c,v.w*(PL('img')&&D.polNeg.includes(k)?D.pols.img.ev:1)])}
 if(!l.length)return;let t=R()*sum(l.map(x=>x[2])),h=l[l.length-1];for(const x of l){t-=x[2];if(t<=0){h=x;break}}
 const[k,c]=h,v=EVENTS[k];G.evl.push(k);if(G.evl.length>14)G.evl.shift();const e={k:'choice',ev:k,ctx:c,t:v.t,x:evTxt(v.x,c),opts:v.o.map(o=>evTxt(o.l,c)),aid:c.aid,gid:c.gid,staff:c.sid};c.gid&&grp(c.gid).ai?.on?evAuto(e):push(e)}
// 每個選項的影響：[{p:成功率文字, s:效果}]
function hints(e){
 if(e.ev=='renew'){const g=grp(e.ctx.gid);if(!g)return[];if(e.go)return[[{s:`粉絲約 -${e.go.length*8}%，少了的位置不能補人。離開的人滿一年後才會重新出現`}],[byeOff(g)?{s:byeOff(g),bad:1}:{s:`${mem(g).length} 人到齊辦最後一場，粉絲不會先流失`}]];const lo=a=>Math.round((.45+g.cut*.6-(a?.2:0))*100);return[[...(G.money<renewCost(g)?[{s:`資金不足，目前只有 ${fmt(G.money)}`,bad:1}]:[]),{s:`資金 -${fmt(renewCost(g))}，每位團員約 97% 會留下（壓力超過 60 的約 77%）`}],[{s:`不花錢，每位團員約 ${lo()}% 會留下（壓力超過 60 的約 ${lo(1)}%）`}],[{s:`團體解散，團員留在公司當練習生，壓力 +${DIS_STR}`}],[byeOff(g)?{s:byeOff(g),bad:1}:{s:'先看收入和留給新團的粉絲再決定'}]]}
 if(e.ev=='army')return[[{s:'停止活動 18 個月，名聲 +3'}],[{s:'明年再入伍，名聲 -3'}]];
 return EVENTS[e.ev].o.map(o=>{const P=o.p?Math.round(evP(o,e.ctx)*100):0,b=o.p&&evBy(o,e.ctx);return o.p?[...(b?[{s:`成功率看${b[0]}，目前 ${Math.floor(b[1])}`,by:1}]:[]),{p:`成功 ${P}%`,s:effText(o.e,e.ctx)},{p:`失敗 ${100-P}%`,s:effText(o.fe,e.ctx),bad:1}]:[{s:effText(o.e,e.ctx)}]})}
function resolve(e,i){
 if(e.ev=='renew')return renew(e,i);if(e.ev=='army')return army(e,i);
 const c=e.ctx;if((c.gid&&!grp(c.gid))||(c.aid&&!art(c.aid))||(c.sid&&!stf(c.sid)))return'事情已經過去了。';
 const o=EVENTS[e.ev].o[i],win=!o.p||R()<evP(o,c),ef=win?o.e:o.fe,tx=effText(ef,c);applyEff(ef,c);log(`${e.t}：${e.opts[i]}`);
 return evTxt(win?o.t:o.ft,c)+'\n\n'+tx}
const renewCost=g=>Math.round(mem(g).length*(2000+gf(g)*.03));
const renewLb=g=>`全力留人（簽約金 ${fmt(renewCost(g))}）`;
// 按鈕文字：簽約金會隨粉絲變動，顯示當下實際會扣的金額
const optTxt=(e,i)=>{const g=e.ev=='renew'&&!e.go&&i==0&&grp(e.ctx.gid);return g?renewLb(g):e.opts[i]};
// 續約簽約金付不起時，不能選全力留人；有企劃、演出等情況時，不能選告別演唱會
const optOff=(e,i)=>{const b=e.go?1:3,g=e.ev=='renew'&&(i==b||i==0&&!e.go)&&grp(e.ctx.gid);return!!g&&(i==b?!!byeOff(g):G.money<renewCost(g))};
// 續約分兩步：有人要離開、團還在時，先記在 e.go，等玩家選繼續或告別才真的離開
function renew(e,i){const g=grp(e.ctx.gid);if(!g)return'';if(e.go)return i==1&&!farewell(g.id)?`${g.n} 舉辦告別演唱會，進入傳奇紀念館。`:renewGo(g,mem(g).filter(a=>e.go.includes(a.id)));if(i==2){const n=g.n;disband(g.id);return`${n} 舉辦告別見面會，正式解散。成員留在公司，回到練習生班，壓力 +${DIS_STR}。`}
 if(i==3){if(!farewell(g.id))return`${g.n} 舉辦告別演唱會，進入傳奇紀念館。`;i=1}
 const c=renewCost(g);if(i==0&&G.money<c)i=1;if(i==0){money(-c,'簽約金');g.debt+=c}
 const p=i==0?.97:.45+g.cut*.6,go=mem(g).filter(a=>R()>p-(a.str>60?.2:0)),k=mem(g).length-go.length;
 if(go.length&&k){g.end=G.day+3*336;Object.assign(e,{go:go.map(a=>a.id),t:`${g.n} 續約結果`,x:`${go.map(a=>a.n).join('、')}決定離開，其他 ${k} 位續約三年。接下來要怎麼走？`,opts:[`以 ${k} 人繼續活動`,BYE_OPT]});return e.x}
 return renewGo(g,go)}
function renewGo(g,go){if(go.length)toRt(g,go,hofOf(g).aw.filter(BIGA).length,1);go.forEach(a=>{g.m=g.m.filter(x=>x!=a.id);G.artists=G.artists.filter(x=>x!=a)});
 if(!g.m.length){disband(g.id);return'全員決定離開，團體走入歷史。'}
 g.lead=g.m.includes(g.lead)?g.lead:g.m[0];g.end=G.day+3*336;if(go.length)addFans(g,-gf(g)*.08*go.length);G.offers=G.offers.filter(o=>!o.aid||art(o.aid));
 return go.length?`${go.map(a=>a.n).join('、')}選擇離開，其餘團員續約三年。`:'全員續約三年！粉絲感動落淚。'}
function army(e,i){const a=art(e.ctx.aid);if(!a)return'';if(i==0){a.off={why:'兵役',until:G.day+504};a.army=1;G.rep=cl(G.rep+3,0,100);return`${a.n}理著平頭向粉絲敬禮，一年半後再見。`}a.delay=1;a.army=0;G.rep=cl(G.rep-3,0,100);return'延期一年獲准，但有人批評是特權。'}

// ---- 時間推進 ----
function tick(){
 repGo();G.day++;const d=G.day;
 G.artists.slice().forEach(doDay);
 for(const g of G.groups.slice()){
  if(g.proj)projDay(g);if(g.promo)promoDay(g);
  for(const j of g.jobs.slice())if(d>=j.d0+j.days-1){g.jobs=g.jobs.filter(x=>x!=j);j.show?endShow(g):finishJob(g,j)}
  for(const a of mem(g))for(const j of a.jobs.slice())if(d>=j.d0+j.days-1){a.jobs=a.jobs.filter(x=>x!=j);if(!a.off)finishJob(g,j,a)}
  if(g.end&&d>=g.end){g.end=0;push({k:'choice',ev:'renew',ctx:{gid:g.id},gid:g.id,t:`${g.n} 合約到期`,x:`專屬合約即將屆滿，外界稱為「魔之七年」。要怎麼談？`,opts:[renewLb(g),'照現有條件談，尊重意願','和平解散',BYE_OPT]})}
 }
 for(const s of G.staff){if(s.cd>0)s.cd--;s.sk=Math.min(99,s.sk+.012*(1+roomLv('office')*.2));if(s.study&&--s.study==0){s.sk=Math.min(99,s.sk+ri(3,6));log(`${s.n}進修歸來，能力提升。`,'good')}if(s.task&&--s.task.left<=0)scoutBack(s)}
 if(d%7==0)week();if(d%28==0)month();if(d%336==0)year();crisisDay();
 while(G.mission<D.missions.length&&D.missions[G.mission].ok(G)){const m=D.missions[G.mission++];if(m.id&&G.mdone?.includes(m.id))continue;if(m.r)money(m.r,'目標獎金');log(`達成目標：${m.t}${m.r?`（+${fmt(m.r)}）`:''}`,'good');push({k:'goal',t:m.t,r:m.r,next:D.missions[G.mission]?.t})}
 if(d%336==280&&awGroups().length){awAuto(true);if(awGroups().some(g=>!g.ai?.on))push({k:'awsel'})}
 if(!G.ended&&rank()==1){G.ended=true;push({k:'end'})}}
// ---- 對手王牌團與公司內排名（數值在 data.js 的 aces）----
// G.rl 對手等級 0 到 5；G.rp 王牌團檔期，一格一個月，G.rp[0] 是本月；G.rb 本月王牌團實力；G.bl 上次重排的名次；G.bg 大團
const AC=D.aces,debuted=()=>G.groups.filter(g=>g.debut),
 aceSt=g=>(g.lq||50)*.55+Math.log10(gf(g)+1)*11,
 bigSt=g=>{const q=g.qs||[g.lq||50];return sum(q)/q.length*.55+Math.log10(gf(g)+1)*11+(isBig(g)?AC.hold:0)},
 isBig=g=>!!G.rl&&(G.bg||[]).includes(g.id),
 // 第 i 家公司在第 d 天的王牌團：gen 第幾代，st 0 新人、1 巔峰、2 下滑。G.ao 是每局團名從清單第幾個開始。G.a0 是世代開始計算的月份
 // 公司被收購後由別家接手，記在 G.at[i]：[{c 接手的公司，空字串是沒有公司能接, m 從哪個月起, g 從第幾代起}]
 aceBy=(i,d)=>{const[c0n,ns,c0,h]=AC.list[i],M=Math.floor(d/28),X=(G.at?.[i]||[]).filter(x=>x.m<=M).pop(),c=X?X.c:c0n,t=X?M-X.m:Math.max(0,M-(G.a0||0))+AC.start[i],gen=Math.floor(t/AC.life)+(X?X.g:0),m=t%AC.life,col=(c0+gen*3)%8,o=(G.ao||[])[i]||0,n=ns[(gen+o)%ns.length],g=(i+gen)%3==2?'m':'f';return{c,n,pn:gen?ns[(gen-1+o)%ns.length]:'',col,gen,st:m<AC.rook?0:m<AC.peak?1:2,look:h.map((_,k)=>h[(k+gen)%h.length]).map((x,k)=>({h:[0,3,8,4,2][x],s:k%2,c:(x+col)%8,hs:x,g}))}},
 aceOf=d=>aceBy(Math.floor(d/28)%AC.list.length,d),aces=()=>AC.list.map((_,i)=>aceBy(i,G.day)).filter(a=>a.c),
 aceAt=d=>{const i=Math.floor(d/28)-Math.floor(G.day/28);return i>=0&&(G.rp||[])[i]&&aceOf(d).c?aceOf(d):null},
 aceWant=()=>G.ended?3+Math.min(2,Math.floor((G.day-(G.endD||G.day))/672)):G.office<3?0:rank()<=3?2:rank()<=10?1:0;
function aceNow(){if(!G.rp?.[0])return 0;if(!G.rb){const l=debuted();if(l.length){const m=Math.max(...l.map(aceSt));G.rb=G.rl?m-AC.need[G.rl]:Math.max(AC.floor,m+AC.over);G.rb=Math.max(88.1,G.rb+AC.st[aceOf(G.day).st]-Math.min(AC.loseN,G.lose||0)*AC.lose)}}return G.rb||0}
// 小團的逆襲運氣：前期都有，之後只給粉絲不到最強團四分之一的團
const aceSlip=g=>!isBig(g)&&(!G.rl||gf(g)*AC.weak<Math.max(...debuted().map(gf)))&&R()<AC.slip;
function clash(g,P,s,need,f){const win=s>need,big=isBig(g),a=aceOf(G.day);let nf=0,w=null;
 // 連敗保護：同一張作品只算一次輸，贏一次就重算
 G.lose=win?0:P.cl?G.lose||0:(G.lose||0)+1;
 if(win&&!P.cw){P.cw=1;w=big?AC.winB:AC.winS;nf=f*w[0]+w[1];if(!big)nf=Math.min(nf,AC.capS);addSp(w[2],g);G.rep=cl(G.rep+w[3],0,100)}
 else if(!win&&(!big||s>88)){const c=big?AC.loseB:AC.loseS;nf=f*c[0]+c[1]}
 if(nf)addFans(g,nf);if(P.cl)return;P.cl=1;const vs=(G.vs=G.vs||{})[a.n]=G.vs[a.n]||[0,0];vs[win?0:1]++;log(`${g.n}「${P.title}」撞上 ${a.n}，${win?big?'成功守住一位':'逆襲拿下一位':'一位被搶走'}。`,win?'good':'');
 if(!g.ai?.on)push({k:'clash',win,big,me:Math.round(s),it:win?Math.min(Math.round(s)-1,Math.round(need)):Math.max(Math.round(s)+1,Math.round(need)),nf:Math.round(nf+(win?(f*.015+100)*(P.fr??1):0)),sp:w?.[2]||0,gid:g.id,t:P.title,d:G.day,ls:G.lose})}
// 打歌期每週排名日有幾週撞到王牌團
function clashOf(o,wait=0){const T=D.types[o.type],d0=G.day+wait+Math.ceil(T.days/5)*5,l=[];for(let d=d0+1;d<=d0+T.promo*7;d++)if(d%7==6)l.push([d,aceAt(d)]);return{d0,d1:d0+T.promo*7,n:l.length,hit:l.filter(x=>x[1])}}
function clashFree(o){for(let w=1;w<=84;w++)if(!clashOf(o,w).hit.length)return w;return 0}
// 王牌團所屬公司被收購：舊團解散，排行榜上最大、還沒有王牌團的公司推出新團。回傳換團的內容給視窗用
const aceHeir=()=>{const M=(Math.floor(G.day/28)+1)*28,has=AC.list.map((_,j)=>aceBy(j,M).c);return G.rivals.filter(r=>!has.includes(r.n)).sort((a,b)=>b.v-a.v)[0]};
function aceMove(i){const M=Math.floor(G.day/28),L=AC.list.length,o=aceBy(i,(M+1)*28),r=aceHeir(),now=M%L==i&&G.rp?.[0]?1:0;
 (G.at=G.at||AC.list.map(()=>[]))[i].push({c:r?.n||'',m:M+now,g:o.gen+1});
 const on=[1,2,3,4].filter(k=>(M+k)%L==i&&G.rp?.[k]),vs=G.vs?.[o.n]||null;if(!r)on.forEach(k=>G.rp[k]=0);
 G.av=(G.av||[]).filter(n=>n!=o.n);if(G.vs)delete G.vs[o.n];const n=r?aceBy(i,(M+now)*28).n:'';if(n&&on.length)G.av.push(n);
 log(`${o.c}的王牌團 ${o.n} 解散${r?`，${r.n}推出新王牌團 ${n}`:'，沒有公司能接手'}。`,'info');return{i,oc:o.c,o:o.n,c:r?.n||'',n,vs,d0:(M+now)*28,d:r&&on.length?(M+on[0])*28:0}}
// 找出公司已經被收購的王牌團，全部換手
function aceMoves(){const M=(Math.floor(G.day/28)+1)*28,l=[];AC.list.forEach((_,i)=>{const c=aceBy(i,M).c;if(c&&G.subs.some(s=>s.n==c))l.push(aceMove(i))});if(l.length)push({k:'acemv',l})}
function aceStep(){if(G.ended&&!G.endD)G.endD=G.day;if(aceWant()>(G.rl||0)&&G.day-(G.rd??-999)>=168){G.rl=(G.rl||0)+1;G.rd=G.day}
 if(G.day%28==0){const P=G.rp=G.rp||[0,0,0,0,0];P.shift();P.push(aceOf(G.day+112).c&&R()<(G.rl?AC.busy[G.rl]:AC.early[Math.min(2,G.office)])?1:0);G.rb=0;
  // 換代：新團接棒前四個月，舊團宣布解散
  const d=G.day+112,A=aceOf(d),O=aceOf(d-84),own=G.groups.some(g=>!g.ai?.on),av=G.av=G.av||[];
  if(A.c&&O.n!=A.n){G.av=av.filter(n=>n!=A.n);log(`${O.c}宣布，王牌團 ${O.n} 將解散。`,'info');if(own&&(av.includes(O.n)||G.vs?.[O.n]))push({k:'aceend',d,last:P[1]?1:0,vs:G.vs?.[O.n]||null});if(G.vs)delete G.vs[O.n]}
  if(P[4]){const nw=A.gen>0&&!A.st&&!G.av.includes(A.n);if(!G.av.includes(A.n))G.av.push(A.n);log(`${A.c}預告：${nw?'新王牌團 ':''}${A.n} 將在 ${date(d).m} 月${nw?'出道':'回歸'}。`,'info');if(own)push({k:'aceann',d,nw})}}
 if(G.day%336==252)G.ra=G.rl?D.awards.map(a=>a.id).sort(()=>R()-.5).slice(0,G.rl>2?5:3):[]}
function bigStep(){const l=debuted().sort((a,b)=>bigSt(b)-bigSt(a)),n=!G.rl||!l.length?0:l.length<4?1:l.length<6?2:3,old=G.bg||[],c=old.filter(id=>l.some(g=>g.id==id)),first=!!G.rl&&!G.bg;
 if(first||!G.bl||G.day-G.bgd>=AC.every){const pr=(G.bl||[]).map(x=>x[0]),nw=l.slice(0,n).map(g=>g.id);
  G.bl=l.map((g,i)=>[g.id,Math.round(bigSt(g)),pr.includes(g.id)?pr.indexOf(g.id)-i:null]);G.bgd=G.day;if(!G.rl)return;
  G.bg=nw;const up=nw.filter(i=>!old.includes(i)),dn=c.filter(i=>!nw.includes(i));if(up.length||dn.length)push({k:'bigre',up,dn,first});if(nw.length)log(`公司內排名更新：大團是 ${nw.map(i=>grp(i).n).join('、')}。`,'info')}
 else if(G.rl){for(const g of l)if(c.length<n&&!c.includes(g.id))c.push(g.id);G.bg=c}}
// 年末大賞被王牌團盯上時，只提高公司得分最高那團的門檻
function aceAw(A){if(!(G.ra||[]).includes(A.id)||!G.rl||!aces().length)return null;const l=G.groups.filter(g=>g.debut&&g.yq.length&&gf(g)>=A.min).map(g=>[g.id,awScore(g,A)]).sort((a,b)=>b[1]-a[1]);return l.length?{id:l[0][0],n:l[0][1]-AC.aw[G.rl]}:null}
const aceAwN=(q,g)=>q?.id==g.id?q.n:0;
function week(){aceStep();bigStep();
 for(const g of G.groups)if(g.ai?.on)aiWeek(g);
 weekOffers();
 for(const g of G.groups)if(g.debut){const f=gf(g);if(G.st.variety)addFans(g,30+f**.8*.06*(1+roleSk('pd')/80));if(G.day-g.last>168)addFans(g,-f*.008)}
 for(const g of G.groups)if(g.debut&&exN('stick'))addFans(g,gf(g)*.001*exN('stick'));
 if(G.day>50&&R()<.32)randomEv();
 if(dc('pagoda'))for(const g of G.groups)if(g.debut)addFans(g,gf(g)*.002*dc('pagoda'));
 if(dc('stand'))for(const g of G.groups)if(g.debut)addFans(g,gf(g)*.003*dc('stand'));
 if(G.day%84==0){newTrend();log(`本季流行：${D.genres[G.trend.g]}曲風、${D.concepts[G.trend.c]}概念。`,'info')}}
// 法人稅：依當月淨利分級，投資與製作支出會先扣除
const TAX=[[1e4,0],[1e5,.1],[1e6,.22],[1e7,.35],[1/0,.45]];
// 大眾化後每位粉絲的平均消費會下降
const soft=(f,k,p)=>f>k?k*(f/k)**p:f;
const taxOf=p=>{let t=0,lo=0;for(const[hi,r]of TAX){if(p<=lo)break;t+=(Math.min(p,hi)-lo)*r;lo=hi}return Math.round(t)};
// ---- 經紀人代管 ----
const mgrOf=g=>G.staff.filter(s=>s.role=='mgr'&&s.gid==g.id&&!s.study).sort((a,b)=>b.sk-a.sk)[0];
const aiOk=g=>{const m=G.staff.find(s=>s.role=='mgr'&&s.gid==g.id);return!!(g.debut&&m&&(m.sk>=70||G.groups.filter(x=>x.debut).length>=3))};
function setAi(g,on){if(on){if(!aiOk(g))return'需要一位經紀人，且能力達 70 或旗下有 3 個出道團體';g.ai={mode:'bal',...g.ai,on:1,sv:g.sched,s:'剛接手，正在擬定計畫'}}else if(g.ai){g.sched=g.ai.sv||g.sched;g.ai.on=0}return''}
function aiWeek(g){
 const m=mgrOf(g),A=g.ai,M=D.aiMode[A.mode],ms=live(g);if(!aiOk(g)){setAi(g,0);log(`${g.n} 少了合適的經紀人，代管已停止。`,'bad');return}
 if(!ms.length){A.s='全員休假中';return}
 const sta=avg(ms.map(a=>a.sta)),str=avg(ms.map(a=>a.str)),sk=m?m.sk:40,tired=str>M.str||sta<35;
 g.sched=tired?'XXXXXXX':A.mode=='care'?'VXSXDXX':A.mode=='pro'?'VDSAMSX':'VDSAMXX';
 if(g.proj){A.s=`製作「${g.proj.title}」`;return}if(g.show){A.s=g.show.tour?'世界巡演中':'籌備演唱會';return}if(g.promo){A.s='打歌中';return}
 if(tired){A.s='放長假恢復體力';return}
 const cash=Math.max(0,G.money),b=Math.min(cash*M.b,Math.max(3e4,sum(g.mh||[])*.35+cash*.01)*(1+M.b*3));
 const v=D.venues.filter(v=>v.o<=G.office+1&&(g.cool[v.r]||0)<=G.day&&showCost(v,1)<cash*.15&&demand(g,v)>=v.cap*(1.05-sk/500)).sort((a,b)=>b.cap-a.cap)[0];
 if(v&&G.day-g.last>28&&!(A.lastS&&G.day-A.lastS<56)){const n=cl(Math.floor(demand(g,v)/v.cap),1,3);if(!startShow(g.id,v.id,showCost(v,n)<cash*.2?n:1)){A.lastS=G.day;A.s=`籌備${v.n}演唱會`;return}}
 if(G.day-g.last<M.gap||cash<2e4){A.s='空檔期，跑通告與直播';return}
 const s=scale(g),pool=[];for(let i=0;i<9;i++)for(let j=0;j<9;j++)if(!(g.lastG==i&&g.lastC==j))pool.push([i,j,D.aff[i][j]+(G.trend.g==i)*.4+(G.trend.c==j)*.4+R()*(2.6-sk/45)]);
 const[gi,ci]=pool.sort((a,b)=>b[2]-a[2])[0],best=(l,k)=>{let r=0;l.forEach((x,i)=>{if((x.o||1)<=G.office+1&&x.c*s<=b*k)r=i});return r};
 const o={type:best(D.types,.3),genre:gi,concept:ci,prod:best(D.prods,.25),mv:best(D.mvs,.25),mkt:[]};let left=b*.3/s;D.mkts.forEach((x,i)=>{if(!x.shady&&(x.o||1)<=G.office+1&&x.c<=left){o.mkt.push(i);left-=x.c}});
 if(o.type==3&&R()<.5)o.type=2;const e=startProj(g.id,o);A.s=e||`製作「${g.proj.title}」`}

// ---- 年末頒獎典禮 ----
const awOpen=()=>G.day%336>=280;
const awGroups=()=>G.groups.filter(g=>g.debut&&g.yq.length);
function awDims(g){const f=gf(g),L=(v,a,b)=>cl((Math.log10(v+1)-a)*b,0,100),q=Math.max(0,...g.yq);return{song:cl(q*.88,0,100),sale:L(g.ysale,2.5,20),fan:L(f,2.6,19),stage:avg(mem(g).map(a=>(a.vo+a.da+a.vi)/3).sort((a,b)=>b-a).slice(0,4)),glob:L(f-g.fans.kr,3,22),rep:G.rep}}
const awRookie=g=>G.day-g.debut<336;
const awScore=(g,A)=>{const d=awDims(g);let t=0,w=0;for(const k in A.w){t+=d[k]*A.w[k];w+=A.w[k]}return t/w};
const awDef=(A,g)=>Math.min(12,(g.stk?.[A.id]||0)*4); // 同一團連霸越久，評審越嚴
const NZ=7;
const awW=(g,w)=>{const d=awDims(g);let t=0,n=0;for(const k in w){t+=d[k]*w[k];n+=w[k]}return t/n};
// 大典禮的大賞分成幾座，各看不同能力；王牌團盯上時，提高的幅度跟原本的大賞一樣
const awRaise=(A,g)=>Math.max(0,aceAwN(aceAw(A),g)-A.need[2])+awDef(A,g),awCats=A=>A.cat||[];
function awOdds(g,A){const s=awScore(g,A),P=(n,v=s)=>n==null?0:cl((v+NZ-n)/(2*NZ),0,1),c=awCats(A).map(c=>({n:c.n,p:P(c.need+awRaise(A,g),awW(g,c.w))}));return{r:awRookie(g)?P(A.need[0]):0,b:P(A.need[1]),d:c.length?1-c.reduce((a,x)=>a*(1-x.p),1):P(Math.max(A.need[2],aceAwN(aceAw(A),g))+awDef(A,g)),c,s}}
// 本賞的名字看今年最突出的能力，同一場不重複
const BON={fan:g=>({女團:'最佳女團',男團:'最佳男團',混聲團體:'最佳混聲團體',個人歌手:'最佳個人歌手'})[gtype(g)],stage:()=>'最佳舞蹈表演',song:()=>'最佳聲樂表演',sale:()=>'唱片本賞',glob:()=>'海外人氣獎',rep:()=>'最佳 MV'};
function bonName(g,A,used){const d=awDims(g),l=Object.keys(BON).sort((a,b)=>d[b]+(A.w[b]||0)-d[a]-(A.w[a]||0)).slice(0,4).map(k=>BON[k](g)).filter(n=>!used.has(n));const n=l[R()*l.length|0]||'本賞';used.add(n);return n}
const awIn=(aid,gid)=>G.awE.some(e=>e.a==aid&&e.g==gid),awN=gid=>G.awE.filter(e=>e.g==gid).length;
function awToggle(aid,gid){const A=D.awards.find(a=>a.id==aid),g=grp(gid);if(!awOpen())return'報名時間是每年 11 月到 12 月';if(awIn(aid,gid)){G.awE=G.awE.filter(e=>!(e.a==aid&&e.g==gid));money(A.fee,'頒獎典禮');G.inc-=A.fee;G.exp-=A.fee;return''}
 if(!g||!g.yq.length)return'今年沒有發行作品';if(gf(g)<A.min)return'粉絲數未達報名門檻';if(awN(gid)>=3)return'每團最多報名 3 場，檔期排不下了';if(G.awE.filter(e=>e.a==aid).length>=2)return'每家公司每場最多 2 團';if(!pay(A.fee,'頒獎典禮'))return'資金不足';G.awE.push({a:aid,g:gid});return''}
// 推薦：以得獎機率乘上典禮等級，挑出最划算的組合
// 推薦報名：先取消（退費）已選的典禮再重選；沒有推薦典禮的團保留原本的選擇。回傳有推薦的團數
function awReco(){if(!awOpen())return 0;const old=G.awE.slice();for(const e of old)awToggle(e.a,e.g);awAuto();const n=awGroups().filter(g=>awN(g.id)).length;for(const e of old)if(!G.awE.some(x=>x.g==e.g&&!x.old))if(!awToggle(e.a,e.g))G.awE[G.awE.length-1].old=1;for(const e of G.awE)delete e.old;return n}
function awAuto(only){for(const g of awGroups()){if(only&&!g.ai?.on)continue;const l=D.awards.filter(A=>gf(g)>=A.min&&!awIn(A.id,g.id)&&A.fee<G.money*.1).map(A=>{const o=awOdds(g,A);return[A,(Math.max(o.r*.8,o.b)+o.d*3)*(A.star+1)]}).filter(x=>x[1]>.25).sort((a,b)=>b[1]-a[1]);for(const[A]of l)if(awN(g.id)<3)awToggle(A.id,g.id)}}
function awResult(){
 const out=[],y=date(G.day-1).y,top={};
 for(const A of D.awards){const rq=aceAw(A),C=awCats(A),used=new Set,es=G.awE.filter(e=>e.a==A.id&&grp(e.g)).map(e=>{const g=grp(e.g);return{g,s:awScore(g,A)+(R()*2-1)*NZ,win:[]}}).sort((a,b)=>b.s-a.s);let won=0;
  // 分項大賞：每一項各自比，同一團可以拿好幾座
  for(const c of C){const l=es.map(e=>({e,s:awW(e.g,c.w)+(R()*2-1)*NZ-awRaise(A,e.g)})).sort((a,b)=>b.s-a.s)[0];if(l&&l.s>=c.need)l.e.win.push(c)}
  for(const{g,s,win}of es){let t='',big=0;
   if(C.length){if(win.length)big=1;else if(s>=A.need[1])t=A.id=='gram'?'入圍':'本賞'}
   else if(!won&&s>=Math.max(A.need[2],aceAwN(rq,g))+awDef(A,g)){won=big=1;t=A.id=='gram'?'得獎':'大賞'}else if((s>=A.need[2]+awDef(A,g)&&aceAwN(rq,g)&&(won=1),s>=A.need[1]))t=A.id=='gram'?'入圍':'本賞';
   if(!t&&!win.length&&awRookie(g)&&A.need[0]!=null&&s>=A.need[0])t='新人獎';if(big)top[A.id]=top[A.id]||g;if(big)(top[A.id+'s']=top[A.id+'s']||[]).push(g);if(t=='本賞')t=bonName(g,A,used);
   const names=win.length?win.map(c=>c.n):[t],crown=!!A.cat&&A.cat.every(c=>win.includes(c));
   out.push({c:A.s,star:A.star,t:crown?`${['','','雙','三','四'][A.cat.length]}冠王`:names.join('、'),ts:names,crown,big,g:g.n,gid:g.id});if(!names[0])continue;
   for(const n of names)g.aw.push(`第 ${y} 年 ${A.s} ${n}`);G.flags.awards+=names.length;
   if(big){const k=win.length||1;G.trophy[A.id]=(G.trophy[A.id]||0)+k;out.at(-1).nth=G.trophy[A.id];out.at(-1).a=A.id}
   // 獎勵總量跟原本一座大賞一樣，分給每一項
   const f=C.length?win.length/C.length:big,mix=(a,b)=>a+(b-a)*f,sp=Math.round(A.star*mix(5,15)),nf=gf(g)*mix(.006+A.star*.004,.02+A.star*.012)+200*A.star;
   G.rep=cl(G.rep+mix(.5+A.star*.2,1+A.star*.6),0,100);addSp(sp,g);addFans(g,nf)}
  for(const g of G.groups){const k=g.stk||(g.stk={}),n=k[A.id]||0;k[A.id]=(top[A.id+'s']||[]).includes(g)?Math.min(3,n+1):Math.max(0,n-1)}}
 G.awE=[];for(const g of G.groups){g.yq=[];g.ysale=0}return out}

// ---- 大型事業與收購 ----
const megaCost=x=>Math.round(x.c*2.3**mg(x.id));
function megaUp(id){const x=D.mega.find(m=>m.id==id),c=megaCost(x);if(G.office+1<x.o)return'據點等級不足';if(mg(id)>=10)return'已是最高級';if(!pay(c,'大型事業'))return'資金不足';const m=G.mega[id]=G.mega[id]||{lv:0,inv:0};m.lv++;m.inv+=c;log(`${x.n}升到 ${m.lv} 級。`,'good');return''}
const buyCost=r=>Math.round(r.v*1.4);
const buyWait=()=>Math.max(0,(G.buyCd||0)-G.day);
function buyout(n){const r=G.rivals.find(x=>x.n==n);if(!r)return'';if(G.office<3)return'搬進江南辦公大樓後才能收購';if(buyWait())return`上一筆併購整合中，還要 ${buyWait()} 天`;if(r.v>value()*.5)return'對方規模太大';if(!pay(buyCost(r),'收購'))return'資金不足';G.rivals=G.rivals.filter(x=>x!=r);G.subs.push({n:r.n,v:r.v});G.buyCd=G.day+168;log(`收購${r.n}，納為旗下廠牌！`,'good');aceMoves();return''}
function month(){
 const f=fans(),kc=1-(PL('save')?.c||0),kf=1-(PL('fan')?.m||0);
 money(-sum(G.staff.map(wage))*kc,'員工薪資');money(-D.offices[G.office].rent*kc,'租金水電');
 money((-G.artists.length*60-Math.round(f**.8*.02))*kc,'藝人培訓');
 const rm=sum(G.rooms.map(r=>r?r.lv*25:0));money(-rm*kc,'設施維護');
 if(roomLv('shop'))money(kf*roomLv('shop')*(150+f**.85*.03)*(1+cb('merch')),'周邊');const f1=soft(f,5e6,.75);if(G.st.stick)money(kf*f1*.006,'周邊');if(G.st.bubble)money(f1*.02,'粉絲平台');if(G.st.virtual)money(f1*.02,'數位內容');
 for(const g of G.groups)if(g.n_rel)earn(g,Math.round(gf(g)**.88*.03*Math.min(3,1+g.n_rel*.12)*(G.st.pub?1.6:1)),'音源');
 if(mg('park'))money(G.mega.park.inv*.005,'主題樂園');if(G.subs.length)money(sum(G.subs.map(s=>s.v))*.004,'旗下廠牌');
 if(mg('fund'))G.rep=cl(G.rep+mg('fund')*.5,0,100);if(dc('pagoda'))G.rep=cl(G.rep+dc('pagoda')*.3,0,100);
 if(exN('cup'))G.rep=cl(G.rep+exN('cup')/6,0,100);
 if(dc('trophy'))G.rep=cl(G.rep+dc('trophy')*.4,0,100);
 if(G.loan)money(-G.loan*.01,'貸款利息');
 const tx=taxOf(G.inc-G.exp);if(tx>0)money(-tx,'法人稅');
 for(const g of G.groups){(g.mh=g.mh||[]).push(Math.round(g.mi||0));g.mh.length>12&&g.mh.shift();g.mi=0}
 G.hist.push({inc:G.inc,exp:G.exp,f:Math.round(f),v:value()});G.hist.length>180&&G.hist.shift();G.lastLed=G.led;G.led={};G.inc=0;G.exp=0;
 const vv=value();G.rivals.forEach((r,i)=>r.v*=1+(R()*.018-.002)+(i<3&&(G.rl||0)>=3&&r.v<vv*.7?.01:0));G.rivals.sort((a,b)=>b.v-a.v);
 if(G.money<0&&!G.crisis){const n=Math.ceil((-G.money+15000)/5000)*5000;G.bail++;G.flags.bailDay=G.day;G.money+=n;if(G.bail==1){G.rep=cl(G.rep-10,0,100);push({k:'info',t:'投資人伸出援手',x:`公司帳戶見底，一位老朋友投資了 ${fmt(n)}，不用還，但只有這一次。\n\n名聲 -10。`})}else{G.loan+=n;G.rep=cl(G.rep-10,0,100);const K=D.crisis,on=G.day>K.safe;if(on)G.el=(G.el||0)+1;
  if(on&&G.el>=K.loans){G.crisis={d:G.day,hold:0,end:G.day+K.days,cap:Math.floor(G.loan*(1-K.cut))};log('公司進入倒閉危機！','bad');push({k:'crisis',n})}
  else push({k:'info',t:'向銀行緊急貸款',x:`資金周轉不靈，公司借了 ${fmt(n)}，每月利息 1%。可以在「經營」分頁還款。\n\n${on?`這是第 ${G.el} 次，滿 ${K.loans} 次就會進入倒閉危機。`:`第 1 年的緊急貸款不計次，第 2 年起累積 ${K.loans} 次會進入倒閉危機。`}`})}}}
// ---- 倒閉危機 ----
// 剩幾天要達標（已扣掉達標後要撐的天數）
const crisisLeft=()=>G.crisis?G.crisis.end-D.crisis.hold-G.day:0,crisisNeed=()=>G.crisis?Math.max(0,G.loan-G.crisis.cap):0;
const crisisOk=()=>!!G.crisis&&G.money>=0&&!crisisNeed(),crisisHold=()=>G.crisis?D.crisis.hold-(G.crisis.hold||0):0;
function crisisPay(){repay(crisisNeed());return crisisOk()}
// 過了達標期限，只要沒達標就來不及撐滿，直接倒閉。沒有 hold 的是改規則前的存檔，至少留 30 天達標
function crisisDay(){const c=G.crisis;if(!c)return;if(c.hold==null){c.hold=0;c.end=Math.max(c.end,G.day+D.crisis.hold+30)}const n=crisisLeft();
 if(crisisOk()){c.hold=(c.hold||0)+1;if(c.hold<D.crisis.hold)return;G.crisis=null;G.el=0;G.queue=G.queue.filter(e=>e.k!='crisis');log('公司撐過了倒閉危機。','good');push({k:'info',t:'危機解除',x:`公司連續撐過 ${D.crisis.hold} 天，銀行答應繼續往來。緊急貸款的次數重新計算。`});return}
 const cut=c.hold>0;c.hold=0;if(n<=0){G.crisis=null;G.queue=G.queue.filter(e=>e.k!='crisis');push({k:'broke'})}else if(cut||n==30||n==10){G.queue=G.queue.filter(e=>e.k!='crisis');push({k:'crisis',cut})}}
function year(){
 for(const a of G.artists){a.age++;if(a.g=='m'&&a.nat=='kr'&&!a.army&&a.age>=(a.delay?29:28)){a.army=1;push({k:'choice',ev:'army',ctx:{aid:a.id},aid:a.id,t:`${a.n}收到入伍通知`,x:`${a.n}今年 ${a.age} 歲，必須履行兵役，為期約一年半。`,opts:a.delay?['歡送入伍']:['歡送入伍','申請延期一年']})}}
 const had=awGroups().length,aw=awResult(),w=aw.filter(x=>x.t);
  // 拿到大賞的團體各有一段捧盃畫面，星數最高的壓軸，最後才是總結
  const D1={};for(const x of aw)if(x.big)(D1[x.gid]=D1[x.gid]||[]).push(x);
  Object.values(D1).map(l=>l.sort((a,b)=>b.star-a.star)).sort((a,b)=>a[0].star-b[0].star).forEach(l=>push({k:'dae',gid:l[0].gid,g:l[0].g,y:date(G.day-1).y,list:l.map(x=>({a:x.a,c:x.c,star:x.star,t:x.t,ts:x.ts,crown:x.crown,nth:x.nth}))}));
  push({k:'award',list:aw,had,y:date(G.day-1).y,rank:rank(),v:value()});if(w.length)log(`年末頒獎季抱回 ${w.length} 座獎！`,'good')}

// ---- 設施與經營 ----
const roomCost=(t,lv)=>D.rooms[t].c*[1,4,16,64,200][lv];
const size=()=>D.size[G.office],isDeco=t=>!!D.deco[t];
const dims=o=>{const f=isDeco(o.t)?[1,1]:D.foot[o.t];return o.r?[f[1],f[0]]:f};
const things=()=>[...G.rooms,...G.deco];
function fits(t,x,y,rot,skip){const[w,h]=dims({t,r:rot}),n=size();if(x<0||y<0||x+w>n||y+h>n)return false;return!things().some(o=>{if(o==skip)return false;const[a,b]=dims(o);return x<o.x+a&&o.x<x+w&&y<o.y+b&&o.y<y+h})}
function findSpot(t){const n=size();for(const gap of[1,0])for(const rot of isDeco(t)?[0]:[0,1])for(let y=0;y<n;y++)for(let x=0;x<n;x++){if(!fits(t,x,y,rot))continue;if(gap){const[w,h]=dims({t,r:rot});if(things().some(o=>{const[a,b]=dims(o);return x<o.x+a+1&&o.x<x+w+1&&y<o.y+b+1&&o.y<y+h+1}))continue}return{x,y,r:rot}}return null}
const near=(p,q)=>{const[a,b]=dims(p),[c,d]=dims(q);const gx=Math.max(q.x-p.x-a,p.x-q.x-c),gy=Math.max(q.y-p.y-b,p.y-q.y-d);return gx<=1&&gy<=1&&!(gx==1&&gy==1)};
// 重新計算相鄰組合；第一次發現給獎勵
function scan(quiet){const T=things(),on=[];D.combos.forEach((c,i)=>{if(T.some(p=>p.t==c.a&&T.some(q=>q.t==c.b&&near(p,q))))on.push(i)});G.cmb=on;for(const i of on)if(!G.seen[i]){G.seen[i]=1;if(!quiet){G.sp+=15;push({k:'combo',n:D.combos[i].n,d:D.combos[i].d});log(`發現設施組合「${D.combos[i].n}」！`,'good')}}}
const cb=k=>sum(G.cmb.map(i=>D.combos[i]).filter(c=>c.k==k).map(c=>c.v)),dc=t=>Math.min(4,G.deco.filter(d=>d.t==t).length);
function build(t,x,y,rot){const dec=isDeco(t);if(!dec){if((D.rooms[t].o||1)>G.office+1)return'據點等級不足';if(G.rooms.length>=D.offices[G.office].rooms)return'設施數量已達上限，請升級據點'}if(!fits(t,x,y,rot))return'這裡放不下';if(!pay(dec?D.deco[t].c:roomCost(t,0),'設施'))return'資金不足';(dec?G.deco:G.rooms).push({t,lv:1,x,y,r:rot?1:0});scan();return''}
function moveTo(o,x,y,rot){if(!fits(o.t,x,y,rot,o))return'這裡放不下';o.x=x;o.y=y;o.r=rot?1:0;scan();return''}
function upRoom(i){const r=G.rooms[i];if(!r||r.lv>=RMAX)return'已是最高級';if(r.lv>G.office)return'請先升級據點';if(!pay(roomCost(r.t,r.lv),'設施'))return'資金不足';r.lv++;return''}
const sellObj=o=>{if(o.t=='office')return;G.rooms=G.rooms.filter(x=>x!=o);G.deco=G.deco.filter(x=>x!=o);scan()};
// 特別課程：花星光點，可突破潛力上限
const lesCost=(a,k)=>({m:Math.round(300*(1+a[k]/22)**2/10)*10,sp:Math.round(8+a[k]/2.5)});
function lesson(id,k){const a=art(id),c=lesCost(a,k);if(a.off)return'目前無法上課';if(a[k]>=99)return'已達頂點';if(G.sp<c.sp)return'星光點不足';if(!pay(c.m,'特別課程'))return'資金不足';G.sp-=c.sp;const v=ri(4,7);a[k]=Math.min(99,a[k]+v);a.str=cl(a.str+6,0,100);return{v}}
// 舊存檔裡的架空藝人換成專長最接近的真實藝人：能力、團體、行程保留，負面事件紀錄不沿用
function recast(){
 const all=[...G.artists,...G.cands],used=new Set(all.filter(a=>a.real).map(a=>a.n));
 for(const a of all){if(a.real)continue;const m=avg(STK.map(k=>a[k])),gap=r=>{const q=avg(r.p);return sum(STK.map((k,i)=>((a[k]-m)/8-(r.p[i]-q))**2))+(r.nat==a.nat?0:8)};
  const r=ROSTER.filter(r=>!r.left&&r.g==a.g&&!used.has(r.n)).sort((x,y)=>gap(x)-gap(y))[0];if(!r)continue;used.add(r.n);const old=a.n;
  Object.assign(a,{n:r.n,nat:r.nat,real:1,src:r.src,pf:r.p,tr:r.tr||a.tr,age:Math.max(18,a.age),look:lookOf(r)});
  if(a.off&&!['休假','兵役','長假休息'].includes(a.off.why))a.off.why='長假休息';
  const swap=s=>s.split(old).join(r.n);
  G.log=G.log.filter(l=>l.c!='bad'||!l.t.includes(old));G.log.forEach(l=>l.t=swap(l.t));
  G.queue=G.queue.filter(q=>q.aid!=a.id||(q.k=='choice'&&(q.ev=='army'||EVENTS[q.ev]?.safe)));G.queue=JSON.parse(swap(JSON.stringify(G.queue)));G.news=JSON.parse(swap(JSON.stringify((G.news||[]).filter(n=>n.aid!=a.id))))}}
// 舊譯名改成正名：藝人、接觸中的對象，以及紀錄和待處理通知裡提到的名字
function rename(g){const hit={};for(const a of[...g.artists,...g.cands]){const n=a.real&&RENAMED[a.n];if(n){hit[a.n]=n;a.n=n}}
 for(const s of g.staff)if(s.task&&RENAMED[s.task.who])s.task.who=RENAMED[s.task.who];
 const swap=t=>Object.entries(hit).reduce((t,[o,n])=>o.length>1?t.split(o).join(n):t,t),deep=v=>typeof v=='string'?hit[v]||swap(v):Array.isArray(v)?v.map(deep):v&&typeof v=='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,deep(x)])):v;
 if(Object.keys(hit).length){g.log.forEach(l=>l.t=swap(l.t));g.queue=deep(g.queue);g.news=deep(g.news||[])}
 for(const n in g.rt||{})if(RENAMED[n]){g.rt[RENAMED[n]]=g.rt[n];delete g.rt[n]}}
// 舊存檔轉換
function migrate(g){G=g;rename(g);if(g.a0==null)g.a0=Math.floor(g.day/28);
 if(!g.ao){g.ao=D.aces.list.map(()=>0);const N=D.aces.ren,f=n=>N[n]||n;if(g.vs)g.vs=Object.fromEntries(Object.entries(g.vs).map(([n,x])=>[f(n),x]));if(g.av)g.av=g.av.map(f);for(const l of[g.log,g.news])for(const e of l||[])for(const k of['t','x'])if(typeof e[k]=='string')for(const o in N)e[k]=e[k].split(o).join(N[o])}
 // 戀愛禁令改成形象管理守則
 // 目標清單 2026-12-24 重排，停在舊清單哪一項就換到新的位置；已經領過獎金、但在新清單排到後面的記在 mdone，輪到時跳過
 if(!g.mv){g.mv=1;const m=g.mission,T={9:[8,['mapo']],10:[8,['mapo','win']],15:[16,[]],16:[16,['dome']],17:[17,['dome']]}[m];if(T)[g.mission,g.mdone]=T;else if(m>=18)g.mission=m+1}
 g.pol=g.pol||{};if('date'in g.pol){if(g.pol.date)g.pol.img=true;delete g.pol.date}
 for(const[k,v]of Object.entries({mega:{},subs:[],trophy:{},awE:[]}))if(!g[k])g[k]=v;
 // 舊存檔的連霸紀錄屬於公司，依各團得獎紀錄換算成團體自己的
 if(g.streak){const Y=date(g.day).y-1;for(const x of g.groups){x.stk={};for(const A of D.awards){let n=0;for(let y=1;y<=Y;y++)n=(x.aw||[]).includes(`第 ${y} 年 ${A.s} ${A.id=='gram'?'得獎':'大賞'}`)?Math.min(3,n+1):Math.max(0,n-1);if(n)x.stk[A.id]=n}}delete g.streak}
 for(const s of[...g.staff,...(g.hire||[])]){const f=D.staffn.f.some(n=>s.n.endsWith(n)),m=D.staffn.m.some(n=>s.n.endsWith(n));if(f||m)s.look.g=f?'f':'m'}
 for(const q of g.queue)if(q.ev=='renew'&&q.opts?.length==3)q.opts.push(BYE_OPT);
 g.queue=g.queue.filter(q=>q.k!='award'||!q.list.some(a=>a.n));if(g.v==1){g.v=2;const old=g.rooms.filter(Boolean);Object.assign(g,{rooms:[],deco:[],sp:30,cmb:[],seen:{},evl:[],tips:{},tut:-1});for(const o of old){const s=findSpot(o.t);if(s)g.rooms.push({t:o.t,lv:o.lv,...s});else g.money+=roomCost(o.t,0)}g.queue=g.queue.filter(q=>q.k!='choice'||q.ev=='renew'||q.ev=='army');scan(true)}
 for(const a of[...g.artists,...g.cands])if(a.real){const r=ROSTER.find(r=>r.n==a.n);if(r)a.look=lookOf(r)}recast();
 g.hof=g.hof||[];for(const x of g.groups){if(!x.peak)x.peak=RG.reduce((s,k)=>s+x.fans[k],0);if(!x.best){const l=g.releases.filter(r=>r.gid==x.id).sort((a,b)=>b.copies-a.copies)[0];if(l)x.best={t:l.t,copies:l.copies,q:l.q,day:l.day}}}
 // 之前收購過王牌團的公司，補上接手
 aceMoves();
 return g}
function upOffice(){const o=D.offices[G.office+1];if(!o)return'已是最大據點';if(fans()<o.fans)return`總粉絲要達到 ${num(o.fans)} 才能搬家`;if(!pay(o.c,'據點'))return'資金不足';G.office++;push({k:'move',t:`搬進${o.n}！`,x:`地圖變大了，設施最多 ${o.rooms} 間，可容納 ${o.staff} 名員工、${o.tr} 名藝人與 ${maxGrp()} 個團體。`});log(`公司搬進${o.n}！`,'good');return''}
function strat(id){const s=D.strats.find(x=>x.id==id);if(G.st[id])return'';if(fans()<s.fans)return'粉絲數不足';if(!pay(s.c,'經營戰略'))return'資金不足';if(id=='ipo'){const v=value()*.15;money(v,'上市募資');G.inc-=Math.round(v);G.rep=cl(G.rep+10,0,100)}if(id=='virtual')G.rep=cl(G.rep-5,0,100);G.st[id]=G.day;log(`啟動經營戰略：${s.n}。`,'good');return''}
const polOn=()=>Object.keys(D.pols).filter(k=>G.pol[k]);
function setPol(k){if(!D.pols[k])return'沒有這項政策';if(!G.pol[k]&&polOn().length>=D.polMax)return`最多同時實施 ${D.polMax} 項，請先停用一項`;G.pol[k]=!G.pol[k];return''}
const borrowMax=()=>Math.max(0,Math.round((20000+value()*.15-G.loan)/1000)*1000);
function borrow(n){n=Math.min(n,borrowMax());G.loan+=n;G.money+=n}
function repay(n){n=Math.max(0,Math.min(n,G.loan,G.money));G.loan-=n;G.money-=n}

// ---- 格式 ----
const num=n=>{const a=Math.abs(n);return a>=1e8?+(n/1e8).toFixed(2)+' 億':a>=1e4?+(n/1e4).toFixed(a>=1e6?0:1)+' 萬':Math.round(n).toLocaleString('en-US')};
const fmt=n=>{const a=Math.abs(n);return a>=1e8?+(n/1e8).toFixed(2)+' 兆':a>=1e4?+(n/1e4).toFixed(a>=1e6?0:a>=1e5?1:2)+' 億':Math.round(n).toLocaleString('en-US')+' 萬'};
return{aceHeir,optTxt,rtWait,byeOff,byePlan,farewell,museum,exN,BYE,news,newName,aceBy,aces,isBig,bigSt,bigNext:()=>(G.bgd||0)+AC.every,aceAw,aceAwN,aceOf,aceAt,clashOf,clashFree,aceStep,bigStep,polOn,setPol,crisisOk,crisisHold,crisisLeft,crisisNeed,crisisPay,tourVs,tourOff,tourPlan,startTour,hofOf,SIN,sinNeed,full,repSet,pushCost,restCost,restWait,restGrp,careK,langAvg,langK,RMAX,quad,fresh,crew,MAXM,scale,mg,asset,taxOf,tgtCost,tgtP,sendTarget,taskN,topOf,setAi,aiOk,awOpen,awGroups,awDims,awOdds,awIn,awN,awToggle,awAuto,awReco,awRookie,megaCost,megaUp,buyCost,buyWait,buyout,get G(){return G},set G(x){G=x},set fx(f){fx=f},create,tick,date,fans,gf,rank,value,rev12,art,grp,stf,mem,live,roomLv,roleSk,activity,schedOf,sendScout,sign,signFee,dropCands,release,REL,recruit,hire,fire,study,studyCost,mgrAct,favor,favOff,FAV_MIN,FAV_COST,wage,offerDay,accept,reject,mkGroup,maxGrp,gtype,positions,disband,DIS_STR,projCost,startProj,startShow,showCost,demand,resolve,optOff,hints,size,dims,isDeco,things,fits,findSpot,near,scan,moveTo,sellObj,lesson,lesCost,migrate,build,upRoom,roomCost,upOffice,strat,borrowMax,borrow,repay,num,fmt,pscore,cl,log}
})();
if(typeof module!='undefined')module.exports=E;
