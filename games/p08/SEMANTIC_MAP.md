# 意味マップ（人が読む表）

正本は `semantic_map.json`。この表は `node tools/check_map.mjs --md` で作る。手で直さない。

画面にある物は、すべて世界観（`WORLDVIEW.md`）の5つの決まりのどれかから来ている。

| 決まり | 内容 | 要素 |
|---|---|---|
| 1 | 月の光は、水にふれると「しずく」になる | 52 |
| 2 | 町の灯りは、しずくで灯る。灯りは綱を伝って隣へ移る | 50 |
| 3 | 灯りがつくと、人は戸を開ける | 56 |
| 4 | 船は、灯りを見て帰ってくる | 33 |
| 5 | この港では、何もなくならず、誰も傷つかない | 25 |

## 件数

`tools/check_map.mjs` が本番ページを開き、動いている実装の数と1件ずつ突き合わせる。

| 種類 | 件数 | 照合の名 |
|---|---|---|
| 段階 | 4 | `stages` |
| 手順 | 21 | `steps` |
| 場所 | 3 | `places` |
| 家と印 | 9 | `houses` |
| 住人 | 10 | `residents` |
| 届けもの | 7 | `parcels` |
| お礼 | 7 | `gifts` |
| 溜まるもの | 4 | `stocks` |
| 連鎖 | 6 | `chains` |
| 灯りの群れ | 19 | `groups` |
| 船 | 8 | `boats` |
| つないだ小舟 | 3 | `moored` |
| 渡し舟 | 1 | `ferry` |
| 渡し舟の岸 | 2 | `ferryDocks` |
| 戸 | 9 | `doors` |
| はね橋 | 1 | `bridges` |
| 時計の文字盤 | 2 | `clockFaces` |
| 鐘 | 1 | `bells` |
| 灯台のレンズ | 1 | `lenses` |
| 泉 | 1 | `fountains` |
| ねこ | 3 | `cats` |
| かもめ | 6 | `gulls` |
| タップ対象 | 83 | `things` |
| 戸口と看板 | 18 | `houseTargets` |
| しずくの列 | 147 | `drops` |
| 航跡のしずく | 40 | `wakeDrops` |
| 灯籠舟 | 40 | `toroMax` |
| 綱と柱と戸口の灯り | 185 | `flames` |
| 窓 | 471 | `windows` |

## 段階（4）

| id | 名 | 決まり | 遊びの役目 | 件数 | 実装 |
|---|---|---|---|---|---|
| stage1 | 西の波止場 | 2・3 | しずくを拾い、戸口を灯し、届けものを始める | 1 | src/story.js STAGES / src/game.js goStage |
| stage2 | 広場と坂の上 | 2・3 | 綱の灯り・石段・時計と、町が広がる | 1 | src/story.js STAGES / src/game.js goStage |
| stage3 | 灯台の島 | 1・4 | 渡し舟で渡り、灯台で船をまとめて呼ぶ | 1 | src/story.js STAGES / src/game.js goStage |
| stage4 | 月夜の舟まつり | 1・5 | 終わりのない自由時間。灯籠舟を流す | 1 | src/story.js STAGES / src/game.js goStage |

## 手順（21）

