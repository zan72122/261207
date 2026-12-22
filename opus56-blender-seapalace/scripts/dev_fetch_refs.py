"""Download freely licensed study photos from Wikimedia Commons (search API) with attribution."""
import urllib.request, urllib.parse, json, os, sys, re
from concurrent.futures import ThreadPoolExecutor
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'))
UA={'User-Agent':'reference-study/1.0'}
Q={ 'coral':['Acropora digitifera colony','Acropora humilis','Acropora branch tips polyps close','Acropora hyacinthus table coral','Gorgonian sea fan underwater','Pocillopora colony underwater','Diploria brain coral'],
 'water':['underwater sun rays god rays','caustics sand sea floor underwater','Snell window underwater surface','air bubbles underwater diver'],
 'pearl':['Pinctada margaritifera shell nacre','Pecten maximus shell','pearl akoya macro','Tridacna gigas shell','Turritella shell'],
 'architecture':['Sagrada Familia interior columns ceiling','Doge palace arcade Venice','Linderhof Grotto','Casa Batllo facade'],
 'hair_cloth':['underwater portrait woman dress','organza fabric','satin gown folds']}
def get(u): return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=25).read()
def one(a):
    topic,q=a; res=[]
    try:
        u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(dict(action='query',format='json',generator='search',gsrsearch='filetype:bitmap '+q,gsrnamespace=6,gsrlimit=3,prop='imageinfo',iiprop='url|extmetadata|size',iiurlwidth=1000))
        d=json.loads(get(u)).get('query',{}).get('pages',{})
        for p in sorted(d.values(),key=lambda x:x.get('index',9))[:2]:
            ii=p['imageinfo'][0]; m=ii['extmetadata']
            fn=re.sub(r'[^A-Za-z0-9]+','_',p['title'][5:45])+'.jpg'
            out=os.path.join(ROOT,'reference/web',topic); os.makedirs(out,exist_ok=True)
            open(os.path.join(out,fn),'wb').write(get(ii.get('thumburl') or ii['url']))
            res.append((topic,fn,q,ii['descriptionurl'],re.sub('<[^>]+>','',m.get('Artist',{}).get('value','?')).strip()[:60],m.get('LicenseShortName',{}).get('value','?')))
    except Exception as e: res.append((topic,'ERR',q,str(e)[:90],'',''))
    return res
jobs=[(t,q) for t,qs in Q.items() for q in qs]
with ThreadPoolExecutor(4) as ex: rows=[r for x in ex.map(one,jobs) for r in x]
with open(os.path.join(ROOT,'reference/web/SOURCES.md'),'w') as f:
    f.write('| topic | file | query | page | author | licence |\n|---|---|---|---|---|---|\n')
    for r in rows: f.write('| '+' | '.join(str(x).replace('|','/').replace('\n',' ') for x in r)+' |\n')
for r in rows: print(r[0],r[1],r[5],r[3][:80] if r[1]=='ERR' else '')
