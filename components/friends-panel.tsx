"use client";
import {useState} from "react";
import {createClient} from "@/lib/supabase/client";
type Person={id:string;full_name:string|null;username:string|null;avatar_url:string|null};
type Relation={id:string;requester_id:string;addressee_id:string;status:string;person:Person|null};
export default function FriendsPanel({userId,people,incoming,outgoing,friends}:{userId:string;people:Person[];incoming:Relation[];outgoing:Relation[];friends:Relation[]}){
 const [busy,setBusy]=useState<string|null>(null),[note,setNote]=useState("");
 const db=createClient();
 async function send(id:string){setBusy(id);const {error}=await db.from("laurigram_friendships").insert({requester_id:userId,addressee_id:id,status:"pending"});setNote(error?error.message:"Pedido de amizade enviado.");setBusy(null);if(!error)window.location.reload();}
 async function respond(id:string,status:"accepted"|"rejected"){setBusy(id);const {error}=await db.from("laurigram_friendships").update({status,updated_at:new Date().toISOString()}).eq("id",id);setNote(error?error.message:(status==="accepted"?"Pedido aceite.":"Pedido recusado."));setBusy(null);if(!error)window.location.reload();}
 const person=(p:Person|null)=>p?.full_name||p?.username||"Utilizador";
 return <div className="friends-panel">
 {note&&<p className="form-message">{note}</p>}
 <section className="friends-section"><h2>Pedidos recebidos <small>{incoming.length}</small></h2>{incoming.length?incoming.map(r=><article className="friend-row" key={r.id}><a className="friend-person" href={r.person?.username?"/u/"+encodeURIComponent(r.person.username):"#"}><span className="friend-avatar">{r.person?.avatar_url?<img src={r.person.avatar_url} alt=""/>:person(r.person).slice(0,1).toUpperCase()}</span><span><b>{person(r.person)}</b><small>@{r.person?.username||"utilizador"}</small></span></a><button disabled={busy===r.id} onClick={()=>respond(r.id,"accepted")}>Aceitar</button><button className="secondary" disabled={busy===r.id} onClick={()=>respond(r.id,"rejected")}>Recusar</button></article>):<p className="friends-empty">Não tens pedidos pendentes.</p>}</section>
 <section className="friends-section"><h2>Os teus amigos <small>{friends.length}</small></h2>{friends.length?friends.map(r=>{const p=r.person;return <article className="friend-row" key={r.id}><a className="friend-person" href={p?.username?"/u/"+encodeURIComponent(p.username):"#"}><span className="friend-avatar">{p?.avatar_url?<img src={p.avatar_url} alt=""/>:person(p).slice(0,1).toUpperCase()}</span><span><b>{person(p)}</b><small>@{p?.username||"utilizador"}</small></span></a><a className="friend-chat-link" href={"/messages/"+(r.requester_id===userId?r.addressee_id:r.requester_id)}>Conversar</a></article>;}):<p className="friends-empty">Ainda não tens amigos. Envia um pedido para começar.</p>}</section>
 <section className="friends-section"><h2>Descobrir pessoas</h2><div className="friends-discover">{people.map(p=><article className="friend-discover-card" key={p.id}><span className="friend-avatar">{p.avatar_url?<img src={p.avatar_url} alt=""/>:(p.full_name||"L").slice(0,1).toUpperCase()}</span><b>{person(p)}</b><small>@{p.username||"utilizador"}</small><button disabled={busy===p.id} onClick={()=>send(p.id)}>＋ Adicionar amigo</button></article>)}</div></section>
 </div>;
}