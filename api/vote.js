const questions=require('../questions.json');
const crypto=require('node:crypto');
module.exports=async(req,res)=>{res.setHeader('Cache-Control','no-store');if(req.method!=='POST')return res.status(405).json({error:'Método inválido'});try{const {eleitor,codigo,votos}=req.body||{};if(typeof eleitor!=='string'||!eleitor.trim()||eleitor.length>100||typeof codigo!=='string'||codigo.length>80||!Array.isArray(votos)||votos.length!==14)return res.status(400).json({error:'Dados inválidos.'});const codes=(process.env.VOTER_CODES||'').split(',').map(x=>x.trim()).filter(Boolean);if(!codes.includes(codigo.trim()))return res.status(403).json({error:'Código individual inválido.'});const seen=new Set();for(const v of votos){const q=questions[v?.pergunta];if(!q||seen.has(v.pergunta)||v.etapa!==q.stage||typeof v.voto!=='string'||(v.voto!=='BRANCO'&&!Object.hasOwn(q.options,v.voto)))return res.status(400).json({error:'Voto inválido.'});seen.add(v.pergunta)}const key=process.env.SUPABASE_SECRET_KEY;const r=await fetch(process.env.SUPABASE_URL+'/rest/v1/ballots',{method:'POST',headers:{apikey:key,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({code_hash:crypto.createHash('sha256').update(codigo.trim()).digest('hex'),eleitor:eleitor.trim(),votos})});if(r.status===409)return res.status(409).json({error:'Este código já registrou uma votação.'});if (!r.ok) {
  const detail = await r.json().catch(() => ({}));
  console.error('SUPABASE_ERROR', {
    status: r.status,
    code: detail.code || 'unknown'
  });
  throw Error('database');
};return res.status(200).json({ok:true})}catch{return res.status(500).json({error:'Não foi possível confirmar o registro. Verifique com o organizador antes de tentar novamente.'})}};
