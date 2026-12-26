import sys,json
from playwright.sync_api import sync_playwright
# usage: shot.py out.png route [js] [w] [h] [full]
import pathlib
URL='file://'+str(pathlib.Path('dist-single/index.html').resolve())
def main(items,w=390,h=844,**k):
    with sync_playwright() as p:
        b=p.chromium.launch(); c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1,color_scheme=k.get('scheme','light')); pg=c.new_page(); errs=[]
        pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None); pg.on('pageerror',lambda e: errs.append('PE '+str(e)))
        for out,route,act in items:
            pg.goto(URL+'#'+route); pg.reload(); pg.wait_for_timeout(350)
            for a in act:
                pg.get_by_text(a,exact=False).first.click(); pg.wait_for_timeout(150)
            pg.wait_for_timeout(300); pg.screenshot(path=out,full_page=k.get('full',False))
        print('erreurs',errs[:6]); b.close()
if __name__=='__main__':
    items=json.loads(sys.argv[1]); kw=json.loads(sys.argv[2]) if len(sys.argv)>2 else {}
    main(items,**kw)
