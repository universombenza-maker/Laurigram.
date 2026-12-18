import { createClient } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/admin";
import { redirect } from "next/navigation";
import BrandLogo from "@/components/brand-logo";

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/");
  if (!isAdminEmail(user.email)) redirect("/feed");
  return <main className="shell"><header className="topbar"><a className="brand" href="/"><BrandLogo size={40}/> laurigram</a><span className="top-note">Área reservada</span></header><section style={{maxWidth:900,width:"100%",margin:"50px auto"}}><span className="eyebrow">CENTRO DE CONTROLO</span><h1 style={{fontFamily:"Manrope",fontSize:38}}>Painel administrativo</h1><p style={{color:"#b7adc8"}}>Sessão autorizada para {user.email}.</p><div className="auth-card" style={{marginTop:25}}><h2 style={{fontFamily:"Manrope"}}>Painel em construção</h2><p style={{color:"#b7adc8",lineHeight:1.8}}>A próxima etapa liga aqui a gestão de utilizadores, pedidos de créditos, verificações, levantamentos, Mercado Kwanza e campanhas de anúncios. As operações financeiras só serão activadas depois de validar as permissões e funções seguras da base de dados.</p></div></section></main>;
}