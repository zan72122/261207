# PROGRESS6 — カタカナ型はめゲーム BRIEF6 ひらがな表示の仕上げと検証

（作業中。完了マーカーはターン終了時にこの上に記入します）

## 進捗ログ（UTC）

| 時刻 | 状態 |
|---|---|
| 21:44 | 開始：BRIEF6・BRIEF2・BRIEF5・PROGRESS5 と index.html（`toHira`・帯の `drawBand`／`drawHoldBand`・`startHold`・Lv ボタンのレベル選び `drawPicker`／`onDown`・設定の記憶 `localStorage`）を読了。出発点の index.html は BRIEF5 で検証済みのもの（sha256 `1820d83e…`）。方針：ひらがなの大人用 ON/OFF を、Lv ボタンで開くレベル選びの見出しの行（「レベル」の右側）に1つ足す（レベルのボタンの位置・大きさは動かさない）。設定は `localStorage`（`katakana-puzzle-hira`）に記憶、初期値 ON。OFF の時は L1 の持っている間の帯（アイコンだけ残す）と、はまった後の帯（カタカナだけ残す）からひらがなを外す。盤・トレイには何も足さない |
