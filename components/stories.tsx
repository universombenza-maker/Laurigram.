"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
type Story={id:string;user_id:string;image_url:string;caption:string|null;created_at:string;author:{full_name:string|null;username:string|null;avatar_url:string|null}|null};
export default function Stories({stories,userId}:{stories:Story[];userId:string}){
 const [busy,setBusy]=useState(false),[message,setMessage]=useState("");
 async function add(file?:File){
  if(!file)return;if(!file.type.startsWith("image/")){setMessage("Escolhe uma fotografia.");return;}
  setBusy(true);setMessage("");
  try{const db=createClient();const path=userId+"/stories/"+crypto.randomUUID()+"."+((file.type==="image/png")?"png":"jpg");
   const {error:up}=await db.storage.from("laurigram-media").upload(path,file,{contentType:file.type,upsert:false});if(up)throw up;
   const {data}=db.storage.from("laurigram-media").getPublicUrl(path);
   const {error}=await db.from("laurigram_stories").insert({user_id:userId,image_url:data.publicUrl,expires_at:new Date(Date.now()+86400000).toISOString()});if(error)throw error;
   window.location.reload();
  }catch(e){setMessage(e instanceof Error?e.message:"Não foi possível publicar o story.");}finally{setBusy(false);}
 }
 return <section className="stories-panel"><div className="stories-head"><div><span className="eyebrow">MOMENTOS</span><h2>Stories</h2></div><label className="story-add">{busy?"A publicar…":"＋ O teu story"}<input type="file" accept="image/*" disabled={busy} onChange={e=>add(e.target.files?.[0])}/></label></div>
 <div className="stories-row"><label className="story-create"><span className="story-avatar">＋</span><small>Adicionar</small><input type="file" accept="image/*" disabled={busy} onChange={e=>add(e.target.files?.[0])}/></label>
 {stories.map(s=><a className="story-item" href={s.image_url} target="_blank" rel="noreferrer" key={s.id}><span className="story-ring"><img src={s.author?.avatar_url||s.image_url} alt=""/></span><small>{s.author?.username||s.author?.full_name||"Utilizador"}</small></a>)}</div>
 {message&&<p className="form-message">{message}</p>}<p className="story-expiry">As fotografias dos stories desaparecem automaticamente após 24 horas.</p></section>;
}