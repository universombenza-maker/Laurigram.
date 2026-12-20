import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import PostComposer from "@/components/post-composer";
import PostList from "@/components/post-list";
import Stories from "@/components/stories";
import BrandLogo from "@/components/brand-logo";
import SponsoredAds from "@/components/sponsored-ads";
import { isAdminEmail } from "@/lib/admin";
export const dynamic="force-dynamic";
export default async function FeedPage(){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/");
 const [{data:profile},{data:posts},{data:ads},{data:stories}] = await Promise.all([
  supabase.from("profiles").select("full_name,username,avatar_url,is_verified,is_verified_until,account_status,suspended_until").eq("id",user.id).maybeSingle(),
  supabase.from("laurigram_posts").select("id,user_id,content,image_urls,created_at").order("created_at",{ascending:false}).limit(30),
  supabase.from("laurigram_ad_campaigns").select("id,title,body,image_url,destination_url").eq("status","active").or("starts_at.is.null,starts_at.lte."+new Date().toISOString()).or("ends_at.is.null,ends_at.gt."+new Date().toISOString()).order("created_at",{ascending:false}).limit(5),
  supabase.from("laurigram_stories").select("id,user_id,image_url,caption,created_at").gt("expires_at",new Date().toISOString()).order("created_at",{ascending:false}).limit(40)
 ]);
 const postIds=(posts||[]).map(p=>p.id); const [{data:likes},{data:comments}]=postIds.length?await Promise.all([supabase.from("laurigram_post_likes").select("post_id").in("post_id",postIds),supabase.from("laurigram_comments").select("post_id").in("post_id",postIds)]):[{data:[]},{data:[]}]; const likeCounts=(likes||[]).reduce((a,r)=>({...a,[r.post_id]:(a[r.post_id]||0)+1}),{} as Record<string,number>); const commentCounts=(comments||[]).reduce((a,r)=>({...a,[r.post_id]:(a[r.post_id]||0)+1}),{} as Record<string,number>); const ids=[...new Set([...(posts||[]).map(p=>p.user_id),...(stories||[]).map(s=>s.user_id)])];
 const {data:authors}=ids.length?await supabase.from("profiles").select("id,full_name,username,avatar_url,is_verified,is_verified_until").in("id",ids):{data:[]};
 const map=Object.fromEntries((authors||[]).map(a=>[a.id,a]));
 const storyItems=(stories||[]).map(s=>({...s,author:map[s.user_id]||null}));
 return <main className="shell"><header className="topbar feed-topbar"><a className="brand" href="/feed"><BrandLogo size={40}/> laurigram</a><nav className="feed-top-actions"><a href="/feed" aria-label="Início">⌂</a><a href="/profile" aria-label="Perfil">♙</a><a href="/dashboard" aria-label="Painel">☰</a></nav></header><nav className="feed-shortcuts"><a className="active" href="/feed">⌂ <span>Início</span></a><a href="/explore">⌕ <span>Explorar</span></a><a href="/profile">♙ <span>Perfil</span></a><a href="/dashboard">▤ <span>Meu painel</span></a><a href="/wallet">◈ <span>Carteira</span></a>{isAdminEmail(user.email)&&<a className="admin-shortcut" href="/admin" aria-label="Painel administrativo">⚙ <span>Admin</span></a>}</nav>
 <section className="feed-layout"><aside className="feed-sidebar"><div className="profile-mini"><div className="avatar-circle">{profile?.avatar_url?<img src={profile.avatar_url} alt="" style={{width:"100%",height:"100%",borderRadius:"50%",objectFit:"cover"}}/>:(profile?.full_name||user.email||"L").slice(0,1).toUpperCase()}</div><div><strong>{profile?.full_name||"A tua conta"}</strong><span>@{profile?.username||"utilizador"}</span></div></div><p className="sidebar-stat"><strong>∞</strong><span>publicações grátis e ilimitadas</span></p>{profile?.is_verified&&profile.is_verified_until&&new Date(profile.is_verified_until)>new Date()&&<p className="badge-countdown"><span className="verified-mark">✓</span> Selo Azul · {Math.max(1,Math.ceil((new Date(profile.is_verified_until).getTime()-Date.now())/86400000))} dias restantes</p>}<a className="sidebar-link" href="/profile">Editar perfil</a><a className="sidebar-link" href="/privacidade">Política de Privacidade</a>{isAdminEmail(user.email)&&<a className="sidebar-link admin-shortcut-link" href="/admin">⚙ Painel administrativo</a>}</aside>
 <div className="feed-main"><div className="feed-title"><div><span className="eyebrow">A TUA COMUNIDADE</span><h1>Feed</h1></div><span className="feed-count">Publicações ilimitadas</span></div><Stories stories={storyItems} userId={user.id}/><SponsoredAds ads={ads||[]}/><PostComposer userId={user.id}/><PostList posts={(posts||[]).map(p=>({...p,author:map[p.user_id]||null,likes_count:likeCounts[p.id]||0,comments_count:commentCounts[p.id]||0}))} currentUserId={user.id}/></div></section></main>;
}