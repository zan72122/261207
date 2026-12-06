# 音・声素材 ライセンスおよび出典情報 (lanes/assets)

## 1. はまる音（スナップ効果音）: `snap.mp3` / `snap.wav` / `snap.ogg`

- **素材種別**: 実録アコースティック音源（コシ・ウインドチャイム / Koshi wind chime）
- **元ファイル名**: `File:Windglockenspiel.Koshi.ogg`
- **入手元ページ URL（ログイン不要・公開元）**: https://commons.wikimedia.org/wiki/File:Windglockenspiel.Koshi.ogg
- **元ファイル直接 URL**: https://upload.wikimedia.org/wikipedia/commons/a/a6/Windglockenspiel.Koshi.ogg
- **作者 (Author)**: Membeth (Wikimedia Commons, Own work)
- **ライセンス**: **CC0 1.0 Universal (Public Domain Dedication)**
  - ライセンス全文 URL: https://creativecommons.org/publicdomain/zero/1.0/deed.en
  - 商用・非商用利用、改変、再配布、クレジット表示不要ですべて許可されています（本ファイルでは出典透明性のため記載）。
- **元音源の内容**: 金属棒を内蔵したウインドチャイム（Koshi チャイム、音程 a1-d2-f2-g2-a2-d3-f3-a3）の実録音（約58秒、44.1kHz ステレオ、背景雑音が極めて少ないクリーンな録音）。
- **加工内容（透明性のため明記）**:
  - 合成音・シンセ音の追加は一切行っていません（100% 元実録音の切り出し・形式変換のみ）。
  - 元音源の `0.455s`〜`2.605s`（長さ約2.15秒、最初のチャイム打撃が明瞭に入り次の打撃手前で自然に収まるフレーズ）を切り出し。
  - 超低域のマイク振動成分のみ除去（`highpass=f=100`、チャイム最低音440Hzに影響なし）、線形ゲイン `+7.0dB`（最大ピーク約 -1.5 dBFS、ダイナミクス非圧縮）、開始 `5ms` フェードイン・末尾 `0.65s` フェードアウトを適用。
  - iPad Safari を含む全ブラウザでオフライン再生できるよう以下の3形式で書き出し:
    - `snap.mp3`（推奨・44.1kHz ステレオ 128kbps、約35KB、iPad Safari 対応）
    - `snap.wav`（無圧縮 PCM 16-bit 44.1kHz ステレオ、約373KB、Web Audio API 低遅延デコード用フォールバック）
    - `snap.ogg`（Ogg Vorbis 44.1kHz ステレオ、約40KB、Chrome/Firefox 向けフォールバック）

### BRIEF4（各星座ごとの固有音フック）についての正直な記載
- 現時点では、全20星座共通の実録スナップ音（`snap.*`）1種類を収録しています。
- 星座ごとの差別化は、スナップ直後に読み上げる `voice_scripts.json` の「星座名＋星の事実1文」で担う設計です。
- 将来的に季節ごとの音変化をつけたい場合は、同一 CC0 実録音源（`Windglockenspiel.Koshi.ogg` の別フレーズ切り出し、または Web Audio の `playbackRate` による微細な音程変化）で外部依存を増やさず拡張できます。

---

## 2. 読み上げ台本: `voice_scripts.json`

- **種別**: 本プロジェクト向けに新規作成した日本語テキスト台本（20星座分）
- **ライセンス**: プロジェクト本体に準拠（オリジナル作成物、外部引用なし）
- **内容方針**:
  - SPEC.md に従い、5歳児向けに「星座名＋星の事実1文（神話ではなく一等星・色・形・銀河などの天文事実）」を短く・聞き取りやすく作成。
  - iPad Safari の Web Speech API (`speechSynthesis`, `ja-JP`) で誤読が起きないよう、`factVoice` はひらがな・カタカナ中心かつ自然な読点付きで調整。
