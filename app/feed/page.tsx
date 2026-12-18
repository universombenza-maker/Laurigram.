import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function FeedPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/");
  const { data: profile } = await supabase.from("profiles").select("full_name,username,avatar_url,is_verified").eq("id",user.id).maybeSingle();
  return <main className="shell"><header className="topbar"><a className="brand" href="/"><span className="brand-mark">L</span> laurigram</a><form action="/auth/signout" method="post"><button className="admin-link" style={{background:"none",border:0,cursor:"pointer"}}>Terminar sessão</button></form></header><section style={{maxWidth:760,width:"100%",margin:"55px auto"}}><span className="eyebrow">O TEU ESPAÇO</span><h1 style={{fontFamily:"Manrope",fontSize:36}}>Olá, {profile?.full_name || user.email?.split("@")[0] || "amigo"} 👋</h1><p style={{color:"#b7adc8",lineHeight:1.7}}>A tua conta está ligada ao Supabase. Estamos a preparar o feed de publicações, fotografias, stories e interacções.</p><div className="auth-card" style={{marginTop:25}}><h2 style={{fontFamily:"Manrope"}}>O feed está a ser preparado</h2><p style={{color:"#b7adc8",lineHeight:1.7}}>Nesta primeira etapa confirmámos a autenticação e a ligação ao teu perfil. Ainda não publicamos nem mostramos dados fictícios.</p><a href="/" className="primary-btn" style={{marginTop:20}}>Voltar ao início <span>→</span></a></div></section></main>;
}