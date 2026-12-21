import {createClient} from "@/lib/supabase/server";
import {notFound,redirect} from "next/navigation";
import BrandLogo from "@/components/brand-logo";
import ChatWindow from "@/components/chat-window";
import LanguageSwitcher from "@/components/language-switcher";
export const dynamic="force-dynamic";
export default async function ChatPage({params}:{params:Promise<{userId:string}>}){
 const {userId:friendId}=await params;const db=await createClient();const {data:{user}}=await db.auth.getUser();if(!user)redirect("/");
 const {data:friend}=await db.from("profiles").select("id,full_name,username,avatar_url").eq("id",friendId).maybeSingle();if(!friend||friend.id===user.id)notFound();
 const {data:relation}=await db.from("laurigram_friendships").select("id").eq("status","accepted").or("and(requester_id.eq."+user.id+",addressee_id.eq."+friendId+"),and(requester_id.eq."+friendId+",addressee_id.eq."+user.id+")").maybeSingle();
 if(!relation)redirect("/friends");
 const {data:messages}=await db.from("laurigram_messages").select("id,sender_id,receiver_id,body,created_at").or("and(sender_id.eq."+user.id+",receiver_id.eq."+friendId+"),and(sender_id.eq."+friendId+",receiver_id.eq."+user.id+")").order("created_at",{ascending:true}).limit(200);
 await db.from("laurigram_messages").update({read_at:new Date().toISOString()}).eq("sender_id",friendId).eq("receiver_id",user.id).is("read_at",null);
 return <main className="shell"><header className="topbar"><a className="brand" href="/feed"><BrandLogo size={40}/> laurigram</a><div className="header-tools"><a className="top-note" href="/friends">Amigos</a><a className="top-note" href="/messages">Conversas</a><LanguageSwitcher/></div></header><section className="friends-wrap chat-wrap"><div className="chat-heading"><span className="friend-avatar">{friend.avatar_url?<img src={friend.avatar_url} alt=""/>:(friend.full_name||"L").slice(0,1).toUpperCase()}</span><div><h1>{friend.full_name||"Utilizador"}</h1><p>@{friend.username||"utilizador"} · Amigo</p></div></div><ChatWindow userId={user.id} friendId={friendId} friendName={friend.full_name||"amigo"} initial={(messages||[]) as any}/></section></main>;
}