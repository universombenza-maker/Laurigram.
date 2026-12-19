"use client";
import {useState} from "react";
import {createClient} from "@/lib/supabase/client";
type User={id:string;full_name:string|null;username:string|null};
export default function AdminNotifications({users}:{users:User[]}){
 const [target,setTarget]=useState("all"),[title,setTitle]=useState(""),[message,setMessage]=useState(""),[busy,setBusy]=useState(false),[feedback,setFeedback]=useState("");
 async function send(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();setBusy(true);setFeedback("");
  try{
   const {data,error}=await createClient().rpc("laurigram_admin_send_notification",{p_title:title,p_message:message,p_user_id:target==="all"?null:target});
   if(error)throw error;
   setFeedback("Notificação enviada a "+data+" utilizador(es).");setTitle("");setMessage("");
  }catch(e){setFeedback(e instanceof Error?e.message:"Não foi possível enviar a notificação.");}
  finally{setBusy(false);}
 }
 return <form className="admin-notify-form" onSubmit={send}>
  <label>Destinatário<select value={target} onChange={e=>setTarget(e.target.value)}><option value="all">Todos os utilizadores</option>{users.map(u=><option key={u.id} value={u.id}>{u.full_name||"Sem nome"} · @{u.username||"sem-username"}</option>)}</select></label>
  <label>Título<input required minLength={2} maxLength={100} value={title} onChange={e=>setTitle(e.target.value)} placeholder="Ex.: Novidades no Laurigram"/></label>
  <label>Mensagem<textarea required minLength={2} maxLength={2000} rows={4} value={message} onChange={e=>setMessage(e.target.value)} placeholder="Escreve a mensagem que o utilizador vai receber..."/></label>
  <button className="primary-button" disabled={busy}>{busy?"A enviar...":target==="all"?"Enviar a todos":"Enviar notificação"}</button>
  {feedback&&<p role="status" className="admin-notify-feedback">{feedback}</p>}
 </form>;
}