import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.environ.get('W2_CACHE', os.path.join(ROOT, 'cache'))
os.makedirs(CACHE, exist_ok=True)
def cache(*p):
    f = os.path.join(CACHE, *p); os.makedirs(os.path.dirname(f), exist_ok=True); return f
