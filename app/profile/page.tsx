import {createClient} from "@/lib/supabase/server";
import {redirect} from "next/navigation";
import BrandLogo from "@/components/brand-logo";
import ProfileEditor from "@/components/profile-editor";
export const dynamic="force-dynamic";
export default async function ProfilePage(){
 const db=await createClient();const {data:{user}}=await db.auth.getUser();if(!user)redirect("/");
 const [{data},{count:followers},{count:following},{count:posts}] = await Promise.all([
  db.from("profiles").select("full_name,username,bio,avatar_url,cover_url,is_verified,is_verified_until").eq("id",user.id).maybeSingle(),
  db.from("laurigram_follows").select("follower_id",{count:"exact",head:true}).eq("following_id",user.id),
  db.from("laurigram_follows").select("following_id",{count:"exact",head:true}).eq("follower_id",user.id),
  db.from("laurigram_posts").select("id",{count:"exact",head:true}).eq("user_id",user.id)
 ]);
 const verified=!!data?.is_verified&&!!data?.is_verified_until&&new Date(data.is_verified_until)>new Date();
 return <main className="shell"><header className="topbar"><a className="brand" href="/feed"><BrandLogo size={40}/> laurigram</a><a className="top-note" href="/feed">Voltar ao feed</a></header>
 <section className="fb-profile">
  <div className="fb-cover" style={{backgroundImage:data?.cover_url?"url("+data.cover_url+")":undefined}}/>
  <div className="fb-profile-main"><div className="fb-avatar">{data?.avatar_url?<img src={data.avatar_url} alt="Foto de perfil"/>:(data?.full_name||"L").slice(0,1).toUpperCase()}</div>
   <div className="fb-profile-info"><h1>{data?.full_name||"Utilizador"} {verified&&<span className="fb-verified" title="Selo Azul ativo">✓</span>}</h1><p>@{data?.username||"utilizador"} · {followers||0} seguidores</p><div className="fb-stats"><span><b>{followers||0}</b> Seguidores</span><span><b>{following||0}</b> A seguir</span><span><b>{posts||0}</b> Publicações</span></div></div>
  </div>
  <div className="fb-profile-tabs"><a className="active" href="/profile">Publicações</a><a href="/feed">Feed</a></div>
  <div className="fb-edit-heading"><div><span className="eyebrow">PERFIL</span><h2>Editar informações</h2><p>Actualiza a tua fotografia, capa, nome e biografia.</p></div></div>
  <ProfileEditor userId={user.id} initial={{full_name:data?.full_name||"",username:data?.username||"",bio:data?.bio||"",avatar_url:data?.avatar_url||null,cover_url:data?.cover_url||null}}/>
 </section></main>;
}