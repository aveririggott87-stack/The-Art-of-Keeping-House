// Deploy this named function to your existing Supabase project. Never expose the
// ElevenLabs key in the website; access is restricted to the owner's verified email.
const originAllowed = 'https://aveririggott87-stack.github.io';
const voiceId = 'tiLGT9eftokjCKvXtgmt';
const modelId = 'eleven_flash_v2_5';
const json = (body: unknown, status: number, headers: HeadersInit) =>
  new Response(JSON.stringify(body), {status, headers: {...headers, 'Content-Type': 'application/json'}});
Deno.serve(async (req) => {
  const origin = req.headers.get('Origin');
  const cors = {
    'Access-Control-Allow-Origin': originAllowed,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
    'Vary': 'Origin',
  };
  if (origin && origin !== originAllowed) return json({error:'Origin not allowed'},403,cors);
  if (req.method === 'OPTIONS') return new Response(null,{status:204,headers:cors});
  if (req.method !== 'POST') return json({error:'Method not allowed'},405,cors);
  const key = Deno.env.get('ELEVENLABS_API_KEY');
  const owner = (Deno.env.get('ELEVENLABS_ALLOWED_EMAIL') || '').trim().toLowerCase();
  const project = Deno.env.get('SUPABASE_URL');
  const anon = Deno.env.get('SUPABASE_ANON_KEY');
  if (!key || !owner || !project || !anon) return json({error:'Narrator is not configured'},503,cors);
  const bearer = req.headers.get('Authorization');
  if (!bearer?.startsWith('Bearer ')) return json({error:'Sign in required'},401,cors);
  try {
    const check = await fetch(project+'/auth/v1/user',{headers:{Authorization:bearer,apikey:anon}});
    if (!check.ok) return json({error:'Sign in required'},401,cors);
    const account = await check.json();
    if (!account.email_confirmed_at || String(account.email||'').toLowerCase()!==owner) return json({error:'Narrator access denied'},403,cors);
    const raw = await req.text();
    if (raw.length>3500) return json({error:'Request too long'},413,cors);
    let text:string;
    try {text = JSON.parse(raw).text;} catch {return json({error:'Invalid request'},400,cors);}
    if (typeof text!=='string'||!text.trim()||text.length>320) return json({error:'Speech must have 1–320 characters'},400,cors);
    const result = await fetch('https://api.elevenlabs.io/v1/text-to-speech/'+voiceId+'?output_format=mp3_44100_128', {
      method:'POST',
      headers:{'xi-api-key':key,'Content-Type':'application/json',Accept:'audio/mpeg'},
      body:JSON.stringify({text:text.trim(),model_id:modelId,voice_settings:{stability:.55,similarity_boost:.75}}),
      signal:AbortSignal.timeout(20000),
    });
    if (!result.ok) return json({error:'Narration provider unavailable'},502,cors);
    return new Response(result.body,{status:200,headers:{...cors,'Content-Type':'audio/mpeg','Cache-Control':'private, no-store'}});
  } catch {return json({error:'Narration provider unavailable'},502,cors);}
});
