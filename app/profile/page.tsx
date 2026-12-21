import {createClient} from "@/lib/supabase/server";
import {redirect} from "next/navigation";
import BrandLogo from "@/components/brand-logo";
import ProfileEditor from "@/components/profile-editor";
export const dynamic="force-dynamic";
export default async function ProfilePage(){
 const db=await createClient();const {data:{user}}=await db.auth.getUser();if(!user)redirect("/");
 const [{data},{count:followers},{count:following},{data:myPosts}] = await Promise.all([
  db.from("profiles").select("full_name,username,bio,avatar_url,cover_url,is_verified,is_verified_until").eq("id",user.id).maybeSingle(),
  db.from("laurigram_follows").select("follower_id",{count:"exact",head:true}).eq("following_id",user.id),
  db.from("laurigram_follows").select("following_id",{count:"exact",head:true}).eq("follower_id",user.id),
  db.from("laurigram_posts").select("id,content,image_urls,created_at").eq("user_id",user.id).order("created_at",{ascending:false}).limit(60)
 ]);
 const verified=!!data?.is_verified&&!!data?.is_verified_until&&new Date(data.is_verified_until)>new Date();
 return <main className="shell"><header className="topbar"><a className="brand" href="/feed"><BrandLogo size={40}/> laurigram</a><a className="top-note" href="/feed">Voltar ao feed</a></header>
 <section className="fb-profile">
  <div className="fb-cover" style={{backgroundImage:data?.cover_url?"url("+data.cover_url+")":undefined}}/>
  <div className="fb-profile-main" style={{flexDirection:"column",alignItems:"center",textAlign:"center",gap:12}}><div className="fb-avatar" style={{marginTop:-70,width:136,height:136,flexBasis:136,borderWidth:5}}>{data?.avatar_url?<img src={data.avatar_url} alt="Foto de perfil"/>:(data?.full_name||"L").slice(0,1).toUpperCase()}</div>
   <div className="fb-profile-info" style={{width:"100%",textAlign:"center"}}><h1>{data?.full_name||"Utilizador"} {verified&&<span className="fb-verified" title="Selo Azul ativo" style={{width:22,height:22,fontSize:13,verticalAlign:"middle",background:"linear-gradient(145deg,#55b5ff,#1769df)",border:"2px solid #d9edff",boxShadow:"0 2px 10px #2789f688"}}>✓</span>}</h1><p>@{data?.username||"utilizador"} · {followers||0} seguidores</p><div className="fb-stats" style={{justifyContent:"center",gap:24,fontSize:14}}><span><b style={{fontSize:19}}>{followers||0}</b> Seguidores</span><span><b style={{fontSize:19}}>{following||0}</b> A seguir</span><span><b style={{fontSize:19}}>{myPosts?.length||0}</b> Publicações</span></div></div>
  </div>
  <div className="fb-profile-tabs"><a className="active" href="/profile">Publicações</a><a href="/feed">Feed</a></div><section className="public-profile-posts"><h2>As tuas publicações</h2>{myPosts?.length?<div className="explore-post-grid">{myPosts.map(p=>{const images=Array.isArray(p.image_urls)?p.image_urls:[];return <a className="explore-post" href={"/feed#post-"+p.id} key={p.id}>{images.length>1?<div className="profile-mosaic">{images.slice(0,4).map((url:string,i:number)=><img key={url} src={url} alt={"Fotografia "+(i+1)}/>)}</div>:images[0]?<img src={images[0]} alt="Publicação"/>:<div className="explore-post-text">{p.content||"Uma partilha da comunidade."}</div>}<div className="explore-post-meta"><strong>{data?.full_name||"Tu"}</strong><small>{new Date(p.created_at).toLocaleDateString("pt-AO",{day:"2-digit",month:"short"})}</small></div></a>})}</div>:<p className="dash-empty">Ainda não publicaste. Vai ao feed para partilhar a primeira fotografia.</p>}</section>
  <div className="fb-edit-heading"><div><span className="eyebrow">PERFIL</span><h2>Editar informações</h2><p>Actualiza a tua fotografia, capa, nome e biografia.</p></div></div>
  <ProfileEditor userId={user.id} initial={{full_name:data?.full_name||"",username:data?.username||"",bio:data?.bio||"",avatar_url:data?.avatar_url||null,cover_url:data?.cover_url||null}}/>
 </section></main>;
}