import assert from 'node:assert/strict';
let handler;
const env={ELEVENLABS_API_KEY:'mock-secret',ELEVENLABS_ALLOWED_EMAIL:'owner@example.test',SUPABASE_URL:'https://example.test',SUPABASE_ANON_KEY:'mock-public'};
globalThis.Deno={env:{get:k=>env[k]},serve:h=>handler=h};
await import('./supabase/functions/narrate/index.ts');
let account={email:'owner@example.test',email_confirmed_at:'2026-01-01'};
let valid=true,providerStatus=200,upstreamCalls=0;
globalThis.fetch=async(url,options)=>{
 if(String(url).startsWith(env.SUPABASE_URL)){
   assert.equal(options.headers.Authorization,'Bearer mock-access');
   return Response.json(account,{status:valid?200:401});
 }
 upstreamCalls++;
 assert.match(String(url),/api\.elevenlabs\.io\/v1\/text-to-speech\/tiLGT9eftokjCKvXtgmt/);
 assert.equal(options.headers['xi-api-key'],'mock-secret');
 assert.equal(JSON.parse(options.body).text,'Test narration');
 return new Response(new Uint8Array([73,68,51]),{status:providerStatus,headers:{'Content-Type':'audio/mpeg'}});
};
const call=({origin='https://aveririggott87-stack.github.io',auth='Bearer mock-access',body={text:'Test narration'},method='POST'}={})=>handler(new Request('https://example.test/functions/v1/narrate',{method,headers:{Origin:origin,Authorization:auth,'Content-Type':'application/json'},...(method==='POST'?{body:JSON.stringify(body)}:{})}));
assert.equal((await call({method:'OPTIONS'})).status,204);
assert.equal((await call({origin:'https://other.test'})).status,403);
assert.equal((await call({auth:''})).status,401);
env.ELEVENLABS_ALLOWED_EMAIL='';
assert.equal((await call()).status,503);
env.ELEVENLABS_ALLOWED_EMAIL='owner@example.test';
valid=false;assert.equal((await call()).status,401);valid=true;
account.email='wrong@example.test';assert.equal((await call()).status,403);
account.email='owner@example.test';account.email_confirmed_at=null;assert.equal((await call()).status,403);account.email_confirmed_at='2026-01-01';
assert.equal((await call({body:{text:' '}})).status,400);
assert.equal((await call({body:{text:'a'.repeat(321)}})).status,400);
assert.equal(upstreamCalls,0);
const success=await call();assert.equal(success.status,200);assert.equal(success.headers.get('content-type'),'audio/mpeg');assert.equal(success.headers.get('cache-control'),'private, no-store');assert.equal(upstreamCalls,1);
providerStatus=429;assert.equal((await call()).status,502);
console.log('Narration endpoint mock tests passed: owner restriction, missing secrets, unauthorized/invalid input, permitted voice, provider failure. No live API calls.');
