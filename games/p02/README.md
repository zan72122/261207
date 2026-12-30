# 空飛ぶ図書館と姫

雲の上の図書館を、姫になって歩く。本を目ざめさせると鳥が集まり、その重さで次の世界への橋がかかる。
iPad 横画面、指でのタップとドラッグだけで遊ぶ。

- 遊ぶ：`dist/index.html`（静的ファイルだけで動く。`file://` ではなく配信して開く）
- 群れを実機で測る：`dist/bench/index.html`
- 最初からやり直す：夜が明けたあと、書見台の大きな本を触り、その上で羽ばたく本を触る。途中でやり直すときは `dist/index.html?new`（保存を消して始め、URL からは自動で外れる）

![夜明けの広場に集まった鳥の群れ](stills/06_flock_at_dawn.jpg)

静止画は `stills/` に 8 枚（2732 × 2048）。題名、目ざめる本、森・海・星の島、夜明けの群れ、広間、本の橋。どれもゲームの画面をそのまま撮ったもの。

| 文書 | 中身 |
|---|---|
| [WORLDVIEW.md](WORLDVIEW.md) | この世界の約束事 |
| [SEMANTIC_MAP.md](SEMANTIC_MAP.md) | 触れるもの全件の意味と反応、照合の結果 |
| [METHOD.md](METHOD.md) | 鳥の群れの密集時の設計と実測 |
| [PROGRESS.md](PROGRESS.md) | 世代と進み方、監査の記録、既知の制限 |
| [CREDITS.md](CREDITS.md) | 使ったもの |

手もとで動かす（リポジトリの一番上から）：

```bash
cd games/p02 && npm ci && npm run build && node tools/serve.mjs dist 8092
```

検査（別の端末で、リポジトリの一番上から。Playwright と Chromium が要る。約 2 分）：

```bash
node games/p02/tools/check_semantics.mjs
```
