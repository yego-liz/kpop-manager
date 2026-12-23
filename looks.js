// 真實藝人的代表造型。代碼：髮色 髮型 眼型 [特徵]
// 髮色 0黑 1深棕 2棕 3金 4粉 5藍 6紅 7銀 8薰衣草 9薄荷 x橘 y奶茶 z白金 w酒紅 v灰棕 u珊瑚
// 髮型 a長直中分 b長直齊瀏海 c長髮側分 d長捲 e齊瀏海短髮 f中分短髮 g馬尾 h雙馬尾 i丸子頭 j及肩空氣瀏海
//      k短瀏海 l逗號瀏海 m中分短髮(男) n露額 o狼尾 p捲髮 q側分 r及肩長髮(男)
//      s長直八字瀏海 t長直空氣瀏海 u側分短髮 v長捲八字瀏海 w長捲齊瀏海 x及肩八字瀏海 y極短髮(女) z長捲空氣瀏海 A空氣瀏海短髮 B捲短髮
// 眼型 0圓眼 1貓眼 2下垂笑眼；特徵 m痣 f雀斑 g眼鏡 r蝴蝶結 e耳環 t小麥膚色 c帽子
const LOOKS=Object.fromEntries(`Karina 0a1m,Winter zs0,Giselle 1a1e,寧寧 0d0,張員瑛 0d0r,安兪眞 1c2,秋天 1f0,Rei 4h0,Liz 3b0,李瑞 0c0
金采源 0e1,Sakura 4j0,許允眞 6d1e,Kazuha 0b2,洪恩採 1b0,Minji 0a0,Hanni 0b0,Danielle 2d2m,Haerin 0c1
Jennie 1d1e,Jisoo 0a2,Rosé 3a2,Lisa 3b0e,娜璉 1c0,定延 yf0,Momo 0b0,Sana yd2,志效 1f0,Mina 0a2m,多賢 0j2,彩瑛 0f0m,子瑜 0a0
禮志 0g1,Lia 2d2,留眞 0f1,彩領 xc1,有娜 0a1,薇娟 1c0,Minnie 0b1,小娟 3b1e,雨琦 3f0,舒華 0a0
Irene 0d0,瑟琪 xb1,Wendy 3j0,Joy 1d2,Yeri 2j0,海嫄 1a2,Lily yd0,薛侖娥 2d2,BAE 3B1,智佑 xf1,圭珍 0h0
雅賢 0a1,Ruka 0g1,Asa 3j0,Pharita 0d0,Rami 1c0,玧我 yc2,慜柱 0c0,Moka 1b0,沅禧 0j0
Natty 0d1te,Belle 1c0,Julie 3a1e,Haneul 0b0,蒔恩 1c2,Isa 0f1,勢銀 ya0,潤 0b0,Sumin 1f1
沈小婷 0a1,金采炫 1j0,金多娟 0e0,太妍 3j2,潤娥 1d2,孝淵 3g1e,Yuri 0a2t,徐玄 1c0,Tiffany 6d2,IU 1j0,請夏 0g1,宣美 0c1
頌樂 1f2,輝人 0e2,玟星 xf1,華莎 0d1te,銀河 0b0,SinB 1a1,嚴智 0j2
RM 0nt2,Jin 1l0,SUGA 0k1,j-hope 1m2,Jimin 3l2,V 0p1m,Jungkook 0m0e,Bang Chan 0p2,Lee Know 1l1,彰彬 0n1,鉉辰 0r2m,Han 1k0,Felix 3r0f,昇玟 1k2,I.N 0l1
S.COUPS 0q0,淨漢 3r2,Joshua 1m1,Jun 0q0,Hoshi 0l1,圓佑 0k1g,Woozi 4l0,THE_8 7o1,玟奎 0qt0,DK 1l2,勝寬 2k0,Vernon 1p2,Dino 0m1
伯賢 7l2,D.O. 0k0,燦烈 6q0e,KAI 0nt2,世勳 0q1,SUHO 1l0,XIUMIN yl1,LAY 1q2,溫流 2p2,Key 3k1e,珉豪 0m0,泰民 7r2
G-DRAGON xoe1c,太陽 0nt1c,大聲 1k2,泰容 7l0m,道英 0l0,在玹 1q2,Mark 0k0,楷燦 1mt0m,渽民 4l0,帝努 0l2m,仁俊 yk0,辰樂 0l1,志晟 0m2,悠太 6r0e,Johnny 1m0,廷祐 1l0,TEN 0o1e,錕 0q2,肖俊 0q0,揚揚 3k0
Riku 1l0,Yushi 0k0,Sion 1l2,秀彬 5l2,然竣 4o1,杋圭 0o0,太顯 1k0,休寧凱 1p0,Jay 0q1,Jake 1l2,成訓 0m0m,善禹 6k1,禎元 1k1,NI-KI 0o1
弘中 7o1e,星和 0m0,潤浩 1l2,呂尚 3q0,傘 0n1,旼琦 6n1,友榮 0o0m,鍾浩 1k0,章昊 1k0m,成韓彬 0m0,石馬修 2p2,Ricky 3m1,金奎彬 0l2,朴乾旭 0n0t,金泰來 1p2
Shotaro 0k2,恩奭 0m0,成燦 1q0,元彬 0r1,炤熙 1l0,Anton 0l2,明宰鉉 0q1,Taesan 0o1,Leehan 1m0,Riwoo 6k0,成淏 1k2,雲鶴 0p0
BamBam 7q1e,JAY_B 0n1m,珍榮 0k2,有謙 0m0,Jackson 0n0t,榮宰 1k2,基現 4l1,周憲 0n1,Shownu 0nt2,申惟 0k0,道勳 1l2,志薰 0m1,韓振 0l0
宋河英 1c2,朴池原 1j2,李彩煐 3a0,李娜炅 1b0,白知憲 0c0,Keena 0f1,Chanelle 1d2,叡源 0a0,Hana 2j2,Athena 0b0,惠仁 0a2,Iroha 0b1,Rora 1c0,J 0f2
崔有眞 1c0,Hikaru 3e1,Bahiyyih 3d2,徐永恩 0g2,秀英 1c2,Carmen 0d2t,Jiwoo 0a2,Stella 1c1,Yuha 0c0,Sooin 0a1,Gawon 0d1,Anna 3a0,Narin 1b2,Mai 1j0,房智玟 0c0,Koko 0a1,柳莎朗 1b2,崔庭銀 0c1,鄭勢譬 0f0
Yooyeon 1a0,Nakyoung 6a1,Xinyu 0d1,Kotone 0j2,Nien 1b0,Mayu 1f2,朴昭玹 0b0,Sophia 1d2,Manon 1d2t,Daniela 2d1,Lara 0a1te,Megan 1a1,Yoonchae 3a0,Annie 1a1e,Tarzzan 0r1e,Bailey 3g1,Woochan 0n1,Youngseo 0c0
CL 3g1e,Dara 0i0,朴春 6d0,Minzy 0f1,韓昇延 1f0,朴奎利 1d0,Nicole 1f2,姜知英 1c2,許齡支 1j2,鄭恩地 1f2,朴初瓏 0b0,尹普美 1f2,金南珠 1c1,吳夏榮 1a0
效定 1j2,Mimi 3f2,YooA 0a1,勝熙 1b2,洧彬 1c0,Arin 0b0,JiU 4a0,SuA 0g1,Siyeon 0c1,Handong 1a0,Yoohyeon 7a0,Dami 0f1,佳泫 6b0
HeeJin 0b0,HaSeul 0f2,Kim_Lip 3c1,JinSoul 3a0,Choerry 8c2,CHUU 1j2,全昭彌 3d1,BIBI 0b1m,Chodan 0a2,Magenta 6c0,Hina 5h0,始燕 0b2,Tsuki 0b0
利特 1q2,希澈 1q0,藝聲 0l0,神童 0k2g,銀赫 3q1,始源 0n2,東海 0q2,厲旭 1k0,圭賢 1k0,尹斗俊 0q2,梁耀燮 1k0,李起光 0k0,孫東雲 0q0,羲承 1m0,韓維辰 0l0,玟赫 yl2,亨願 0m0,I.M 0m1
英宰 1k2,炅潣 0k2,栽禧 0l0,Ryo 1k0,Sakuya 1m2,董思成 0l0,黃冠亨 0m0,Martin 3o1,James 0m1,主訓 0l0,成玹 6q0,乾鎬 0k2,CHEN 1q1,金地雄 0l1,宋旻浩 0n1e,Mark_Tuan 1o1,崔玹碩 3k1e,朴志焄 0l0,Yoshi 3m1,金俊奎 0l0,尹材赫 1k2,Asahi 3k0,金道榮 0q0,Haruto 0m1,朴炡禹 0m0m,蘇庭煥 0k2
上淵 0q2,Jacob 1l2,泳勳 0q0,賢在 1l0,柱延 0m1,Kevin 1p2,New 1k2,Q 0m0,善旴 0l1,Eric 1m2,晟鎮 0q0,Young_K 1l1,元弼 0k2,度云 0m2,車銀優 0l0,MJ 1k2,JinJin 0n2,尹產賀 1q2
尹舒姸 1s0,鄭慧潾 1t2,李知禹 0c0,金采嬿 1v2,金秀珉 2t0,孔裕彬 0a1,Kaede 0t2,徐多賢 1c0,郭姸知 0s1,Lynn 0A0,HaYeon 0a1,朴示溫 0c0,金采湲 3f2,Sullin 1v0,JiYeon 1a0,周彬 0t0,SeoAh 0s0
文秀雅 0f1,金秀炫 0c0,Haram 1v2,Sheon 0a1,金始玧 1x1,Haruna 0b0,Juun 0s1,A-na 1c0,Ian 0a0,Ye-on 1t2,Ella 2v0,Chiquita 0t0,Sunny 2u2,Woni 0b2,Liv 0c0,Minami 3v1m,May 0f2,Zena 0a0
姜昇潤 0o1,李昇勳 0q1,金秦禹 1l0,ZICO 0n1e,姜丹尼爾 4l2m,WOODZ 0r1e,朴宰範 0n2e`.split(/[,\n]/).map(s=>{const i=s.lastIndexOf(' '),c=s.slice(i+1);return[s.slice(0,i).replace('_',' '),{h:'0123456789xyzwvu'.indexOf(c[0]),hs:c[1],e:+(c.match(/[012]/g).slice(/[012]/.test(c[0])?1:0)[0]||0),x:c.slice(2).replace(/\d/g,'')}]}));
// 臉部特徵：v 尖下巴 o 圓臉 w 方下顎 s 單眼皮細長眼 b 大眼 k 濃眉 l 豐唇 d 酒窩 n 高鼻梁
const FACE={v:'薛侖娥,金地雄,Nakyoung,Minami,Zena,文秀雅,Karina,張員瑛,Lisa,留眞,有娜,瑟琪,鉉辰,V,泰民,泰容,THE 8,泳勳,元彬,Felix,車銀優,YooA,Xinyu,伯賢,星和,G-DRAGON,Key,TEN,Sakura,李娜炅,潤娥,Giselle,禮志,Irene,楷燦,肖俊,Arin,Jennie,悠太,Athena,賢在,Yoonchae',
o:'乾鎬,金采湲,Kaede,May,金采嬿,Sunny,Winter,寧寧,安兪眞,秋天,Rei,李瑞,Jisoo,Jennie,志效,多賢,Wendy,海嫄,蒔恩,太妍,IU,Jimin,彰彬,勝寬,D.O.,溫流,大聲,Mark,沅禧,雅賢,金采源,洪恩採,朴池原,效定,CHUU,I.N,禎元,Rosé,Hanni,金采炫,昇玟,Han,厲旭,神童,梁耀燮,鍾浩,銀河,叡源,Rora,韓昇延,惠仁,成淏,炤熙,Ryo,崔玹碩,MJ,元弼,頌樂,薇娟,娜璉',
w:'RM,Jin,Jungkook,S.COUPS,玟奎,世勳,KAI,珉豪,太陽,Jackson,Shownu,帝努,呂尚,成燦,傘,始源,尹斗俊,朴乾旭,朴宰範,Bang Chan,燦烈,姜丹尼爾,ZICO,李起光,秀彬,潤浩,珍榮,JAY B,Jay,金奎彬,上淵,Johnny,雲鶴,旼琦,Woochan,章昊,銀赫,晟鎮,度云',
s:'CHEN,RM,SUGA,Jimin,禮志,瑟琪,Hoshi,圓佑,泰民,KAI,小娟,Bang Chan,志晟,XIUMIN,太陽,大聲,SinB,Hanni,Woozi,I.N,孝淵,志薰,Haerin,傘,Jay,朴宰範,G-DRAGON,Young K,BIBI,玟星,梁耀燮,CL,銀赫,輝人,銀河,Dami,Yoshi,WOODZ,NI-KI,成淏',
b:'薛侖娥,乾鎬,金秀珉,Kaede,Ella,Nakyoung,Liv,Karina,張員瑛,IU,D.O.,Jisoo,有娜,燦烈,珉豪,Haerin,Winter,泰容,Jungkook,Lisa,子瑜,娜璉,Kazuha,V,Lia,瑟琪,慜柱,Rami,車銀優,然竣,Vernon,Joshua,渽民,悠太,太妍,Yeri,Manon,Lara,Sophia,善禹,Chanelle,Dara,Xinyu,Arin,Danielle,尹產賀,楷燦,太顯,杋圭,休寧凱,Tarzzan,Haruto',
k:'金地雄,宋旻浩,D.O.,珉豪,始源,玟奎,S.COUPS,V,Jin,子瑜,Vernon,燦烈,安兪眞,傘,成燦,石馬修,車銀優,尹斗俊,Jake,BamBam,KAI,Danielle,Lara,Jackson,Jungkook,成訓,賢在,休寧凱,朴乾旭,Leehan,元彬,珍榮,在玹,DK,Anton,雨琦',
l:'Jin,華莎,Jimin,許允眞,Jennie,鉉辰,KAI,D.O.,旼琦,Karina,宣美,Natty,Julie,有娜,Manon,渽民,Lara,CL,BIBI,Kazuha,泰民,伯賢,友榮,然竣,世勳',
d:'成玹,Kaede,RM,LAY,在玹,彰彬,志效,杋圭,秀彬,Irene,I.N,玟奎,成韓彬,海嫄,利特,朴池原,Hanni,溫流',
n:'金地雄,V,世勳,Jin,Sana,子瑜,Vernon,石馬修,休寧凱,Lisa,Danielle,玟奎,成訓,始源,鉉辰,車銀優,李瑞,Kazuha,有娜,Manon,Bahiyyih,全昭彌,Joshua,圓佑,THE 8,Johnny,Anton'};
const TRAIT={};for(const k in FACE)for(const n of FACE[k].split(','))TRAIT[n]=(TRAIT[n]||'')+k.toUpperCase();
// 依團體給固定服裝色，同名藝人每次長得一樣
const lookOf=r=>{const l=LOOKS[r.n];return{h:l.h,hs:l.hs,e:l.e,x:l.x+(TRAIT[r.n]||''),s:l.x.includes('t')?1:0,c:[...r.src].reduce((a,b)=>a+b.charCodeAt(0),0)%8,g:r.g}};
if(typeof module!='undefined')module.exports={LOOKS,lookOf};
