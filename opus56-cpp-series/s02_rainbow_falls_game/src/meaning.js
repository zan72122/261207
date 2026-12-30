// meaning.js — the meaning map: everything that can be touched, what it means, what it does, what it wakes, what it stores.
// MEANING_MAP.md is generated from this table and the automated play test fails if any id never fires.
export const MEANING=[
 {id:'water',ja:'水面',mean:'「おはよう」を伝える波紋',tap:'波紋が広がり、プリンセスがそこへ歩く',wakes:'波紋が当たった睡蓮・虹の仲間',stores:'—',stage:'1〜'},
 {id:'ground',ja:'苔と石の足場',mean:'行ける場所',tap:'足もとが光って、プリンセスがそこへ歩く',wakes:'歩いた先のつぼみがゆれる',stores:'—',stage:'1〜'},
 {id:'lily',ja:'小さな睡蓮',mean:'波紋を次へ渡す中つぎ',tap:'開いて新しい波紋を出す（開いた後は波紋をもう一度出す）',wakes:'近くの睡蓮（連鎖）→ 大きな睡蓮',stores:'しずく・ドレスの花',stage:'1〜'},
 {id:'bigLily',ja:'大きな睡蓮',mean:'魚の寝床。まわりが咲くと目をさます',tap:'まだなら、残っているつぼみへ光の粒を送って教える。開いた後は花びらが深呼吸する',wakes:'眠っている魚',stores:'しずく',stage:'1'},
 {id:'fish',ja:'目をさました魚',mean:'滝の色のもと',tap:'プリンセスが歩みより、両手ですくう（静止画の構え）',wakes:'—',stores:'—',stage:'1〜3'},
 {id:'hands',ja:'手の中の魚',mean:'はなす瞬間',tap:'タップか上へのドラッグで、魚が滝へ跳ぶ',wakes:'滝の色・ティアラの宝石・曲の声',stores:'もどった色',stage:'1〜3'},
 {id:'falls',ja:'虹の滝',mean:'もどった色の記録',tap:'さわった所から光の輪が広がり、その色の音が鳴る',wakes:'滝にいる仲間の魚が跳ねる',stores:'しずく',stage:'1〜'},
 {id:'rainCloud',ja:'雨の雲',mean:'水を運ぶもの',tap:'タップでくすぐると小雨。ドラッグで運び、かわいた庭の上で雨を降らせる',wakes:'かわいた庭のつぼみ（波のように咲く）',stores:'庭の潤い',stage:'2'},
 {id:'puff',ja:'水に浮かぶ雲',mean:'ふわふわの寝床（トランポリン）',tap:'プリンセスが乗って弾む。弾むほど高くなる',wakes:'となりの雲も弾む（連鎖）',stores:'しずく',stage:'2〜'},
 {id:'bud',ja:'足場の花のつぼみ',mean:'光を待つ花',tap:'咲いて、となりのつぼみを起こす（咲いた後はゆれて花びらを出す）',wakes:'となりのつぼみ（連鎖）',stores:'しずく・ドレスの花・ちょう',stage:'1〜'},
 {id:'column',ja:'歌う石柱（階段）',mean:'上への道',tap:'3〜4 本が音とともにせり上がる。上がった石は歩いて登れる',wakes:'先に上がった石が順にもう一度歌う（曲が長くなる）',stores:'上がった段',stage:'3'},
 {id:'cliff',ja:'岩の柱',mean:'石琴',tap:'一本ずつ高さのちがう音が鳴り、光る',wakes:'となりの柱へ光が渡る',stores:'—',stage:'1〜'},
 {id:'vine',ja:'花のつた',mean:'岩のカーテン',tap:'ゆれて、上から順に花が咲く',wakes:'つたの花（上から下へ）',stores:'しずく・ドレスの花',stage:'1〜'},
 {id:'butterfly',ja:'光のちょう',mean:'道案内。次にさわるとよい物の上で待つ',tap:'くるりと回って次の行き先まで光の道を引き、魚や石柱の所へはプリンセスを連れて行く',wakes:'次の目あてが光る',stores:'—',stage:'1〜'},
 {id:'princess',ja:'プリンセス',mean:'わたし。咲かせた花を身につける',tap:'くるりと回り、花びらの風を起こす。ドレスの花が多いほど遠くまで届く',wakes:'風が届いた範囲のつぼみ・睡蓮・雲',stores:'—',stage:'1〜'},
 {id:'goblet',ja:'水晶の杯',mean:'集めたしずくの器',tap:'満ちていれば虹の雨を降らせる（使うたびに杯が大きくなる）。途中なら澄んだ音と中身のゆれ',wakes:'まわりのつぼみ・睡蓮・眠る石柱',stores:'しずく',stage:'1〜'},
 {id:'tiara',ja:'ティアラ',mean:'もどった色の記録',tap:'もどった宝石が順に歌い、その色の仲間が跳ねる',wakes:'仲間の魚',stores:'もどった色',stage:'1〜'},
 {id:'friend',ja:'仲間になった魚',mean:'滝をのぼって帰ってきた友だち',tap:'水の王冠を立てて跳ねる',wakes:'ほかの仲間も続けて跳ねる',stores:'しずく',stage:'1〜'},
 {id:'bow',ja:'二重の虹',mean:'空の橋',tap:'雲のエレベーターで上がり、虹をすべり降りる',wakes:'着水の大波紋がすべての睡蓮を起こす',stores:'—',stage:'4'},
 {id:'sky',ja:'空',mean:'風',tap:'やさしい風が吹き、草・花・雲・花びらがなびく',wakes:'—',stores:'—',stage:'1〜'},
 {id:'dawnLily',ja:'朝の睡蓮（真珠色）',mean:'もう一度、朝を始める',tap:'開いた後にもう一度さわると、世界が夜明けにもどる',wakes:'新しい朝（つぼみの並びが変わる）',stores:'—',stage:'4'},
];
export const FIRED={};export const fire=id=>{FIRED[id]=(FIRED[id]||0)+1;};
