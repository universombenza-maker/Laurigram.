import {createClient} from "@/lib/supabase/server";
import {notFound,redirect} from "next/navigation";
import BrandLogo from "@/components/brand-logo";
import FriendProfileActions from "@/components/friend-profile-actions";
import FollowButton from "@/components/follow-button";
export const dynamic="force-dynamic";
export default async function PublicProfilePage({params}:{params:Promise<{username:string}>}){
 const {username}=await params;const db=await createClient();
 const {data:{user}}=await db.auth.getUser();if(!user)redirect("/");
 const {data:profile}=await db.from("profiles").select("id,full_name,username,bio,avatar_url,cover_url,is_verified,is_verified_until,created_at").eq("username",decodeURIComponent(username).toLowerCase()).maybeSingle();
 if(!profile)notFound();
 const [{count:followers},{count:following},{data:posts}]=await Promise.all([
  db.from("laurigram_follows").select("follower_id",{count:"exact",head:true}).eq("following_id",profile.id),
  db.from("laurigram_follows").select("following_id",{count:"exact",head:true}).eq("follower_id",profile.id),
  db.from("laurigram_posts").select("id,content,image_urls,created_at").eq("user_id",profile.id).order("created_at",{ascending:false}).limit(30)
 ]);
 const {data:relation}=profile.id!==user.id?await db.from("laurigram_friendships").select("id,requester_id,addressee_id,status").or("and(requester_id.eq."+user.id+",addressee_id.eq."+profile.id+"),and(requester_id.eq."+profile.id+",addressee_id.eq."+user.id+")").maybeSingle():{data:null};
 const verified=!!profile.is_verified&&!!profile.is_verified_until&&new Date(profile.is_verified_until)>new Date();
 return <main className="shell"><header className="topbar"><a className="brand" href="/feed"><BrandLogo size={40}/> laurigram</a><a className="top-note" href="/feed">Voltar ao feed</a></header>
 <section className="fb-profile public-fb-profile"><div className="fb-cover" style={{backgroundImage:profile.cover_url?"url("+profile.cover_url+")":undefined}}/>
 <div className="fb-profile-main" style={{flexDirection:"column",alignItems:"center",textAlign:"center",gap:12}}><div className="fb-avatar" style={{marginTop:-70,width:136,height:136,flexBasis:136,borderWidth:5}}>{profile.avatar_url?<img src={profile.avatar_url} alt={"Foto de "+(profile.full_name||"utilizador")}/>:(profile.full_name||"L").slice(0,1).toUpperCase()}</div>
 <div className="fb-profile-info" style={{width:"100%",textAlign:"center"}}><h1>{profile.full_name||"Utilizador"} {verified&&<span className="fb-verified" title="Selo Azul ativo" style={{width:22,height:22,fontSize:13,verticalAlign:"middle",background:"linear-gradient(145deg,#55b5ff,#1769df)",border:"2px solid #d9edff",boxShadow:"0 2px 10px #2789f688"}}>✓</span>}</h1><p>@{profile.username} {profile.id!==user.id&&<FollowButton userId={user.id} profileId={profile.id}/>}</p><div className="fb-stats" style={{justifyContent:"center",gap:24,fontSize:14}}><span><b style={{fontSize:19}}>{followers||0}</b> Seguidores</span><span><b style={{fontSize:19}}>{following||0}</b> A seguir</span></div></div></div>
 {profile.bio&&<p className="public-profile-bio">{profile.bio}</p>}{profile.id!==user.id&&<FriendProfileActions userId={user.id} profileId={profile.id} relation={relation as any}/>}
 <div className="fb-profile-tabs"><a className="active" href={"/u/"+profile.username}>Publicações</a><a href="/feed">Feed</a>{profile.id===user.id&&<a href="/profile">Editar perfil</a>}</div>
 <section className="public-profile-posts"><h2>Publicações</h2>{posts?.length?<div className="explore-post-grid">{posts.map(p=>{const images=Array.isArray(p.image_urls)?p.image_urls:[];return <a className="explore-post" href={"/feed#post-"+p.id} key={p.id}>{images.length>1?<div className="profile-mosaic">{images.slice(0,4).map((url:string,i:number)=><img key={url} src={url} alt={"Fotografia "+(i+1)}/>)}</div>:images[0]?<img src={images[0]} alt="Publicação"/>:<div className="explore-post-text">{p.content||"Uma partilha da comunidade."}</div>}<div className="explore-post-meta"><strong>{profile.full_name||"Utilizador"}</strong><small>{new Date(p.created_at).toLocaleDateString("pt-AO",{day:"2-digit",month:"short"})}</small></div></a>})}</div>:<p className="dash-empty">Ainda não há publicações.</p>}</section>
 </section></main>;
}