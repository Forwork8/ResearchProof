from playwright.sync_api import sync_playwright
import json, os
os.makedirs('submission/screenshots',exist_ok=True)
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None,headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 context=browser.new_context(viewport={'width':1440,'height':900},device_scale_factor=1,accept_downloads=True)
 page=context.new_page()
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto('http://127.0.0.1:8787/',wait_until='networkidle')
 page.get_by_role('heading',name='From answers to evidence.').wait_for()
 page.screenshot(path='submission/screenshots/01-workspace.png')
 page.get_by_role('button',name='Compare AI agent defenses').click()
 page.get_by_role('heading',name='Compare evidence').wait_for()
 page.get_by_label('Review S1').first.select_option('supports')
 assert page.get_by_text('Supports claim',exact=True).count()>0
 page.get_by_role('button',name='Inspect evidence').first.click()
 page.get_by_role('dialog').wait_for()
 page.keyboard.press('Escape')
 page.get_by_role('dialog').wait_for(state='hidden')
 page.get_by_role('button',name='Clean example').click()
 page.get_by_text('No supported non-painting text detected.',exact=False).wait_for(timeout=20000)
 page.get_by_role('button',name='Hidden-text example').click()
 page.get_by_text('Page 1: non-painting text · instruction signal').wait_for(timeout=20000)
 page.get_by_role('heading',name='Local PDF instruction audit').scroll_into_view_if_needed()
 page.screenshot(path='submission/screenshots/02-hidden-pdf.png')
 with page.expect_download() as dl:
  page.get_by_role('button',name='Export PDF audit').click()
 data=json.load(open(dl.value.path()));assert data['hidden'][0]['signal'] is True
 with page.expect_download() as dl:
  page.get_by_role('button',name='Export evidence').click()
 data=json.load(open(dl.value.path()));assert data['reviews']['S1']=='supports'
 page.locator('input[type=file]').set_input_files('public/demo-fixtures/hidden-instruction.pdf')
 page.get_by_text('Page 1: non-painting text · instruction signal').wait_for()
 page.locator('input[type=file]').set_input_files({'name':'over-limit.pdf','mimeType':'application/pdf','buffer':b'x'*(5*1024*1024+1)})
 page.get_by_text('PDF exceeds 5 MB.').wait_for()
 assert page.get_by_role('button',name='Export PDF audit').count()==0
 assert not errors,errors
 context.close()
 mobile=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,device_scale_factor=1,has_touch=True)
 mp=mobile.new_page();mp.goto('http://127.0.0.1:8787/',wait_until='networkidle')
 mp.get_by_role('heading',name='From answers to evidence.').wait_for()
 width=mp.evaluate('({window:innerWidth,document:document.documentElement.scrollWidth})');print('mobile widths',width);assert width['document']<=390 and width['window']<=390,width
 mp.screenshot(path='submission/screenshots/03-mobile.png')
 mp.get_by_role('button',name='Hidden-text example').click()
 mp.get_by_text('Page 1: non-painting text · instruction signal').wait_for(timeout=20000)
 mp.get_by_role('button',name='Compare AI agent defenses').click()
 mp.get_by_role('heading',name='Compare evidence').wait_for()
 assert mp.evaluate('document.documentElement.scrollWidth')<=390
 mp.get_by_role('button',name='Inspect OpenUI Lang').click()
 assert mp.get_by_text('root = Workspace',exact=False).is_visible()
 print('BROWSER PASS: desktop, mobile, OpenUI layout, human review, both PDFs, both exports; no page errors')
 browser.close()
