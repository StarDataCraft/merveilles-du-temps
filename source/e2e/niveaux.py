"""Parcours réel de chaque niveau terminé, dans les trois versions, au format téléphone.
Aide 1 à 5, puis validation par le bouton normal : la solution montrée doit être acceptée par le jeu."""
import pathlib, sys, json
from playwright.sync_api import sync_playwright
URL='file://'+str(pathlib.Path('dist-single/index.html').resolve())
SHOTS=len(sys.argv)>1
MODES=['Promenade tranquille','Exploration attentive','Découverte approfondie']
res=[];errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':390,'height':844}); pg=c.new_page()
    pg.on('pageerror',lambda e: errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto(URL); pg.evaluate("localStorage.setItem('merveilles-du-temps.v1', JSON.stringify({reglages:{calme:true,sons:false}}))"); pg.goto(URL+'#registre'); pg.reload()
    ids=json.loads(pathlib.Path('e2e/ids.json').read_text())
    for i in ids:
        for k,m in enumerate(MODES):
            dia=i in('universel','rocher')
            if dia and k: continue
            pg.goto(URL+'#atlas'); pg.locator('.atlas').wait_for(); pg.goto(URL+'#niveau-'+i); pg.wait_for_timeout(60)
            if not dia: pg.get_by_role('radio',name=m).click()
            pg.get_by_role('button',name='Commencer',exact=True).click(); pg.wait_for_timeout(60)
            if SHOTS and k==1 or SHOTS and dia: pg.screenshot(path=f'/tmp/s/n-{i}.png',full_page=True)
            over=pg.evaluate('document.documentElement.scrollWidth>innerWidth+1')
            ok=False
            if dia:
                for _ in range(8):
                    if pg.locator('.salon ~ .opts .opt').count(): pg.locator('.salon ~ .opts .opt').first.click(); pg.wait_for_timeout(30)
            else:
                pg.locator('.playbar .aide').click()
                for _ in range(4): pg.get_by_role('button',name='Une aide de plus').click(); pg.wait_for_timeout(30)
                if SHOTS and k==1: pg.screenshot(path=f'/tmp/s/f-{i}.png',full_page=True)
                pg.get_by_role('button',name='Fermer',exact=True).click()
            for _ in range(4):
                if pg.get_by_text('Quelle belle découverte !').count(): ok=True;break
                q=pg.locator('.check')
                if q.count(): q.first.click(timeout=2000)
                pg.wait_for_timeout(100 if i!='typographe' else 1000)
            ok=ok or pg.get_by_text('Quelle belle découverte !').count()>0
            res.append((i,m,ok,over))
    done=pg.evaluate("Object.keys(JSON.parse(localStorage.getItem('merveilles-du-temps.v1')).faits).length"); pg.reload(); again=pg.evaluate("Object.keys(JSON.parse(localStorage.getItem('merveilles-du-temps.v1')).faits).length")
    b.close()
bad=[r for r in res if not r[2] or r[3]]
print(f'{len(res)} parcours, {len(res)-len(bad)} réussis, niveaux enregistrés {done}, après actualisation {again}'); print('à revoir',bad); print('erreurs',errs[:8])
sys.exit(1 if bad or errs else 0)
