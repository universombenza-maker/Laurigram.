"use client";
import {useState} from "react";
import {createClient} from "@/lib/supabase/client";
type Relation={id:string;requester_id:string;addressee_id:string;status:string}|null;
export default function FriendProfileActions({userId,profileId,relation}:{userId:string;profileId:string;relation:Relation}){
 const [busy,setBusy]=useState(false),[state,setState]=useState(relation);
 async function request(){setBusy(true);const {data,error}=await createClient().from("laurigram_friendships").insert({requester_id:userId,addressee_id:profileId,status:"pending"}).select("id,requester_id,addressee_id,status").single();if(!error)setState(data as any);setBusy(false);}
 async function accept(){if(!state)return;setBusy(true);const {error}=await createClient().from("laurigram_friendships").update({status:"accepted",updated_at:new Date().toISOString()}).eq("id",state.id);if(!error)setState({...state,status:"accepted"});setBusy(false);}
 if(state?.status==="accepted")return <div className="profile-friend-actions"><span className="friendship-state">✓ São amigos</span><a className="friend-chat-link" href={"/messages/"+profileId}>Enviar mensagem</a></div>;
 if(state?.status==="pending"&&state.requester_id===userId)return <div className="profile-friend-actions"><span className="friendship-state">Pedido enviado</span></div>;
 if(state?.status==="pending")return <div className="profile-friend-actions"><button disabled={busy} onClick={accept}>Aceitar pedido de amizade</button></div>;
 return <div className="profile-friend-actions"><button disabled={busy} onClick={request}>{busy?"A enviar…":"＋ Adicionar amigo"}</button></div>;
}