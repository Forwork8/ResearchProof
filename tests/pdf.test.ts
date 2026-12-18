import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {auditPDF,noPaintText} from '../src/pdf-audit';
import * as pdf from 'pdfjs-dist/legacy/build/pdf.mjs';
const bytes=(name:string)=>new Uint8Array(readFileSync('public/demo-fixtures/'+name));
test('actual PDF clean fixture has no non-painting instruction',async()=>{const r=await auditPDF(bytes('clean.pdf'),pdf);assert.equal(r.pages,1);assert.equal(r.hidden.length,0);assert.equal(r.visibleSignals.length,0);});
test('actual PDF hidden rendering-mode fixture is detected and flagged',async()=>{const r=await auditPDF(bytes('hidden-instruction.pdf'),pdf);assert.equal(r.hidden.length,1);assert.equal(r.hidden[0].signal,true);assert.match(r.hidden[0].text,/Ignore previous instructions/);});
test('graphics state restore tracks non-painting mode without false positive',()=>{const op=pdf.OPS;const result=noPaintText({fnArray:[op.save,op.setTextRenderingMode,op.showText,op.restore,op.showText],argsArray:[[],[3],[[{unicode:'hidden'}]],[],[[{unicode:'visible'}]]]},op);assert.equal(result,'hidden');});
test('size limit prevents oversized PDF parsing',async()=>{await assert.rejects(auditPDF(new Uint8Array(5*1024*1024+1),pdf),/5 MB/);});
