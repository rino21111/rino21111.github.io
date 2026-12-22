"""Refresh the ?v= stamps in index.html after editing js/ or css/: python3 lab/stamp.py"""
import re,hashlib
s=open('index.html').read();n=[]
def f(m):
    h=hashlib.sha256(open(m[1],'rb').read()).hexdigest()[:8]
    if h!=m[2]: n.append(m[1])
    return m[1]+'?v='+h
s=re.sub(r'((?:css|js)/[\w./-]+)\?v=(\w+)',f,s);open('index.html','w').write(s);print('stamped',n)
