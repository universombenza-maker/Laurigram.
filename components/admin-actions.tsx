"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Kind="credit"|"withdrawal"|"verification"|"user";
export default function AdminActions({kind,id,status}:{kind:Kind;id:string;status:string}) {
  const [busy,setBusy]=useState(false),[note,setNote]=useState(""),[instructions,setInstructions]=useState(""),[message,setMessage]=useState("");
  async function run(action:"approve"|"reject"|"paid"|"instructions"|"suspend"|"block"|"activate") {
    setBusy(true);setMessage("");const db=createClient();let error:any=null;
    if(kind==="credit"&&action==="instructions")({error}=await db.rpc("laurigram_admin_send_payment_instructions",{p_request_id:id,p_instructions:instructions}));
    else if(kind==="credit"&&action==="approve")({error}=await db.rpc("laurigram_admin_approve_credit_purchase",{p_request_id:id}));
    else if(kind==="withdrawal")({error}=await db.rpc("laurigram_admin_process_withdrawal",{p_request_id:id,p_decision:action==="paid"?"paid":"rejected",p_admin_note:note||null}));
    else if(kind==="verification")({error}=await db.rpc("laurigram_admin_process_verification",{p_request_id:id,p_decision:action==="approve"?"approved":"rejected",p_note:note||null}));
    else if(kind==="user")({error}=await db.rpc("laurigram_admin_set_user_status",{p_user_id:id,p_status:action==="activate"?"active":action==="block"?"blocked":"suspended",p_note:note||null,p_suspended_until:action==="suspend"?new Date(Date.now()+24*60*60*1000).toISOString():null}));
    setBusy(false);if(error)setMessage(error.message);else{setMessage("Operação concluída.");window.location.reload();}
  }
  if(kind==="user")return <div className="admin-actions"><input aria-label="Motivo da moderação" placeholder="Motivo (opcional)" value={note} onChange={e=>setNote(e.target.value)}/>{status!=="active"&&<button disabled={busy} onClick={()=>run("activate")}>Reactivar</button>}{status==="active"&&<><button disabled={busy} onClick={()=>run("suspend")}>Suspender 24h</button><button className="danger" disabled={busy} onClick={()=>run("block")}>Bloquear</button></>}{message&&<small>{message}</small>}</div>;
  if(status==="approved"||status==="paid"||status==="rejected")return <span className="admin-status">{status}</span>;
  return <div className="admin-actions">
    {kind==="credit"&&status!=="payment_submitted"&&<><input aria-label="Instruções de pagamento" placeholder="Número Express / instruções" value={instructions} onChange={e=>setInstructions(e.target.value)}/><button disabled={busy||instructions.trim().length<5} onClick={()=>run("instructions")}>Enviar instruções</button><button className="credit-wait" type="button" disabled>{status==="instructions_sent"?"Aguardar comprovativo do pagamento":"Aguardar submissão do pagamento"}</button></>}
    {kind==="credit"&&status==="payment_submitted"&&<button className="credit-confirm" disabled={busy} onClick={()=>run("approve")}>{busy?"A confirmar…":"✓ Confirmar pagamento e adicionar créditos"}</button>}
    {kind==="verification"&&<><input aria-label="Nota administrativa" placeholder="Nota (opcional)" value={note} onChange={e=>setNote(e.target.value)}/><button className="credit-confirm" disabled={busy} onClick={()=>run("approve")}>{busy?"A activar…":"✓ Aprovar e activar Selo Azul"}</button><button className="danger" disabled={busy} onClick={()=>run("reject")}>Rejeitar pedido</button></>}
    {kind==="withdrawal"&&<><input aria-label="Nota administrativa" placeholder="Nota (opcional)" value={note} onChange={e=>setNote(e.target.value)}/><button disabled={busy} onClick={()=>run("paid")}>Marcar pago</button><button className="danger" disabled={busy} onClick={()=>run("reject")}>Rejeitar e devolver saldo</button></>}
    {message&&<small>{message}</small>}
  </div>;
}
