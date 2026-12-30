# 測定対象のゲーム（原本の写し・無改造）

| ゲーム | 公開場所 | リポジトリ内の原本 | sha256 |
|---|---|---|---|
| m09 しゃぼんだま | https://zan72122.github.io/261230/games/m09/ | ブランチ `claude/cool-lovelace-junu30`（f0d207b）の `games/m09/index.html` | 23dd48bbd91893f5c1a6f3215cb30d8db86a2289d9c0254f817da180da4afc40 |
| m01 ゆきだるま | https://zan72122.github.io/261230/games/m01/ | ブランチ `claude/loving-turing-06qot3`（81c3953）の `games/m01/index.html` | 0beaad8535c206574962f891cb6ed4f98b487a932712ceb0aaeaba2fdaed4ebb |

2026-12-30 に公開版を取得し、リポジトリ内の原本とバイト単位で同じことを確認した。

## 反例として使ったゲーム

「いつ触るか」で遊ぶゲームを誤って疑わないかを調べるために、同じリポジトリから1本だけ足した（公開ページには無いゲーム）。

| ゲーム | リポジトリ内の原本 |
|---|---|
| c08 リズムでかぶ抜き | ブランチ `claude/stoic-brown-f2j3n1`（eda2ce2）の `games/c08/`（遊ぶのに要る7ファイルだけを、中身を変えずに写した） |

| ファイル | sha256 |
|---|---|
| index.html | 4ec70f3810518d45524c34c1f97fcd24859756e3141671b90fbb850a4ac99189 |
| js/animals.js | 0cee876ad76d93b9f68e8e07b6eaffa1587164dc2b1699e622ab46e1aaa37521 |
| js/audio.js | 97cbb95cbd4bc4fc915dfb4be42a5e453e272624f0207b67644083dbdd063f03 |
| js/core.js | dccaca84308397228f3b18413fafd365c0f5670efbc9f68d001e2d098d5bbfca |
| js/game.js | aac7a2c0613f9d3be30ba535bff0a3f5a2e4fa10fb4fd29f16a9a4d8797c62d0 |
| js/scene.js | e552b683419c8dd2fc68493f1bc21f73204b8ced324bf0c37c0b5e4f5b4754b0 |
| js/turnip.js | 3738d5cc60760d75a0feca2d15a1e2afb2ec1eaa68c5807fe4060235c8811719 |
