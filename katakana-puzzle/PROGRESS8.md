# PROGRESS8 — カタカナ型はめゲーム BRIEF8 2歳の弟向け「やさしい」モード

## 状態：作業中（完了マーカーはまだありません）

- 入口：`katakana-puzzle/index.html`（単一 HTML のまま）
- 出発点の index.html は BRIEF7 で検証済みのもの（sha256 `ccf4d90b31da4facef4b8782820a6a5a32786194f95fe8d6701c271b14f37e7f`）

## 進捗ログ（UTC）

| 時刻 | 状態 |
|---|---|
| 00:47 | 開始：BRIEF8・PROGRESS7 と index.html（Lv ボタンとレベル選び `onDown`／`drawLvButton`／`drawPicker`、吸い付きの判定 `snapOK`／`checkAutoSnap`／`dragShown`（`K.SNAP_R`／`AUTO_R`／`ATTRACT_R`／`TIE`）、レベルの軸 `lv()`／`setLevel`／`levelClear`、ひらがな ON/OFF、自動ヒント `ahBandKey`、穴が光る `drawHint`）を読了。参考に兄弟ゲーム landmarks-puzzle の BRIEF8（長押し 0.8 秒・ピンクの「やさしい」・倍率 2.75）も確認。方針：①Lv ボタンは「指をはなした時に（0.8 秒未満なら）レベル選びを開く」「0.8 秒押し続けたら、やさしいモードと通常モードを切り替える」に分ける ②やさしいモードの間は Lv ボタンをピンクの「やさしい」にする ③吸い付きの3つの距離（はなしてはまる・持ったまま吸い付く・吸い寄せ始め）を 2.75 倍に ④離せばはまる範囲に入ったら正解の穴を黄色く光らせる ⑤助けは L1 の軸で固定・自動レベルアップしない ⑥端末に記憶。通常モードの動き・記録・画面は BRIEF7 版と同じに保つ |
| 00:59 | WIP1：index.html に実装。①`lvPress`：Lv ボタンを押した時はまだ何もせず、0.8 秒（`K.GENTLE_HOLD`）押し続けたら `setGentle` で切り替え（はなしてもレベル選びは開かない）、それより前にはなしたらレベル選びを開く（`openPicker`）。押している間はボタンの左に小さなピンクの輪で進み具合。指がボタンから外れたら取り消し ②やさしいモードの間は Lv ボタンが**ピンクの「やさしい」**（`drawGentleButton`）③`reach()`：`SNAP_R`・`AUTO_R`・`ATTRACT_R` に 2.75 をかける。やさしいモードでは「ほかの空いた穴の方が近いと吸い付かない」きまり（`K.TIE`）を使わない ④`gentleGlowUpdate`／`drawGentleGlow`：離せばはまる所に来たら正解の穴を黄色く光らせる ⑤`lv()` はやさしいモードなら L1 の軸、帯のひらがなも出す（`hiraShown`）。姉の `level`・`hiraOn` は変えない。`levelClear` はやさしいモードでは何もしない（自動レベルアップなし）。自動ヒントの帯は L1（前半）⑥記憶は `katakana-puzzle-gentle`（on/off）。Chromium の手早い確認：長押し 0.8 秒で切り替わる・ピンク表示・近づくと光る・はなすとはまる・JS エラー0。これから検証スクリプトで本検証 |
