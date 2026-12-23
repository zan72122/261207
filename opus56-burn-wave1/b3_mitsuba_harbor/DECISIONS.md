# DECISIONS（未指定事項の自律判断。1行1件）
- D01 描画は Mitsuba 3.10.0（PyPI wheel、venv /opt/mi3）。variant は llvm_ad_spectral（波長4本/経路、360–830nm）を第一候補
- D02 舞台は北欧・ハンザ風の架空の港町、時刻は日没後のブルーアワー。残照は北西の水平線、姫は坂を登ってカメラへ来る（足跡が坂下へ続く）
- D03 「変化の表現」は足跡（歩容の荷重場→雪粒の押し退け・崩れ・飛散→痕跡、古い足跡ほど降雪で埋まる）を選択
- D04 標準 mesh_attribute は分光モードで未変換・複製時に発散するため、面属性＋手続き模様の自作BSDFを使う
- D05 雑音除去は OIDN 2.5.1（PyPI pyoidn）。強さは本番で調整し METHOD.md に明記
- D06 区画担当6体＝princess/street/town/harbor/farshore/mountains。共通の core/ と描画・現像は親
