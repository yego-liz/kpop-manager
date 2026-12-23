// 斜 45 度俯瞰地圖：地面、設施、走動的人、擺放模式
const Scene=(()=>{
const TW=16,TH=8; // 半格寬高
const cv=document.getElementById('cv'),cx=cv.getContext('2d',{alpha:false});
let W=320,H=200,q=1,Z=2,cam={x:0,y:60},ground=null,gkey='',boxes=[],bkey='',block=null,frame=0,still=false,ghost=null,drag=null,onTap=()=>{};
const chars=new Map(),pops=[],bub=[],reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const iso=(x,y)=>[(x-y)*TW,(x+y)*TH],un=(sx,sy)=>[(sx/TW+sy/TH)/2,(sy/TH-sx/TW)/2];
const shade=(h,k)=>{if(h.length==4)h='#'+[...h.slice(1)].map(c=>c+c).join('');const n=parseInt(h.slice(1),16);return'rgb('+[n>>16,n>>8&255,n&255].map(v=>Math.min(255,v*k|0))+')'};
// ---- 等角方塊：逐欄填色避免反鋸齒，結果快取成小圖 ----
const spr={};
function sprite(w,d,h,col,o=''){const k=[w,d,h,col,o].join();if(spr[k])return spr[k];
 const L=Math.round(d*TW),Rr=Math.round(w*TW),e=document.createElement('canvas');e.width=L+Rr||1;e.height=Math.ceil((w+d)*TH)+h+1;const c=e.getContext('2d');
 const top=shade(col,1.06),lf=shade(col,.86),rt=shade(col,.72),[ld,rd]=o.split('/');
 for(let i=0;i<L+Rr;i++){const s=i-L+.5,a=Math.floor(s<0?-s/2:s/2),fl=s<(w-d)*TW,b=Math.floor(fl?d*TH+(s+d*TW)/2:w*TH+(w*TW-s)/2);
  c.fillStyle=top;c.fillRect(i,a,1,Math.max(1,b-a));if(h){c.fillStyle=fl?lf:rt;c.fillRect(i,b,1,h);const m=fl?ld:rd;if(m&&h>4){c.fillStyle=m;const x0=fl?0:Math.round(w*TW),x1=fl?Math.round(w*TW):L+Rr;if(i>x0+1&&i<x1-2)c.fillRect(i,b+2,1,h-4)}}}
 return spr[k]={e,ox:L}}
const put=(c,X,Y,b)=>{const s=sprite(b.w,b.d,b.h,b.c,b.o),[x,y]=iso(b.x,b.y);c.drawImage(s.e,Math.round(X+x)-s.ox,Math.round(Y+y)-b.h-(b.z||0))};
// 長方塊切成一格一塊，前後遮擋才會正確
function split(b,out){if(b.w>1.05||b.d>1.05){const nw=Math.max(1,Math.ceil(b.w-.05)),nd=Math.max(1,Math.ceil(b.d-.05));for(let i=0;i<nw;i++)for(let j=0;j<nd;j++)out.push({...b,x:b.x+i,y:b.y+j,w:Math.min(1,b.w-i),d:Math.min(1,b.d-j)})}else out.push(b)}

// ---- 設施造型 [x,y,寬,深,高,顏色,離地,正面圖案] ----
const RUG={office:'#d8c4a4',dance:'#eebd82',vocal:'#7e78a8',dorm:'#f3dcae',gym:'#a9bccb',cafe:'#f2cfa0',content:'#c4e6dc',style:'#f6cfe2',meeting:'#c3cbe4',care:'#cbe8c6',shop:'#ffc0d0'};
const desk=(x,y,c='#5b6fa8')=>[[x,y,1.1,.55,9,'#b9824f'],[x+.35,y+.12,.5,.15,9,'#39405a',9,'#8fe3ff/']];
const plant=(x,y)=>[[x+.3,y+.3,.4,.4,6,'#c9774a'],[x+.18,y+.18,.64,.64,10,'#4fae62',6],[x+.3,y+.3,.4,.4,6,'#74cc82',16]];
const chair=(x,y,c)=>[[x,y,.4,.4,5,c]];
const FUR={
 office:[...desk(.3,.5),...desk(2.2,.5),...desk(.3,1.9),...desk(2.2,1.9),[3.5,.1,.4,.9,20,'#c9cedb',0,'#ff8f4a/#5b8fe0'],...chair(.7,1.15,'#e0607a'),...chair(2.6,1.15,'#3fa5b5')],
 dance:[[0,0,4,.14,30,'#cfeef8',0,'#f4fcff/'],[.1,.4,.5,.5,14,'#33364a',0,'#8890aa/#555b75'],[3.4,.4,.5,.5,14,'#33364a',0,'#8890aa/#555b75'],[0,1,.12,2,12,'#a8713f']],
 vocal:[[.1,.2,1.7,.6,9,'#4a4468',0,'#ff9cba/'],[.2,.15,.45,.3,8,'#262336',9,'#8fd46a/'],[1.2,.15,.45,.3,8,'#262336',9,'#8fd46a/'],[2,0,.95,1.5,26,'#8fd2e0',0,'#c5f0f8/#79bfd0'],[1.2,2,.14,.14,14,'#444a5c'],[1.1,1.95,.3,.3,4,'#22202c',14]],
 dorm:[[.1,.1,.95,1.9,6,'#a8713f'],[.12,.12,.9,1.85,3,'#7fb6e8',6],[.15,.15,.85,.5,3,'#fffaf0',9],[1.9,.1,.95,1.9,6,'#a8713f'],[1.92,.12,.9,1.85,3,'#ff9cba',6],[1.95,.15,.85,.5,3,'#fffaf0',9],[1.25,.15,.45,.4,8,'#c99a6a'],[1.32,.2,.3,.25,6,'#ffd04a',8]],
 gym:[[.2,.3,.8,1.4,5,'#3b4156'],[.2,.3,.8,.2,16,'#59617c',0,'#8fe3ff/'],[1.9,.4,.9,.5,7,'#e0607a'],[1.7,1.9,1.1,.16,4,'#8a90a4',4],[1.6,1.8,.25,.35,9,'#33364a'],[2.65,1.8,.25,.35,9,'#33364a']],
 cafe:[[.1,.1,2.4,.6,11,'#a8713f',0,'#c98d55/'],[.4,.2,.4,.35,8,'#d7dbe4',11],[1.4,.2,.5,.35,5,'#ff8f4a',11],[3.3,.05,.6,.6,24,'#e4e8ee',0,'#ffffff/'],[.7,1.7,.7,.7,8,'#fffaf0'],[2.5,1.7,.7,.7,8,'#fffaf0'],[.9,1.85,.25,.25,3,'#ff9cba',8],[2.7,1.85,.25,.25,3,'#8fd46a',8],...chair(.2,1.85,'#e0607a'),...chair(2,1.85,'#e0607a')],
 content:[[.6,0,2.2,.14,30,'#fffdf8',0,'#ffe9f0/'],[.1,.2,.3,.3,24,'#565c72'],[.02,.12,.5,.5,7,'#fff3b0',24],[1.3,2.3,.2,.2,12,'#33364a'],[1.15,2.2,.5,.4,8,'#444a60',12],[2.4,.4,.4,.4,8,'#ffc93c'],[.9,.4,.4,.4,5,'#ff9cba']],
 style:[[.1,.1,1.1,.45,9,'#fff',0,'#ffd9e8/'],[.2,.1,.9,.12,16,'#bfe9f5',9,'#e9fbff/'],[1.7,.2,.28,.3,16,'#ff5d8f'],[2,.2,.28,.3,16,'#3fb8c9'],[2.3,.2,.28,.3,16,'#ffd04a'],[2.6,.2,.28,.3,16,'#b79be8'],...chair(.45,.9,'#e0607a')],
 meeting:[[.7,.75,1.7,.7,9,'#a8713f'],[.8,0,1.4,.1,24,'#eef4ff',0,'#ffffff/'],...chair(.25,.9,'#4b5a8c'),...chair(2.5,.9,'#4b5a8c')],
 care:[[.2,.2,1.5,.6,7,'#6fb58a'],[.2,.1,1.5,.2,14,'#83c99c'],...plant(2.1,.1),[1.9,1.2,.5,.5,6,'#d9a86c']],
 shop:[[.1,.1,1.6,.4,20,'#fff',0,'#ff9cba/#ffd04a'],[2.1,.1,.8,.4,20,'#fff',0,'#8fe3ff/#b79be8'],[1,1.3,1,.7,8,'#e0607a'],[1.2,1.45,.3,.3,5,'#ffd04a',8],[1.6,1.5,.25,.25,7,'#8fd46a',8]],
 plant:plant(0,0),vend:[[.15,.15,.7,.6,24,'#e24b63',0,'#c9f3f9/']],sofa:[[.1,.25,.8,.6,6,'#5b8fe0'],[.1,.1,.8,.2,13,'#4877c4']],
 onggi:[[.12,.12,.36,.36,9,'#7a4632'],[.1,.1,.4,.4,2,'#5f3526',9],[.52,.2,.36,.36,7,'#8a5038'],[.5,.18,.4,.4,2,'#5f3526',7],[.25,.56,.34,.34,6,'#95583e'],[.23,.54,.38,.38,2,'#6b3c2b',6]],lamp:[[.42,.42,.14,.14,26,'#5a4a52'],[.3,.3,.4,.4,6,'#3f6fd0',14],[.3,.3,.4,.4,7,'#e2443a',20],[.27,.27,.46,.46,1,'#ffd04a',27]],pagoda:[[.1,.1,.8,.8,4,'#c9c4ba'],[.28,.28,.44,.44,7,'#ddd8ce',4],[.12,.12,.76,.76,2,'#aaa498',11],[.32,.32,.36,.36,5,'#ddd8ce',13],[.18,.18,.64,.64,2,'#aaa498',18],[.38,.38,.24,.24,4,'#ddd8ce',20],[.28,.28,.44,.44,2,'#aaa498',24],[.45,.45,.1,.1,5,'#ddd8ce',26]],
 trophy:[[.1,.2,.8,.4,20,'#b98a5c',0,'#ffe27a/'],[.35,.25,.3,.3,7,'#ffd04a',20]],stand:[[.25,.4,.5,.12,20,'#ff9cba',0,'#ffe0ea/'],[.3,.4,.4,.12,7,'#ffdfc6',20]],juke:[[.15,.2,.7,.55,18,'#b04a8c',0,'#ffd04a/#8fe3ff'],[.25,.25,.5,.4,5,'#ff8f4a',18]]};
// 升級後陸續添購的家具 [等級, x,y,寬,深,高,顏色,離地,正面圖案]；不擋路
const GOLD='#ffd04a',pot=(l,x,y)=>[[l,x+.08,y+.08,.24,.24,5,'#fffaf0'],[l,x,y,.4,.4,8,'#4fae62',5],[l,x+.1,y+.1,.2,.2,4,'#8fdc8a',13]];
const lampS=(l,x,y)=>[[l,x+.1,y+.1,.1,.1,20,GOLD],[l,x,y,.3,.3,6,'#fff3b0',19]];
const art=(l,x,w,z,c,f)=>[[l,x,0,w,.07,11,GOLD,z],[l,x+.06,.05,w-.12,.05,8,c,z+2,f||'']];
const LUX={
 office:[...pot(2,.05,2.55),[3,.2,0,3.1,.08,26,'#3b4a78',0,'#8fe3ff/'],[3,.5,.08,.5,.04,3,'#ff5d8f',16],[3,1.2,.08,.9,.04,3,GOLD,10],...lampS(4,3.6,1.3),[4,3.45,2.3,.45,.45,9,'#4a3a44'],[4,3.52,2.36,.28,.28,8,'#d7dbe4',9],[5,1.75,1.45,.4,.4,8,'#fffaf0'],[5,1.83,1.53,.24,.24,9,GOLD,8],[5,1.77,1.47,.36,.36,5,'#3fa5d5',17]],
 dance:[[2,0,0,4,.18,3,'#ff5d8f',30],[3,.15,.45,.4,.4,10,'#33364a',14,'#ff9cba/#555b75'],[3,3.45,.45,.4,.4,10,'#33364a',14,'#ff9cba/#555b75'],[4,0,0,.14,.14,44,'#6b7088'],[4,3.86,0,.14,.14,44,'#6b7088'],[4,0,0,4,.16,3,'#8a90a8',44],...[['#ff5d8f',.6],['#ffd04a',1.4],['#8fe3ff',2.2],['#b79be8',3]].map(([c,x])=>[4,x,.05,.3,.25,5,c,39]),[5,1.6,.02,.8,.16,4,GOLD,47],[5,1.85,.02,.3,.16,4,GOLD,51],...lampS(5,3.6,2.6),...lampS(5,.05,2.6)],
 vocal:[...pot(2,2.5,2.5),[3,.05,0,1.8,.07,30,'#5f5890'],[3,.2,.07,.35,.04,7,GOLD,20],[3,.75,.07,.35,.04,7,'#e4e8ee',20],[3,1.3,.07,.35,.04,7,GOLD,20],[4,.08,1.55,.4,.95,9,'#2b2d42',0,'#ff9cba/#ffffff'],[4,.12,1.6,.22,.85,2,'#ffffff',9],[5,2,0,.95,1.5,3,GOLD,26],[5,1.75,2.3,.7,.6,8,'#1f1d2b'],[5,1.7,2.25,.8,.7,2,'#3a3752',8],[5,1.78,2.8,.62,.12,2,'#ffffff',10]],
 dorm:[[2,.2,2.25,.9,.6,1,'#ff9cba'],...pot(2,2.5,2.45),[3,0,0,3,.05,34,'#e9c79a'],...art(3,.2,.7,20,'#8fd2e0'),...art(3,2,.7,20,'#ffd3df'),[4,.08,.05,1,.1,16,'#7a4b34',0,GOLD+'/'],[4,1.88,.05,1,.1,16,'#7a4b34',0,GOLD+'/'],...lampS(4,1.3,.6),[5,.05,0,.1,.1,36,GOLD],[5,1,0,.1,.1,36,GOLD],[5,1.85,0,.1,.1,36,GOLD],[5,2.85,0,.1,.1,36,GOLD],[5,.03,0,1.08,.6,3,'#b79be8',36],[5,1.83,0,1.08,.6,3,'#ff9cba',36]],
 gym:[[2,1.05,.05,.45,.3,12,'#e4e8ee',0,'#8fe3ff/'],[3,0,0,3,.07,30,'#cfeef8',0,'#f4fcff/'],[3,2.3,1.1,.5,.3,3,'#3fb8c9'],[3,2.3,1.1,.5,.3,3,'#ff5d8f',3],[4,.15,2.15,.8,.6,4,'#59617c'],[4,.2,2.15,.12,.12,18,'#8a90a4'],[4,.2,2.15,.7,.14,3,GOLD,18],[5,0,0,3,.1,3,GOLD,30],[5,1.3,.08,.9,.06,9,'#3b2340',18,'#ffd04a/'],...lampS(5,2.65,2.6)],
 cafe:[...pot(2,3.55,2.55),[3,.1,0,2.4,.08,28,'#8a4b36',0,'#ffe2a8/'],[3,.3,.08,2,.18,2,'#fffaf0',20],[3,.5,.1,.2,.14,4,'#e24b63',22],[3,1.1,.1,.2,.14,4,'#8fd46a',22],[3,1.7,.1,.2,.14,4,GOLD,22],[4,.05,.05,2.55,.75,3,'#ff5d8f',32],[4,.05,.05,.1,.1,32,'#fff'],[4,2.5,.65,.1,.1,32,'#fff'],[4,.4,.05,.35,.77,3,'#fff',32],[4,1.2,.05,.35,.77,3,'#fff',32],[4,2,.05,.35,.77,3,'#fff',32],[5,.92,1.95,.3,.3,3,'#fff',8],[5,.97,2,.2,.2,6,'#ff9cba',11],[5,2.72,1.95,.3,.3,3,'#fff',8],[5,2.77,2,.2,.2,6,'#ffd04a',11],...lampS(5,3.6,1.2)],
 content:[[2,2.5,.2,.3,.3,24,'#565c72'],[2,2.42,.12,.5,.5,7,'#fff3b0',24],[3,.6,.12,2.2,.05,2,'#ff5d8f',28],[3,1.9,1.9,.6,.4,8,'#5f3f7a'],[3,1.95,1.95,.45,.12,8,'#39405a',8,'#8fe3ff/'],[4,.1,0,2.8,.16,3,'#6b7088',38],[4,.1,0,.1,.1,38,'#6b7088'],[4,2.8,0,.1,.1,38,'#6b7088'],[4,.9,.03,.3,.24,5,'#ffd04a',33],[4,1.8,.03,.3,.24,5,'#8fe3ff',33],[5,1.35,.45,.8,.45,5,'#b79be8'],[5,1.35,.35,.8,.14,12,'#9a7cd0'],[5,1.1,0,1.2,.14,5,GOLD,41]],
 style:[...pot(2,2.55,1.5),[3,.15,.02,1,.1,3,'#fff3b0',25],[3,.12,.02,.08,.1,16,'#fff3b0',9],[3,1.1,.02,.08,.1,16,'#fff3b0',9],[4,1.6,0,1.35,.08,30,'#7a4b6a',0,'#ffe0ea/'],[4,1.6,0,1.35,.5,2,GOLD,28],[4,1.7,.1,.35,.3,4,'#e24b63',30],[4,2.3,.1,.35,.3,4,'#3fa5b5',30],[5,1.35,1.3,.7,.5,6,'#ff9cba'],[5,1.35,1.3,.7,.14,12,'#ff7da8'],...lampS(5,.05,1.6)],
 meeting:[...pot(2,.05,1.5),[3,.95,.1,1.1,.04,12,'#39405a',8,'#8fe3ff/'],[3,1.2,1,.3,.25,2,'#fff',9],[3,1.8,1,.3,.25,2,'#fff',9],...lampS(4,2.6,.05),...lampS(4,.1,.05),[4,.7,.75,1.7,.7,1,'#5a3324',9],[5,.75,0,1.5,.12,3,GOLD,24],[5,1.42,.98,.26,.26,3,'#fffaf0',10],[5,1.45,1.01,.2,.2,6,'#ff9cba',13]],
 care:[[2,.35,.3,.3,.3,4,'#ffd3df',7],[2,1.15,.3,.3,.3,4,'#fff3b0',7],[3,0,0,3,.05,34,'#bcdcb4'],...art(3,.4,.9,20,'#bfe6f2'),[3,1.98,1.28,.3,.3,5,'#ff9cba',6],[4,.1,1.2,.9,.45,8,'#cfd6e0'],[4,.15,1.24,.8,.36,5,'#7fd0ea',8,'#a8e6f5/#a8e6f5'],...lampS(4,1.75,.05),[5,1.2,1.25,.55,.55,4,'#ddd8ce'],[5,1.28,1.33,.39,.39,2,'#7fd0ea',4],[5,1.41,1.46,.13,.13,9,'#bff0fa',6]],
 shop:[...pot(2,.05,2.5),[3,.05,0,1.7,.55,3,'#ff5d8f',20],[3,2.05,0,.9,.55,3,'#3fb8c9',20],[4,.1,0,2.8,.08,36,'#fff3e6',0,'#ffd3df/'],[4,.9,.06,1.2,.06,8,'#ff5d8f',25,'#fff/'],[4,2.4,1.6,.4,.4,12,'#fff'],[4,2.45,1.65,.3,.3,8,'#bfe9f5',12,'#e9fbff/#e9fbff'],[5,.1,0,2.8,.14,3,GOLD,36],[5,1.35,1.5,.3,.3,4,GOLD,13],[5,1.25,1.45,.5,.4,2,GOLD,17],[5,2.52,1.72,.16,.16,5,GOLD,13]]};
// 地板隨等級變講究：2 級加邊、3 級拼花、4 級鑲金邊、5 級亮面金飾
const lum=(h,k)=>shadeHex(h,k),floor=(c,X,Y,x,y,w,d,t,lv)=>{const R=RUG[t],q=(a,b,u,v,k)=>put(c,X,Y,{x:a,y:b,w:u,d:v,h:0,c:k});
 put(c,X,Y,{x:x+.04,y:y+.04,w:w-.08,d:d-.08,h:1,c:lv>3?GOLD:lv>1?lum(R,.78):R});if(lv<2)return;const m=.14;
 if(lv<3)put(c,X,Y-1,{x:x+m,y:y+m,w:w-2*m,d:d-2*m,h:0,c:R});
 else{if(lv>3)put(c,X,Y-1,{x:x+.1,y:y+.1,w:w-.2,d:d-.2,h:0,c:lum(R,.7)});const s=lv>4?.5:1;for(let a=0;a<w;a+=s)for(let b=0;b<d;b+=s){const x0=Math.max(a,m),y0=Math.max(b,m),x1=Math.min(a+s,w-m),y1=Math.min(b+s,d-m);put(c,X,Y-1,{x:x+x0,y:y+y0,w:x1-x0,d:y1-y0,h:0,c:Math.round((a+b)/s)&1?R:lum(R,lv>4?1.14:1.08)})}}};
const RICH={'#a8713f':'#7a4632','#b9824f':'#8a5038','#c99a6a':'#8a5038','#d9a86c':'#8a5038','#fff':'#fff8e4','#4a4468':'#3a2f5c','#c9cedb':'#7a4632'};
const parts=(o,lift=0)=>{const out=[],col=RUG[o.t];const LV=o.lv||1,add=(b,nb)=>{let[x,y,w,d,h,c,z=0,f='']=b;if(!nb&&LV>3&&RUG[o.t])c=RICH[c]||c;if(o.r){[x,y,w,d]=[y,x,d,w];f=f.split('/').reverse().join('/')}split({x:o.x+x,y:o.y+y,w,d,h,c,z:z+lift,o:f,nb,bk:nb&&z==0&&h>20&&w+d>2&&Math.min(w,d)<.1?-.45:0},out)};for(const b of FUR[o.t])add(b,0);for(const[l,...b]of LUX[o.t]||[])if(l<=LV)add(b,1);
 return out};

// ---- 韓式街景 ----
const KO={"노래방":"29:287r4i,27x81e,27x7v7,287r4i,4eqc4y,a5bls,a5bp8,8vbj42,41o","카페":"19:axv9,ecl,ecl,axm5,rs5,qzp,1g9x,8hdh,1l1","치킨":"18:2hh5,sp,5gxl,q35,q8x,1s01,1s1s,30ao,vz","약국":"19:4yri,61aa,60hu,61aa,4yyn,g,5kvy,1ky,1ky","분식":"18:1fdt,2sdd,1fdt,2sep,3t,5lvk,6f3,1ekh,2sch","편의점":"28:4binzt,1ieash,1eng9z,1ieatt,4binwp,mhvk,13yef3,143xhd,27aav3","떡볶이":"28:4dzib5,2illzd,2mb3ih,2illzd,4dy9ah,5lzd,27aa2x,p9ip,mo75","서점":"18:q9l,q3l,q3r,uvl,1s3t,1s00,30cf,30ap,vz","호텔":"19:d0l,b7yd,dp,2q6d,2v39,2q67,cov,b7wg,73","안무실":"28:1ymf4x,2dkg81,2dvosx,2dltah,1yjmrk,s327,13yjvj,13yjxc,27age7","미용실":"28:4bhjj5,2dkg81,2dkdw1,2djrt5,2domps,2dj0xr,2dkdun,4bhly8,nu67","한식":"18:q3l,5jxd,2hpd,30b5,2he1,sg,1enz,1ekh,2sch"};
const glyph={};const bits=t=>glyph[t]||(glyph[t]=(([w,r])=>r.split(',').map(v=>parseInt(v,36).toString(2).padStart(+w,'0')))(KO[t].split(':')));
// 招牌貼在牆面上，字逐欄位移做出斜角；side 0 左牆、1 右牆，v 直式
function sign(c,X,Y,x,y,z,t,bg,side=0,fg='#fff'){const g=bits(t),w=g[0].length+4,[a,b]=iso(x,y),sx=Math.round(X+a),sy=Math.round(Y+b-z);for(let i=0;i<w;i++){const yy=side?sy-(i+1>>1):sy+(i>>1);c.fillStyle=bg;c.fillRect(sx+i,yy,1,13);c.fillStyle='#ffffff55';c.fillRect(sx+i,yy,1,1);c.fillStyle=fg;for(let j=0;j<g.length;j++)if(g[j][i-2]=='1')c.fillRect(sx+i,yy+2+j,1,1)}}
const TILE='#4d5768',TILE2='#626d80',WOOD='#8a4b36';
// 瓦片屋頂：三層往內縮，四角翹起
const giwa=(x,y,w,d,z)=>[{x:x-.3,y:y-.3,w:w+.6,d:d+.6,h:3,c:TILE,z},{x:x-.32,y:y+d+.02,w:.3,d:.3,h:4,c:TILE2,z:z+2},{x:x+w+.02,y:y-.32,w:.3,d:.3,h:4,c:TILE2,z:z+2},{x:x-.08,y:y-.08,w:w+.16,d:d+.16,h:3,c:TILE2,z:z+3},{x:x+w+.02,y:y+d+.02,w:.3,d:.3,h:4,c:TILE2,z:z+2},{x:x+.18,y:y+.18,w:w-.36,d:d-.36,h:3,c:TILE,z:z+6},{x:x+.4,y:y+d/2-.1,w:w-.8,d:.2,h:3,c:'#e8e4da',z:z+9}];
const hanok=(x,y,w,d)=>{const P=[{x:x-.1,y:y-.1,w:w+.2,d:d+.2,h:3,c:'#c4bcae'}];for(let a=0;a<w;a++)for(let b=0;b<d;b++)P.push({x:x+a,y:y+b,w:1,d:1,h:13,c:'#fbf2e0',z:3,o:(a+b)%2?WOOD+'/#f3dfb8':'#f3dfb8/'+WOOD});return{x,y,w,d,parts:[...P,...giwa(x,y,w,d,16)]}};
const gate=(x,y)=>({x,y,w:2,d:4,parts:[{x,y,w:2,d:4,h:16,c:'#cfc7b8'},{x:x+1.98,y:y+1.4,w:.04,d:1.2,h:11,c:'#3d3346'},{x:x+.2,y:y+.2,w:1.6,d:3.6,h:11,c:'#c8442f',z:16,o:'#2f8f7a/#2f8f7a'},...giwa(x+.1,y+.1,1.8,3.8,27),{x:x+.5,y:y+.8,w:1,d:2.4,h:6,c:'#2f8f7a',z:37},...giwa(x+.4,y+.7,1.2,2.6,43)]});
const PAL={shop:['#f0d9c2','#dfe5ea','#f4e3b0','#e9cfd6'],villa:['#c0664c','#b9765a'],apt:['#f4f1ea','#eef0f4']};
const block3=(kind,x,y,w,d,h,i)=>{const P=[],k=PAL[kind][i%PAL[kind].length],stripe=['#5b8fe0','#4fae8c','#f08a5a'][i%3];for(let f=0;f<h;f++)for(let a=0;a<w;a++)for(let b=0;b<d;b++)P.push({x:x+a,y:y+b,w:1,d:1,h:14,c:kind=='apt'&&f==h-1?stripe:k,z:f*14,o:rnd(a+b*3+f*7+i)>.5?'#fff3c4/#bfe6f2':'#cfeaf4/#fff3c4'});
 const z=h*14;if(kind=='villa')P.push({x:x+.08,y:y+.08,w:w-.16,d:d-.16,h:1,c:'#4fa878',z},{x:x+.3,y:y+.3,w:.7,d:.7,h:9,c:'#f2c23a',z:z+1});else P.push({x:x+.4,y:y+.4,w:.8,d:.7,h:8,c:'#d5dbe4',z});
 const S=[];if(kind=='shop'){const T=Object.keys(KO),C=['#e24b63','#1f8f7a','#2f6fd0','#f08a2c','#7a4fb8','#2b2d42'];for(let f=0;f<h;f++){S.push([x+.05,y+d,f*14+13,T[(i*5+f*3)%T.length],C[(i+f*2)%6],0]);if(d>1)S.push([x+w,y+d-.05,f*14+13,T[(i*7+f*5+2)%T.length],C[(i+f+3)%6],1])}}return{x,y,w,d,parts:P,signs:S}};
const tower=(x,y)=>({x,y,w:4,d:4,parts:[{x,y,w:4,d:4,h:10,c:'#7fb56a'},{x:x+.4,y:y+.4,w:3.2,d:3.2,h:10,c:'#6fa85e',z:10},{x:x+.9,y:y+.9,w:2.2,d:2.2,h:8,c:'#5f9a52',z:20},{x:x+1.8,y:y+1.8,w:.4,d:.4,h:48,c:'#eef1f5',z:28},{x:x+1.45,y:y+1.45,w:1.1,d:1.1,h:4,c:'#cfd6e0',z:70},{x:x+1.3,y:y+1.3,w:1.4,d:1.4,h:7,c:'#f7f9fb',z:74,o:'#7fc4e0/#7fc4e0'},{x:x+1.6,y:y+1.6,w:.8,d:.8,h:4,c:'#dfe5ec',z:81},{x:x+1.92,y:y+1.92,w:.16,d:.16,h:26,c:'#e2553f',z:85}]});
const pocha=(x,y)=>({x,y,w:1.8,d:1,parts:[{x:x+.1,y:y+.1,w:1.6,d:.8,h:8,c:'#c9803e',o:'#ffe2a8/#ffe2a8'},{x:x+.3,y:y+.3,w:.3,d:.3,h:3,c:'#e24b3a',z:8},{x:x+.9,y:y+.3,w:.4,d:.3,h:3,c:'#f7d9a0',z:8},{x:x+.05,y:y+.85,w:.1,d:.1,h:12,c:'#ddd',z:8},{x:x+1.65,y:y+.85,w:.1,d:.1,h:12,c:'#ddd',z:8},{x:x-.1,y:y-.1,w:2,d:1.2,h:5,c:'#ff7a2f',z:19},{x:x+.4,y:y-.1,w:.3,d:1.2,h:0,c:'#fff',z:24.5},{x:x+1.2,y:y-.1,w:.3,d:1.2,h:0,c:'#fff',z:24.5}],signs:[[x+.15,y+1.1,22,'분식','#e23c2e',0]]});
const lamp=(x,y)=>({x,y,w:.3,d:.3,parts:[{x:x+.1,y:y+.1,w:.1,d:.1,h:24,c:'#5a4a52'},{x,y,w:.3,d:.3,h:5,c:'#3f6fd0',z:17},{x,y,w:.3,d:.3,h:6,c:'#e2443a',z:22},{x:x-.03,y:y-.03,w:.36,d:.36,h:1,c:'#ffd04a',z:28}]});

// ---- 地面 ----
const SE=[['#f0b7cb','#ffd3df','#9fd58a'],['#4fae62','#74cc82','#8bcf74'],['#e8893c','#ffb35a','#c3c26e'],['#e6eef4','#ffffff','#e9f1f5']];
const rnd=i=>{const v=Math.sin(i*127.1)*43758.5;return v-Math.floor(v)};
function mkGround(N,sea){
 const A=-13,B=N+13,e=document.createElement('canvas');e.width=(B-A)*2*TW;e.height=(B-A)*2*TH+110;const c=e.getContext('2d'),X=(B-A)*TW,Y=110-2*A*TH,g=SE[sea][2];
 const tile=(x,y,k)=>put(c,X,Y,{x,y,w:1,d:1,h:0,c:k});
 for(let x=A;x<B;x++)for(let y=A;y<B;y++){let k=(x+y)&1?g:shadeHex(g,.96);
  if(x>=0&&y>=0&&x<N&&y<N)k=(x+y)&1?'#f3e3c8':'#ecd8b8';
  else if((x==N&&y<=N)||(y==N&&x<=N)||x==N+5||y==N+5)k=(x+y)&1?'#e3ddd6':'#d8d1c9';
  else if((x>N&&x<N+5)||(y>N&&y<N+5))k='#83889a';tile(x,y,k)}
 c.save();for(let i=A;i<B;i+=2){if(i<N+1||i>N+4){put(c,X,Y,{x:i,y:N+2.9,w:1,d:.18,h:0,c:'#f2c14a'});put(c,X,Y,{x:N+2.9,y:i,w:.18,d:1,h:0,c:'#f2c14a'})}}for(let i=0;i<4;i++){put(c,X,Y,{x:N-1.6,y:N+1.15+i,w:1.2,d:.5,h:0,c:'#f7f5f0'});put(c,X,Y,{x:N+1.15+i,y:N-1.6,w:.5,d:1.2,h:0,c:'#f7f5f0'})}c.restore();
 const L=[],tree=(x,y)=>{L.push({x:x+.4,y:y+.4,w:.2,d:.2,h:9,c:'#8a5a36'},{x:x+.05,y:y+.05,w:.9,d:.9,h:11,c:SE[sea][0],z:9},{x:x+.22,y:y+.22,w:.56,d:.56,h:7,c:SE[sea][1],z:20})};
 // 後排：北側是商店街與韓屋，西側是宮門、紅磚別墅與公寓；角落遠方是南山與首爾塔
 L.push(tower(-10.5,-10.5));
 for(let i=0,p=-4;p<N+9;i++,p+=4){const k=i%4;if(k==1)L.push(hanok(p,-5,3,2));else L.push(block3(k==3?'villa':'shop',p,-5,k==3?2:3,2,1+(rnd(i)*2|0)+(k==0?1:0),i))}
 L.push(gate(-6,2));for(let i=0,p=-4;p<N+9;i++,p+=4){if(i==1||i==2)continue;const k=i%3;if(k==0)L.push(block3('shop',-6,p,2,3,2,i+3));else if(k==1)L.push(hanok(-6,p,2,3));else L.push(block3('apt',-6,p,2,2,4,i))}
 for(let i=0;i<N+8;i+=5){L.push((i/5)%2?hanok(N+8,i-2,2,3):block3('villa',N+8,i-2,2,2,1,i));L.push((i/5)%2?block3('shop',i-2,N+8,3,2,1,i+1):hanok(i-2,N+8,3,2))}
 for(let i=1;i<N+4;i+=4){L.push(lamp(i,N+5.4),lamp(N+5.4,i))}L.push(pocha(2.2,N+5),pocha(N-2,N+5));
 for(let i=0;i<N;i+=3){tree(i,-2);tree(-2,i);tree(N+6,i+1);tree(i+1,N+6)}
 L.sort((a,b)=>(a.x+a.w/2+a.y+a.d/2)-(b.x+b.w/2+b.y+b.d/2)||(a.z||0)-(b.z||0));for(const b of L){for(const q of b.parts||[b])put(c,X,Y,q);for(const g of b.signs||[])sign(c,X,Y,...g)}
 // 公司後牆與窗戶
 const wall=[];for(let i=0;i<N;i++){const w=i%3==1;wall.push({x:i,y:-.2,w:1,d:.2,h:38,c:'#fff3e6',o:(w?'#a8def2/':'')},{x:-.2,y:i,w:.2,d:1,h:38,c:'#ffe3d6',o:(w?'/#93cfe6':'')})}
 wall.push({x:-.2,y:-.2,w:.2,d:.2,h:38,c:'#fff3e6'});wall.sort((a,b)=>a.x+a.y-b.x-b.y);for(const b of wall)put(c,X,Y,b);
 for(let i=0;i<N;i++){put(c,X,Y,{x:i,y:-.2,w:1,d:.22,h:3,c:'#ff5d8f',z:36});put(c,X,Y,{x:-.2,y:i,w:.22,d:1,h:3,c:'#ff5d8f',z:36});put(c,X,Y,{x:i,y:-.35,w:1,d:.45,h:3,c:TILE,z:39});put(c,X,Y,{x:-.35,y:i,w:.45,d:1,h:3,c:TILE,z:39});put(c,X,Y,{x:i+.4,y:-.2,w:.2,d:.3,h:1,c:'#8d97a8',z:42});put(c,X,Y,{x:-.2,y:i+.4,w:.3,d:.2,h:1,c:'#8d97a8',z:42})}
 return{e,X,Y}}
const shadeHex=(h,k)=>'#'+[1,3,5].map(i=>Math.min(255,parseInt(h.slice(i,i+2),16)*k|0).toString(16).padStart(2,'0')).join('');

function sync(){ // 版面有變就重算
 const G=E.G,N=G?E.size():8,sea=G?[3,3,0,0,0,1,1,1,2,2,2,3][E.date().m-1]:0,k=N+'-'+sea;if(k!=gkey){gkey=k;ground=mkGround(N,sea)}
 const hide=ghost&&ghost.obj,b=G?N+'|'+G.rooms.length+'|'+[...G.rooms,...G.deco].map(o=>[o.t,o.lv,o.x,o.y,o.r]).join(';')+(hide?'h'+G.rooms.indexOf(hide)+G.deco.indexOf(hide):''):'';
 if(b!=bkey){bkey=b;boxes=[];block=Array.from({length:N+1},()=>new Uint8Array(N+1));if(G)for(const o of E.things()){if(o==hide)continue;const p=parts(o);boxes.push(...p);for(const q of p)if(!q.z&&!q.nb){const X=Math.floor(q.x+q.w/2),Y=Math.floor(q.y+q.d/2);if(q.w*q.d>.12&&block[X])block[X][Y]=1}}
  boxes.forEach(b=>b.k=b.x+b.w/2+b.y+b.d/2+(b.bk||0));boxes.sort((a,b)=>a.k-b.k||(a.z||0)-(b.z||0));for(const c of chars.values())c.path=null,c.goal=null}}

// ---- 人物 ----
function spots(o){const[w,d]=E.dims(o),l=[];for(let x=0;x<w;x++)for(let y=0;y<d;y++)if(!block[o.x+x]?.[o.y+y])l.push([o.x+x,o.y+y]);return l.length?l:[[o.x,o.y]]}
function route(a,b){const N=E.size(),S=([x,y])=>x*32+y,ok=(x,y)=>x>=0&&y>=0&&x<=N&&y<=N&&(x==N||y==N||!block[x]?.[y]||(x==b[0]&&y==b[1])),from=new Map([[S(a),null]]),Q=[a];for(let i=0;i<Q.length;i++){const p=Q[i];if(p[0]==b[0]&&p[1]==b[1]){const r=[];let c=p;while(c){r.unshift(c);c=from.get(S(c))}return r.slice(1)}for(const[u,v]of[[1,0],[0,1],[-1,0],[0,-1]]){const n=[p[0]+u,p[1]+v];if(ok(...n)&&!from.has(S(n))){from.set(S(n),p);Q.push(n)}}}return null}
const best=(...t)=>{for(const k of t){const l=E.G.rooms.filter(r=>r.t==k&&r!=(ghost&&ghost.obj)).sort((a,b)=>b.lv-a.lv);if(l[0])return l[0]}return E.G.rooms[0]};
const TALK={D:['一、二、三、四！','再來一次！','腰好痛…','這段超帥'],V:['啊～啊～','高音上去了！','喉嚨保養中'],R:['Yo！Yo！','押韻押到了'],X:['Zzz…','好想吃炸雞','再五分鐘…'],G:['還有十下！','核心收緊！'],A:['我演得像嗎？'],M:['這樣好看嗎？'],L:['Nice to meet you','こんにちは！'],S:['謝謝大家送的愛心'],mgr:['喂？PD 嗎？','行程又撞了…','今天也要加油'],scout:['我看人很準的'],ar:['這副歌會紅！','再錄一次'],train:['節拍不對！','很好，保持'],style:['這顏色太神了'],pd:['笑一個！','收視率不錯'],mkt:['上熱搜了！'],pr:['先別發文！'],care:['記得多喝水']};
function people(){
 const G=E.G,seen=new Set(),add=(id,l,o,pose,say)=>{if(!o)return;seen.add(id);let c=chars.get(id);if(!c){const s=spots(o)[Math.random()*spots(o).length|0];c={x:s[0]+.5,y:s[1]+.5};chars.set(id,c)}c.l=l;c.say=say;c.want=pose;
  if(c.goal!=o||(!still&&!c.path&&!pose&&Math.random()<.004)){c.goal=o;const u=new Set([...chars.values()].filter(k=>k!=c&&k.spot).map(k=>k.spot+'')),l=spots(o),f=l.filter(s=>!u.has(s+'')),t=(f.length?f:l)[Math.random()*(f.length||l.length)|0];c.spot=t;c.path=route([Math.floor(c.x),Math.floor(c.y)],t);if(!c.path){c.x=t[0]+.5;c.y=t[1]+.5}}};
 for(const a of G.artists){const k=E.activity(a).k;if(k=='job'||k=='show'||(k=='off'&&a.off.why!='過勞休養'))continue;const A=D.acts[k]||D.acts.X,rest=k=='X'||k=='off';add('a'+a.id,a.look,rest?best('dorm','cafe','dance'):best(A.room,'dance'),k=='D'||k=='G'?'dance':'VRS'.includes(k)?'sing':rest?'sit':'',rest?'X':k)}
 for(const s of G.staff)if(!s.task&&!s.study)add('s'+s.id,s.look,{train:()=>best('dance'),ar:()=>best('vocal','office'),style:()=>best('style','office'),pd:()=>best('content','office'),care:()=>best('care','office'),mgr:()=>best('meeting','office')}[s.role]?.()||best('office'),'',s.role);
 for(const k of chars.keys())if(!seen.has(k))chars.delete(k);
 if(still)return;
 for(const c of chars.values()){if(c.path&&c.path.length){const[t,u]=c.path[0],dx=t+.5-c.x,dy=u+.5-c.y,m=Math.abs(dx)+Math.abs(dy),v=reduced?1:.05;if(m<=v){c.x=t+.5;c.y=u+.5;c.path.shift()}else{c.x+=dx/m*v;c.y+=dy/m*v}c.mv=1}else{c.path=null;c.mv=0}}
 if(!reduced&&frame%70==0&&chars.size&&bub.length<3){const l=[...chars.values()].filter(c=>!c.mv),c=l[Math.random()*l.length|0];if(c&&TALK[c.say]&&Math.random()<.7)bub.push({c,t:0,x:TALK[c.say][Math.random()*TALK[c.say].length|0]})}}

const txt=(s,x,y,col,out='#3b2340')=>{x|=0;y|=0;if(out){cx.fillStyle=out;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])cx.fillText(s,x+a,y+b)}cx.fillStyle=col;cx.fillText(s,x,y)};
const org=()=>[Math.round(W/2-cam.x),Math.round(H/2-cam.y)];
// stop：時間停住時整個場景定格，鏡頭和擺放設施照常更新
function draw(stop){
 still=!!stop;if(!still)frame++;const G=E.G;sync();cx.imageSmoothingEnabled=false;const[X,Y]=org(),N=G?E.size():8;cx.fillStyle=SE[+gkey.split('-')[1]][2];cx.fillRect(0,0,W,H);
 cx.drawImage(ground.e,X-ground.X,Y-ground.Y);cx.font='12px "Fusion Pixel 12px Proportional TC",sans-serif';cx.textAlign='center';cx.textBaseline='alphabetic';if(!G)return;
 // 地毯
 for(const o of E.things()){if(o==(ghost&&ghost.obj)||!RUG[o.t])continue;const[w,d]=E.dims(o);floor(cx,X,Y,o.x,o.y,w,d,o.t,o.lv)}
 if(ghost){for(let x=0;x<N;x++)for(let y=0;y<N;y++){const[a,b]=iso(x,y);cx.fillStyle='#3b234055';cx.fillRect(X+a,Y+b,1,1)}}
 people();
 const L=boxes.slice();let n0=0;for(const c of chars.values())L.push({k:c.x+c.y+.15+(n0++)*.0007,man:c});
 const f=E.fans(),n=Math.min(26,Math.max(2,Math.round(Math.log10(f+1)*4-6)));for(let i=0;i<n;i++){const p=((i*3.7+(reduced?0:frame*.012*(i%3-1)))%(N+14)+N+14)%(N+14)-5,s=i%2,x=s?p:N+.5+(i%3)*.1,y=s?N+.5+(i%3)*.1:p;if((s?x:y)>N+1)continue;L.push({k:x+y+i*.0007,man:{x,y,fan:i,l:{h:i%4,s:i%3,c:i%8,hs:i%5,g:i%2?'f':'m'},mv:i%3!=1,want:i%3==1?'dance':''}})}
 const car=(p,c,bus,lane=1.4)=>{const v=bus?[{x:p,y:N+lane,w:3,d:.9,h:16,c,z:2,o:'#dff2fa/#dff2fa'},{x:p,y:N+lane,w:3,d:.9,h:1,c:'#f4f6f8',z:18}]:[{x:p,y:N+lane,w:2,d:.9,h:7,c,z:2},{x:p+.35,y:N+lane+.1,w:1.3,d:.7,h:7,c:'#e9f6fb',z:9,o:'#8fd2e0/#8fd2e0'}];if(bus==0)v.push({x:p+.85,y:N+lane+.3,w:.35,d:.25,h:3,c:'#ffe27a',z:16});for(const b of v)split({...b},L)};
 const s0=L.length,out=G.groups.filter(g=>g.jobs.some(j=>j.d0<=G.day)||(g.promo&&[3,6].includes(G.day%7))),run=(sp,of)=>(reduced?of:(frame*sp+of)%(N+24))-11;if(out[0])car(run(.09,0),'#33304a');car(run(.06,12),'#ee7a2c',0);car(run(.045,24),'#2f6fd0',1);for(let i=s0;i<L.length;i++)L[i].k=L[i].x+L[i].w/2+L[i].y+L[i].d/2+(L[i].z||0)*.001;
 L.sort((a,b)=>a.k-b.k||(a.z||0)-(b.z||0));
 for(const b of L){if(!b.man){put(cx,X,Y,b);continue}const c=b.man,[a,d]=iso(c.x,c.y),px=X+a,py=Y+d+3;c.sx=px;c.sy=py;if(px<-20||px>W+20||py<-20||py>H+40)continue;Art.chibi(cx,px,py,c.l,reduced?0:(c.mv||c.want?(frame>>3)+(c.l.h&1):0),c.mv?'':c.want);if(c.fan!=null&&c.fan%3==1)Art.p(cx,px+5,py-20+((frame>>3)&1),3,5,Art.GC[c.fan%8])}
 // 5 級設施的閃光
 if(!reduced)G.rooms.forEach((o,i)=>{if(o.lv<5||o==(ghost&&ghost.obj))return;const[w,d]=E.dims(o);for(let k=0;k<2;k++){const t=frame+i*37+k*45,n=t/90|0,p=t%90;if(p>24)continue;const[a,b]=iso(o.x+rnd(n+i*7+k)*w,o.y+rnd(n*3+i+k)*d),x=X+a|0,y=Y+b-8-(rnd(n+k*5)*22|0),r=p<8||p>16?1:2;cx.fillStyle='#fff8c8';cx.fillRect(x-r,y,r*2+1,1);cx.fillRect(x,y-r,1,r*2+1)}});
 // 招牌
 {const[a,b]=iso(0,0),w=Math.max(76,cx.measureText(G.name).width+20)|0,x=X+a-w/2|0,y=Y+b-68;Art.p(cx,x+10,y+18,3,14,'#6a5a70');Art.p(cx,x+w-13,y+18,3,14,'#6a5a70');Art.p(cx,x,y,w,20,'#3b2340');Art.p(cx,x+2,y+2,w-4,16,'#ff5d8f');for(let i=2;i<w-2;i+=6)Art.p(cx,x+i,y,2,1,(i/6)&1?'#ffd04a':'#fff');txt(G.name,X+a,y+14,'#fff',null)}
 for(const o of G.rooms)if(ghost)txt(D.rooms[o.t].n,...(([a,b])=>[X+a,Y+b])(iso(o.x+E.dims(o)[0]/2,o.y+E.dims(o)[1]/2)),'#fff');
 if(ghost){const ok=E.fits(ghost.t,ghost.x,ghost.y,ghost.r,ghost.obj),[w,d]=E.dims(ghost);put(cx,X,Y,{x:ghost.x,y:ghost.y,w,d,h:2,c:ok?'#8fe08a':'#ff7d7d'});cx.globalAlpha=.85;const p=parts({...ghost,lv:ghost.obj?.lv||1},3).sort((a,b)=>a.x+a.w/2+a.y+a.d/2+(a.bk||0)-b.x-b.w/2-b.y-b.d/2-(b.bk||0)||(a.z||0)-(b.z||0));for(const b of p)put(cx,X,Y,b);cx.globalAlpha=1}
 for(const b of bub.slice()){if(!still)b.t++;if(b.t>75||b.c.sx==null){bub.splice(bub.indexOf(b),1);continue}const w=cx.measureText(b.x).width+10|0,x=b.c.sx-w/2|0,y=b.c.sy-42|0;Art.p(cx,x,y+1,w,15,'#3b2340');Art.p(cx,x+1,y,w-2,17,'#3b2340');Art.p(cx,x+1,y+1,w-2,15,'#fff');Art.p(cx,b.c.sx-2,y+16,4,2,'#fff');Art.p(cx,b.c.sx-1,y+18,2,2,'#fff');txt(b.x,b.c.sx,y+13,'#3b2340',null)}
 for(const p of pops.slice()){if(!still)p.t++;if(p.t<0)continue;if(p.t>55){pops.splice(pops.indexOf(p),1);continue}let x=p.c?.sx,y=p.c?.sy-26;if(x==null){const[a,b]=iso(N,N);x=X+a;y=Y+b-20}txt(p.x,x,y-p.t*.4,p.col)}}