| id | 名 | 決まり | 遊びの役目 | 件数 | 実装 |
|---|---|---|---|---|---|
| gather | しずくを拾いながら岸へ | 1 | 段階1・順1 | 1 | src/story.js STEPS / src/game.js advance・fx |
| light_fisher | 漁師のおじいさんの戸口を灯す | 2 | 段階1・順2 | 1 | src/story.js STEPS / src/game.js advance・fx |
| receive_P1 | 漁師のおじいさんから魚のかごを預かる | 3 | 段階1・順3 | 1 | src/story.js STEPS / src/game.js advance・fx |
| deliver_P1 | 魚のかごを網つくろいのおばあさんへ届ける | 3・4 | 段階1・順3。起きること：boat(0)、cats | 1 | src/story.js STEPS / src/game.js advance・fx |
| receive_P2 | 網つくろいのおばあさんから毛糸のえりまきを預かる | 3 | 段階1・順4 | 1 | src/story.js STEPS / src/game.js advance・fx |
| deliver_P2 | 毛糸のえりまきを橋守へ届ける | 3・4 | 段階1・順4。起きること：bridge、boat(1) | 1 | src/story.js STEPS / src/game.js advance・fx |
| light_baker | パン屋の戸口を灯す | 2 | 段階2・順5 | 1 | src/story.js STEPS / src/game.js advance・fx |
| receive_P3 | パン屋から焼きたてのパンを預かる | 3 | 段階2・順5 | 1 | src/story.js STEPS / src/game.js advance・fx |
| deliver_P3 | 焼きたてのパンを坂の上の子へ届ける | 3・4 | 段階2・順5。起きること：group(upper)、boat(2) | 1 | src/story.js STEPS / src/game.js advance・fx |
| receive_P4 | 坂の上の子からひろった歯車を預かる | 3 | 段階2・順6 | 1 | src/story.js STEPS / src/game.js advance・fx |
| deliver_P4 | ひろった歯車を時計守へ届ける | 3・4 | 段階2・順6。起きること：clock、bell、group(town1)、group(eastq) | 1 | src/story.js STEPS / src/game.js advance・fx |
| light_flower | 花屋の戸口を灯す | 2 | 段階2・順7 | 1 | src/story.js STEPS / src/game.js advance・fx |
| receive_P5 | 花屋から花かごを預かる | 3 | 段階2・順7 | 1 | src/story.js STEPS / src/game.js advance・fx |
| deliver_P5 | 花かごを渡し守へ届ける | 3・4 | 段階2・順7。起きること：group(eastp)、ferryLamp | 1 | src/story.js STEPS / src/game.js advance・fx |
| receive_P6 | 時計守から灯台のレンズを預かる | 3 | 段階2・順7 | 1 | src/story.js STEPS / src/game.js advance・fx |
| sail_island | 渡し舟で島へ | 1・4 | 段階3・順8。起きること：group(island) | 1 | src/story.js STEPS / src/game.js advance・fx |
| deliver_P6 | 灯台のレンズを灯台守へ届ける | 3・4 | 段階3・順9。起きること：lens、fleet(3,4,5,6,7)、group(town2) | 1 | src/story.js STEPS / src/game.js advance・fx |
| sail_town | 渡し舟で町へ | 1・4 | 段階3・順10 | 1 | src/story.js STEPS / src/game.js advance・fx |
| receive_P7 | 船乗り（子の父）からおみやげの大きな貝を預かる | 3 | 段階3・順10 | 1 | src/story.js STEPS / src/game.js advance・fx |
| deliver_P7 | おみやげの大きな貝を坂の上の子へ届ける | 3・4 | 段階3・順10。起きること：reunion、waveAll | 1 | src/story.js STEPS / src/game.js advance・fx |
| free | 自由に歩く・灯籠舟を流す | 1・5 | 段階4・順11 | 1 | src/story.js STEPS / src/game.js advance・fx |

## 場所（3）

| id | 名 | 決まり | 遊びの役目 | 件数 | 実装 |
|---|---|---|---|---|---|
| west | 西の波止場 | 1・2 | 歩いて回る場所 | 1 | src/story.js PLACES / tools/gen_world.py |
| plaza | 広場と坂の上 | 1・2 | 歩いて回る場所 | 1 | src/story.js PLACES / tools/gen_world.py |
| island | 灯台の島 | 1・2 | 歩いて回る場所 | 1 | src/story.js PLACES / tools/gen_world.py |

## 家と印（9）

| id | 名 | 決まり | 遊びの役目 | 件数 | 実装 |
|---|---|---|---|---|---|
| fisher | 漁師のおじいさんの家（印＝魚） | 2・3 | しずく3つで戸口が灯る。綱 westq・westp へ伝う | 1 | src/story.js HOUSES / src/game.js pour |
| granny | 網つくろいのおばあさんの家（印＝毛糸玉） | 2・3 | しずく3つで戸口が灯る | 1 | src/story.js HOUSES / src/game.js pour |
| bridge | 橋守の家（印＝橋） | 2・3 | しずく3つで戸口が灯る | 1 | src/story.js HOUSES / src/game.js pour |
| baker | パン屋の家（印＝パン） | 2・3 | しずく3つで戸口が灯る。綱 plaza へ伝う | 1 | src/story.js HOUSES / src/game.js pour |
| child | 坂の上の子の家（印＝舟） | 2・3 | しずく3つで戸口が灯る | 1 | src/story.js HOUSES / src/game.js pour |
| clock | 時計守の家（印＝時計） | 2・3 | しずく3つで戸口が灯る | 1 | src/story.js HOUSES / src/game.js pour |
| flower | 花屋の家（印＝花） | 2・3 | しずく3つで戸口が灯る | 1 | src/story.js HOUSES / src/game.js pour |
| ferry | 渡し守の家（印＝櫂） | 2・3 | しずく3つで戸口が灯る | 1 | src/story.js HOUSES / src/game.js pour |
| light | 灯台守の家（印＝灯台） | 2・3 | しずく3つで戸口が灯る | 1 | src/story.js HOUSES / src/game.js pour |

