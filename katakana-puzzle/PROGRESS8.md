# PROGRESS8 — カタカナ型はめゲーム BRIEF8 2歳の弟向け「やさしい」モード

## 状態：作業中（完了マーカーはまだありません）

- 入口：`katakana-puzzle/index.html`（単一 HTML のまま）
- 出発点の index.html は BRIEF7 で検証済みのもの（sha256 `ccf4d90b31da4facef4b8782820a6a5a32786194f95fe8d6701c271b14f37e7f`）

## 進捗ログ（UTC）

| 時刻 | 状態 |
|---|---|
| 00:47 | 開始：BRIEF8・PROGRESS7 と index.html（Lv ボタンとレベル選び `onDown`／`drawLvButton`／`drawPicker`、吸い付きの判定 `snapOK`／`checkAutoSnap`／`dragShown`（`K.SNAP_R`／`AUTO_R`／`ATTRACT_R`／`TIE`）、レベルの軸 `lv()`／`setLevel`／`levelClear`、ひらがな ON/OFF、自動ヒント `ahBandKey`、穴が光る `drawHint`）を読了。参考に兄弟ゲーム landmarks-puzzle の BRIEF8（長押し 0.8 秒・ピンクの「やさしい」・倍率 2.75）も確認。方針：①Lv ボタンは「指をはなした時に（0.8 秒未満なら）レベル選びを開く」「0.8 秒押し続けたら、やさしいモードと通常モードを切り替える」に分ける ②やさしいモードの間は Lv ボタンをピンクの「やさしい」にする ③吸い付きの3つの距離（はなしてはまる・持ったまま吸い付く・吸い寄せ始め）を 2.75 倍に ④離せばはまる範囲に入ったら正解の穴を黄色く光らせる ⑤助けは L1 の軸で固定・自動レベルアップしない ⑥端末に記憶。通常モードの動き・記録・画面は BRIEF7 版と同じに保つ |
