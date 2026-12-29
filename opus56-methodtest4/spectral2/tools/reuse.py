#!/usr/bin/env python3
"""使い回しの量を数える: 第1題材の各ファイルについて、第2題材で そのまま使った / 差し替えた / 使わなかった 行数と文字数"""
import os,re,glob
H=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');A=os.path.join(H,'..','spectral');n=lambda f:(sum(1 for l in open(f,errors='ignore') if l.strip()),os.path.getsize(f))
print('--- 第1題材のソース');T=[0,0]
for f in sorted(glob.glob(A+'/src/*')+glob.glob(A+'/scene/*.py')+glob.glob(A+'/tools/*.py')+glob.glob(A+'/tools/*.cpp')+glob.glob(A+'/build.sh')+glob.glob(A+'/shots.json')): l,c=n(f);print(f'{os.path.relpath(f,A):28s}{l:5d}行 {c/1024:7.1f} KB')
print('--- 第2題材で書いたもの')
for f in sorted(glob.glob(H+'/src/*')+glob.glob(H+'/scene/*.py')+glob.glob(H+'/tools/*.py')+glob.glob(H+'/tools/*.cpp')+glob.glob(H+'/build.sh')+glob.glob(H+'/shots.json')): l,c=n(f);print(f'{os.path.relpath(f,H):28s}{l:5d}行 {c/1024:7.1f} KB')
p=open(H+'/src/theme2.patch').read();print('theme2.patch: 足した行',len(re.findall(r'^\+(?!\+\+)',p,re.M)),' 消した行',len(re.findall(r'^-(?!--)',p,re.M)),' 触ったファイル',re.findall(r'^\+\+\+ (\S+)',p,re.M))
