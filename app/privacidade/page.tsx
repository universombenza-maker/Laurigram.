import { createClient } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/admin";
import BrandLogo from "@/components/brand-logo";

export default async function PrivacyPage() {
  let admin = false;
  try { const supabase = await createClient(); const { data: { user } } = await supabase.auth.getUser(); admin = isAdminEmail(user?.email); } catch {}
  return <main className="shell"><header className="topbar"><a className="brand" href="/"><BrandLogo size={40}/> laurigram</a></header><article style={{maxWidth:760,margin:"60px auto",lineHeight:1.8,color:"#d8cde9",width:"100%"}}><h1>Política de Privacidade</h1><p>O Laurigram está em desenvolvimento. Esta página será actualizada com informação completa sobre os dados recolhidos, a sua utilização, armazenamento, segurança e os direitos dos utilizadores antes do lançamento público.</p><p>Para questões de privacidade, contacte a equipa do Laurigram através dos canais oficiais que serão publicados nesta página.</p><p style={{color:"#8f829f",fontSize:12}}>Última actualização: Dezembro de 2026.</p>{admin && <p style={{textAlign:"right",marginTop:70}}><a href="/admin" aria-label="Acesso administrativo" title="Acesso administrativo" style={{display:"inline-block",width:9,height:9,borderRadius:"50%",background:"#9b6cff"}}/></p>}</article></main>;
}