"use client";
import {useRef,useState} from "react";
import {createClient} from "@/lib/supabase/client";
type Campaign={id:string;title:string;body:string;status:string;starts_at:string|null;ends_at:string|null;image_url:string|null;destination_url:string|null};
export default function AdCampaignManager({campaigns,userId}:{campaigns:Campaign[];userId:string}){
 const [title,setTitle]=useState(""),[body,setBody]=useState(""),[imageUrl,setImageUrl]=useState(""),[destinationUrl,setDestinationUrl]=useState(""),[startsAt,setStartsAt]=useState(""),[endsAt,setEndsAt]=useState(""),[file,setFile]=useState<File|null>(null),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
 const fileRef=useRef<HTMLInputElement>(null);
 async function publish(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();setBusy(true);setMessage("");
  try{
   const db=createClient();let finalImage=imageUrl||null;
   if(file){if(!file.type.startsWith("image/"))throw new Error("Escolhe uma fotografia válida.");const path=userId+"/ads/"+crypto.randomUUID()+"-"+file.name.replace(/[^a-zA-Z0-9.-]/g,"");const {error:up}=await db.storage.from("laurigram-media").upload(path,file,{upsert:false,contentType:file.type});if(up)throw up;finalImage=db.storage.from("laurigram-media").getPublicUrl(path).data.publicUrl;}
   const {error}=await db.from("laurigram_ad_campaigns").insert({title,body,image_url:finalImage,destination_url:destinationUrl||null,starts_at:startsAt?new Date(startsAt).toISOString():null,ends_at:endsAt?new Date(endsAt).toISOString():null,created_by:userId,status:"active"});
   if(error)throw error;setMessage("Anúncio patrocinado publicado.");window.location.reload();
  }catch(e){setMessage(e instanceof Error?e.message:"Não foi possível publicar o anúncio.");}finally{setBusy(false);}
 }
 async function setStatus(id:string,status:"active"|"paused"|"ended"){const {error}=await createClient().from("laurigram_ad_campaigns").update({status}).eq("id",id);setMessage(error?"Erro ao atualizar: "+error.message:"Estado actualizado.");if(!error)window.location.reload();}
 return <div className="admin-list"><form onSubmit={publish} className="ad-form">
 <label>Título do anúncio<input required maxLength={100} value={title} onChange={e=>setTitle(e.target.value)}/></label><label>Texto<textarea required maxLength={1000} value={body} onChange={e=>setBody(e.target.value)} rows={3}/></label>
 <label>Fotografia da publicação patrocinada<input ref={fileRef} type="file" accept="image/*" onChange={e=>setFile(e.target.files?.[0]||null)}/></label>{file&&<small>Imagem seleccionada: {file.name}</small>}
 <label>Ou link da imagem<input type="url" value={imageUrl} onChange={e=>setImageUrl(e.target.value)} placeholder="https://..."/></label><label>Link de destino<input type="url" value={destinationUrl} onChange={e=>setDestinationUrl(e.target.value)} placeholder="https://..."/></label>
 <label>Começa em<input type="datetime-local" value={startsAt} onChange={e=>setStartsAt(e.target.value)}/></label><label>Termina em<input type="datetime-local" value={endsAt} onChange={e=>setEndsAt(e.target.value)}/></label>
 <button className="primary-button" disabled={busy}>{busy?"A publicar...":"Publicar anúncio patrocinado"}</button>{message&&<p role="status">{message}</p>}</form>
 {campaigns.map(c=><article className="admin-item" key={c.id}><div><strong>{c.title}</strong><p>{c.body}</p>{c.image_url&&<img src={c.image_url} alt="" style={{width:150,maxHeight:100,objectFit:"cover",borderRadius:8}}/>}<small>Estado: {c.status}</small></div><div style={{display:"flex",gap:8,flexWrap:"wrap"}}>{c.status==="active"?<button type="button" onClick={()=>setStatus(c.id,"paused")}>Pausar</button>:<button type="button" onClick={()=>setStatus(c.id,"active")}>Activar</button>}<button type="button" onClick={()=>setStatus(c.id,"ended")}>Terminar</button></div></article>)}
 {!campaigns.length&&<p className="admin-empty">Ainda não existem anúncios.</p>}</div>;
}