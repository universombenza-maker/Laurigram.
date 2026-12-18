"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function AdminActions({kind,id,status}:{kind:"credit"|"withdrawal"|"verification";id:string;status:string}) {
  const [busy,setBusy]=useState(false);
  const [note,setNote]=useState("");
  const [instructions,setInstructions]=useState("");
  const [message,setMessage]=useState("");
  async function run(action:"approve"|"reject"|"paid"|"instructions") {
    setBusy(true);setMessage("");
    const db=createClient();
    let error:any=null;
    if(kind==="credit" && action==="instructions") {
      ({error}=await db.rpc("laurigram_admin_send_payment_instructions",{p_request_id:id,p_instructions:instructions}));
    } else if(kind==="credit" && action==="approve") {
      ({error}=await db.rpc("laurigram_admin_approve_credit_purchase",{p_request_id:id}));
    } else if(kind==="withdrawal") {
      ({error}=await db.rpc("laurigram_admin_process_withdrawal",{p_request_id:id,p_decision:action==="paid"?"paid":"rejected",p_admin_note:note||null}));
    } else if(kind==="verification") {
      ({error}=await db.rpc("laurigram_admin_process_verification",{p_request_id:id,p_decision:action==="approve"?"approved":"rejected",p_note:note||null}));
    }
    setBusy(false);
    if(error) setMessage(error.message); else {setMessage("Operação concluída.");window.location.reload();}
  }
  if(status==="approved"||status==="paid"||status==="rejected") return <span className="admin-status">{status}</span>;
  return <div className="admin-actions">
    {kind==="credit" && status!=="payment_submitted" && <><input aria-label="Instruções de pagamento" placeholder="Número Express / instruções" value={instructions} onChange={e=>setInstructions(e.target.value)}/><button disabled={busy||instructions.trim().length<5} onClick={()=>run("instructions")}>Enviar instruções</button></>}
    {kind==="credit" && status==="payment_submitted" && <button disabled={busy} onClick={()=>run("approve")}>Confirmar pagamento</button>}
    {kind==="verification" && <><input aria-label="Nota administrativa" placeholder="Nota (opcional)" value={note} onChange={e=>setNote(e.target.value)}/><button disabled={busy} onClick={()=>run("approve")}>Aprovar</button><button className="danger" disabled={busy} onClick={()=>run("reject")}>Rejeitar</button></>}{kind==="withdrawal" && <><input aria-label="Nota administrativa" placeholder="Nota (opcional)" value={note} onChange={e=>setNote(e.target.value)}/><button disabled={busy} onClick={()=>run("paid")}>Marcar pago</button><button className="danger" disabled={busy} onClick={()=>run("reject")}>Rejeitar e devolver saldo</button></>}
    {message && <small>{message}</small>}
  </div>;
}
