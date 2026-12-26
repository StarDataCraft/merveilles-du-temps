"""Aucun débordement horizontal, à 360 px, avec le plus grand texte, sur tous les écrans."""
import pathlib,json,sys
from playwright.sync_api import sync_playwright
URL='file://'+str(pathlib.Path('dist-single/index.html').resolve())
ids=json.loads(pathlib.Path('e2e/ids.json').read_text())
R=['accueil','atlas','salle-3','carte','region-01','region-28','monde','galeries','registre','style-vitrail','saison','musee','musee-creations','musee-expos','vie','scene-cuisine','souvenir-cuisine-moulin','ensemble','reglages','propos']+['niveau-'+i for i in ids]
bad=[]
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,t in ((360,22),(360,34),(768,22)):
        c=b.new_context(viewport={'width':w,'height':740}); pg=c.new_page(); pg.goto(URL); pg.evaluate("t=>localStorage.setItem('merveilles-du-temps.v1', JSON.stringify({reglages:{calme:true,taille:t}}))",t); pg.reload()
        for r in R:
            pg.goto(URL+'#'+r); pg.wait_for_timeout(70)
            q=lambda: pg.evaluate("""()=>{const W=innerWidth;const o=[...document.querySelectorAll('main *')].filter(e=>!e.closest('svg,.strip,.plomb')&&e.getBoundingClientRect().right>W+1&&!e.matches('.vh')).map(e=>e.className||e.tagName);return [document.documentElement.scrollWidth-W,o.slice(0,3)]}""")
            x=q()
            if x[0]>1 or x[1]: bad.append((w,t,r,x))
            if r.startswith('niveau'):
                pg.get_by_role('button',name='Commencer',exact=True).click(); pg.wait_for_timeout(40); x=q()
                if x[0]>1 or x[1]: bad.append((w,t,r+' (jeu)',x))
        c.close()
    b.close()
print(len(bad),'débordements'); [print(x) for x in bad[:40]]; sys.exit(bool(bad))
