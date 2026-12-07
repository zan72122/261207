# PROGRESS6 — カタカナ型はめゲーム BRIEF6 ひらがな表示の仕上げと検証

（作業中。完了マーカーはターン終了時にこの上に記入します）

## 進捗ログ（UTC）

| 時刻 | 状態 |
|---|---|
| 21:44 | 開始：BRIEF6・BRIEF2・BRIEF5・PROGRESS5 と index.html（`toHira`・帯の `drawBand`／`drawHoldBand`・`startHold`・Lv ボタンのレベル選び `drawPicker`／`onDown`・設定の記憶 `localStorage`）を読了。出発点の index.html は BRIEF5 で検証済みのもの（sha256 `1820d83e…`）。方針：ひらがなの大人用 ON/OFF を、Lv ボタンで開くレベル選びの見出しの行（「レベル」の右側）に1つ足す（レベルのボタンの位置・大きさは動かさない）。設定は `localStorage`（`katakana-puzzle-hira`）に記憶、初期値 ON。OFF の時は L1 の持っている間の帯（アイコンだけ残す）と、はまった後の帯（カタカナだけ残す）からひらがなを外す。盤・トレイには何も足さない |
| 21:50 | WIP1：index.html に実装。①状態 `hiraOn`（`localStorage` の `katakana-puzzle-hira`、無ければ ON）と `toggleHira` ②レベル選びの見出しの行の右端に「ひらがな [ON/OFF]」スイッチ（`drawHiraSwitch`。押してもレベル選びは開いたまま。押せる範囲は字とスイッチ全体で、レベルのボタンにはかからない）③ `startHold` の帯のひらがなを `direct && hiraOn` に ④はまった後の帯（`drawBand`）は OFF の時ひらがなを描かず、カタカナを帯のまん中に。ON の時は今までと同じ描き方。Chromium で見た目を確認（ON：帯「ハ は」・持つと［サカナの絵］［さ］／OFF：帯「ハ」・持つと［サカナの絵］だけ）。これから検証（切り替えと記憶・OFF の非表示・46文字の全数点検・自動ヒントや声と重なった時・BRIEF5 版との回帰） |
