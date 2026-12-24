# 作り直し方と検査のしかた

必要な物：Python（numpy・scipy・Pillow・bpy）、Node、Playwright の Chromium、npm の three@0.188.0

```bash
cd src && python3 measure.py && python3 export.py
```

- `src/measure.py` … 入力の外形を輪切りにして関節を実測し、`data/joints.json` に書く
- `src/labels.py` … 頂点ごとの部品名（`data/labels.npz`）を作る。前の担当の生成コードの複製が要る。結果は保存済みなので普段は不要
- `src/rig.py` … 骨格とウェイトの式　／　`src/anim.py` … 3 つの動き・スカートと髪の揺れ　／　`src/export.py` … GLB の書き出し
- `tests/verify.py` … 納品 GLB を読み直して重なり・伸び・足もとを数える　／　`tests/joints_check.py` … 関節の太さと揺れ幅　／　`tests/feet.py` … 歩行の足の接地
- `tests/blender_check.py` … Blender で読み込んで形を照合　／　`tests/viewer_test.mjs` … ビューワーのボタンとエラーの検査　／　`tests/rotate_test.mjs` … 開いた後に画面を回す検査
- `tests/final_shots.py` … 検証描画 18 点　／　`tests/bone_figure.py` … 骨の配置図 `extra/bones.png`

Node の検査は `THREE_DIR` に npm の three の場所を渡す（CDN に届かない環境用。ビューワー自体は CDN を参照する）。