## 住人（10）

| id | 名 | 決まり | 遊びの役目 | 件数 | 実装 |
|---|---|---|---|---|---|
| fisher | 漁師のおじいさん | 3 | 灯ると戸を開けて出てくる | 1 | src/story.js RESIDENTS / src/game.js comeOut・residents |
| granny | 網つくろいのおばあさん | 3 | 灯ると戸を開けて出てくる | 1 | src/story.js RESIDENTS / src/game.js comeOut・residents |
| bridge | 橋守 | 3 | 灯ると戸を開けて出てくる | 1 | src/story.js RESIDENTS / src/game.js comeOut・residents |
| baker | パン屋 | 3 | 灯ると戸を開けて出てくる | 1 | src/story.js RESIDENTS / src/game.js comeOut・residents |
| child | 坂の上の子 | 3 | 灯ると戸を開けて出てくる | 1 | src/story.js RESIDENTS / src/game.js comeOut・residents |
| clock | 時計守 | 3 | 灯ると戸を開けて出てくる | 1 | src/story.js RESIDENTS / src/game.js comeOut・residents |
| flower | 花屋 | 3 | 灯ると戸を開けて出てくる | 1 | src/story.js RESIDENTS / src/game.js comeOut・residents |
| ferry | 渡し守 | 3 | 灯ると戸を開けて出てくる | 1 | src/story.js RESIDENTS / src/game.js comeOut・residents |
| light | 灯台守 | 3 | 灯ると戸を開けて出てくる | 1 | src/story.js RESIDENTS / src/game.js comeOut・residents |
| sailor | 船乗り（子の父） | 4 | 船8で帰り、姫と坂を上って子に会う | 1 | src/story.js RESIDENTS / src/game.js comeOut・residents |

## 届けもの（7）

| id | 名 | 決まり | 遊びの役目 | 件数 | 実装 |
|---|---|---|---|---|---|
| P1 | 魚のかご | 3 | 漁師のおじいさん → 網つくろいのおばあさん | 1 | src/story.js PARCELS / src/game.js receive・deliver / src/items.js parcel |
| P2 | 毛糸のえりまき | 3 | 網つくろいのおばあさん → 橋守 | 1 | src/story.js PARCELS / src/game.js receive・deliver / src/items.js parcel |
| P3 | 焼きたてのパン | 3 | パン屋 → 坂の上の子 | 1 | src/story.js PARCELS / src/game.js receive・deliver / src/items.js parcel |
| P4 | ひろった歯車 | 3 | 坂の上の子 → 時計守 | 1 | src/story.js PARCELS / src/game.js receive・deliver / src/items.js parcel |
| P5 | 花かご | 3 | 花屋 → 渡し守 | 1 | src/story.js PARCELS / src/game.js receive・deliver / src/items.js parcel |
| P6 | 灯台のレンズ | 3 | 時計守 → 灯台守 | 1 | src/story.js PARCELS / src/game.js receive・deliver / src/items.js parcel |
| P7 | おみやげの大きな貝 | 3 | 船乗り（子の父） → 坂の上の子 | 1 | src/story.js PARCELS / src/game.js receive・deliver / src/items.js parcel |

## お礼（7）