E.fx=(t,id,x,k)=>{const c=chars.get('a'+id),same=pops.filter(p=>p.c==c).length;if(same>2)return;pops.push({c,x,t:-same*14,col:t=='coin'?'#ffd04a':t=='pt'?{song:'#8fe3ff',dance:'#ffb35a',vis:'#ff9cc0',buzz:'#d3f08a'}[k]:'#fff'})};

// ---- 視角與輸入 ----
function size(){const r=cv.parentElement.getBoundingClientRect();if(!r.width)return;const s=Z,w=Math.ceil(r.width/s),h=Math.ceil(r.height/s),ch=w!=cv.width||h!=cv.height;W=w;H=h;if(ch){cv.width=W;cv.height=H}cv.style.width=W*s+'px';cv.style.height=H*s+'px';cv._s=s;clamp();if(ch&&ground)draw()}
function clamp(){const N=E.G?E.size():8,m=(N+4)*TW;cam.x=E.cl(cam.x,-m,m);cam.y=E.cl(cam.y,-60,(N*2+4)*TH)}
function center(dx=0,dy=0){const N=E.G?E.size():8;cam={x:dx/cv._s,y:N*TH-34+dy/cv._s};clamp()}
// 以 (px,py) 為中心縮放 k 倍；沒給座標就以畫面中央為準
function zoom(k,px,py){const r=cv.parentElement.getBoundingClientRect(),dx=px==null?0:px-r.left-r.width/2,dy=py==null?0:py-r.top-r.height/2,o=Z;Z=E.cl(Z*k,1,4);if(Z==o)return;cam.x+=dx/o-dx/Z;cam.y+=dy/o-dy/Z;size()}
const fingers=new Map(),gap=()=>{const[a,b]=[...fingers.values()];return Math.hypot(a.x-b.x,a.y-b.y)};let pinch=0;
const toTile=e=>{const r=cv.getBoundingClientRect(),[X,Y]=org();return un((e.clientX-r.left)/cv._s-X,(e.clientY-r.top)/cv._s-Y)};
const aim=e=>{const[x,y]=toTile(e),[w,d]=E.dims(ghost),N=E.size();ghost.x=E.cl(Math.floor(x-w/2+.5),0,N-w);ghost.y=E.cl(Math.floor(y-d/2+.5),0,N-d)};
cv.addEventListener('pointerdown',e=>{fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(fingers.size==2){drag=null;pinch=gap();return}if(fingers.size>2)return;drag={x:e.clientX,y:e.clientY,cx:cam.x,cy:cam.y,mv:0,g:0};if(ghost){const[x,y]=toTile(e),[w,d]=E.dims(ghost);drag.g=x>=ghost.x-.5&&y>=ghost.y-.5&&x<ghost.x+w+1&&y<ghost.y+d+1}cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(fingers.has(e.pointerId))fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(fingers.size==2){const g=gap(),[a,b]=[...fingers.values()];if(pinch>0&&g>0)zoom(g/pinch,(a.x+b.x)/2,(a.y+b.y)/2);pinch=g;return}if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>7)drag.mv=1;if(!drag.mv)return;if(drag.g)aim(e);else{cam.x=drag.cx-dx/cv._s;cam.y=drag.cy-dy/cv._s;clamp()}});
cv.addEventListener('pointerup',e=>{fingers.delete(e.pointerId);const d=drag;drag=null;if(!d||d.mv||!E.G)return;if(ghost){aim(e);return}
 const r=cv.getBoundingClientRect(),mx=(e.clientX-r.left)/cv._s,my=(e.clientY-r.top)/cv._s;let hit=null;for(const[k,c]of chars)if(Math.abs(c.sx-mx)<8&&my<c.sy+2&&my>c.sy-22&&(!hit||c.sy>hit[1].sy))hit=[k,c];if(hit)return onTap('man',hit[0]);
 const[x,y]=toTile(e),o=E.things().find(o=>{const[w,h]=E.dims(o);return x>=o.x&&y>=o.y&&x<o.x+w&&y<o.y+h});if(o)onTap('obj',o)});
