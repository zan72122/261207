"""参考写真を Commons のファイルページ(HTML)から取る。API は使わず、間隔を空ける。refs.py 'ファイル名' 保存名 ..."""
import sys,re,time,html,os,urllib.request,urllib.parse
UA={'User-Agent':'ReferenceStudyBot/1.0 (generic research client)'}
g=lambda u:urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=90).read()
a=sys.argv[1:]
for f,n in zip(a[::2],a[1::2]):
    if os.path.exists(f'reference/{n}.jpg'): continue
    try:
        p='https://commons.wikimedia.org/wiki/File:'+urllib.parse.quote(f);t=g(p).decode();time.sleep(20)
        m=re.search(r'<div class="fullImageLink"[^>]*>.*?<img[^>]*src="([^"]+)"',t,re.S);u=html.unescape(m.group(1));u='https:'+u if u.startswith('//') else u
        open(f'reference/{n}.jpg','wb').write(g(u));lic=sorted(set(re.findall(r'class="licensetpl_short"[^>]*>([^<]+)<',t)));au=re.search(r'id="fileinfotpl_aut".*?<td>(.*?)</td>',t,re.S);au=re.sub(r'\s+',' ',re.sub('<[^>]+>','',au.group(1))).strip()[:80] if au else '?'
        print(n,'|',lic,'|',au,'|',p,flush=True)
    except Exception as e: print(n,'失敗',repr(e)[:120],flush=True)
    time.sleep(45)