| id | 名 | 決まり | 遊びの役目 | 件数 | 実装 |
|---|---|---|---|---|---|
| G1 | 珊瑚のかみかざり | 3・5 | 網つくろいのおばあさんから（魚のかごのお礼）。姫が身につける | 1 | src/story.js GIFTS / src/game.js ornaments |
| G2 | 組みひもの帯 | 3・5 | 橋守から（毛糸のえりまきのお礼）。姫が身につける | 1 | src/story.js GIFTS / src/game.js ornaments |
| G3 | 貝のブローチ | 3・5 | 坂の上の子から（焼きたてのパンのお礼）。姫が身につける | 1 | src/story.js GIFTS / src/game.js ornaments |
| G4 | 銀の鈴の腕輪 | 3・5 | 時計守から（ひろった歯車のお礼）。姫が身につける | 1 | src/story.js GIFTS / src/game.js ornaments |
| G5 | 花かんむり | 3・5 | 渡し守から（花かごのお礼）。姫が身につける | 1 | src/story.js GIFTS / src/game.js ornaments |
| G6 | 真珠の首かざり | 3・5 | 灯台守から（灯台のレンズのお礼）。姫が身につける | 1 | src/story.js GIFTS / src/game.js ornaments |
| G7 | 星の貝のマント留め | 3・5 | 坂の上の子から（おみやげの大きな貝のお礼）。姫が身につける | 1 | src/story.js GIFTS / src/game.js ornaments |

## 溜まるもの（4）

| id | 名 | 決まり | 遊びの役目 | 件数 | 実装 |
|---|---|---|---|---|---|
| drops | 月のしずく | 1・2 | 注ぐと減り、また集まる（上限 30） | 1 | src/story.js STOCKS / src/game.js gain |
| lights | 町の灯り | 2・5 | 消えない。曲の声部と水面の光が増える（上限 569） | 1 | src/story.js STOCKS / src/game.js countLights |
| boats | 帰ってきた船 | 4 | 岸に並び、航跡からしずくが生まれる（上限 8） | 1 | src/story.js STOCKS / src/game.js boat |
| gifts | お礼の飾り | 3・5 | 姫の姿に残る（上限 7） | 1 | src/story.js STOCKS / src/game.js ornaments |

## 連鎖（6）

| id | 名 | 決まり | 遊びの役目 | 件数 | 実装 |
|---|---|---|---|---|---|
| rope | 綱の灯りが順に灯る | 2 | ひとつの行いが、ひとりでに続いていく | 1 | src/game.js light・chime |
| window | 窓が順に灯る | 2・3 | ひとつの行いが、ひとりでに続いていく | 1 | src/game.js light・chime |
| deliver | 届けものが次の届けものを呼ぶ | 3 | ひとつの行いが、ひとりでに続いていく | 1 | src/game.js deliver・advance |
| fleet | 船が船を呼ぶ | 4 | ひとつの行いが、ひとりでに続いていく | 1 | src/game.js fleet |
| drops | しずくが隣のしずくを呼ぶ | 1 | ひとつの行いが、ひとりでに続いていく | 1 | src/game.js collect |
| toro | 灯籠から灯籠へ灯りが移る | 1・2 | ひとつの行いが、ひとりでに続いていく | 1 | src/game.js toro |

## 灯りの群れ（19）

| id | 名 | 決まり | 遊びの役目 | 灯り | 窓 | 実装 |
|---|---|---|---|---|---|---|
| bg | 丘と岬の家（最初から灯る） | 2 | 窓が順に灯る | 0 | 87 | src/shared.js G / src/story.js GROUPS / src/world.js ignite |
| fisher | 漁師のおじいさんの家 | 2 | 窓が順に灯る | 1 | 14 | src/shared.js G / src/story.js GROUPS / src/world.js ignite |
| granny | 網つくろいのおばあさんの家 | 2 | 窓が順に灯る | 1 | 13 | src/shared.js G / src/story.js GROUPS / src/world.js ignite |
| bridge | 橋守の家 | 2 | 窓が順に灯る | 1 | 18 | src/shared.js G / src/story.js GROUPS / src/world.js ignite |
| baker | パン屋の家 | 2 | 窓が順に灯る | 1 | 22 | src/shared.js G / src/story.js GROUPS / src/world.js ignite |
| child | 坂の上の子の家 | 2 | 窓が順に灯る | 1 | 11 | src/shared.js G / src/story.js GROUPS / src/world.js ignite |
| clock | 時計守の家 | 2 | 窓が順に灯る | 1 | 12 | src/shared.js G / src/story.js GROUPS / src/world.js ignite |
| flower | 花屋の家 | 2 | 窓が順に灯る | 1 | 13 | src/shared.js G / src/story.js GROUPS / src/world.js ignite |
| ferry | 渡し守の家 | 2 | 窓が順に灯る | 1 | 1 | src/shared.js G / src/story.js GROUPS / src/world.js ignite |
| light | 灯台守の家 | 2 | 窓が順に灯る | 2 | 8 | src/shared.js G / src/story.js GROUPS / src/world.js ignite |
| westq | 西の波止場の綱 | 2 | 綱を伝って端から灯る | 31 | 0 | src/shared.js G / src/story.js GROUPS / src/world.js ignite |
| westp | 西桟橋 | 2 | 綱を伝って端から灯る | 4 | 0 | src/shared.js G / src/story.js GROUPS / src/world.js ignite |
| plaza | 広場の綱 | 2 | 綱を伝って端から灯る | 56 | 0 | src/shared.js G / src/story.js GROUPS / src/world.js ignite |
| upper | 坂の上の綱 | 2 | 綱を伝って端から灯る | 41 | 0 | src/shared.js G / src/story.js GROUPS / src/world.js ignite |
| eastq | 東の岸壁の綱 | 2 | 綱を伝って端から灯る | 31 | 0 | src/shared.js G / src/story.js GROUPS / src/world.js ignite |
| eastp | 東桟橋 | 2 | 綱を伝って端から灯る | 3 | 0 | src/shared.js G / src/story.js GROUPS / src/world.js ignite |
| island | 島の柱 | 2 | 綱を伝って端から灯る | 4 | 0 | src/shared.js G / src/story.js GROUPS / src/world.js ignite |
| town1 | まわりの家1 | 2 | 窓が順に灯る | 2 | 122 | src/shared.js G / src/story.js GROUPS / src/world.js ignite |
| town2 | まわりの家2 | 2 | 窓が順に灯る | 3 | 150 | src/shared.js G / src/story.js GROUPS / src/world.js ignite |

