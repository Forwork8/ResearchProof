import test from 'node:test';
import assert from 'node:assert/strict';
import {zeroPrice,completedSources,retrieveFree,SEARCH_ENDPOINT} from '../server/monid';
const free={type:'PER_CALL',amount:0,currency:'USD'};
const nestedFree={type:'PER_CALL',amount:{value:0,currency:'USD'}};
const success={...SEARCH_ENDPOINT,status:'COMPLETED',runId:'synthetic-test',providerResponse:{httpStatus:200},price:free,billing:{actualCost:{value:0,currency:'USD'}},output:{results:[{title:'Test fixture',url:'https://example.com/',snippet:'Test only'}]}};
test('quoted cost fail-closed for wrong currency, paid, or unknown shape',()=>{
 assert.equal(zeroPrice(free),true);assert.equal(zeroPrice(nestedFree),true);
 for(const price of [{...nestedFree,amount:{value:0.01,currency:'USD'}},{...nestedFree,amount:{value:0,currency:'EUR'}},{...nestedFree,amount:{value:0,currency:'USD',fee:1}}])assert.equal(zeroPrice(price),false);
 for(const p of [null,{}, {...free,amount:.001},{...free,type:'PER_RESULT'},{...free,flatFee:1},{...free,currency:'EUR'}])assert.equal(zeroPrice(p),false);
});
test('completed run requires 2xx provider response, known endpoint and zero pricing',()=>{
 assert.equal(completedSources(success).receipt.actualUSD,0);assert.equal(completedSources({...success,billing:{reportedCost:{currency:'USD',value:0,unit:'MICRO_DOLLAR'}}}).receipt.actualUSD,0);
 for(const x of [{...success,providerResponse:undefined},{...success,providerResponse:{httpStatus:404}},{...success,endpoint:'/paid'},{...success,price:{...free,amount:.01}},{...success,billing:{actualCost:{value:1,currency:'USD'}}},{...success,billing:{reportedCost:{value:1,currency:'USD',unit:'MICRO_DOLLAR'}}}])assert.throws(()=>completedSources(x));
});
test('mocked inspect paid/unknown price prevents all execution calls',async()=>{
 let calls:string[]=[];const fake=(async(url:any)=>{calls.push(String(url));return new Response(JSON.stringify({...SEARCH_ENDPOINT,price:{...free,amount:.01}}),{status:200})}) as typeof fetch;
 await assert.rejects(retrieveFree('public research','mock-key',fake),/price/);assert.equal(calls.length,1);assert.ok(calls[0].endsWith('/inspect'));
});
test('mocked zero-price inspection and run return receipt through adapter',async()=>{
 let calls:string[]=[];const fake=(async(url:any,opts:any)=>{calls.push(String(url));assert.equal(opts.redirect,'error');if(String(url).endsWith('/run'))assert.deepEqual(JSON.parse(opts.body).input,{queryParams:{query:'public research'}});return new Response(JSON.stringify(calls.length===1?{...SEARCH_ENDPOINT,price:nestedFree}:{...success,price:nestedFree}),{status:200})}) as typeof fetch;
 const result=await retrieveFree('public research','mock-key',fake);assert.equal(calls.length,2);assert.equal(result.sources.length,1);assert.equal(result.receipt.httpStatus,200);
});
