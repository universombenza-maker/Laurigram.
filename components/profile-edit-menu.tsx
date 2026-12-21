"use client";
import {useState} from "react";
import ProfileEditor from "@/components/profile-editor";
type Initial={full_name:string;username:string;bio:string;avatar_url:string|null;cover_url:string|null};
export default function ProfileEditMenu({userId,initial}:{userId:string;initial:Initial}){
 const [open,setOpen]=useState(false);
 return <section className="profile-edit-area"><div className="profile-edit-toolbar"><div><span className="eyebrow">PERFIL</span><h2>Editar perfil</h2><p>Altera o teu nome, fotografia, capa e biografia.</p></div><button type="button" className="profile-more-button" aria-label="Mais opções do perfil" aria-expanded={open} onClick={()=>setOpen(v=>!v)}>•••</button></div>{open&&<div className="profile-edit-dropdown"><span>Editor de perfil aberto</span><button type="button" onClick={()=>setOpen(false)}>Fechar</button></div>}{open&&<ProfileEditor userId={userId} initial={initial}/>}</section>;
}