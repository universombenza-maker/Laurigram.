"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
export default function AuthPanel({ setupMissing }: { setupMissing: boolean }) {
 const [mode,setMode]=useState<"login"|"signup">("signup"),[name,setName]=useState(""),[username,setUsername]=useState(""),[email,setEmail]=useState(""),[password,setPassword]=useState(""),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
 async function submit(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault();setMessage("");
  if(setupMissing){setMessage("A ligação ao Supabase ainda precisa de ser configurada.");return;}
  const cleanUsername=username.trim().toLowerCase();
  if(mode==="signup"&&!/^[a-z0-9_.]{3,30}$/.test(cleanUsername)){setMessage("O nome de utilizador deve ter 3 a 30 caracteres: letras, números, ponto ou _.");return;}
  setBusy(true);
  try{
   const supabase=createClient();
   if(mode==="signup"){
    const {data:found,error:lookupError}=await supabase.from("profiles").select("id").eq("username",cleanUsername).maybeSingle();
    if(lookupError)throw lookupError;
    if(found){setMessage("Este nome de utilizador já está ocupado. Escolhe outro.");return;}
    const {error}=await supabase.auth.signUp({email,password,options:{data:{full_name:name.trim(),username:cleanUsername}}});
    if(error){const msg=error.message.toLowerCase();if(msg.includes("profiles_username_lower_unique")||msg.includes("duplicate key")||msg.includes("unique"))throw new Error("Este nome de utilizador já está ocupado. Escolhe outro.");throw error;}
    setMessage("Conta criada. Confirma o teu email, se a confirmação estiver activa.");
   }else{
    const {error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;window.location.href="/feed";
   }
  }catch(error){setMessage(error instanceof Error?error.message:"Não foi possível concluir. Tenta novamente.");}
  finally{setBusy(false);}
 }
 return <div className="auth-card"><div className="auth-heading"><span className="mini-logo">L</span><div><h2>{mode==="signup"?"Cria a tua conta":"Entra na tua conta"}</h2><p>{mode==="signup"?"É rápido e gratuito.":"Que bom ter-te de volta."}</p></div></div>
 <div className="mode-switch"><button type="button" className={mode==="signup"?"selected":""} onClick={()=>{setMode("signup");setMessage("");}}>Criar conta</button><button type="button" className={mode==="login"?"selected":""} onClick={()=>{setMode("login");setMessage("");}}>Iniciar sessão</button></div>
 <form onSubmit={submit}>{mode==="signup"&&<><label>Nome completo <small>(pode ser igual ao de outra pessoa)</small><input required value={name} onChange={e=>setName(e.target.value)} placeholder="Como te chamas?" autoComplete="name"/></label><label>Nome de utilizador único (@username)<input required minLength={3} maxLength={30} value={username} onChange={e=>setUsername(e.target.value.replace(/[^a-zA-Z0-9_.]/g,""))} placeholder="@teunome" autoComplete="username"/></label></>}
 <label>Email<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="teu@email.com" autoComplete="email"/></label><label>Palavra-passe<input required minLength={6} type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Mínimo 6 caracteres" autoComplete={mode==="signup"?"new-password":"current-password"}/></label><button className="primary-btn full" disabled={busy}>{busy?"Aguarda...":mode==="signup"?"Criar a minha conta":"Entrar"} <span>→</span></button></form>
 {message&&<p className="form-message" role="status">{message}</p>}<p className="terms">Ao continuar, aceitas os nossos termos e a política de privacidade.</p></div>;
}