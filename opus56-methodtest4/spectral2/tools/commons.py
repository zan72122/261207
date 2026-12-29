"""Wikimedia Commons の写真を探して取る: commons.py search 語 / commons.py get 'File:..' 名前"""
import sys,json,urllib.request,urllib.parse,os,re
UA={'User-Agent':'reference-fetch/1.0 (generic research script)'};A='https://commons.wikimedia.org/w/api.php?'
def q(**k): return json.load(urllib.request.urlopen(urllib.request.Request(A+urllib.parse.urlencode({'format':'json',**k}),headers=UA),timeout=60))
if sys.argv[1]=='search':
    r=q(action='query',generator='search',gsrsearch=sys.argv[2]+' filetype:bitmap',gsrnamespace=6,gsrlimit=int(sys.argv[3]) if len(sys.argv)>3 else 12,prop='imageinfo',iiprop='size|extmetadata')
    for p in sorted(r.get('query',{}).get('pages',{}).values(),key=lambda p:p['index']): i=p['imageinfo'][0];m=i['extmetadata'];print(p['title'],i['width'],i['height'],m.get('LicenseShortName',{}).get('value'),re.sub('<[^>]+>','',m.get('Artist',{}).get('value',''))[:50].strip())
else:
    r=q(action='query',titles=sys.argv[2],prop='imageinfo',iiprop='url|extmetadata',iiurlwidth=1280);i=list(r['query']['pages'].values())[0]['imageinfo'][0];m=i['extmetadata'];open(f'reference/{sys.argv[3]}.jpg','wb').write(urllib.request.urlopen(urllib.request.Request(i.get('thumburl') or i['url'],headers=UA),timeout=120).read());print(sys.argv[3],m.get('LicenseShortName',{}).get('value'),'|',re.sub('<[^>]+>','',m.get('Artist',{}).get('value','')).strip(),'|',i['descriptionurl'])
