#!/usr/bin/env python3
"""Counts semantics.json against the list of structures the generators announced while building (semantics.json.built.txt), checks ids and required fields.
usage: check_semantics.py [semantics.json]"""
import json,sys,collections
fn=sys.argv[1] if len(sys.argv)>1 else 'semantics.json'
D=json.load(open(fn));E=D['entries'] if isinstance(D,dict) else D
B=[l.strip() for l in open(fn+'.built.txt') if l.strip()]
ids=[e['id'] for e in E];dup=[k for k,v in collections.Counter(ids).items() if v>1];bd=[k for k,v in collections.Counter(B).items() if v>1]
miss=sorted(set(B)-set(ids));extra=sorted(set(ids)-set(B))
need=['id','type','position','bounds','interact','collision'];bad=[]
fin=lambda v:all(isinstance(x,(int,float)) and abs(x)<1e6 for x in v)
for e in E:
    if any(k not in e for k in need) or not fin(e['position']) or not fin(e['bounds']) or min(e['bounds'])<0:bad.append(e['id'])
    if e['type'] in('gear','wheel') and not e.get('movable'):bad.append(e['id']+' (no axis)')
print('semantics.json entries',len(E),'| structures announced by the generators',len(B),'| match',len(E)==len(B) and not miss and not extra)
print('duplicate ids',len(dup),dup[:8],bd[:4],'| missing',miss[:8],'| extra',extra[:8],'| bad records',len(bad),bad[:8])
print('types:',', '.join('%s %d'%t for t in collections.Counter(e['type'] for e in E).most_common()))
sys.exit(0 if len(E)==len(B) and not(dup or miss or extra or bad) else 1)
