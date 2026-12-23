# 撮影と検査の道具（親が用意・全員共通）
- `node tools/run.cjs tools/scenes/s02.cjs --file <html> --out <dir>` … 固定場面を4分担で撮影。`sheet.jpg`（時刻つき一覧）`clip.mp4` `frames/` `log.json`（errors/net/marks/series＝毎コマの数値）
- `node tools/audio.cjs --file <html> --out <dir>` … 音を録って数値化
- 描画は全体で同時4プロセスまで（slot.sh が自動で待つ）。1コマ約1秒、4分担で毎秒約3コマ。**撮りすぎない**
- 仮想時計なので動画の1秒＝ゲーム内1秒。白い丸は指の位置（検査用の表示でゲームには無い）
- 数値 series：fall=落下中の粒 emit=しぼり量 m=雲の量の合計 wet/snow/bloom/star/green=地面の量 res=増築への貢献 up=増築回数 umb=開いた傘
- `node tools/check.cjs --file <html> --min 4 --out <dir>` … 出荷検査（放置・でたらめ操作・つかみっぱなし・保存・単一HTML条件・重さ）。約1分。原作は「つかみっぱなし」で×になる

## 合格検査（描画なし・約75秒）
`bash tools/accept_all.sh <html> <出力先>`：19種の身ぶり×縦横、8連打・長押し、着地の早さ、増築の数、合体、虹、お手本、つかみっぱなしを数値で測る。`node tools/accept.cjs --file X --only G1,G5` で一部だけ。
