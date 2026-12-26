"""Espaces insécables françaises (avant ? ! : ; » et après «) dans les textes. À relancer après ajout de contenu : python3 scripts/typographie.py"""
import re,glob
N='\u00a0'
def fix(t): return re.sub(r'(?<=[\wÀ-ÿ’)…»%.°]) (?=[?!:;»])',N,t).replace('« ','«'+N)
for f in glob.glob('src/**/*.ts*',recursive=True):
    s=open(f).read()
    r=re.sub(r"'[^'\n]*'",lambda m: fix(m[0]) if re.search(r'[A-Za-zÀ-ÿ’]{2}',m[0]) else m[0],s)
    if f.endswith('.tsx'):
        r=re.sub(r'>[^<>{}=`\'"]*[A-Za-zÀ-ÿ’»] [?!:»][^<>{}=`\'"]*(?=[<{])',lambda m: fix(m[0]),r)
        r=re.sub(r'`[^`\n]*`',lambda m: re.sub(r'(?<=[A-Za-zÀ-ÿ’}»°]) (?=[!»]|[?:] ?[A-ZÀ-ÿa-z$`])',lambda q:N,m[0]) if ' ? ' not in m[0] and re.search(r'[A-Za-zÀ-ÿ’]{3,} ',m[0]) and '${' in m[0] and 'polygon' not in m[0] else m[0],r).replace('`« ','`«'+N)
    if r!=s: open(f,'w').write(r)
