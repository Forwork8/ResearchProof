import {normalizeMonid} from '../src/evidence';
export const SEARCH_ENDPOINT={provider:'tinyfish',endpoint:'/free/search'} as const;
export function zeroPrice(value:unknown):boolean {
 if(!value||typeof value!=='object')return false;
 const p=value as Record<string,unknown>;
 if(p.type!=='PER_CALL'||(p.flatFee!=null&&p.flatFee!==0))return false;
 if(p.amount===0)return p.currency==='USD';
 if(!p.amount||typeof p.amount!=='object')return false;
 const money=p.amount as Record<string,unknown>;
 return money.value===0&&money.currency==='USD'&&(p.currency==null||p.currency==='USD')&&Object.keys(money).every(k=>k==='value'||k==='currency');
}
export function completedSources(raw:any){
 const code=raw?.providerResponse?.httpStatus;
 if(raw?.status!=='COMPLETED'||!Number.isInteger(code)||code<200||code>=300)throw Error('Monid run unavailable or provider returned an error. No result fabricated.');
 if(raw.provider!==SEARCH_ENDPOINT.provider||raw.endpoint!==SEARCH_ENDPOINT.endpoint||!zeroPrice(raw.price))throw Error('Monid returned unexpected endpoint or price; further retrieval disabled for this request.');
 const charges=[raw.billing?.actualCost,raw.billing?.reportedCost,raw.cost].filter(x=>x!=null);
 if(charges.some(c=>c.currency!=='USD'||c.value!==0||(c.unit!=null&&!['MICRO_DOLLAR','DOLLAR','USD'].includes(c.unit))))throw Error('Monid reported nonzero or unclear actual cost. Stop and inspect account billing.');
 const sources=normalizeMonid(raw.output);
 if(!sources.length)throw Error('No usable source records returned. No results fabricated.');
 return {sources,receipt:{provider:SEARCH_ENDPOINT.provider,endpoint:SEARCH_ENDPOINT.endpoint,runId:typeof raw.runId==='string'?raw.runId.slice(0,100):null,httpStatus:code,quotedUSD:0,actualUSD:charges.length?0:null}};
}
export async function retrieveFree(query:string,key:string,request:typeof fetch=fetch){
 const headers={Authorization:'Bearer '+key,'Content-Type':'application/json'};
 async function call(pathname:string,body?:unknown){
  const response=await request('https://api.monid.ai'+pathname,{method:body?'POST':'GET',headers,body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(15000),redirect:'error'});
  if(!response.ok)throw Error('Monid request failed: '+response.status);
  return response.json();
 }
 const inspected=await call('/v1/inspect',SEARCH_ENDPOINT);
 if(inspected?.provider!==SEARCH_ENDPOINT.provider||inspected?.endpoint!==SEARCH_ENDPOINT.endpoint||!zeroPrice(inspected?.price))throw Error('Current search price could not be verified as zero. No execution performed.');
 let raw=await call('/v1/run',{...SEARCH_ENDPOINT,input:{queryParams:{query}}});
 if(raw?.status==='RUNNING'&&typeof raw.runId==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(raw.runId)){
  const runId=raw.runId;
  for(let i=0;i<10&&raw.status==='RUNNING';i++){await new Promise(r=>setTimeout(r,1200));raw=await call('/v1/runs/'+encodeURIComponent(runId));}
 }
 return completedSources(raw);
}
