const FREE_MODELS=['google/gemini-3.1-flash-lite-free'] as const;
export type ModelConfig={apiKey:string,baseURL?:string,model:string,label:string};
export function resolveModel(env:Record<string,string|undefined>):ModelConfig|null{
 if(env.ENABLE_MODEL!=='true')return null;
 if(env.MODEL_PROVIDER==='openai'){
  return env.ALLOW_PAID_MODEL==='true'&&env.OPENAI_API_KEY?{apiKey:env.OPENAI_API_KEY,model:env.OPENAI_MODEL||'gpt-4o-mini',label:'OpenAI'}:null;
 }
 const selected=env.THESYS_MODEL||FREE_MODELS[0];
 if(env.MODEL_PROVIDER&&env.MODEL_PROVIDER!=='thesys')return null;
 return env.THESYS_FREE_CONFIRMED==='true'&&env.THESYS_API_KEY&&FREE_MODELS.includes(selected as typeof FREE_MODELS[number])?{apiKey:env.THESYS_API_KEY,baseURL:'https://api.thesys.dev/v1',model:selected,label:'Thesys free model'}:null;
}
