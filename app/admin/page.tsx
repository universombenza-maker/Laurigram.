import { createClient } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/admin";
import { redirect } from "next/navigation";
import BrandLogo from "@/components/brand-logo";
import AdminActions from "@/components/admin-actions";
import AdCampaignManager from "@/components/ad-campaign-manager";
import AdminNotifications from "@/components/admin-notifications";
export const dynamic="force-dynamic";
const money=(v:number)=>new Intl.NumberFormat("pt-AO").format(v||0)+" Kz";
export default async function AdminPage(){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/");if(!isAdminEmail(user.email))redirect("/feed");
 const [credits,withdrawals,verifications,revenue,wallets,users,posts,ads]=await Promise.all([
  supabase.from("laurigram_credit_purchase_requests").select("*").order("created_at",{ascending:false}).limit(30),
  supabase.from("laurigram_withdrawal_requests").select("*").order("requested_at",{ascending:false}).limit(30),
  supabase.from("laurigram_verification_requests").select("*").order("created_at",{ascending:false}).limit(30),
  supabase.from("laurigram_platform_revenue").select("amount_kz,source_type,created_at").order("created_at",{ascending:false}).limit(100),
  supabase.from("laurigram_wallets").select("credit_balance_kz,earnings_available_kz,earnings_pending_kz"),
  supabase.from("profiles").select("id,full_name,username,is_verified,account_status,moderation_note").order("created_at",{ascending:false}).limit(100),
  supabase.from("laurigram_posts").select("id",{count:"exact",head:true}),
  supabase.from("laurigram_ad_campaigns").select("*").order("created_at",{ascending:false}).limit(50)
 ]);
 const profileMap=Object.fromEntries((users.data||[]).map(p=>[p.id,p]));
 const revenueTotal=(revenue.data||[]).reduce((s,r)=>s+Number(r.amount_kz||0),0);
 const pendingCredits=(credits.data||[]).filter(r=>["requested","instructions_sent","payment_submitted"].includes(r.status)).length;
 const pendingWithdrawals=(withdrawals.data||[]).filter(r=>r.status==="pending").length;
 const pendingVerifications=(verifications.data||[]).filter(r=>r.status==="pending").length;
 const name=(id:string)=>profileMap[id]?.full_name||profileMap[id]?.username||id.slice(0,8);
 const errors=[credits.error,withdrawals.error,verifications.error,revenue.error,wallets.error,users.error,posts.error,ads.error].filter(Boolean);
 const statusLabel=(s:string)=>s==="blocked"?"Bloqueado":s==="suspended"?"Suspenso":"Activo";
 return <main className="shell"><header className="topbar"><a className="brand" href="/"><BrandLogo size={40}/> laurigram</a><div className="top-note">Administração segura</div></header><section className="admin-wrap">
 <div className="admin-heading"><div><span className="eyebrow">CENTRO DE CONTROLO</span><h1>Painel administrativo</h1><p>Olá, {user.email}. Gere a comunidade e acompanha as operações.</p></div><a className="admin-back" href="/feed">Voltar ao Laurigram</a></div>
 {errors.length>0&&<div className="admin-alert">Algumas informações não puderam ser carregadas. Verifica as permissões das tabelas no Supabase.</div>}
 <div className="admin-stats"><div className="admin-stat"><span>Utilizadores</span><strong>{users.data?.length||0}</strong><small>contas listadas</small></div><div className="admin-stat"><span>Publicações</span><strong>{posts.count||0}</strong><small>grátis e ilimitadas</small></div><div className="admin-stat"><span>Pedidos de créditos</span><strong>{pendingCredits}</strong><small>por tratar</small></div><div className="admin-stat"><span>Levantamentos</span><strong>{pendingWithdrawals}</strong><small>pendentes</small></div><div className="admin-stat"><span>Selos azuis</span><strong>{pendingVerifications}</strong><small>por analisar</small></div><div className="admin-stat"><span>Receita registada</span><strong>{money(revenueTotal)}</strong><small>comissões e taxas</small></div></div>
 <section className="admin-section"><div className="admin-section-title"><div><span className="eyebrow">MERCADO KWANZA</span><h2>Pedidos de créditos</h2></div><span>{credits.data?.length||0} recentes</span></div>{(credits.data||[]).length?<div className="admin-list">{credits.data!.map(r=><article className="admin-item" key={r.id}><div><strong>{name(r.user_id)}</strong><p>{r.credits} créditos · {money(r.amount_kz)} · {r.status}</p>{r.payment_reference&&<small>Referência: {r.payment_reference}</small>}{r.proof_url&&<a href={r.proof_url} target="_blank" rel="noreferrer">Ver comprovativo</a>}</div><AdminActions kind="credit" id={r.id} status={r.status}/></article>)}</div>:<p className="admin-empty">Ainda não há pedidos de créditos.</p>}</section>
 <section className="admin-section"><div className="admin-section-title"><div><span className="eyebrow">PAGAMENTOS</span><h2>Pedidos de levantamento</h2></div><span>{withdrawals.data?.length||0} recentes</span></div>{(withdrawals.data||[]).length?<div className="admin-list">{withdrawals.data!.map(r=><article className="admin-item" key={r.id}><div><strong>{name(r.user_id)}</strong><p>{money(r.gross_amount_kz)} bruto · {money(r.net_amount_kz)} líquido</p><small>{r.payout_method} · {r.payout_phone} · {r.payout_account_name} · {r.status}</small></div><AdminActions kind="withdrawal" id={r.id} status={r.status}/></article>)}</div>:<p className="admin-empty">Ainda não há levantamentos.</p>}</section>
 <section className="admin-section"><div className="admin-section-title"><div><span className="eyebrow">VERIFICAÇÃO</span><h2>Pedidos de Selo Azul</h2></div><span>{verifications.data?.length||0} recentes</span></div>{(verifications.data||[]).length?<div className="admin-list">{verifications.data!.map(r=><article className="admin-item" key={r.id}><div><strong>{name(r.user_id)}</strong><p>{r.price_credits} créditos · {money(r.price_kz)} · {r.status}</p></div><AdminActions kind="verification" id={r.id} status={r.status}/></article>)}</div>:<p className="admin-empty">Ainda não há pedidos de verificação.</p>}</section>
 <section className="admin-section"><div className="admin-section-title"><div><span className="eyebrow">COMUNIDADE</span><h2>Moderação de utilizadores</h2></div><span>{users.data?.length||0} recentes</span></div><div className="admin-list">{(users.data||[]).slice(0,30).map(p=><article className="admin-item" key={p.id}><div><strong>{p.full_name||"Sem nome"} {p.is_verified?"✓":""}</strong><p>@{p.username||"sem-username"} · {statusLabel(p.account_status||"active")}</p>{p.moderation_note&&<small>Motivo: {p.moderation_note}</small>}</div><AdminActions kind="user" id={p.id} status={p.account_status||"active"}/></article>)}</div></section>
 <section className="admin-section"><div className="admin-section-title"><div><span className="eyebrow">COMUNICAÇÃO</span><h2>Enviar notificações</h2></div></div><AdminNotifications users={(users.data||[]).map(p=>({id:p.id,full_name:p.full_name,username:p.username}))}/></section>
 <section className="admin-section"><div className="admin-section-title"><div><span className="eyebrow">PUBLICIDADE</span><h2>Anúncios patrocinados</h2></div><span>{ads.data?.length||0} campanhas</span></div><AdCampaignManager campaigns={ads.data||[]} userId={user.id}/></section>
 <p className="admin-footnote">As decisões financeiras são executadas por funções protegidas no Supabase. Confirma sempre o pagamento real antes de aprovar créditos ou marcar um levantamento como pago.</p>
 </section></main>;
}
