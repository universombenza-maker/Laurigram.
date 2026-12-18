"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Campaign = { id:string; title:string; body:string; status:string; starts_at:string|null; ends_at:string|null; image_url:string|null; destination_url:string|null };

export default function AdCampaignManager({ campaigns, userId }: { campaigns:Campaign[]; userId:string }) {
  const [title,setTitle]=useState(""); const [body,setBody]=useState("");
  const [imageUrl,setImageUrl]=useState(""); const [destinationUrl,setDestinationUrl]=useState("");
  const [startsAt,setStartsAt]=useState(""); const [endsAt,setEndsAt]=useState("");
  const [busy,setBusy]=useState(false); const [message,setMessage]=useState("");
  async function publish(e:React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMessage("");
    const db=createClient();
    const {error}=await db.from("laurigram_ad_campaigns").insert({
      title,body,image_url:imageUrl||null,destination_url:destinationUrl||null,
      starts_at:startsAt?new Date(startsAt).toISOString():null,
      ends_at:endsAt?new Date(endsAt).toISOString():null,created_by:userId,status:"active"
    });
    setBusy(false);
    if(error){setMessage("Não foi possível publicar: "+error.message);return;}
    setMessage("Anúncio publicado no topo do feed."); window.location.reload();
  }
  async function setStatus(id:string,status:"active"|"paused"|"ended") {
    const db=createClient(); const {error}=await db.from("laurigram_ad_campaigns").update({status}).eq("id",id);
    setMessage(error?"Erro ao atualizar anúncio: "+error.message:"Estado do anúncio atualizado.");
    if(!error) window.location.reload();
  }
  return <div className="admin-list">
    <form onSubmit={publish} style={{display:"grid",gap:10,padding:16,border:"1px solid var(--border, #ddd)",borderRadius:14}}>
      <label>Título do anúncio<input required maxLength={100} value={title} onChange={e=>setTitle(e.target.value)} /></label>
      <label>Texto<textarea required maxLength={1000} value={body} onChange={e=>setBody(e.target.value)} rows={3}/></label>
      <label>Link da imagem (opcional)<input type="url" value={imageUrl} onChange={e=>setImageUrl(e.target.value)} placeholder="https://..."/></label>
      <label>Link de destino (opcional)<input type="url" value={destinationUrl} onChange={e=>setDestinationUrl(e.target.value)} placeholder="https://..."/></label>
      <label>Começa em (opcional)<input type="datetime-local" value={startsAt} onChange={e=>setStartsAt(e.target.value)}/></label>
      <label>Termina em (opcional)<input type="datetime-local" value={endsAt} onChange={e=>setEndsAt(e.target.value)}/></label>
      <button className="primary-button" disabled={busy}>{busy?"A publicar...":"Publicar anúncio patrocinado"}</button>
      {message&&<p role="status">{message}</p>}
    </form>
    {campaigns.map(c=><article className="admin-item" key={c.id}><div><strong>{c.title}</strong><p>{c.body}</p><small>Estado: {c.status} · {c.starts_at?new Date(c.starts_at).toLocaleString("pt-AO"):"Imediato"}{c.ends_at?" · até "+new Date(c.ends_at).toLocaleString("pt-AO"):""}</small></div><div style={{display:"flex",gap:8,flexWrap:"wrap"}}>{c.status==="active"?<button type="button" onClick={()=>setStatus(c.id,"paused")}>Pausar</button>:<button type="button" onClick={()=>setStatus(c.id,"active")}>Activar</button>}<button type="button" onClick={()=>setStatus(c.id,"ended")}>Terminar</button></div></article>)}
    {!campaigns.length&&<p className="admin-empty">Ainda não existem anúncios.</p>}
  </div>;
}
