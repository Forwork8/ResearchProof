import {suspicious} from './evidence';
export type PdfAudit = {pages:number,examined:number,hidden:{page:number,text:string,signal:boolean}[],visibleSignals:{page:number,text:string}[],truncated:boolean};
type Ops={setTextRenderingMode:number,showText:number,save:number,restore:number};
export function noPaintText(list:{fnArray:number[],argsArray:any[]},ops:Ops){
 let mode=0; const stack:number[]=[];const rows:string[]=[];
 for(let i=0;i<list.fnArray.length;i++){
  const op=list.fnArray[i],args=list.argsArray[i];
  if(op===ops.save)stack.push(mode);
  else if(op===ops.restore)mode=stack.pop()??0;
  else if(op===ops.setTextRenderingMode)mode=Number(args?.[0]);
  else if(op===ops.showText&&(mode===3||mode===7)){
   const t=(Array.isArray(args?.[0])?args[0]:[]).map((g:any)=>typeof g==='object'&&g?String(g.unicode??''):'').join('');
   if(t.trim())rows.push(t);
  }
 }
 return rows.join(' ').slice(0,12000);
}
type Parser={OPS:Ops,getDocument:(options:any)=>{promise:Promise<any>,destroy:()=>Promise<void>}};
export async function auditPDF(bytes:Uint8Array,parser:Parser):Promise<PdfAudit>{
 if(bytes.byteLength>5*1024*1024)throw Error('PDF exceeds the 5 MB local inspection limit.');
 const task=parser.getDocument({data:bytes,isEvalSupported:false,enableXfa:false,disableFontFace:true,useSystemFonts:true});
 try{
  const doc=await task.promise;const result:PdfAudit={pages:doc.numPages,examined:Math.min(doc.numPages,20),hidden:[],visibleSignals:[],truncated:doc.numPages>20};
  for(let i=1;i<=result.examined;i++){
   const p=await doc.getPage(i);const [content,ops]=await Promise.all([p.getTextContent(),p.getOperatorList()]);
   const text=content.items.map((v:any)=>typeof v.str==='string'?v.str:'').join(' ').slice(0,12000);
   const hidden=noPaintText(ops,parser.OPS);
   if(hidden)result.hidden.push({page:i,text:hidden,signal:suspicious(hidden)});
   if(suspicious(text))result.visibleSignals.push({page:i,text:text.slice(0,1000)});
   p.cleanup();
  }
  return result;
 }finally{await task.destroy();}
}