## 船（8）

| id | 名 | 決まり | 遊びの役目 | 件数 | 実装 |
|---|---|---|---|---|---|
| boat1 | 帰る船1 | 4 | 魚のかごを届けると帰る | 1 | src/boats.js sendHome / src/game.js boat・fleet |
| boat2 | 帰る船2 | 4 | えりまきを届けると帰る | 1 | src/boats.js sendHome / src/game.js boat・fleet |
| boat3 | 帰る船3 | 4 | パンを届けると帰る | 1 | src/boats.js sendHome / src/game.js boat・fleet |
| boat4 | 帰る船4 | 4 | 灯台が光ると、前の船に続いて帰る | 1 | src/boats.js sendHome / src/game.js boat・fleet |
| boat5 | 帰る船5 | 4 | 灯台が光ると、前の船に続いて帰る | 1 | src/boats.js sendHome / src/game.js boat・fleet |
| boat6 | 帰る船6 | 4 | 灯台が光ると、前の船に続いて帰る | 1 | src/boats.js sendHome / src/game.js boat・fleet |
| boat7 | 帰る船7 | 4 | 灯台が光ると、前の船に続いて帰る | 1 | src/boats.js sendHome / src/game.js boat・fleet |
| boat8 | 帰る船8 | 4 | 灯台が光ると、前の船に続いて帰る。船乗りが乗っている | 1 | src/boats.js sendHome / src/game.js boat・fleet |

## つないだ小舟（3）

| id | 名 | 決まり | 遊びの役目 | 件数 | 実装 |
|---|---|---|---|---|---|
| moored | はじめから岸にある小舟 | 4 | さわると揺れて鳴る | 3 | src/boats.js moored |

## 渡し舟（1）

| id | 名 | 決まり | 遊びの役目 | 件数 | 実装 |
|---|---|---|---|---|---|
| ferry | 渡し舟 | 4 | 町と島を渡る。渡し守がこぐ | 1 | src/boats.js ferry / src/game.js board・sailTick |

## 渡し舟の岸（2）

| id | 名 | 決まり | 遊びの役目 | 件数 | 実装 |
|---|---|---|---|---|---|
| docks | 町の桟橋・島の船着き場 | 4 | 乗り降りする所 | 2 | src/story.js DOCKS |

## 戸（9）

| id | 名 | 決まり | 遊びの役目 | 件数 | 実装 |
|---|---|---|---|---|---|
| doors | 9軒の戸 | 3 | 灯ると開く | 9 | src/boats.js doors |

## はね橋（1）

| id | 名 | 決まり | 遊びの役目 | 件数 | 実装 |
|---|---|---|---|---|---|
| bridge | 運河のはね橋 | 3 | えりまきを届けると下りて、広場へ渡れる | 1 | src/boats.js bridge |

