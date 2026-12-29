#!/usr/bin/env python3
"""納品レンダ。第1題材の final.py をそのまま読み込んで実行し、作業フォルダと実行ファイルの既定値だけを差し替える(引数は同じ)"""
import os,sys
H=os.path.abspath(__file__);F=os.path.join(os.path.dirname(H),'..','..','spectral','tools','final.py');src=open(F).read().replace("default='build/spectral'","default='build/spectral2'")
exec(compile(src,F,'exec'),{'__file__':H,'__name__':'__main__'})
