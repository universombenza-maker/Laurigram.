import {createClient} from "@/lib/supabase/server";
import {redirect} from "next/navigation";
import BrandLogo from "@/components/brand-logo";
import LanguageSwitcher from "@/components/language-switcher";
export const dynamic="force-dynamic";
export default async function MessagesPage(){
 const db=await createClient();const {data:{user}}=await db.auth.getUser();if(!user)redirect("/");
 const {data:rows}=await db.from("laurigram_friendships").select("requester_id,addressee_id").eq("status","accepted").or("requester_id.eq."+user.id+",addressee_id.eq."+user.id);
 const ids=[...new Set((rows||[]).map(r=>r.requester_id===user.id?r.addressee_id:r.requester_id))];
 const {data:people}=ids.length?await db.from("profiles").select("id,full_name,username,avatar_url").in("id",ids):{data:[]};
 return <main className="shell"><header className="topbar"><a className="brand" href="/feed"><BrandLogo size={40}/> laurigram</a><div className="header-tools"><a className="top-note" href="/friends">Pedidos de amizade</a><LanguageSwitcher/></div></header><section className="friends-wrap"><span className="eyebrow">MENSAGENS PRIVADAS</span><h1>Conversas</h1><p>Só podes conversar com pessoas que aceitaram o teu pedido de amizade.</p><div className="friends-section">{people?.length?people.map(p=><a className="friend-row friend-link-row" href={"/messages/"+p.id} key={p.id}><span className="friend-avatar">{p.avatar_url?<img src={p.avatar_url} alt=""/>:(p.full_name||"L").slice(0,1).toUpperCase()}</span><span className="friend-link-copy"><b>{p.full_name||"Utilizador"}</b><small>@{p.username||"utilizador"}</small></span><span className="friend-chat-link">Abrir conversa</span></a>):<p className="friends-empty">Ainda não tens amigos. Vai a Amigos para enviar pedidos.</p>}<a className="friend-chat-link" href="/friends">Encontrar amigos</a></div></section></main>;
}