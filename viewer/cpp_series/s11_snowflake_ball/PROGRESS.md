# PROGRESS — viewer/cpp_series/s11_snowflake_ball

- 締切 2026-12-30 22:00 JST。元作品は claude/wonderful-davinci-xp96lo の opus56-cpp-series/s11_snowflake_ball/（読み取り専用。scratchpad に取り出して使用）
- 先行例: claude/vigilant-keller-tjh43q の viewer/threejs/ と、この枝の viewer/tsumugi/ に構成を揃える（scene.glb + index.html + CONVERSION.md + PROGRESS.md + tools/）
- 決定: 元のC++でシーンを組み直し、色と光は元のパストレーサーで頂点と床テクスチャに焼き込む。顔まわり（目の中心から16cm以内 約54万三角形）は原寸のまま

## 経過（時刻は UTC）
- 12-24 18:56 開始。先行例と元作品を調査
- 12-24 19:05 元のC++で場面を再構築。顔まわり 541,755 三角形を原寸のまま残す配分を決定
- 12-24 19:20 scene.glb とビューワー初版を表示
- 12-24 19:50 焼き込みの修正（網の影、髪、山並みを全天画像へ）、床の彫りの表示を修正
- 12-24 20:13 コンテナ再起動で焼き直しが中断 → 再実行
- 12-24 20:40 裾の結晶模様を透過レイヤーで追加。最終確認

## 決めたこと（迷った点）
- `viewer/threejs/` はこの枝に無いため、claude/vigilant-keller-tjh43q のものを読んで構成を揃えた
- 色は sRGB の見た目を元の現像式で作り、glTF の規定どおり線形の頂点色で格納した。圧縮は先行例と同じ meshopt
- 原寸版（先行例 tsumugi の分割 GLB）は依頼に無いので作っていない

## 確認方法と結果
| 確認 | 方法 | 結果 |
|---|---|---|
| GLB の妥当性 | `node tools/validate.mjs`（glTF Validator） | エラー 0・警告 0 |
| 大きさ | 同上 | 1,883,729 三角形（目安 200 万以下）、13.9 MB（目安 40 MB 以下） |
| 読み込みと表示 | `node tools/shot.mjs`（headless Chromium + SwiftShader、1280×800 と 390×844） | 読み込み成功、6 視点を表示。ページのエラー 0。出た警告 4 件は GPU 無し環境での画面読み取りに関する描画ドライバの性能通知 |
| マウス操作 | 同上（左ドラッグ・ホイール・右ドラッグ） | 回転・拡大縮小・移動でカメラが変化 |
| タッチ操作 | 同上（1本指・ピンチ・2本指） | 回転・拡大縮小・移動でカメラが変化 |
| 元の画との比較 | `compare/`（左が元、右がビューワー） | 目で確認。差は CONVERSION.md に記載 |

未確認: jsDelivr からの実読み込み（確認時は同じ版 three 0.188.0 の npm パッケージで代替）、GitHub Pages 上の動作、実機のスマートフォン・GPU での速度と見え方。`main` への反映はしていない。

STATUS: COMPLETED
