# BRIEF7 スナップ音（木のカチッ）素材台帳

収集日: 2026-12-08
方針: CC0 またはパブリックドメイン（PD）のみ採用。CC-BY 等は除外。
取得方法: Freesound のプレビュー音源（hq mp3）を取得し、各素材ページでライセンス表記を直接確認した。
共通加工: ffmpeg で切り出し後、loudnorm（I=-16, TP=-1.5, LRA=11）で音量をそろえ、末尾に短いフェードアウトを付けて 44.1kHz / モノラル / 128kbps MP3 で出力（BRIEF4 と同じ加工方針）。
注意: **耳での確認はできていない。** 選定は波形の機械的特徴（立ち上がりの鋭さ、減衰の長さ、スペクトル重心＝明るさ、高音成分の割合、単発性）に基づく。実際に聞いた「木のカチッ」らしさは未検証。

---

## 本命 click.mp3 — ボードゲームの木製ピースを盤に置く音

- 採用素材: 「Board Game Pieces.WAV」by taure（Freesound）
- 取得元URL: https://freesound.org/people/taure/sounds/555190/
- ライセンス: CC0（素材ページで「Creative Commons 0 / You can copy, modify, distribute and perform the sound, even for commercial purposes, all without the need of asking permission to the author」を確認。Openverse の CC0 索引でも cc0 として掲載）
- 作者: taure
- 内容: 木製ボードゲームのピースを箱の中で鳴らし、盤の上に置いたり動かしたりする実録（2分8秒）。その中から、ピースを盤に置いた単発の打撃音を1つ切り出した。
- 切り出し位置: 元プレビューの 39.586 秒から 0.35 秒（打撃の立ち上がりは 39.594 秒付近）。
- 機械的特徴（切り出し前の打撃部で測定）: 単発（二次ピークなし）、ピーク 0.86、−20dB までの減衰 約50ms、−40dB までの余韻 約0.30秒、スペクトル重心 約2560Hz、高音成分（4kHz超）比率 0.18。候補の中で「鋭い立ち上がり＋明るさ＋適度な木の余韻」のバランスが最も良く、素材自体が「木のピースが盤に当たる音」であるため本命とした。
- 出力: click.mp3（0.35 秒）

## 候補1 click-alt1.mp3 — 同素材の、より短く鋭い打撃

- 採用素材: 同上（「Board Game Pieces.WAV」by taure、CC0）
  - https://freesound.org/people/taure/sounds/555190/
- 切り出し位置: 元プレビューの 20.872 秒から 0.28 秒（立ち上がりは 20.880 秒付近）。
- 機械的特徴: 単発、ピーク 0.96、−20dB までの減衰 約10ms、−40dB までの余韻 約0.17秒、スペクトル重心 約2270Hz、高音成分比率 0.16。本命より余韻が短く、より「カチッ」と硬い寄り。
- 出力: click-alt1.mp3（0.28 秒）

## 候補2 click-alt2.mp3 — 木ブロック（ウッドブロック）の打撃音

- 採用素材: 「Wood block hit」by thomasjaunism（Freesound）
- 取得元URL: https://freesound.org/people/thomasjaunism/sounds/218460/
- ライセンス: CC0（素材ページで「Creative Commons 0 / You can copy, modify, distribute and perform the sound, even for commercial purposes, all without the need of asking permission to the author」を確認。Openverse の CC0 索引でも cc0 として掲載）
- 作者: thomasjaunism
- 内容: ウッドブロックを叩いた単発音（元ファイル 0.284 秒）。
- 加工: 立ち上がり（0.016 秒付近）の少し前、0.010 秒から 0.30 秒分を切り出し。
- 機械的特徴: 単発、ピーク 0.73、−20dB までの減衰 約58ms、スペクトル重心 約910Hz、高音成分比率 0.02。本命より低く鈍い「コンッ」という寄りの音で、楽器的な木の音。
- 出力: click-alt2.mp3（0.274 秒）

## 検討したが採用しなかった候補

- 「Wooden Click」by BenjaminNelan（Freesound 321083、CC0）: 0.086 秒と短すぎ、ピークも小さい（0.21）。中で2回の打撃が検出され、単発の「カチッ」には不向きと判断。
- 「Wood Knock Clean Close.wav」by Geoff-Bremner-Audio（Freesound 670316、CC0）: スペクトル重心 約560Hz と低く、ドアノック寄りで2回の打撃が検出されたため不採用。
- 「wood block」by thomasjaunism（Freesound 218461、CC0）: 0.475 秒とやや長く、218460 と同系統のため重複回避で不採用。
- Freesound 530437「Small Wood Block Strike」（sfxfree 経由で試聴候補にした）: 素材ページでライセンス表記を直接確認できなかったため、方針に従い不採用。

---

## 検証結果（機械確認）

ffprobe でデコード可否・長さを確認し、ffmpeg volumedetect で無音でないことを確認した。

| ファイル | 長さ | デコード | max volume | mean volume |
|---|---|---|---|---|
| click.mp3 | 0.350 秒 | 可 | −2.3 dB | −22.3 dB |
| click-alt1.mp3 | 0.280 秒 | 可 | −1.9 dB | −24.4 dB |
| click-alt2.mp3 | 0.274 秒 | 可 | −1.8 dB | −15.8 dB |

- 全ファイル 0.1〜0.4 秒の範囲内、無音ファイルなし、クリッピングなし（ピークは 0dB 未満）。
- 耳での聞き分け・聞こえ方は未検証（上記のとおり）。
