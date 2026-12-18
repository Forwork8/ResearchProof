"""Record the real application, using offline sample mode unless operator enables providers.
Requires Playwright, compatible Chromium, FFmpeg and the app on localhost.
This is a factual screen recording, not simulated results."""
from playwright.sync_api import sync_playwright
import os,time,pathlib,json
out=pathlib.Path('submission/demo');out.mkdir(exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None,headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 c=b.new_context(viewport={'width':1440,'height':900},device_scale_factor=1,accept_downloads=True,record_video_dir=str(out),record_video_size={'width':1440,'height':900})
 page=c.new_page();page.goto('http://127.0.0.1:8787/',wait_until='networkidle')
 page.get_by_role('heading',name='From answers to evidence.').wait_for()
 assert page.get_by_text('Sample mode available').is_visible(), 'This script is for offline verification only'
 page.wait_for_timeout(5000)
 page.get_by_role('button',name='Clean example').click()
 page.get_by_text('No supported non-painting text detected.',exact=False).wait_for()
 page.get_by_role('heading',name='Local PDF instruction audit').scroll_into_view_if_needed()
 page.wait_for_timeout(5500)
 page.get_by_role('button',name='Hidden-text example').click()
 page.get_by_text('Page 1: non-painting text · instruction signal').wait_for()
 page.get_by_text('Page 1: non-painting text · instruction signal').scroll_into_view_if_needed()
 page.wait_for_timeout(9500)
 with page.expect_download() as download:
  page.get_by_role('button',name='Export PDF audit').click()
 data=json.load(open(download.value.path()));assert data['hidden'][0]['signal'] is True
 page.wait_for_timeout(2000)
 page.get_by_role('button',name='Compare AI agent defenses').click()
 page.get_by_role('heading',name='Compare evidence').scroll_into_view_if_needed()
 page.wait_for_timeout(6500)
 page.get_by_label('Review S1').first.select_option('supports')
 page.wait_for_timeout(4000)
 page.get_by_role('button',name='Inspect evidence').first.click()
 page.get_by_role('dialog').wait_for()
 page.wait_for_timeout(6500)
 page.keyboard.press('Escape')
 page.get_by_role('heading',name='Review queue').scroll_into_view_if_needed()
 page.wait_for_timeout(3500)
 with page.expect_download() as download:
  page.get_by_role('button',name='Export evidence').click()
 assert json.load(open(download.value.path()))['reviews']['S1']=='supports'
 page.get_by_role('button',name='Inspect OpenUI Lang').click()
 page.get_by_text('root = Workspace',exact=False).scroll_into_view_if_needed()
 page.wait_for_timeout(6500)
 c.close();pathlib.Path(page.video.path()).rename(out/'researchproof-offline-demo.webm')
 b.close()
 print('Actual offline browser demo recorded:',out/'researchproof-offline-demo.webm')
