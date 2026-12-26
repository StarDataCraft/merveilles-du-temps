"""Ateliers libres, exposition, souvenirs (texte, voix, photo, dessin), exportation, restauration, hors connexion. Sur la version de production."""
import os,signal,subprocess,time,json,sys,pathlib
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['npx','vite','preview','--port','4179','--strictPort'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,start_new_session=True); time.sleep(2.5)
U='http://localhost:4179/'; out=[]; errs=[]
def ok(n,c): out.append((n,bool(c))); print('ok ' if c else 'KO ',n)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']); c=b.new_context(viewport={'width':390,'height':844},permissions=['microphone'],accept_downloads=True); pg=c.new_page(); pg.on('pageerror',lambda e: errs.append(str(e)))
    def go(r): pg.goto(U+'#'+r); pg.wait_for_timeout(150)
    go('reglages'); pg.get_by_role('radio',name='Sans animation').click()
    # ateliers libres
    LIB={'mosaique':'mosaique','rosace':'rosace','enluminure':'','carillon':'cloche','typographe':'casse','jardin':'','fable':'txt','heures':'','points':'','jacquard':'','braille':'mot','lampe-fleur':'','cinema':'','parfum':'','facade':'','silhouette':''}
    for i,k in LIB.items():
        go('niveau-'+i); pg.get_by_role('button',name='librement').click(); pg.wait_for_timeout(60)
        if k=='cloche': [pg.locator('.bells button').nth(j).click() for j in (0,2,3)]
        if k=='casse': [pg.locator('.casse button').nth(j).click() for j in (1,4,2)]
        if k=='txt': pg.fill('#fable','Une horloge dit au vent :\nTu passes, et moi j’attends.')
        if k=='mot': pg.fill('#mot','Zoé')
        if k in('mosaique','rosace'): pg.locator('.stage .hit').nth(3).click()
        pg.get_by_role('button',name='Garder cette création').click(); pg.wait_for_timeout(60)
        if not pg.get_by_text('Votre création est au musée').count(): ok('atelier '+i,False)
    go('musee-creations'); ok('16 créations accrochées et affichées',pg.locator('.creas figure').count()==16 and pg.get_by_text('ne peut pas être affichée').count()==0)
    pg.screenshot(path='/tmp/s/creas.png',full_page=True)
    # mauvaise réponse puis aide proposée
    go('niveau-rosace'); pg.get_by_role('button',name='Commencer',exact=True).click()
    for _ in range(2): pg.locator('.check').click()
    ok('aide proposée après deux essais',pg.get_by_text('un petit coup de pouce').count()==1); pg.get_by_role('button',name='Oui, un petit').click(); ok('premier indice affiché',pg.get_by_text('Orientation douce').count()==1)
    pg.get_by_role('button',name='Passer').click(); ok('niveau passé, à retrouver',pg.get_by_text('Vous pourrez revenir').count()==1)
    # clavier
    go('niveau-pascaline'); pg.get_by_role('radio',name='Promenade').click(); pg.get_by_role('button',name='Commencer',exact=True).focus(); pg.keyboard.press('Enter'); pg.wait_for_timeout(50)
    for n,k in (('unités',5),('dizaines',2)):
        pg.get_by_role('button',name='roue des '+n).focus(); [pg.keyboard.press('Enter') for _ in range(k)]
    pg.locator('.check').focus(); pg.keyboard.press('Enter'); ok('niveau réussi entièrement au clavier',pg.get_by_text('Quelle belle découverte').count()==1)
    # souvenir complet
    go('scene-cuisine'); pg.get_by_role('button',name='Moulin à café').last.click(); pg.get_by_role('button',name='Raconter',exact=True).click(); pg.wait_for_timeout(100)
    ok('micro bloqué sans accord',pg.get_by_role('button',name='Enregistrer la voix').is_disabled()); pg.check('#accord'); pg.get_by_role('button',name='Enregistrer la voix').click(); pg.wait_for_timeout(1500); pg.get_by_role('button',name='Arrêter').click(); pg.wait_for_timeout(400); ok('enregistrement audio',pg.locator('.ajout audio').count()==1)
    pg.fill('#recit','Le café du dimanche. <b>Tel quel</b>'); pg.locator('input[accept="image/*"]').set_input_files('public/icone-192.png')
    pg.get_by_role('button',name='Dessiner').click(); bx=pg.locator('canvas').bounding_box(); pg.mouse.move(bx['x']+50,bx['y']+50); pg.mouse.down(); pg.mouse.move(bx['x']+200,bx['y']+160); pg.mouse.up(); pg.get_by_role('button',name='Garder le dessin').click(); pg.wait_for_timeout(200)
    pg.get_by_role('button',name='Ajouter un titre').click(); pg.fill('#s-qui','Jeanne'); pg.fill('#s-quand','Vers 1962'); pg.get_by_role('button',name='Garder ce souvenir').click(); pg.wait_for_timeout(500)
    ok('souvenir gardé avec voix, photo et dessin',pg.locator('.media audio').count()==1 and pg.locator('.media img').count()==2 and pg.get_by_text('<b>Tel quel</b>').count()==1)
    pg.reload(); pg.wait_for_timeout(500); ok('souvenir présent après actualisation',pg.locator('.media audio').count()==1 and pg.locator('audio').evaluate('a=>new Promise(r=>{if(a.readyState>0)r(true);a.onloadedmetadata=()=>r(true);a.onerror=()=>r(false);a.load()})'))
    # exposition
    go('musee-expos'); pg.get_by_role('button',name='La poésie de la lumière').click(); pg.wait_for_timeout(200)
    for q in range(3): pg.locator('.opt').nth([0,3,-1][q] if q<2 else pg.locator('.opt').count()-1).click()
    pg.get_by_role('button',name='Ouvrir l’exposition').click(); pg.wait_for_timeout(200); ok('exposition de trois pièces, dont un souvenir',pg.locator('.mur figure').count()==3); pg.screenshot(path='/tmp/s/expo.png',full_page=True)
    # exportation
    go('vie')
    with pg.expect_download() as d: pg.get_by_role('button',name='Enregistrer une copie complète').click()
    d.value.save_as('/tmp/copie.json'); J=json.load(open('/tmp/copie.json')); ok('copie complète exportée',J['souvenirs'][0]['audio'].startswith('data:audio') and len(J['progres']['creations'])==16)
    with pg.expect_download() as d: pg.get_by_role('button',name='Enregistrer mon album').click()
    d.value.save_as('/tmp/album.html'); t=open('/tmp/album.html').read(); ok('album lisible, texte protégé','&lt;b&gt;Tel quel' in t and '<audio' in t)
    c2=b.new_context(viewport={'width':390,'height':844}); q=c2.new_page(); q.goto(U+'#reglages'); q.wait_for_timeout(200); q.locator('input[type=file]').set_input_files('/tmp/copie.json'); q.wait_for_timeout(500); ok('copie restaurée sur un autre appareil',q.get_by_text('avec 1 souvenir').count()==1); q.goto(U+'#musee-creations'); q.wait_for_timeout(200); ok('créations retrouvées',q.locator('.creas figure').count()==16)
    q.goto(U+'#reglages'); q.wait_for_timeout(100); q.locator('input[type=file]').set_input_files('/tmp/album.html'); q.wait_for_timeout(300); ok('fichier étranger refusé sans dommage',q.get_by_text('Rien n’a été changé').count()==1)
    # voix absente
    pg.wait_for_timeout(100); go('salle-3'); pg.get_by_role('button',name='Écouter').first.click(); pg.wait_for_timeout(5600); ok('absence de voix expliquée, texte intact',pg.get_by_text('Tous les textes restent affichés').count()==1 or pg.get_by_role('button',name='Pause').count()==1)
    # hors connexion
    pg.goto(U); pg.wait_for_timeout(1500); pg.reload(); pg.wait_for_timeout(500); c.set_offline(True)
    try: pg.reload(); pg.wait_for_timeout(500); ok('ouverture sans connexion',pg.get_by_text('Entrer dans la salle').count()==1)
    except Exception as e: ok('ouverture sans connexion (https requis hors localhost)',False)
    c.set_offline(False)
    # stockage refusé
    c3=b.new_context(); r=c3.new_page(); r.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new Error('x')}});Object.defineProperty(window,'indexedDB',{get(){throw new Error('x')}})"); r.goto(U); r.wait_for_timeout(300); ok('jeu utilisable sans stockage',r.get_by_text('Entrer dans la salle').count()==1 and r.get_by_text('n’enregistre pas les progrès').count()==1)
    b.close()
finally: os.killpg(srv.pid,signal.SIGTERM)
print(sum(x for _,x in out),'/',len(out),'erreurs JS',errs[:5]); sys.exit(0 if all(x for _,x in out) and not errs else 1)
