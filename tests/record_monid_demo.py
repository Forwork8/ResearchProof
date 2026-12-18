"""Record genuine Monid retrieval, model-selected OpenUI layout, and local audit.
Run the production server with verified free model credentials first."""
from playwright.sync_api import sync_playwright
import os,pathlib,json
out=pathlib.Path('submission/demo');out.mkdir(exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None,headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 c=b.new_context(viewport={'width':1440,'height':900},device_scale_factor=1,accept_downloads=True,record_video_dir=str(out),record_video_size={'width':1440,'height':900})
 page=c.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto('http://127.0.0.1:8787/',wait_until='networkidle')
 page.get_by_role('heading',name='From answers to evidence.').wait_for()
 page.get_by_text('Live provider configured').wait_for()
 page.wait_for_timeout(3500)
 page.get_by_role('textbox',name='Research question').fill('Compare AI agent prompt injection evaluation benchmarks')
 page.get_by_role('button',name='Search evidence').click()
 actual=page.get_by_text('Monid live results · Thesys free model selected OpenUI panels',exact=True)
 actual.wait_for(timeout=60000)
 assert page.get_by_text('Search snippets are not independent factual verification.',exact=False).is_visible()
 page.get_by_text('Monid retrieval receipt',exact=True).click()
 assert page.get_by_text('Quoted cost: USD 0.00 · Reported cost: USD 0.00',exact=False).is_visible()
 page.wait_for_timeout(3000)
 page.screenshot(path='submission/screenshots/05-live-monid-model.png')
 page.wait_for_timeout(5000)
 page.get_by_role('button',name='Inspect evidence').first.click();page.get_by_role('dialog').wait_for()
 page.wait_for_timeout(3500);page.keyboard.press('Escape')
 page.get_by_label('Review M1').first.select_option('supports');page.wait_for_timeout(2500)
 page.get_by_role('button',name='Clean example').click()
 page.get_by_text('No supported non-painting text detected.',exact=False).wait_for(timeout=20000)
 page.get_by_role('heading',name='Local PDF instruction audit').scroll_into_view_if_needed()
 page.wait_for_timeout(5000)
 page.get_by_role('button',name='Hidden-text example').click()
 page.get_by_text('Page 1: non-painting text · instruction signal').wait_for(timeout=20000)
 page.get_by_text('Page 1: non-painting text · instruction signal').scroll_into_view_if_needed()
 page.wait_for_timeout(8000)
 with page.expect_download() as download:
  page.get_by_role('button',name='Export PDF audit').click()
 assert json.load(open(download.value.path()))['hidden'][0]['signal'] is True
 with page.expect_download() as download:
  page.get_by_role('button',name='Export evidence').click()
 evidence=json.load(open(download.value.path()));assert evidence['reviews']['M1']=='supports' and 'Thesys free model selected' in evidence['mode'] and evidence['monidReceipt']['actualUSD']==0
 (pathlib.Path('submission/evidence')/'verified-monid-model-ui-export.json').write_text(json.dumps(evidence,indent=2)+'\n')
 page.get_by_role('button',name='Inspect OpenUI Lang').click();page.get_by_text('root = Workspace',exact=False).scroll_into_view_if_needed()
 page.wait_for_timeout(6500)
 assert not errors,errors
 c.close();pathlib.Path(page.video.path()).rename(out/'researchproof-live-monid-model-demo.webm');b.close()
 print('PASS: live model-selected OpenUI layout, Monid sources explicitly labeled with zero-cost receipt, manual verdict, hidden-text audit, exports; actual browser recording complete.')