## 時計の文字盤（2）

| id | 名 | 決まり | 遊びの役目 | 件数 | 実装 |
|---|---|---|---|---|---|
| clock | 時計塔の文字盤 | 3 | 歯車を届けると動きだす | 2 | src/boats.js clock |

## 鐘（1）

| id | 名 | 決まり | 遊びの役目 | 件数 | 実装 |
|---|---|---|---|---|---|
| bell | 時計塔の鐘 | 3 | 時計が動くと鳴る。さわっても鳴る | 1 | src/boats.js bell |

## 灯台のレンズ（1）

| id | 名 | 決まり | 遊びの役目 | 件数 | 実装 |
|---|---|---|---|---|---|
| lens | 灯台のレンズ | 2・4 | 届けると光り、沖の船を呼ぶ | 1 | src/boats.js lens |

## 泉（1）

| id | 名 | 決まり | 遊びの役目 | 件数 | 実装 |
|---|---|---|---|---|---|
| fountain | 広場の泉 | 1 | 月の光がしずくになる所 | 1 | tools/gen_world.py / src/water.js |

## ねこ（3）

| id | 名 | 決まり | 遊びの役目 | 件数 | 実装 |
|---|---|---|---|---|---|
| cats | 港のねこ | 5 | 灯りがつくと出てきて、ついてくる。さわると応える | 3 | src/animals.js cats |

## かもめ（6）

| id | 名 | 決まり | 遊びの役目 | 件数 | 実装 |
|---|---|---|---|---|---|
| gulls | かもめ | 5 | 桟橋や杭にとまり、さわると飛ぶ | 6 | src/animals.js gulls |

## タップ対象（83）

| id | 名 | 決まり | 遊びの役目 | 件数 | 実装 |
|---|---|---|---|---|---|
| tap_splash | 泉の水 | 1・5 | さわると応え、夜露のしずくが見つかる（1か所） | 1 | src/story.js TAPS / src/game.js thing |
| tap_bell | 鐘・文字盤 | 2・5 | さわると応える | 2 | src/story.js TAPS / src/game.js thing |
| tap_beam | 灯台 | 2・5 | さわると応える | 2 | src/story.js TAPS / src/game.js thing |
| tap_wood | 木箱・橋 | 1・5 | さわると応え、夜露のしずくが見つかる（3か所） | 4 | src/story.js TAPS / src/game.js thing |
| tap_barrel | 天水の樽 | 1・5 | さわると応え、夜露のしずくが見つかる（3か所） | 3 | src/story.js TAPS / src/game.js thing |
| tap_rustle | 網・綱・かご・洗濯物 | 1・5 | さわると応え、夜露のしずくが見つかる（7か所） | 8 | src/story.js TAPS / src/game.js thing |
| tap_iron | もやい杭・錨 | 2・5 | さわると応える | 9 | src/story.js TAPS / src/game.js thing |
| tap_sit | ベンチ（すわる） | 2・5 | さわると応える | 4 | src/story.js TAPS / src/game.js thing |
| tap_leaves | 木 | 1・5 | さわると応え、夜露のしずくが見つかる（5か所） | 5 | src/story.js TAPS / src/game.js thing |
| tap_smell | 焼きたてのパン | 2・5 | さわると応える | 1 | src/story.js TAPS / src/game.js thing |
| tap_flowers | 鉢・花の荷車 | 1・5 | さわると応え、夜露のしずくが見つかる（16か所） | 16 | src/story.js TAPS / src/game.js thing |
| tap_post | 灯りの柱 | 2・5 | さわると応える | 28 | src/story.js TAPS / src/game.js thing |

## 戸口と看板（18）

| id | 名 | 決まり | 遊びの役目 | 件数 | 実装 |
|---|---|---|---|---|---|
| tap_house | 戸口9・看板9 | 2・3 | さわると歩いて行って応じる | 18 | src/story.js houseTargets / src/game.js visit |

## しずくの列（147）

