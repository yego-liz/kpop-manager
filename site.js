// 網站版專用：遊戲透過 claude.use('downloads') 取得下載功能，這裡改用瀏覽器內建的下載，讓所有玩家都能下載存檔
// 要在 ui.js 之前載入，同步正式版時要保留
self.claude??={use:async n=>n!='downloads'?null:{save:async({filename,data})=>{
 const url=URL.createObjectURL(new Blob([data],{type:'application/json'})),a=document.createElement('a');
 a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}}};
