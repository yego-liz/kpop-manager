// 像素美術：全部用程式畫，沒有外部圖片
const Art=(()=>{
const HAIR=['#2b2130','#4a2f2a','#7a4a2c','#e8c06a','#f08cb4','#5b8fe0','#c8404a','#cfd3de','#b79be8','#6fcfb4','#e8803a','#cda684','#efe3cb','#8a2c42','#8f7768','#ee8f73'],HD=['#19121e','#321d1b','#59331d','#c4953f','#c9618c','#3c66b3','#962b38','#a3a9ba','#8b6dc4','#45a58b','#b9571f','#a07c5e','#c9b592','#5c1a2c','#66534a','#c4634c'],
 SK=['#ffdfc6','#f6c9a4','#dda67c'],SD=['#f0bb9b','#dfa67e','#bd845b'],TOP=['#ff5d8f','#3fb8c9','#ffd04a','#dde2ee','#4b4e7a','#8fd46a','#ff8f4a','#b79be8'],TD=['#d13a6c','#268c9c','#dba524','#b4bccd','#333559','#67ad46','#d96a28','#8b6dc4'];
// 髮型 [瀏海, 側髮長度 0-3, 特殊]
const ST={a:['mid',3],b:['full',3],c:['side',3],d:['mid',3,'wave'],e:['full',1],f:['mid',1],g:['side',0,'pony'],h:['full',0,'twin'],i:['see',0,'bun'],j:['see',2],k:['full',0],l:['comma',0],m:['mid',0],n:['up',0],o:['side',0,'mullet'],p:['full',0,'curl'],q:['side',0],r:['mid',2],s:['curtain',3],t:['see',3],u:['side',1],v:['curtain',3,'wave'],w:['full',3,'wave'],x:['curtain',2],y:['side',0],z:['see',3,'wave'],A:['see',1],B:['curtain',1,'wave']};
const sty=l=>ST[typeof l.hs=='string'?l.hs:(l.g=='f'?'cdhgb':'lokqm')[l.hs]];
const GC=['#ff5d8f','#3fb8c9','#ffc93c','#8fd46a','#b79be8','#ff8f4a','#5b8fe0','#e84a5f'];
const p=(c,x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x|0,y|0,w,h)};
// 小人 14x20，(x,y) 為腳底中央
function chibi(c,x,y,l,fr=0,pose='',tint){
 x=(x|0)-7;y=(y|0)-20;const h=HAIR[l.h],hd=HD[l.h],s=SK[l.s],sd=SD[l.s],t=tint||TOP[l.c],td=tint?'#00000033':TD[l.c],b=fr%2,f0=l.g=='f';
 if(pose=='sleep'){p(c,x-1,y+15,18,5,'#7fb6e8');p(c,x-1,y+15,18,1,'#b6dcff');p(c,x-1,y+11,7,5,h);p(c,x+1,y+12,5,4,s);p(c,x+3,y+14,2,1,'#6b4a4a');return}
 p(c,x+2,y+19,10,1,'#0000002b');
 // 腿
 if(pose=='dance'){p(c,x+3-b,y+16,3,4,'#3a3350');p(c,x+8+b,y+16,3,4,'#3a3350')}
 else if(pose=='sit'){p(c,x+4,y+17,6,3,'#3a3350')}
 else{p(c,x+4,y+16,2,b?3:4,'#3a3350');p(c,x+8,y+16,2,b?4:3,'#3a3350')}
 // 身體
 p(c,x+3,y+11,8,6,t);if(!f0){p(c,x+2,y+11,1,3,t);p(c,x+11,y+11,1,3,td)}if(tint)p(c,x+9,y+11,2,6,td);else p(c,x+9,y+11,2,6,td);
 if(l.g=='f'&&l.c%2==0)p(c,x+2,y+15,10,2,t);
 if(pose=='dance'){b?(p(c,x+1,y+7,2,5,s),p(c,x+11,y+12,3,2,s)):(p(c,x,y+12,3,2,s),p(c,x+11,y+7,2,5,s))}
 else if(pose=='sing'){p(c,x+2,y+12,2,3,s);p(c,x+9,y+9,3,2,s);p(c,x+8,y+8,2,3,'#444')}
 else{p(c,x+2,y+12,1,4,s);p(c,x+11,y+12,1,4,sd)}
 // 頭
 let[fr0,len,sp]=sty(l);const X=l.x||'',f=l.g=='f';if(!f&&len>1)len=1;const L=[7,9,12,15][len];
 p(c,x+1,y+2,2,L,h);p(c,x+11,y+2,2,L,hd);if(len>1){p(c,x,y+5,2,L-3,h);p(c,x+12,y+5,2,L-3,hd)}
 if(sp=='wave'){for(const k of len>1?[7,11,15]:[6,9]){p(c,x-1,y+k,2,2,h);p(c,x+13,y+k,2,2,hd)}}
 if(sp=='pony'){p(c,x+12,y,4,3,h);p(c,x+13,y+2,3,10,hd)}
 if(sp=='twin'){p(c,x-2,y+3,3,9,h);p(c,x+13,y+3,3,9,hd);p(c,x-1,y+3,2,1,'#ff5d8f');p(c,x+13,y+3,2,1,'#ff5d8f')}
 if(sp=='bun'){p(c,x+1,y-3,4,4,h);p(c,x+9,y-3,4,4,hd)}
 if(sp=='mullet'){p(c,x+1,y+8,2,5,h);p(c,x+11,y+8,2,5,hd)}
 p(c,x+2,y+2,10,9,s);p(c,x+10,y+4,2,7,sd);
 p(c,x+2,y,10,3,h);p(c,x+1,y+1,1,6,h);p(c,x+12,y+1,1,6,hd);p(c,x+4,y,4,1,'#ffffff44');
 if(sp=='curl'){p(c,x+3,y-1,8,1,h);p(c,x,y+2,1,5,h);p(c,x+13,y+2,1,5,hd);for(const k of[3,6,9])p(c,x+k,y+1,1,1,hd)}
 if(fr0=='full')p(c,x+2,y+3,10,2,h);
 if(fr0=='see'){p(c,x+2,y+3,10,1,h);for(const k of[3,6,9])p(c,x+k,y+4,1,1,h)}
 if(fr0=='mid'||fr0=='curtain'){p(c,x+2,y+3,3,2,h);p(c,x+9,y+3,3,2,hd);p(c,x+2,y+5,1,2,h);p(c,x+11,y+5,1,2,hd)}
 if(fr0=='side'){p(c,x+2,y+3,6,1,h);p(c,x+2,y+4,4,1,h);p(c,x+2,y+5,2,1,h)}
 if(fr0=='comma'){p(c,x+2,y+3,4,1,h);p(c,x+7,y+3,5,1,h);p(c,x+8,y+4,3,1,h);p(c,x+2,y+4,2,1,h)}
 if(fr0=='up')p(c,x+3,y-1,8,1,h);
 const e=l.e||0;p(c,x+4,y+6,2,e==2?1:2,'#33222f');p(c,x+9,y+6,2,e==2?1:2,'#33222f');
 if(e==1){p(c,x+3,y+5+(fr0=='full'?1:0),1,1,'#33222f');p(c,x+11,y+5+(fr0=='full'?1:0),1,1,'#33222f')}if(e==2){p(c,x+3,y+7,1,1,'#33222f');p(c,x+11,y+7,1,1,'#33222f')}else{p(c,x+4,y+6,1,1,'#fff');p(c,x+9,y+6,1,1,'#fff')}
 if(f){p(c,x+3,y+8,1,1,'#ff9aa8');p(c,x+11,y+8,1,1,'#ff9aa8')}else if(fr0!='full'){p(c,x+4,y+5,2,1,hd);p(c,x+9,y+5,2,1,hd)}
 if(X.includes('g')){p(c,x+3,y+5,4,1,'#333');p(c,x+8,y+5,4,1,'#333');p(c,x+3,y+8,4,1,'#333');p(c,x+8,y+8,4,1,'#333');p(c,x+7,y+6,1,1,'#333')}
 if(X.includes('m'))p(c,x+9,y+9,1,1,'#5a3a38');if(X.includes('f')){p(c,x+5,y+8,1,1,'#c98a6a');p(c,x+9,y+8,1,1,'#c98a6a')}
 if(X.includes('r')){p(c,x+9,y-1,2,2,'#ff5d8f');p(c,x+12,y-1,2,2,'#ff5d8f');p(c,x+11,y,1,1,'#fff')}
 if(X.includes('e')){p(c,x+1,y+9,1,1,'#ffd04a');p(c,x+12,y+9,1,1,'#ffd04a')}
 if(X.includes('c')){p(c,x+2,y-1,10,4,'#33304a');p(c,x+1,y+3,8,1,'#1f1d30')}
 if(pose=='sing'&&b)p(c,x+7,y+9,2,1,'#a33');
 if(pose=='hold'){p(c,x+2,y+13,3,2,s);p(c,x+9,y+13,3,2,sd)}
 if(pose=='lift'){p(c,x+1,y+10,2,3,t);p(c,x+11,y+10,2,3,td);p(c,x,y-2,2,12,s);p(c,x+12,y-2,2,12,sd);p(c,x+1,y-4,3,2,s);p(c,x+10,y-4,3,2,sd);p(c,x+6,y+9,2,1,'#a33')}}
// 獎盃，(x,y) 為底部中央：一般是金盃，四星以上多一顆星，葛萊美是留聲機
function trophy(c,x,y,k){
 const G='#ffd04a',D='#c98a1e',L='#fff3b0';p(c,x-4,y-3,8,3,'#4a2f3a');p(c,x-3,y-2,6,1,L);p(c,x-3,y-4,6,1,D);
 if(k=='gram'){p(c,x-3,y-6,6,2,G);p(c,x-1,y-9,1,3,D);p(c,x,y-11,2,3,G);p(c,x+1,y-14,3,4,G);p(c,x+3,y-16,3,8,G);p(c,x+6,y-17,1,10,L);p(c,x+4,y-14,1,4,D);return}
 p(c,x-1,y-7,2,3,D);p(c,x-3,y-9,6,2,G);p(c,x-4,y-14,8,5,G);p(c,x-5,y-15,10,1,L);p(c,x-6,y-14,1,4,D);p(c,x+5,y-14,1,4,D);p(c,x-5,y-10,1,1,D);p(c,x+4,y-10,1,1,D);p(c,x-3,y-13,1,4,L);p(c,x+2,y-14,2,5,D);
 if(k>3){p(c,x-1,y-21,2,5,G);p(c,x-3,y-19,6,2,G);p(c,x-1,y-19,1,1,L)}}

const cache={};
// 肖像 32x32。特徵代碼見 looks.js；男女的臉型、眉眼、嘴唇與脖子畫法不同
function face(l,bg='#ffe0ea'){const k=JSON.stringify(l)+bg;if(cache[k])return cache[k];
 const e=document.createElement('canvas');e.width=e.height=32;const c=e.getContext('2d'),h=HAIR[l.h],hd=HD[l.h],s=SK[l.s],sd=SD[l.s],f=l.g=='f',X=l.x||'',has=q=>X.includes(q),q=(x,y,w,h,k)=>p(c,x,y,w,h,k);
 q(0,0,32,32,bg);q(0,22,32,10,'#ffffff55');
 let[fr,len,sp]=sty(l);if(fr=='curtain')fr='mid';if(!f&&len>1)len=1;const y2=[17,f?22:23,27,32][len],long=!f&&len;
 // 後髮
 if(f&&len){q(5,8,22,y2-8,hd);q(5,8,4,y2-8,h);if(len>1){q(4,12,1,y2-13,h);q(27,12,1,y2-13,hd)}}
 if(long){q(6,9,20,12,hd);q(6,9,3,11,h);q(7,20,3,3,hd);q(22,20,3,3,hd)}
 if(sp=='wave')for(const y of len>1?[14,19,24]:[13,18]){q(3,y,3,3,h);q(4,y+3,2,2,hd);q(26,y,3,3,hd);q(26,y+3,2,2,h)}
 if(sp=='pony'){q(21,1,8,6,h);q(25,5,5,18,hd);q(26,6,1,15,h);q(23,5,3,2,'#ff5d8f')}
 if(sp=='twin'){q(1,9,6,17,h);q(25,9,6,17,hd);q(5,12,1,12,hd);q(4,7,4,3,h);q(24,7,4,3,hd);q(4,8,3,2,'#ff5d8f');q(25,8,3,2,'#ff5d8f')}
 if(sp=='bun'){q(4,0,8,6,h);q(20,0,8,6,hd);q(6,2,3,1,'#ffffff44')}
 if(sp=='mullet'){q(6,16,4,9,hd);q(22,16,4,9,hd)}
 // 脖子與衣服
 const sh=f?8:5;q(sh,27,32-sh*2,5,TOP[l.c]);q(sh+1,26,30-sh*2,1,TOP[l.c]);q(24,27,8-sh,5,TD[l.c]);
 if(f){q(14,23,4,4,sd);q(12,26,8,2,s)}else{q(12,23,8,4,sd);q(13,26,6,1,s);q(11,27,2,5,'#ffffff88');q(19,27,2,5,'#ffffff55')}
 if(f&&len>1){q(5,18,4,y2-18,h);q(23,18,4,y2-18,hd);q(7,20,1,y2-21,hd)}
 // 臉
 q(9,8,14,11,s);const jaw=has('W')?[[9,14],[9,14],[9,14],[10,12],[11,10]]:has('V')?[[9,14],[10,12],[11,10],[12,8],[14,4]]:has('O')?[[9,14],[9,14],[9,14],[10,12],[12,8]]:f?[[9,14],[9,14],[10,12],[11,10],[13,6]]:[[9,14],[9,14],[10,12],[10,12],[12,8]];
 jaw.forEach(([x,w],i)=>{q(x,19+i,w,1,s);q(x+w-1,19+i,1,1,sd)});q(22,10,1,10,sd);
 q(8,14,1,4,s);q(23,14,1,4,sd);
 // 頭頂
 q(10,2,12,2,h);q(8,3,16,5,h);q(7,5,2,len?14:10,h);q(23,5,2,len?14:10,hd);q(11,3,6,1,'#ffffff55');q(10,4,3,1,'#ffffff33');q(20,4,3,3,hd);
 if(sp=='curl'){q(9,1,14,1,h);q(5,6,3,8,h);q(24,6,3,8,hd);for(const[a,b]of[[8,3],[12,2],[17,3],[21,4],[10,6],[15,5],[19,7],[6,8],[25,9]])q(a,b,2,1,hd);for(const a of[8,12,16,20])q(a,8,3,3,a%8?hd:h)}
 if(fr=='full'){q(9,8,14,4,h);for(const a of[11,14,18,21])q(a,8,1,4,hd);q(10,12,2,1,h);q(16,12,2,1,h)}
 if(fr=='see'){q(9,8,14,1,h);for(const a of[9,10,13,17,21,22])q(a,9,1,3,h)}
 if(fr=='mid'){q(9,8,6,1,h);q(17,8,6,1,hd);q(9,9,4,1,h);q(19,9,4,1,hd);q(9,10,2,2,h);q(21,10,2,2,hd);q(9,12,1,long?6:3,h);q(22,12,1,long?6:3,hd);q(15,3,1,5,hd)}
 if(fr=='side'){q(9,8,11,1,h);q(9,9,8,1,h);q(9,10,5,1,h);q(9,11,2,2,h);q(19,3,1,5,hd);q(21,8,2,2,hd)}
 if(fr=='comma'){q(9,8,4,1,h);q(9,9,2,2,h);q(15,8,8,1,h);q(16,9,7,1,h);q(16,10,4,1,h);q(16,11,2,1,hd);q(14,4,1,4,hd)}
 if(fr=='up'){q(9,1,14,2,h);q(9,8,1,2,h);q(22,8,1,2,hd);for(const a of[11,14,17,20])q(a,1,1,6,hd)}
 // 眉眼
 const I='#2c1c2a',E1=l.e||0,B=has('B'),S=has('S'),bk=l.h==0?'#4a3340':hd,y0=14;
 for(const x of[10,18]){const L=x==10,out=L?x-1:x+4,by=y0-(f?3:2);
  if(fr!='full'){f?q(x,by,4,1,bk):(q(x,by-(has('K')?1:0),4,has('K')?2:1,bk),q(L?x-1:x+4,by,1,1,bk))}
  if(f)q(x,y0,4,1,I);else q(x,y0,4,1,'#4a3038');
  const ih=S?1:B||f?3:2,ix=x+1;if(!S)q(x,y0+1,4,ih-(f?1:0),'#fff');q(ix,y0+1,2,ih,I);if(!S)q(ix,y0+1,1,1,'#fff');if(ih>2)q(ix+1,y0+3,1,1,'#7a4a55');
  if(E1==1){q(out,y0-1,1,f?2:1,I)}else if(E1==2){q(out,y0+1,1,1,I);q(L?x:x+3,y0+ih,1,1,sd)}else if(f)q(out,y0,1,1,I)}
 // 鼻、嘴、腮紅
 q(16,18,1,1,sd);if(has('N'))q(16,14,1,5,sd);if(f){q(9,18,2,1,'#ffb0b8');q(21,18,2,1,'#ffb0b8')}
 const lip=f?'#d9485f':'#b8706c',lw=f?4:5,lx=f?14:13;q(lx,20,lw,1,lip);if(has('L'))q(lx+1,21,lw-2,1,f?'#e8707f':'#c98681');if(E1==2){q(lx-1,19,1,1,lip);q(lx+lw,19,1,1,lip)}if(has('D')){q(11,20,1,1,sd);q(20,20,1,1,sd)}
 if(has('m'))q(20,20,1,1,'#4a2f2a');if(has('f'))for(const[a,b]of[[10,18],[12,19],[19,19],[21,18],[14,18],[18,18]])q(a,b,1,1,'#c98a6a');
 if(has('g'))for(const x of[9,17]){q(x,13,6,1,'#333');q(x,18,6,1,'#333');q(x,13,1,6,'#333');q(x+5,13,1,6,'#333');q(15,15,2,1,'#333')}
 if(has('e')){q(7,18,1,2,'#ffd04a');q(24,18,1,2,'#ffd04a')}
 if(has('r')){q(19,0,4,4,'#ff5d8f');q(25,0,4,4,'#ff5d8f');q(23,1,2,2,'#fff')}
 if(has('c')){q(8,0,16,8,'#33304a');q(5,8,17,2,'#1f1d30');q(11,1,7,1,'#5a567a')}
 return cache[k]=e.toDataURL()}

// 圖示 9x9
const IC={home:'....x....|...xxx...|..xxxxx..|.xxxxxxx.|xxxxxxxxx|.xxx.xxx.|.xx...xx.|.xx...xx.|.xx...xx.',art:'...xxx...|..xxxxx..|..xxxxx..|..xxxxx..|...xxx...|.........|..xxxxx..|.xxxxxxx.|.xxxxxxx.',grp:'.xx...xx.|xxxx.xxxx|xxxx.xxxx|.xx...xx.|....x....|.xxxxxxx.|xxxxxxxxx|xxxxxxxxx|xxxxxxxxx',jobs:'.x.....x.|xxxxxxxxx|xxxxxxxxx|x.......x|x.xx.xx.x|x.......x|x.xx.xx.x|x.......x|xxxxxxxxx',team:'...xxx...|...x.x...|xxxxxxxxx|xxxxxxxxx|xxxx.xxxx|xxxxxxxxx|xxxxxxxxx|xxxxxxxxx|.........',room:'xxxxxxxxx|x.x...x.x|xxx...xxx|x.x...x.x|xxxxxxxxx|x.x...x.x|xxx.x.xxx|x.x.x.x.x|xxxxxxxxx',biz:'.......xx|......xxx|.xx..xx.x|.xxxxx...|xx.xx....|x........|xx.xx.xx.|xx.xx.xx.|xx.xx.xx.'};
function icon(n){return'<svg viewBox="0 0 9 9" aria-hidden="true" shape-rendering="crispEdges">'+IC[n].split('|').map((r,y)=>[...r].map((q,x)=>q=='x'?`<rect x="${x}" y="${y}" width="1.02" height="1.02"/>`:'').join('')).join('')+'</svg>'}

const rnd=i=>{const v=Math.sin(i*127.1)*43758.5;return v-Math.floor(v)};
// 舞台：ms 團員外型陣列
function stage(c,W,H,ms,col,t){
 const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#2a1a4a');g.addColorStop(1,'#7a2f6e');c.fillStyle=g;c.fillRect(0,0,W,H);
 p(c,W*.2,8,W*.6,H*.42,'#1a1030');for(let i=0;i<24;i++)for(let j=0;j<6;j++)if(rnd(i*9+j*31+(t>>5))>.45)p(c,W*.2+4+i*(W*.6-8)/24,12+j*(H*.42-8)/6,4,3,rnd(i+j)>.5?col:'#ffffffaa');
 for(let i=0;i<5;i++){const x=W*(.1+i*.2),a=Math.sin(t*.05+i)*30;c.fillStyle=i%2?'#ffffff1e':col+'33';c.beginPath();c.moveTo(x-2,0);c.lineTo(x+2,0);c.lineTo(x+a+18,H*.75);c.lineTo(x+a-18,H*.75);c.fill()}
 p(c,0,H*.68|0,W,H,'#3d2458');p(c,0,H*.68|0,W,2,'#ff9cd0');p(c,W*.08,H*.74|0,W*.84,2,col);
 const n=ms.length,sp=Math.min(24,(W-30)/n);ms.forEach((l,i)=>chibi(c,W/2+(i-(n-1)/2)*sp,H*.72+(i%2?0:7),l,(t>>3)+(i%2),(t>>6)%3==2?'sing':'dance',i%2?col:null));
 for(let r=0;r<2;r++)for(let i=0;i<W/9;i++){const y=H-14+r*8+Math.sin(t*.15+i*.7)*2,x=i*9+r*4;p(c,x,y,7,14,r?'#160d28':'#22143a');p(c,x+3,y-6,2,6,'#ddd');p(c,x+1,y-10,6,5,(i+r)%3?col:'#fff')}}
// 大賞：隊長先抱著獎盃，再高高舉起；t 從 0 起算，o={ms 團員,lead 隊長,col 應援色,k 獎盃,t 螢幕文字,tri 三冠王的三個獎名}
const LIFT=45;
function daesang(c,W,H,o,t){
 const up=Math.min(1,Math.max(0,(t-LIFT)/14)),on=up>=1,X=W/2,F=H-24,col=o.col;
 const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1c1036');g.addColorStop(1,on?'#8a3a5e':'#3d2058');c.fillStyle=g;c.fillRect(0,0,W,H);
 // 螢幕與文字
 p(c,W*.16,6,W*.68,40,'#ffd04a');p(c,W*.16+2,8,W*.68-4,36,'#120a24');for(let i=0;i<34;i++)for(let j=0;j<6;j++)if(rnd(i*7+j*19+(t>>4))>.72)p(c,W*.16+5+i*5.4,10+j*6,3,2,on?col+'88':'#ffffff22');
 c.font='24px "Fusion Pixel 12px Proportional TC",sans-serif';c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='#120a24';for(const[a,b]of[[2,0],[-2,0],[0,2],[0,-2]])c.fillText(o.t,X+a,35+b);c.fillStyle='#ffe27a';c.fillText(o.t,X,35);
 // 光束：舉起後放射開來
 if(on)for(let i=0;i<14;i++){const a=i*Math.PI/7+t*.008;c.fillStyle=i%2?'#ffe27a2e':'#ffffff1c';c.beginPath();c.moveTo(X,H*.46);c.lineTo(X+Math.cos(a)*W,H*.46+Math.sin(a)*W);c.lineTo(X+Math.cos(a+.2)*W,H*.46+Math.sin(a+.2)*W);c.fill()}
 c.fillStyle=on?'#fff6c83a':'#ffffff26';c.beginPath();c.moveTo(X-8,0);c.lineTo(X+8,0);c.lineTo(X+46,F+4);c.lineTo(X-46,F+4);c.fill();
 p(c,0,F-6,W,H,'#3a1f52');p(c,0,F-6,W,2,'#ffd04a');p(c,X-46,F+1,92,5,'#c8404a');
 const big=(s,x,y,f)=>{c.save();c.translate(x|0,y|0);c.scale(s,s);f();c.restore()};
 // 團員在後方兩側拍手歡呼
 const m=o.ms,half=Math.ceil(m.length/2),T3=o.tri,x0=T3?60:38,gap=Math.min(30,(W/2-x0-14)/Math.max(1,half-1));
 for(let i=m.length-1;i>=0;i--){const sd=i%2?1:-1,r=i>>1,hop=on&&((t>>3)+i)%4==0?3:0;if(T3&&!r){big(2,X+sd*x0,F+3,()=>{if(up>.3){trophy(c,0,-7-up*15-(on?(t+20>>4)&1:0)*.5,o.k);chibi(c,0,0,m[i],0,'lift')}else chibi(c,0,0,m[i],0,'')});continue}big(2,X+sd*(x0+r*gap),F-2-hop+(r%2?-3:0),()=>chibi(c,0,0,m[i],on?(t>>3)+i:0,on?'dance':''))}
 // 三冠王：另外兩座由前排團員舉起，人數不夠就放在台座上，下面標出獎名
 if(T3){for(let i=m.length;i<2;i++){const x=X+(i%2?1:-1)*x0;p(c,x-13,F-20,26,25,'#5a3a78');p(c,x-13,F-20,26,3,'#ffd04a');big(2,x,F-20,()=>trophy(c,0,0,o.k))}}
 // 隊長與獎盃
 const bob=on?((t>>4)&1):0,ty=-7-up*15-bob*.34;big(3,X,F+5,()=>{if(up>.3){trophy(c,0,ty,o.k);chibi(c,0,0,o.lead,0,'lift')}else chibi(c,0,0,o.lead,0,'hold')});if(up<=.3){big(2,X,F+4,()=>trophy(c,0,0,o.k=='gram'?o.k:1));const k=SK[o.lead.s];p(c,X-14,F-17,6,6,k);p(c,X+8,F-17,6,6,k)}
 if(T3){c.font='12px "Fusion Pixel 12px Proportional TC",sans-serif';c.textAlign='center';c.textBaseline='alphabetic';[1,0,2].forEach((k,i)=>{const x=X+(i-1)*x0;p(c,x-27,H-15,54,14,'#120a24');c.fillStyle='#ffe27a';c.fillText(T3[k],x|0,H-4)})}
 if(!on)return;
 // 閃光、彩帶
 if(t-LIFT<22){c.fillStyle='rgba(255,255,255,'+(.7*(1-(t-LIFT-14)/8)).toFixed(2)+')';c.fillRect(0,0,W,H)}
 for(let i=0;i<4;i++){const n=(t+i*11)/22|0,q=(t+i*11)%22;if(q>9)continue;const x=X-22+rnd(n+i*5)*44|0,y=H*.3+rnd(n*3+i)*38|0,r=q<3||q>6?2:4;p(c,x-r,y,r*2+1,1,'#fff');p(c,x,y-r,1,r*2+1,'#fff')}
 const C=['#ffd04a','#ff5d8f','#8fe3ff','#fff',col,'#b79be8'];for(let i=0;i<70;i++){const v=.7+rnd(i)*.9,y=((t-LIFT)*v+rnd(i+9)*H*1.6)%(H+30)-14;if((t-LIFT)*v+rnd(i+9)*H*1.6<H*.9&&t-LIFT<20)continue;p(c,rnd(i*3)*W+Math.sin(t*.06+i)*7,y,i%3?3:2,((t>>2)+i)%3?3:1,C[i%6])}}
return{daesang,LIFT,chibi,face,icon,stage,GC,p}})();
