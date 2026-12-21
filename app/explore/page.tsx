import {createClient} from "@/lib/supabase/server";
import {redirect} from "next/navigation";
import BrandLogo from "@/components/brand-logo";
export const dynamic="force-dynamic";
export default async function ExplorePage(){
 const db=await createClient();
 const {data:{user}}=await db.auth.getUser();
 if(!user)redirect("/");
 const [{data:people},{data:posts}]=await Promise.all([
  db.from("profiles").select("id,full_name,username,avatar_url,is_verified,is_verified_until").eq("account_status","active").order("created_at",{ascending:false}).limit(24),
  db.from("laurigram_posts").select("id,user_id,content,image_urls,created_at").order("created_at",{ascending:false}).limit(24)
 ]);
 const ids=[...new Set((posts||[]).map(p=>p.user_id))];
 const {data:authors}=ids.length?await db.from("profiles").select("id,full_name,username,avatar_url,is_verified,is_verified_until").in("id",ids):{data:[]};
 const authorMap=Object.fromEntries((authors||[]).map(a=>[a.id,a]));
 const fmt=(v:string)=>new Date(v).toLocaleDateString("pt-AO",{day:"2-digit",month:"short"});
 return <main className="shell"><header className="topbar"><a className="brand" href="/feed"><BrandLogo size={40}/> laurigram</a><nav className="dash-nav"><a href="/feed">Feed</a><a className="active" href="/explore">Descobrir</a><a href="/profile">Perfil</a><a href="/wallet">Carteira</a></nav></header>
 <section className="explore-wrap"><div className="explore-heading"><span className="eyebrow">DESCOBRE A COMUNIDADE</span><h1>Explorar</h1><p>Encontra pessoas e descobre as publicações mais recentes do Laurigram.</p></div>
 <section className="explore-section"><div className="explore-section-title"><h2>Pessoas para conhecer</h2><span>{people?.length||0} perfis</span></div><div className="people-grid">{(people||[]).map(p=><a className="person-card" href={p.id===user.id?"/profile":"/u/"+encodeURIComponent(p.username||"")} key={p.id}><div className="person-avatar">{p.avatar_url?<img src={p.avatar_url} alt=""/>:(p.full_name||"L").slice(0,1).toUpperCase()}</div><strong>{p.full_name||"Utilizador"} {p.is_verified&&p.is_verified_until&&new Date(p.is_verified_until)>new Date()&&<span className="fb-verified">✓</span>}</strong><small>@{p.username||"utilizador"}</small><span className="person-follow">{p.id===user.id?"A tua conta":"Ver comunidade"}</span></a>)}</div></section>
 <section className="explore-section"><div className="explore-section-title"><h2>Publicações recentes</h2><span>{posts?.length||0} publicações</span></div><div className="explore-post-grid">{(posts||[]).map(p=>{const a=authorMap[p.user_id];const images=Array.isArray(p.image_urls)?p.image_urls:[];return <a className="explore-post" href={a?.username?"/u/"+encodeURIComponent(a.username):"/feed"} key={p.id}>{images[0]?<img src={images[0]} alt="Publicação"/>:<div className="explore-post-text">{p.content||"Uma nova partilha da comunidade."}</div>}<div className="explore-post-meta"><strong>{a?.full_name||"Utilizador"}</strong><small>{fmt(p.created_at)}</small></div></a>})}</div>{!posts?.length&&<p className="dash-empty">Ainda não há publicações para descobrir.</p>}</section></section></main>;
}
