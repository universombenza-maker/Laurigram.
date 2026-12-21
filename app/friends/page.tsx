import {createClient} from "@/lib/supabase/server";
import {redirect} from "next/navigation";
import BrandLogo from "@/components/brand-logo";
import FriendsPanel from "@/components/friends-panel";
import LanguageSwitcher from "@/components/language-switcher";
export const dynamic="force-dynamic";
export default async function FriendsPage(){
 const db=await createClient();const {data:{user}}=await db.auth.getUser();if(!user)redirect("/");
 const [{data:people},{data:relations}]=await Promise.all([
  db.from("profiles").select("id,full_name,username,avatar_url").eq("account_status","active").neq("id",user.id).order("created_at",{ascending:false}).limit(60),
  db.from("laurigram_friendships").select("id,requester_id,addressee_id,status").or("requester_id.eq."+user.id+",addressee_id.eq."+user.id).order("created_at",{ascending:false})
 ]);
 const rows=relations||[],ids=[...new Set(rows.map(r=>r.requester_id===user.id?r.addressee_id:r.requester_id))];
 const {data:relatedPeople}=ids.length?await db.from("profiles").select("id,full_name,username,avatar_url").in("id",ids):{data:[]};
 const map=new Map((relatedPeople||[]).map(p=>[p.id,p]));
 const withPerson=rows.map(r=>({...r,person:map.get(r.requester_id===user.id?r.addressee_id:r.requester_id)||null}));
 const accepted=withPerson.filter(r=>r.status==="accepted");
 const incoming=withPerson.filter(r=>r.status==="pending"&&r.addressee_id===user.id);
 const outgoing=withPerson.filter(r=>r.status==="pending"&&r.requester_id===user.id);
 const known=new Set(rows.filter(r=>r.status!=="rejected").map(r=>r.requester_id===user.id?r.addressee_id:r.requester_id));
 const discover=(people||[]).filter(p=>!known.has(p.id));
 return <main className="shell"><header className="topbar"><a className="brand" href="/feed"><BrandLogo size={40}/> laurigram</a><nav className="dash-nav"><a href="/feed">Feed</a><a className="active" href="/friends">Amigos</a><a href="/messages">Conversas</a><LanguageSwitcher/></nav></header><section className="friends-wrap"><span className="eyebrow">A TUA COMUNIDADE</span><h1>Amigos e conversas</h1><p>Envia pedidos de amizade. Depois de aceites, podem conversar em privado.</p><FriendsPanel userId={user.id} people={discover} incoming={incoming} outgoing={outgoing} friends={accepted}/></section></main>;
}