| id | 名 | 決まり | 遊びの役目 | 件数 | 実装 |
|---|---|---|---|---|---|
| pier | しずくの列 pier | 1 | 段階1の道筋 | 12 | src/story.js DROP_LINES |
| pierhead_w | しずくの列 pierhead_w | 1 | 段階1の道筋 | 3 | src/story.js DROP_LINES |
| pierhead_e | しずくの列 pierhead_e | 1 | 段階1の道筋 | 3 | src/story.js DROP_LINES |
| to_fisher | しずくの列 to_fisher | 1 | 段階1の道筋 | 7 | src/story.js DROP_LINES |
| edge_w | しずくの列 edge_w | 1 | 段階1の道筋 | 5 | src/story.js DROP_LINES |
| to_bridge | しずくの列 to_bridge | 1 | 段階1の道筋 | 9 | src/story.js DROP_LINES |
| edge_e | しずくの列 edge_e | 1 | 段階1の道筋 | 5 | src/story.js DROP_LINES |
| alley | しずくの列 alley | 1 | 段階1の道筋 | 4 | src/story.js DROP_LINES |
| canal | しずくの列 canal | 1 | 段階2の道筋 | 3 | src/story.js DROP_LINES |
| to_baker | しずくの列 to_baker | 1 | 段階2の道筋 | 9 | src/story.js DROP_LINES |
| fountain | しずくの列 fountain | 1 | 段階2の道筋 | 8 | src/story.js DROP_LINES |
| stairs | しずくの列 stairs | 1 | 段階2の道筋 | 6 | src/story.js DROP_LINES |
| upper_e | しずくの列 upper_e | 1 | 段階2の道筋 | 4 | src/story.js DROP_LINES |
| upper_w | しずくの列 upper_w | 1 | 段階2の道筋 | 5 | src/story.js DROP_LINES |
| upper_far | しずくの列 upper_far | 1 | 段階2の道筋 | 4 | src/story.js DROP_LINES |
| edge_plaza | しずくの列 edge_plaza | 1 | 段階2の道筋 | 6 | src/story.js DROP_LINES |
| to_flower | しずくの列 to_flower | 1 | 段階2の道筋 | 6 | src/story.js DROP_LINES |
| to_ferry | しずくの列 to_ferry | 1 | 段階2の道筋 | 4 | src/story.js DROP_LINES |
| east_pier | しずくの列 east_pier | 1 | 段階3の道筋 | 7 | src/story.js DROP_LINES |
| moon_road | しずくの列 moon_road | 1 | 段階3の道筋（海の上、舟で拾う） | 9 | src/story.js DROP_LINES |
| moon_back | しずくの列 moon_back | 1 | 段階3の道筋（海の上、舟で拾う） | 7 | src/story.js DROP_LINES |
| island_path | しずくの列 island_path | 1 | 段階3の道筋 | 5 | src/story.js DROP_LINES |
| island_yard | しずくの列 island_yard | 1 | 段階3の道筋 | 4 | src/story.js DROP_LINES |
| festival | しずくの列 festival | 1 | 段階4の道筋 | 12 | src/story.js DROP_LINES |

## 航跡のしずく（40）

| id | 名 | 決まり | 遊びの役目 | 件数 | 実装 |
|---|---|---|---|---|---|
| wake1 | 船1の航跡 | 1・4 | 船が着くと生まれる | 5 | src/story.js WAKE / src/game.js boat |
| wake2 | 船2の航跡 | 1・4 | 船が着くと生まれる | 5 | src/story.js WAKE / src/game.js boat |
| wake3 | 船3の航跡 | 1・4 | 船が着くと生まれる | 5 | src/story.js WAKE / src/game.js boat |
| wake4 | 船4の航跡 | 1・4 | 船が着くと生まれる | 5 | src/story.js WAKE / src/game.js boat |
| wake5 | 船5の航跡 | 1・4 | 船が着くと生まれる | 5 | src/story.js WAKE / src/game.js boat |
| wake6 | 船6の航跡 | 1・4 | 船が着くと生まれる | 5 | src/story.js WAKE / src/game.js boat |
| wake7 | 船7の航跡 | 1・4 | 船が着くと生まれる | 5 | src/story.js WAKE / src/game.js boat |
| wake8 | 船8の航跡 | 1・4 | 船が着くと生まれる | 5 | src/story.js WAKE / src/game.js boat |

## 灯籠舟（40）

| id | 名 | 決まり | 遊びの役目 | 件数 | 実装 |
|---|---|---|---|---|---|
| toro | 小さな灯籠舟（上限） | 1・2 | 段階4で水面をさわると流れる。近くの灯籠から灯りが移る | 40 | src/items.js toro / src/game.js toro |
