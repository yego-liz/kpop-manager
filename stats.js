// 匿名遊玩統計（只有網站版有這個檔案，正式版同步時要保留）
// 直接呼叫 GoatCounter 的 /count，不載入外部程式。只會送出下面 STEPS 寫好的固定名稱，
// 不送公司名、團名、藝人名、存檔內容，也不產生玩家編號。
{
const HOST='yego-liz.github.io',URL_='https://kpop-manager.goatcounter.com/count',OFF='kpop-stats-off',SEEN='kpop-stats-seen';
const NOTE='本遊戲會蒐集匿名遊玩統計';
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch(e){}};
let off=!!get(OFF);

const debuted=G=>G.groups.filter(g=>g.debut).length,year=G=>E.date(G.day).y;
const broke=G=>G.queue.some(q=>q.k=='broke');
const mins=n=>[`05 玩滿 ${n} 分鐘`,(G,s)=>s.t>=n*60],teams=(n,x)=>[`04 同時有 ${n} 個${x}團`,G=>debuted(G)>=n],years=n=>[`06 玩到第 ${n} 年`,G=>year(G)>=n];
const STEPS=[
 ['02 走完新手教學',(G,s)=>G.tut>=TUT.length&&!s.k['02 跳過新手教學']],
 ['02 跳過新手教學',(G,s)=>G.tut<0&&!s.k['02 走完新手教學']],
 ['03 第一團出道',G=>debuted(G)>0||G.hof?.length>0||G.releases?.length>0],
 teams(2,''),teams(3,'以上的'),teams(5,'以上的'),
 mins(10),mins(30),mins(60),mins(180),
 years(2),years(3),years(5),years(10),
 ['07 拿到全球第一',G=>!!G.ended],
 // s.c：上次檢查時正在危機中。危機結束但沒有破產，才算解除
 ['08 進入倒閉危機',G=>!!G.crisis],
 ['09 解除倒閉危機',(G,s)=>s.c&&!G.crisis&&!broke(G)],
 ['10 破產',G=>broke(G)]];

// 被擋掉、離線或失敗都不影響遊戲，也不重送
function send(p,t,event){
 if(off||location.hostname!=HOST||navigator.webdriver)return;
 try{const q=new URLSearchParams({p,t,rnd:Math.random().toString(36).slice(2)});if(event)q.set('e','true');else if(document.referrer)q.set('r',document.referrer);new Image().src=URL_+'?'+q}catch(e){}}
const event=n=>send(n,n.slice(3),true);

// 紀錄跟著存檔走（G.gc），同一份進度每個里程碑只送一次。
// 讀回較早的手動存檔時，要記得這一局已經送過什麼，所以另外在這個瀏覽器留一份。
// r 只用來分辨是不是同一局，只存在玩家自己的瀏覽器和存檔裡，不會送出。
const RUNS='kpop-stats-runs';
const runs=()=>{try{const a=JSON.parse(get(RUNS));return Array.isArray(a)?a:[]}catch(e){return[]}};
const keep=s=>put(RUNS,JSON.stringify([{r:s.r,k:s.k,t:s.t},...runs().filter(x=>x.r!=s.r)].slice(0,20)));
let last=Date.now(),cur=null,kept=0;
function check(){
 const now=Date.now(),dt=Math.min(2,(now-last)/1000);last=now;
 try{
  const G=self.__game?.G;if(!G)return;
  let s=G.gc;
  if(!s||typeof s!='object'||!s.k||typeof s.k!='object'){
   s=G.gc={k:{},t:0};
   // 新的一局從頭記錄；舊存檔先把已經達成的項目標記起來，不補送
   if(G.day<=1)event('01 新開一局');else for(const[n,f]of STEPS)if(f(G,s))s.k[n]=1}
  let dirty=false;
  if(cur!=G){ // 剛開局、剛打開或剛讀取存檔
   cur=G;dirty=true;s.r??=Math.random().toString(36).slice(2,10);
   const o=runs().find(x=>x.r==s.r);if(o){Object.assign(s.k,o.k);s.t=Math.max(+s.t||0,+o.t||0)}}
  if(!document.hidden)s.t=Math.round(((+s.t||0)+dt)*10)/10;
  for(const[n,f]of STEPS)if(!s.k[n]&&f(G,s)){s.k[n]=1;event(n);dirty=true}
  s.c=G.crisis?1:0;
  if(dirty||now-kept>1e4){kept=now;keep(s)}
 }catch(e){}}

// ---- 說明與開關 ----
const label=()=>off?'匿名統計：關':'匿名統計：開';
function toggle(){off=!off;put(OFF,off?'1':'');document.querySelectorAll('.gcb').forEach(b=>b.textContent=label())}
function button(){const b=document.createElement('button');b.className='sm gcb';b.type='button';b.textContent=label();b.onclick=toggle;return b}
function decorate(){
 const cn=document.querySelector('#md #cn');
 if(cn&&!document.querySelector('#md .gcb')){const p=document.createElement('p');p.className='dim';p.append(NOTE+'，不含公司名、團名和存檔內容。 ',button());document.getElementById('md').append(p);put(SEEN,'1')}
 const nw=document.querySelector('#pn [data-a="new"]');
 if(nw&&!document.querySelector('#pn .gcb'))nw.after(button())}
const mo=new MutationObserver(decorate);for(const i of['md','pn'])mo.observe(document.getElementById(i),{childList:true,subtree:true});
decorate();
// 已有存檔的玩家不會看到開頭畫面，改用一次性的提示告知
if(!off&&!get(SEEN)){put(SEEN,'1');const e=document.createElement('div');e.textContent=NOTE+'，可以在「經營」最下面的設定關閉。';document.getElementById('to').append(e);setTimeout(()=>e.remove(),9000)}

send('/kpop-manager/','打開遊戲');
check();setInterval(check,1000);
}
