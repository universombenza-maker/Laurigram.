import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import PostComposer from "@/components/post-composer";
import PostList from "@/components/post-list";
import BrandLogo from "@/components/brand-logo";
import SponsoredAds from "@/components/sponsored-ads";

export default async function FeedPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/");
  const [{ data: profile }, { data: posts }, { data: ads }] = await Promise.all([
    supabase.from("profiles").select("full_name,username,avatar_url,is_verified,is_verified_until,account_status,suspended_until").eq("id", user.id).maybeSingle(),
    supabase.from("laurigram_posts").select("id,user_id,content,image_urls,created_at").order("created_at", { ascending: false }).limit(30),
    supabase.from("laurigram_ad_campaigns").select("id,title,body,image_url,destination_url").eq("status","active").or("starts_at.is.null,starts_at.lte."+new Date().toISOString()).or("ends_at.is.null,ends_at.gt."+new Date().toISOString()).order("created_at",{ascending:false}).limit(5)
  ]);
  const userIds = [...new Set((posts || []).map(p => p.user_id))];
  const { data: authors } = userIds.length ? await supabase.from("profiles").select("id,full_name,username,avatar_url,is_verified,is_verified_until").in("id", userIds) : { data: [] };
  const authorMap = Object.fromEntries((authors || []).map(a => [a.id, a]));
  return <main className="shell"><header className="topbar"><a className="brand" href="/"><BrandLogo size={40}/> laurigram</a><div style={{display:"flex",alignItems:"center",gap:18}}><a className="top-note" href="/dashboard">Meu painel</a><a className="top-note" href="/privacidade">Privacidade</a><form action="/auth/signout" method="post"><button className="admin-link" style={{background:"none",border:0,cursor:"pointer"}}>Sair</button></form></div></header>
    <section className="feed-layout"><aside className="feed-sidebar"><div className="profile-mini"><div className="avatar-circle">{(profile?.full_name || user.email || "L").slice(0,1).toUpperCase()}</div><div><strong>{profile?.full_name || "A tua conta"}</strong><span>@{profile?.username || "utilizador"}</span></div></div><p className="sidebar-stat"><strong>∞</strong><span>publicações grátis e ilimitadas</span></p>{profile?.is_verified && profile.is_verified_until && new Date(profile.is_verified_until)>new Date() && <p className="badge-countdown"><span className="verified-mark">✓</span> Selo Azul · {Math.max(1,Math.ceil((new Date(profile.is_verified_until).getTime()-Date.now())/86400000))} dias restantes</p>}<a className="sidebar-link" href="/privacidade">Política de Privacidade</a></aside>
      <div className="feed-main"><div className="feed-title"><div><span className="eyebrow">A TUA COMUNIDADE</span><h1>Feed</h1></div><span className="feed-count">Publicações ilimitadas</span></div><SponsoredAds ads={ads||[]}/><PostComposer userId={user.id}/><PostList posts={(posts || []).map(p => ({...p,author:authorMap[p.user_id] || null}))} currentUserId={user.id}/></div>
    </section>
  </main>;
}