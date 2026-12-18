"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Gift = { id:string; gift_name:string; price_kz:number; animation_key:string|null };
type Post = { id:string; user_id:string; content:string; image_urls:string[]; created_at:string; author:{full_name:string|null;username:string|null;avatar_url:string|null;is_verified:boolean;is_verified_until:string|null}|null };
const money=(n:number)=>new Intl.NumberFormat("pt-AO",{maximumFractionDigits:0}).format(n)+" Kz";
export default function PostList({ posts, currentUserId }: { posts:Post[]; currentUserId:string }) {
  const [busy,setBusy]=useState<string|null>(null);
  const [comments,setComments]=useState<Record<string,string>>({});
  const [notes,setNotes]=useState<Record<string,string>>({});
  const [giftPost,setGiftPost]=useState<string|null>(null);
  const [gifts,setGifts]=useState<Gift[]>([]);
  const [loadingGifts,setLoadingGifts]=useState(false);
  async function like(postId:string) {
    setBusy(postId);
    const supabase=createClient();
    const {data:existing}=await supabase.from("laurigram_post_likes").select("post_id").eq("post_id",postId).eq("user_id",currentUserId).maybeSingle();
    const result=existing?await supabase.from("laurigram_post_likes").delete().eq("post_id",postId).eq("user_id",currentUserId):await supabase.from("laurigram_post_likes").insert({post_id:postId,user_id:currentUserId});
    if(result.error)setNotes(n=>({...n,[postId]:result.error!.message}));else window.location.reload();
    setBusy(null);
  }
  async function comment(postId:string) {
    const value=comments[postId]?.trim();if(!value)return;
    setBusy(postId);
    const {error}=await createClient().from("laurigram_comments").insert({post_id:postId,user_id:currentUserId,content:value});
    if(error)setNotes(n=>({...n,[postId]:error.message}));else window.location.reload();
    setBusy(null);
  }
  async function openGifts(postId:string) {
    setGiftPost(postId);setNotes(n=>({...n,[postId]:""}));
    if(gifts.length)return;
    setLoadingGifts(true);
    const {data,error}=await createClient().from("laurigram_gift_catalog").select("id,gift_name,price_kz,animation_key").eq("active",true).order("sort_order");
    if(error)setNotes(n=>({...n,[postId]:error.message}));else setGifts((data||[]) as Gift[]);
    setLoadingGifts(false);
  }
  async function sendGift(post:Post,gift:Gift) {
    if(post.user_id===currentUserId){setNotes(n=>({...n,[post.id]:"Não podes enviar presentes para ti próprio."}));return;}
    setBusy(post.id);
    const {error}=await createClient().rpc("laurigram_send_gift",{p_gift_id:gift.id,p_creator_user_id:post.user_id,p_post_id:post.id});
    if(error)setNotes(n=>({...n,[post.id]:error.message}));
    else {setNotes(n=>({...n,[post.id]:"Presente enviado com sucesso!"}));setGiftPost(null);window.location.reload();}
    setBusy(null);
  }
  if(!posts.length)return <div className="empty-feed"><span>✦</span><h3>O teu feed começa aqui</h3><p>Faz a primeira publicação e partilha um momento com a comunidade.</p></div>;
  return <div className="post-list">{posts.map(post=><article className="post-card" key={post.id}>
    <header className="post-author"><div className="avatar-circle">{(post.author?.full_name||post.author?.username||"L").slice(0,1).toUpperCase()}</div><div><strong>{post.author?.full_name||"Utilizador"} {post.author?.is_verified&&post.author?.is_verified_until&&new Date(post.author.is_verified_until)>new Date()&&<><span className="verified-mark">✓</span><small className="badge-days">{Math.max(1,Math.ceil((new Date(post.author.is_verified_until).getTime()-Date.now())/86400000))}d</small></>}</strong><span>@{post.author?.username||"laurigram"} · {new Date(post.created_at).toLocaleString("pt-AO",{dateStyle:"medium",timeStyle:"short"})}</span></div></header>
    {post.content&&<p className="post-content">{post.content}</p>}
    {post.image_urls?.length>0&&<div className="post-images">{post.image_urls.map(url=><img key={url} src={url} alt="Fotografia publicada no Laurigram" loading="lazy"/>)}</div>}
    <div className="post-actions"><button disabled={busy===post.id} onClick={()=>like(post.id)}>♡ Gostar</button><span>Comentários</span><button disabled={busy===post.id||post.user_id===currentUserId} onClick={()=>openGifts(post.id)}>🎁 Enviar Presente</button></div>
    {giftPost===post.id&&<div className="gift-picker"><div className="gift-picker-head"><strong>Escolhe um presente</strong><button type="button" onClick={()=>setGiftPost(null)}>Fechar</button></div>{loadingGifts?<p>A carregar presentes…</p>:<div className="gift-options">{gifts.map(g=><button type="button" key={g.id} disabled={busy===post.id} onClick={()=>sendGift(post,g)}><span>🎁</span><b>{g.gift_name}</b><small>{money(Number(g.price_kz))}</small></button>)}</div>}<small className="gift-note">O valor é debitado da tua carteira. O criador recebe 60%.</small></div>}
    <div className="comment-row"><input value={comments[post.id]||""} onChange={e=>setComments(c=>({...c,[post.id]:e.target.value}))} placeholder="Escreve um comentário..." maxLength={1000}/><button disabled={busy===post.id||!comments[post.id]?.trim()} onClick={()=>comment(post.id)}>Enviar</button></div>
    {notes[post.id]&&<p className="form-message">{notes[post.id]}</p>}
  </article>)}</div>;
}