cv.addEventListener('pointercancel',e=>{fingers.delete(e.pointerId);drag=null});// 滾輪一格約 8%，觸控板依滑動量連續縮放
cv.addEventListener('wheel',e=>{e.preventDefault();const d=E.cl(e.deltaY*(e.deltaMode?33:1),-100,100);zoom(Math.exp(-d*.0008),e.clientX,e.clientY)},{passive:false});
const sizer=new ResizeObserver(size);sizer.observe(cv.parentElement);
return{draw,size,center,zoom,setZoom:z=>{Z=z;size()},reset(){chars.clear();pops.length=bub.length=0},set onTap(f){onTap=f},get ghost(){return ghost},
 place(t,obj){const s=obj?{x:obj.x,y:obj.y,r:obj.r}:E.findSpot(t)||{x:0,y:0,r:0};ghost={t,obj,...s}},spin(){ghost.r=ghost.r?0:1;const[w,d]=E.dims(ghost),N=E.size();ghost.x=Math.min(ghost.x,N-w);ghost.y=Math.min(ghost.y,N-d)},done(){ghost=null},thumb(t,lv=1){const k='t'+t+lv,T=lv>1?20:0;if(spr[k])return spr[k];const e=document.createElement('canvas');e.width=120;e.height=96+T;const c=e.getContext('2d'),o={t,x:0,y:0,r:0,lv},[w,d]=E.dims(o),X=60-(w-d)*8|0,Y=92+T-(w+d)*TH;if(RUG[t])floor(c,X,Y,0,0,w,d,t,lv);parts(o).sort((a,b)=>a.x+a.w/2+a.y+a.d/2+(a.bk||0)-b.x-b.w/2-b.y-b.d/2-(b.bk||0)||(a.z||0)-(b.z||0)).forEach(b=>put(c,X,Y,b));return spr[k]=e.toDataURL()}}
})();
