// 真實藝人名單。格式：藝名|團體|性別|國籍|聲樂 舞蹈 饒舌 視覺 綜藝（1 到 9 的主觀設定）|特質
// 特質可省略；數字只供遊戲使用，與本人及所屬公司無關
const ROSTER=`Karina|aespa|f|kr|68697|star
Winter|aespa|f|kr|88387|star
Giselle|aespa|f|jp|56876|lang
寧寧|aespa|f|cn|96377|sunny
張員瑛|IVE|f|kr|66499|star
安兪眞|IVE|f|kr|87589|sunny
秋天|IVE|f|kr|57876|hard
Rei|IVE|f|jp|56887|fan
Liz|IVE|f|kr|95276|
李瑞|IVE|f|kr|66387|fan
金采源|LE SSERAFIM|f|kr|87388|hard
Sakura|LE SSERAFIM|f|jp|56389|hard
許允眞|LE SSERAFIM|f|us|87687|compose
Kazuha|LE SSERAFIM|f|jp|59486|hard
洪恩採|LE SSERAFIM|f|kr|67388|sunny
Minji|NewJeans|f|kr|77597|star
Hanni|NewJeans|f|au|88588|lang
Danielle|NewJeans|f|au|87488|sunny
Haerin|NewJeans|f|kr|78395|star
Jennie|BLACKPINK|f|kr|78897|star
Jisoo|BLACKPINK|f|kr|75398|star
Rosé|BLACKPINK|f|au|97386|compose
Lisa|BLACKPINK|f|th|59898|star
娜璉|TWICE|f|kr|87388|sunny
定延|TWICE|f|kr|86377|
Momo|TWICE|f|jp|49587|hard
Sana|TWICE|f|jp|67389|sunny
志效|TWICE|f|kr|98377|hard
Mina|TWICE|f|jp|68286|
多賢|TWICE|f|kr|56789|sunny
彩瑛|TWICE|f|kr|56876|compose
子瑜|TWICE|f|tw|58395|star
禮志|ITZY|f|kr|79587|hard
Lia|ITZY|f|kr|85376|lang
留眞|ITZY|f|kr|68886|star
彩領|ITZY|f|kr|69377|hard
有娜|ITZY|f|kr|68697|fan
薇娟|i-dle|f|kr|95288|sunny
Minnie|i-dle|f|th|86386|compose
小娟|i-dle|f|kr|68968|compose
雨琦|i-dle|f|cn|87679|sunny
舒華|i-dle|f|tw|46398|rebel
Irene|Red Velvet|f|kr|58796|star
瑟琪|Red Velvet|f|kr|89387|hard
Wendy|Red Velvet|f|ca|96578|lang
Joy|Red Velvet|f|kr|76488|sunny
Yeri|Red Velvet|f|kr|66677|compose
海嫄|NMIXX|f|kr|97489|sunny
Lily|NMIXX|f|au|97476|lang
薛侖娥|NMIXX|f|kr|77396|star
BAE|NMIXX|f|kr|87387|
智佑|NMIXX|f|kr|68877|hard
圭珍|NMIXX|f|kr|79676|hard
雅賢|BABYMONSTER|f|kr|97887|star
Ruka|BABYMONSTER|f|jp|58976|hard
Asa|BABYMONSTER|f|jp|67976|compose
Pharita|BABYMONSTER|f|th|86295|star
Rami|BABYMONSTER|f|kr|96486|
玧我|ILLIT|f|kr|86377|sunny
慜柱|ILLIT|f|kr|86386|
Moka|ILLIT|f|jp|66387|fan
沅禧|ILLIT|f|kr|66389|sunny
Natty|KISS OF LIFE|f|th|79577|hard
Belle|KISS OF LIFE|f|us|97576|compose
Julie|KISS OF LIFE|f|us|68887|lang
Haneul|KISS OF LIFE|f|kr|77376|
蒔恩|STAYC|f|kr|96377|sunny
Isa|STAYC|f|kr|85377|
勢銀|STAYC|f|kr|76387|
潤|STAYC|f|kr|87488|sunny
Sumin|STAYC|f|kr|67777|hard
沈小婷|Kep1er|f|cn|59396|hard
金采炫|Kep1er|f|kr|96377|
金多娟|Kep1er|f|kr|69676|hard
太妍|少女時代|f|kr|97388|star
潤娥|少女時代|f|kr|58299|star
孝淵|少女時代|f|kr|59678|rebel
Yuri|少女時代|f|kr|68388|sunny
徐玄|少女時代|f|kr|86387|
Tiffany|少女時代|f|us|87388|lang
IU|獨立歌手|f|kr|95489|compose
請夏|獨立歌手|f|kr|89376|hard
宣美|獨立歌手|f|kr|78388|compose
頌樂|MAMAMOO|f|kr|97478|compose
輝人|MAMAMOO|f|kr|96477|
玟星|MAMAMOO|f|kr|77878|sunny
華莎|MAMAMOO|f|kr|88578|rebel
銀河|VIVIZ|f|kr|96278|sunny
SinB|VIVIZ|f|kr|69386|hard
嚴智|VIVIZ|f|kr|76377|
RM|BTS|m|kr|46968|compose
Jin|BTS|m|kr|85399|sunny
SUGA|BTS|m|kr|46967|compose
j-hope|BTS|m|kr|69879|sunny
Jimin|BTS|m|kr|89288|star
V|BTS|m|kr|87498|star
Jungkook|BTS|m|kr|99688|star
Bang Chan|Stray Kids|m|au|78778|compose
Lee Know|Stray Kids|m|kr|79387|hard
彰彬|Stray Kids|m|kr|67968|compose
鉉辰|Stray Kids|m|kr|59797|star
Han|Stray Kids|m|kr|87968|compose
Felix|Stray Kids|m|au|49798|star
昇玟|Stray Kids|m|kr|96378|
I.N|Stray Kids|m|kr|86377|fan
S.COUPS|SEVENTEEN|m|kr|57888|sunny
淨漢|SEVENTEEN|m|kr|76299|star
Joshua|SEVENTEEN|m|us|86387|lang
Jun|SEVENTEEN|m|cn|68387|star
Hoshi|SEVENTEEN|m|kr|69579|hard
圓佑|SEVENTEEN|m|kr|56887|
Woozi|SEVENTEEN|m|kr|97466|compose
THE 8|SEVENTEEN|m|cn|69486|hard
玟奎|SEVENTEEN|m|kr|57798|star
DK|SEVENTEEN|m|kr|97279|sunny
勝寬|SEVENTEEN|m|kr|96379|sunny
Vernon|SEVENTEEN|m|us|46887|rebel
Dino|SEVENTEEN|m|kr|69678|hard
伯賢|EXO|m|kr|98589|star
D.O.|EXO|m|kr|96378|star
燦烈|EXO|m|kr|66898|compose
KAI|EXO|m|kr|59598|star
世勳|EXO|m|kr|48696|star
SUHO|EXO|m|kr|85387|
CHEN|EXO|m|kr|95368|
XIUMIN|EXO|m|kr|87487|hard
LAY|EXO|m|cn|79587|compose
溫流|SHINee|m|kr|96279|sunny
Key|SHINee|m|kr|78789|rebel
珉豪|SHINee|m|kr|57798|hard
泰民|SHINee|m|kr|89386|star
G-DRAGON|BIGBANG|m|kr|58988|compose
太陽|BIGBANG|m|kr|98477|hard
大聲|BIGBANG|m|kr|96268|sunny
泰容|NCT|m|kr|58987|compose
道英|NCT|m|kr|96388|
在玹|NCT|m|kr|77698|star
Mark|NCT|m|ca|68977|compose
楷燦|NCT|m|kr|99379|sunny
渽民|NCT|m|kr|67798|star
帝努|NCT|m|kr|58787|hard
仁俊|NCT|m|cn|96276|
辰樂|NCT|m|cn|96378|sunny
志晟|NCT|m|kr|59686|hard
悠太|NCT|m|jp|68487|star
Johnny|NCT|m|us|57788|lang
廷祐|NCT|m|kr|77388|sunny
TEN|WayV|m|th|79686|star
錕|WayV|m|cn|96377|compose
肖俊|WayV|m|cn|96286|
揚揚|WayV|m|tw|57877|lang
Riku|NCT WISH|m|jp|57787|sunny
Yushi|NCT WISH|m|jp|78386|
Sion|NCT WISH|m|kr|86387|
秀彬|TXT|m|kr|77388|sunny
然竣|TXT|m|kr|79787|hard
杋圭|TXT|m|kr|76488|compose
太顯|TXT|m|kr|97376|compose
休寧凱|TXT|m|us|86377|sunny
Jay|ENHYPEN|m|us|67777|lang
Jake|ENHYPEN|m|au|76687|sunny
成訓|ENHYPEN|m|kr|67296|star
善禹|ENHYPEN|m|kr|77688|fan
禎元|ENHYPEN|m|kr|87388|hard
NI-KI|ENHYPEN|m|jp|49676|hard
弘中|ATEEZ|m|kr|67977|compose
星和|ATEEZ|m|kr|68497|star
潤浩|ATEEZ|m|kr|69477|sunny
呂尚|ATEEZ|m|kr|68395|star
傘|ATEEZ|m|kr|89388|hard
旼琦|ATEEZ|m|kr|48967|rebel
友榮|ATEEZ|m|kr|89388|sunny
鍾浩|ATEEZ|m|kr|96276|
章昊|ZEROBASEONE|m|cn|97387|star
成韓彬|ZEROBASEONE|m|kr|79488|star
石馬修|ZEROBASEONE|m|ca|68588|lang
金地雄|ZEROBASEONE|m|kr|66597|star
Ricky|ZEROBASEONE|m|cn|67596|star
金奎彬|ZEROBASEONE|m|kr|67788|sunny
朴乾旭|ZEROBASEONE|m|kr|68877|hard
金泰來|ZEROBASEONE|m|kr|96378|
Shotaro|RIIZE|m|jp|59677|hard
恩奭|RIIZE|m|kr|76396|
成燦|RIIZE|m|kr|57788|sunny
元彬|RIIZE|m|kr|78396|star
炤熙|RIIZE|m|kr|96378|
Anton|RIIZE|m|us|76385|compose
明宰鉉|BOYNEXTDOOR|m|kr|67878|compose
Taesan|BOYNEXTDOOR|m|kr|67876|compose
Leehan|BOYNEXTDOOR|m|kr|76396|star
Riwoo|BOYNEXTDOOR|m|kr|69376|hard
成淏|BOYNEXTDOOR|m|kr|96377|
雲鶴|BOYNEXTDOOR|m|kr|87679|sunny
BamBam|GOT7|m|th|57789|sunny
JAY B|GOT7|m|kr|88576|compose
珍榮|GOT7|m|kr|76397|star
有謙|GOT7|m|kr|79586|hard
Jackson|GOT7|m|hk|58889|sunny
榮宰|GOT7|m|kr|96378|sunny
基現|MONSTA X|m|kr|97277|
周憲|MONSTA X|m|kr|67978|compose
Shownu|MONSTA X|m|kr|79286|hard
申惟|TWS|m|kr|76596|star
道勳|TWS|m|kr|87387|
志薰|TWS|m|kr|79577|hard
韓振|TWS|m|cn|66388|sunny
宋河英|fromis_9|f|kr|96387|sunny
朴池原|fromis_9|f|kr|96278|sunny
李彩煐|fromis_9|f|kr|69489|hard
李娜炅|fromis_9|f|kr|67498|star
白知憲|fromis_9|f|kr|77388|fan
Keena|FIFTY FIFTY|f|kr|66967|compose
Chanelle|FIFTY FIFTY|f|us|87477|lang
叡源|FIFTY FIFTY|f|kr|86387|star
Hana|FIFTY FIFTY|f|kr|86467|compose
Athena|FIFTY FIFTY|f|kr|77488|star
惠仁|NewJeans|f|kr|76488|star
Iroha|ILLIT|f|jp|59376|hard
Rora|BABYMONSTER|f|kr|85385|star
Chiquita|BABYMONSTER|f|th|88577|fan
J|STAYC|f|kr|67777|sunny
崔有眞|Kep1er|f|kr|68387|hard
Hikaru|Kep1er|f|jp|69867|hard
Bahiyyih|Kep1er|f|us|76388|sunny
徐永恩|Kep1er|f|kr|68667|sunny
秀英|少女時代|f|kr|68489|sunny
Sunny|少女時代|f|kr|86379|sunny
Carmen|Hearts2Hearts|f|id|95276|
Jiwoo|Hearts2Hearts|f|kr|68387|hard
Stella|Hearts2Hearts|f|ca|86377|lang
Yuha|Hearts2Hearts|f|kr|87377|
Juun|Hearts2Hearts|f|kr|69477|hard
A-na|Hearts2Hearts|f|kr|76487|lang
Ian|Hearts2Hearts|f|kr|76396|star
Ye-on|Hearts2Hearts|f|kr|87377|fan
Sooin|MEOVV|f|kr|87577|hard
Gawon|MEOVV|f|kr|67887|star
Anna|MEOVV|f|jp|68486|star
Narin|MEOVV|f|kr|86377|sunny
Ella|MEOVV|f|us|76497|star
Mai|izna|f|jp|78387|sunny
房智玟|izna|f|kr|87387|hard
Koko|izna|f|jp|69476|hard
柳莎朗|izna|f|kr|76388|star
崔庭銀|izna|f|kr|77777|
鄭勢譬|izna|f|kr|68676|hard
Yooyeon|tripleS|f|kr|76487|star
Nakyoung|tripleS|f|kr|68488|star
Xinyu|tripleS|f|cn|68496|star
Kotone|tripleS|f|jp|67488|fan
Nien|tripleS|f|tw|68477|sunny
Mayu|tripleS|f|jp|68376|hard
朴昭玹|tripleS|f|kr|77576|compose
尹舒姸|tripleS|f|kr|76477|hard
鄭慧潾|tripleS|f|kr|69577|hard
李知禹|tripleS|f|kr|96487|star
金采嬿|tripleS|f|kr|87378|sunny
金秀珉|tripleS|f|kr|76378|sunny
孔裕彬|tripleS|f|kr|68377|fan
Kaede|tripleS|f|jp|79378|hard
徐多賢|tripleS|f|kr|96377|
郭姸知|tripleS|f|kr|77477|hard
Lynn|tripleS|f|jp|69377|hard
HaYeon|tripleS|f|kr|78477|hard
朴示溫|tripleS|f|kr|97377|
金采湲|tripleS|f|kr|78377|sunny
Sullin|tripleS|f|th|77377|sunny
JiYeon|tripleS|f|kr|76387|
周彬|tripleS|f|kr|67388|fan
SeoAh|tripleS|f|kr|77377|
Sophia|KATSEYE|f|ph|96278|lang
Manon|KATSEYE|f|ch|76397|star
Daniela|KATSEYE|f|us|79387|hard
Lara|KATSEYE|f|us|87687|compose
Megan|KATSEYE|f|us|78678|hard
Yoonchae|KATSEYE|f|kr|78387|star
Annie|ALLDAY PROJECT|f|us|77787|compose
Tarzzan|ALLDAY PROJECT|m|kr|49886|hard
Bailey|ALLDAY PROJECT|f|us|59577|hard
Woochan|ALLDAY PROJECT|m|kr|57977|hard
Youngseo|ALLDAY PROJECT|f|kr|86387|
CL|2NE1|f|kr|78978|star
Dara|2NE1|f|kr|65589|sunny
朴春|2NE1|f|kr|95267|
Minzy|2NE1|f|kr|79666|hard
韓昇延|KARA|f|kr|86378|sunny
朴奎利|KARA|f|kr|75278|
Nicole|KARA|f|us|68677|lang
姜知英|KARA|f|kr|67387|sunny
許齡支|KARA|f|kr|76379|sunny
鄭恩地|Apink|f|kr|95268|sunny
朴初瓏|Apink|f|kr|66377|
尹普美|Apink|f|kr|78379|sunny
金南珠|Apink|f|kr|87377|
吳夏榮|Apink|f|kr|66387|star
效定|OH MY GIRL|f|kr|95278|sunny
Mimi|OH MY GIRL|f|kr|57869|sunny
YooA|OH MY GIRL|f|kr|79386|star
勝熙|OH MY GIRL|f|kr|96279|sunny
洧彬|OH MY GIRL|f|kr|66477|
Arin|OH MY GIRL|f|kr|66397|star
JiU|Dreamcatcher|f|kr|87387|sunny
SuA|Dreamcatcher|f|kr|69578|hard
Siyeon|Dreamcatcher|f|kr|97377|
Handong|Dreamcatcher|f|cn|76386|
Yoohyeon|Dreamcatcher|f|kr|86387|
Dami|Dreamcatcher|f|kr|67967|compose
佳泫|Dreamcatcher|f|kr|67587|fan
HeeJin|ARTMS|f|kr|87486|star
HaSeul|ARTMS|f|kr|86377|
Kim Lip|ARTMS|f|kr|88386|star
JinSoul|ARTMS|f|kr|76686|
Choerry|ARTMS|f|kr|78377|sunny
CHUU|獨立歌手|f|kr|96289|sunny
全昭彌|獨立歌手|f|ca|77688|lang
BIBI|獨立歌手|f|kr|86778|compose
Chodan|QWER|f|kr|66378|hard
Magenta|QWER|f|kr|65378|sunny
Hina|QWER|f|kr|66388|fan
始燕|QWER|f|kr|95277|
Tsuki|Billlie|f|jp|69488|star
文秀雅|Billlie|f|kr|77977|star
金秀炫|Billlie|f|kr|97388|star
Haram|Billlie|f|kr|96377|sunny
Sheon|Billlie|f|kr|79677|hard
金始玧|Billlie|f|kr|67877|compose
Haruna|Billlie|f|jp|76378|fan
Woni|RESCENE|f|kr|87388|sunny
Liv|RESCENE|f|kr|96377|
Minami|RESCENE|f|jp|98487|hard
May|RESCENE|f|kr|87387|fan
Zena|RESCENE|f|kr|79496|star
利特|SUPER JUNIOR|m|kr|67379|sunny
希澈|SUPER JUNIOR|m|kr|75489|rebel
藝聲|SUPER JUNIOR|m|kr|96277|
神童|SUPER JUNIOR|m|kr|67669|sunny
銀赫|SUPER JUNIOR|m|kr|69879|hard
始源|SUPER JUNIOR|m|kr|66398|star
東海|SUPER JUNIOR|m|kr|78487|compose
厲旭|SUPER JUNIOR|m|kr|95267|
圭賢|SUPER JUNIOR|m|kr|96379|
尹斗俊|HIGHLIGHT|m|kr|66788|star
梁耀燮|HIGHLIGHT|m|kr|96378|sunny
李起光|HIGHLIGHT|m|kr|79578|hard
孫東雲|HIGHLIGHT|m|kr|85377|
羲承|ENHYPEN|m|kr|98587|star
韓維辰|ZEROBASEONE|m|kr|67487|fan
玟赫|MONSTA X|m|kr|76479|sunny
亨願|MONSTA X|m|kr|67396|compose
I.M|MONSTA X|m|kr|56976|compose
英宰|TWS|m|kr|86387|sunny
炅潣|TWS|m|kr|68477|fan
栽禧|NCT WISH|m|kr|96377|sunny
Ryo|NCT WISH|m|jp|67378|fan
Sakuya|NCT WISH|m|jp|67677|fan
董思成|WayV|m|cn|59387|star
黃冠亨|WayV|m|hk|57888|sunny
Martin|CORTIS|m|ca|77877|compose
James|CORTIS|m|tw|69676|hard
主訓|CORTIS|m|kr|67587|star
成玹|CORTIS|m|kr|78788|compose
乾鎬|CORTIS|m|kr|78687|sunny
Mark Tuan|GOT7|m|us|58786|star
崔玹碩|TREASURE|m|kr|58967|compose
朴志焄|TREASURE|m|kr|88478|sunny
Yoshi|TREASURE|m|jp|57976|compose
金俊奎|TREASURE|m|kr|86387|star
尹材赫|TREASURE|m|kr|76387|sunny
Asahi|TREASURE|m|jp|76386|compose
金道榮|TREASURE|m|kr|79386|hard
Haruto|TREASURE|m|jp|57987|star
朴炡禹|TREASURE|m|kr|97376|
蘇庭煥|TREASURE|m|kr|69477|fan
上淵|THE BOYZ|m|kr|86377|
Jacob|THE BOYZ|m|ca|86476|lang
泳勳|THE BOYZ|m|kr|66396|star
賢在|THE BOYZ|m|kr|77388|star
柱延|THE BOYZ|m|kr|69486|star
Kevin|THE BOYZ|m|ca|86478|lang
New|THE BOYZ|m|kr|95277|
Q|THE BOYZ|m|kr|69476|hard
善旴|THE BOYZ|m|kr|57977|compose
Eric|THE BOYZ|m|us|58878|sunny
晟鎮|DAY6|m|kr|95267|
Young K|DAY6|m|kr|94878|compose
元弼|DAY6|m|kr|94377|sunny
度云|DAY6|m|kr|65377|sunny
車銀優|ASTRO|m|kr|67398|star
MJ|ASTRO|m|kr|95268|sunny
JinJin|ASTRO|m|kr|68867|compose
尹產賀|ASTRO|m|kr|86387|fan
姜昇潤|WINNER|m|kr|95477|compose
李昇勳|WINNER|m|kr|58868|sunny
宋旻浩|WINNER|m|kr|67968|compose
金秦禹|WINNER|m|kr|76396|star
ZICO|獨立歌手|m|kr|57978|compose
姜丹尼爾|獨立歌手|m|kr|69588|star
WOODZ|獨立歌手|m|kr|97776|compose
朴宰範|獨立歌手|m|us|88877|compose`.split('\n').map(l=>{const[n,src,g,nat,p,tr]=l.split('|');return{n,src,g,nat,p:[...p].map(Number),tr}});
// Danielle 依使用者決定保留，不列入
// 已離團的成員：不再出現在招募和星探名單，資料保留給已經簽下他們的舊存檔
const LEFT='羲承,Mark,董思成,New,章昊,Ricky,金奎彬,韓維辰,徐永恩'.split(',');
for(const r of ROSTER)r.left=LEFT.includes(r.n);
// 舊譯名對照正名，供舊存檔轉換
const RENAMED={'Juhoon':'主訓','安兪真':'安兪眞','智羽':'智佑','阿賢':'雅賢','玧娥':'玧我','玟周':'慜柱','元希':'沅禧','施垠':'蒔恩','世恩':'勢銀','尹':'潤','珉奎':'玟奎','在玄':'明宰鉉','太山':'Taesan','信幽':'申惟','暎宰':'英宰','白智憲':'白知憲','藝媛':'叡源','荷娜':'Hana','崔有珍':'崔有眞','方智旻':'房智玟','柳思朗':'柳莎朗','崔正恩':'崔庭銀','鄭賽比':'鄭勢譬','朴昭炫':'朴昭玹','許榮智':'許齡支','孝定':'效定','裕彬':'洧彬','時娟':'始燕','基賢':'基現','亨源':'亨願','禧承':'羲承','惟真':'韓維辰','在熙':'栽禧','尚延':'上淵','英勳':'泳勳','周延':'柱延','度雲':'度云','鎮鎮':'JinJin'};
if(typeof module!='undefined')module.exports=Object.assign(ROSTER,{RENAMED});
