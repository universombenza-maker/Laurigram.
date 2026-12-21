"use client";
import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
type Story={id:string;user_id:string;image_url:string;caption:string|null;created_at:string;author:{full_name:string|null;username:string|null;avatar_url:string|null}|null};
export default function Stories({stories,userId}:{stories:Story[];userId:string}){
 const [busy,setBusy]=useState(false),[message,setMessage]=useState("");
 const [activeUser,setActiveUser]=useState<string|null>(null),[activeIndex,setActiveIndex]=useState(0);
 const groups=useMemo(()=>{const map=new Map<string,Story[]>();for(const story of stories){const list=map.get(story.user_id)||[];list.push(story);map.set(story.user_id,list);}return Array.from(map.entries()).map(([id,items])=>({id,items:items.sort((a,b)=>new Date(a.created_at).getTime()-new Date(b.created_at).getTime())}));},[stories]);
 const activeGroup=groups.find(g=>g.id===activeUser);const activeStory=activeGroup?.items[activeIndex];const ownGroup=groups.find(g=>g.id===userId);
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
 function move(step:number){if(!activeGroup)return;const next=activeIndex+step;if(next>=0&&next<activeGroup.items.length){setActiveIndex(next);return;}const groupIndex=groups.findIndex(g=>g.id===activeUser);const nextGroup=groups[groupIndex+step];if(nextGroup){setActiveUser(nextGroup.id);setActiveIndex(step>0?0:nextGroup.items.length-1);}else setActiveUser(null);}
 return <section className="stories-panel stories-sticky"><div className="stories-head"><div><span className="eyebrow">MOMENTOS</span><h2>Stories</h2></div><label className="story-add">{busy?"A publicar…":"＋ O teu story"}<input type="file" accept="image/*" disabled={busy} onChange={e=>add(e.target.files?.[0])}/></label></div>
 <div className="stories-row fb-stories-row"><label className="story-create fb-story-create"><span className="fb-create-photo">{stories.find(s=>s.user_id===userId)?.image_url?<img src={stories.find(s=>s.user_id===userId)!.image_url} alt=""/>:<span>{(stories.find(s=>s.user_id===userId)?.author?.full_name||"Tu").slice(0,1).toUpperCase()}</span>}</span><span className="fb-create-plus">＋</span><strong>Criar story</strong><input type="file" accept="image/*" disabled={busy} onChange={e=>add(e.target.files?.[0])}/></label>
 {ownGroup&&<button type="button" className="story-item fb-story-card" onClick={()=>{setActiveUser(userId);setActiveIndex(0);}} key={userId} style={{backgroundImage:`linear-gradient(180deg,transparent 45%,rgba(0,0,0,.82)),url("${ownGroup.items[ownGroup.items.length-1].image_url}")`}}><span className="fb-story-avatar"><img src={ownGroup.items[ownGroup.items.length-1].author?.avatar_url||ownGroup.items[ownGroup.items.length-1].image_url} alt=""/></span><strong>O teu story</strong></button>}
 {groups.filter(group=>group.id!==userId).map(group=>{const first=group.items[group.items.length-1];return <button type="button" className="story-item fb-story-card" onClick={()=>{setActiveUser(group.id);setActiveIndex(0);}} key={group.id} style={{backgroundImage:`linear-gradient(180deg,transparent 45%,rgba(0,0,0,.82)),url("${first.image_url}")`}}><span className="fb-story-avatar"><img src={first.author?.avatar_url||first.image_url} alt=""/></span><strong>{first.author?.full_name||first.author?.username||"Utilizador"}</strong></button>;})}</div>
 {message&&<p className="form-message">{message}</p>}<p className="story-expiry">As fotografias dos stories desaparecem automaticamente após 24 horas.</p>
 {activeStory&&<div className="story-viewer" role="dialog" aria-modal="true" aria-label="Visualizar story" onClick={()=>setActiveUser(null)}><div className="story-viewer-card" onClick={e=>e.stopPropagation()}><div className="story-progress">{activeGroup?.items.map((_,i)=><span className={i<=activeIndex?"seen":""} key={i}/>)}</div><header><div className="story-viewer-user"><img src={activeStory.author?.avatar_url||activeStory.image_url} alt=""/><div><strong>{activeStory.author?.full_name||"Utilizador"}</strong><small>@{activeStory.author?.username||"laurigram"}</small></div></div><button type="button" aria-label="Fechar story" onClick={()=>setActiveUser(null)}>✕</button></header><img className="story-viewer-image" src={activeStory.image_url} alt={activeStory.caption||"Story do Laurigram"}/>{activeStory.caption&&<p className="story-viewer-caption">{activeStory.caption}</p>}<button className="story-prev" type="button" aria-label="Story anterior" onClick={()=>move(-1)}>‹</button><button className="story-next" type="button" aria-label="Próximo story" onClick={()=>move(1)}>›</button></div></div>}
 </section>;
}