#!/bin/sh
# src/*.js を1つの index.html にまとめる
cd "$(dirname "$0")"
{ cat <<'H'
<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<title>こねこと魔法のねこじゃらし</title>
<link rel="icon" href="data:,">
<style>
html,body{margin:0;height:100%;overflow:hidden;background:#f3e2d0;position:fixed;inset:0;touch-action:none;overscroll-behavior:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
canvas{position:fixed;inset:0;width:100vw;height:100vh;height:100dvh;display:block;touch-action:none}
</style>
</head>
<body>
<canvas id="c"></canvas>
<script>
H
cat src/a_core.js src/b_cat.js src/c_room.js src/d_cat_rig.js src/e_audio.js src/f_brain.js src/f_learn.js src/g_main.js
printf '</script>\n</body>\n</html>\n'; } > index.html
