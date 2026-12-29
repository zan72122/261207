# 資料研究の記録

## 手法（論文・公開資料）
| 使った所 | 出典 | この実装での扱い |
|---|---|---|
| 圧縮しない水の解法 | Bender & Koschier, *Divergence-Free SPH for Incompressible and Viscous Fluids*（2015/2017） | `sim/sph.cpp` に自作。発散ゼロの反復と密度一定の反復の二段 |
| 岩・水車との接触 | Akinci ほか, *Versatile Rigid-Fluid Coupling for Incompressible SPH*（2012） | 距離場の表面に置いた境界粒子。水車は1自由度の剛体として両方向に連成 |
| 泡の量 | Ihmsen ほか, *Unified Spray, Foam and Air Bubbles for Particle-Based Fluids*（2012） | 「巻き込み空気」の考えを、粒子ごとの空気量として保持（泡粒子は足していない） |
| 粒子から水面へ | Yu & Turk, *Reconstructing Surfaces of Particle-Based Fluids Using Anisotropic Kernels*（2013） | `sim/surf.cpp`。粒の並びに合わせて核を平たく伸ばす |
| 頂点の圧縮 | meshoptimizer（MIT） | 1コマずつ簡略化・量子化・符号化 |

これらは記憶と公開知識に基づく自作実装で、論文のコードは使っていない。論文本文をこの作業中に開いて照合してはいない。

## 実物の写真（観察のみ。画像そのものは納品物に含めない）
images.unsplash.com の写真を手元で見て、形と色を観察した。

| 画像 | 見た点 | 反映した所 |
|---|---|---|
| photo-1432405972618-c60b0225b8f9（主な手本） | 滝は**奥にくぼんだ暗い岩の前**を落ちるので白く見える。幕は一枚板でなく太さの違う筋に割れる。落ち口の上は明るい葉。手前は丸い石 | 滝の裏の岩を約20 cm後退、落ち口に小岩を1つ、崖上に低木、川底に小石約3千個 |
| photo-1433086966358-54859d0ed716 | 滝つぼの色は青緑だが、浅瀬は底石の色が勝つ | 吸収を距離で掛け、浅瀬では底石が見えるようにした |
| photo-1482685945432-29a7abf2f466 | 段のある滝は、段ごとに白さが増し、段の間に濡れた暗い岩が残る | 段を2つ、濡れた岩は暗くつやを出す（粒子の通った場所から濡れを決める） |
| photo-1508459855340-fb63ac591728 | しぶきの近くの岩だけ苔が減り、少し離れると密になる | 粒子からの距離で苔の量を変えた |

水車は上掛け水車の一般的な構造（樋・ひじ形のバケット・軸受けの木組み）に従った。特定の建物の写真は使っていない。

## 素材の利用条件
- 人体の基本形：MakeHuman / MPFB2（CC0）。PyPI の `anny==0.6.2` に同梱された CC0 部分だけを取り出した（`model/assets/mh/LICENSE.md`）。
- それ以外の形・質感・動きは、このフォルダのコードが生成する。外部の画像・モデルは使っていない。
- three.js 0.188.0（MIT）、meshoptimizer 1.3.0（MIT）、esbuild 0.28.2（MIT）、Blender の Python 版 bpy 5.3.1（GPL、布の計算と下見にだけ使用。納品物には入らない）。
