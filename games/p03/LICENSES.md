# 使った物の権利表示

| 物 | 使いかた | 権利 |
| --- | --- | --- |
| [three.js](https://github.com/mrdoob/three.js) 0.188.0 | `dist/main.js`・`dist/bench.js` に同梱 | MIT License, Copyright 2010-2026 Three.js Authors |
| [MapSynth](https://github.com/xirtus/mapsynth)（コミット 8b407c5） | 地面・石畳・岩・壁土・樹皮・木の素材を**生成する道具**として使用。本体はゲームに同梱していない | Mozilla Public License 2.0 |

- MapSynth には、竹の落ち葉の形を足す変更を加えた。変更箇所は `tools/mapsynth/bamboo-leaf.patch`、木目用の呼び出しは `tools/mapsynth/woodmap.rs`、設定は `tools/mapsynth/presets/` にある。どれも MPL-2.0 のもとで公開する
- 人物・動物・草木・建物・道具の形、音、茅・竹・布・葉の絵は、このフォルダの `src/` と `tools/` のプログラムが作っている。写真・外部の模型・録音は使っていない

## three.js（MIT License）

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
