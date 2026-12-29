# 参考にした資料

写真は「見て比べる」ためだけに使った。写真そのもの・写真から作った模様は、成果物に一切入れていない（この場面の模様はすべて式で作る）。
Wikimedia Commons は途中で回数制限（429）がかかり、水車・木の樋・手に受ける水の写真は自動では集めきれなかった。水車の寸法は一般的な上掛け水車のつくり（樋、桶板、輪板、腕木）の知識で組んだもので、実在の一台の実測ではない。

| 使いみち | 資料 | 権利 |
|---|---|---|
| 滝の膜がほどけて筋になる様子、濡れた岩と苔の境 | [苔むした小さな森の滝（Radalj）](https://commons.wikimedia.org/wiki/File:Close-up_a_small_forest_waterfall_with_mossy_rocks,,_Radalj,_Western_Serbia._April-2026.jpg)、Ljiljana Krupanj | CC BY 4.0 |
| 滝の白さの濃淡、滝つぼの色 | [Little River Trail の小さな滝](https://commons.wikimedia.org/wiki/File:A_small_waterfall_on_the_Little_River_Trail_(69f47b39-25a5-4ab0-8c79-d8ca8584fd19).jpg)、NPS Photo | パブリックドメイン |
| 落ち口の透ける水、周りの緑の明るさ | [Waterfall in Kyoto](https://commons.wikimedia.org/wiki/File:Waterfall_in_Kyoto_(Unsplash).jpg)、Steven Diaz | CC0 |
| 浅瀬の透け方、石のまわりの白い泡 | [Glacier National Park の渓流 1](https://commons.wikimedia.org/wiki/File:Glacier_National_Park_-_Mountain_Stream_-_GTTS_Road_LSPE-1_-_Flickr_-_Kevin_Crosby.jpg)、Kevin Crosby | CC BY-SA 2.0 |
| 同上 | [Glacier National Park の渓流 2](https://commons.wikimedia.org/wiki/File:Mountain_Stream_-_GTTS_Road_-_Glacier_National_Park_-_Flickr_-_Kevin_Crosby.jpg)、Kevin Crosby | CC BY-SA 4.0 |
| 川床の石の色と大きさ | [Au Sable 川の東の支流](https://commons.wikimedia.org/wiki/File:East_Branch_of_the_Au_Sable_River_(Jay_Dome,_Adirondack_Mountains,_New_York_State,_USA)_1_(19906745379).jpg)、James St. John | CC BY 2.0 |

森の中の製粉所の写真（Glade Creek Grist Mill を検索して見たもの）は、取得時に権利の記録が残らなかった。構図の感触を見ただけで、ここには載せず、配布もしない。

## 計算の考え方のもと（論文）
- DFSPH：Bender & Koschier, *Divergence-Free Smoothed Particle Hydrodynamics*, SCA 2015／*Divergence-Free SPH for Incompressible and Viscous Fluids*, TVCG 2017
- 壁を「核の積分」で扱う：Koschier & Bender, *Density Maps for Improved SPH Boundary Handling*, SCA 2017（ここでは距離場の平面近似まで簡略化）
- 表面張力の凝集力とぬれ：Akinci, Akinci & Teschner, *Versatile Surface Tension and Adhesion for SPH Fluids*, SIGGRAPH Asia 2013
- 巻き込んだ空気 → 泡としぶき：Ihmsen ほか, *Unified Spray, Foam and Air Bubbles for Particle-Based Fluids*, CGI 2012（考え方だけ）
- 粒から滑らかな水面：Yu & Turk, *Reconstructing Surfaces of Particle-Based Fluids Using Anisotropic Kernels*, ACM TOG 2013
- 核関数 Wendland C2：Dehnen & Aly, MNRAS 2012
（いずれも論文の式を読んで書き起こしたのではなく、広く知られた定式から実装した。実装の正しさは `src/validate.cpp` の検算で確かめる）

## 取り込んだもの
- 人体の出発点：MakeHuman／MPFB2 の基準人体と形のねらい（CC0）。PyPI の `anny` 0.6.2 に入っている版を `geo/princess/make.sh` が取りに行く。顔立ち・姿勢・手・髪・衣装はこの作業で作り直している
- 網の圧縮と間引き：meshoptimizer（MIT、`third_party/meshoptimizer/`）
