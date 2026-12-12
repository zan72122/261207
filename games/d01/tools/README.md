# 素材の作り直し方

ゲームの実行には不要です（生成済みのファイルがリポジトリに入っています）。

1. 作業用フォルダ（例 `SRC`）に次の素材を置く。
   - `ne50.geojson` … https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson
   - `earth-blue-marble.jpg`・`earth-water.png`・`earth-topology.png` … `npm pack three-globe` で得たパッケージの `package/example/img/` から
2. `pip install numpy scipy pillow shapely`
3. `python3 tools/gen_map.py SRC` → `assets/sea.jpg`・`assets/land.jpg`・`js/data.js` ができる（10 秒ほど）
4. 動物などの画像：Fluent Emoji の `assets/<Name>/3D/<name>_3d.png`（https://github.com/microsoft/fluentui-emoji）を `<name>.png` の名前で 1 つのフォルダに集め、
   `python3 tools/prep_sprites.py そのフォルダ` → `assets/img/` に 176px 以内に縮めて保存される。
   帆船（`sailboat.png`）は、縮めた後に下の波の部分（下から約 17%）を切り落としてある。

動物の位置（緯度・経度）は `tools/gen_map.py` の `CREATURES` にあり、陸の外に出ると実行時に `WARN` が表示されます。
