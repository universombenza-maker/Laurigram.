import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import BrandLogo from "@/components/brand-logo";

export const dynamic = "force-dynamic";

export default async function AccountRestrictedPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/");
  const { data: profile } = await supabase
    .from("profiles")
    .select("account_status,suspended_until,moderation_note")
    .eq("id", user.id)
    .maybeSingle();
  const blocked = profile?.account_status === "blocked";
  const suspendedNow = profile?.account_status === "suspended" &&
    !!profile.suspended_until &&
    new Date(profile.suspended_until).getTime() > Date.now();
  if (!blocked && !suspendedNow) redirect("/feed");

  return <main className="shell"><header className="topbar"><a className="brand" href="/"><BrandLogo size={40}/> laurigram</a></header>
    <section className="auth-card" style={{maxWidth:520,margin:"12vh auto",textAlign:"center"}}>
      <span className="eyebrow">ACESSO À CONTA</span>
      <h1>{blocked ? "Conta bloqueada" : "Conta temporariamente suspensa"}</h1>
      <p>{blocked
        ? "O acesso à tua conta foi bloqueado pela administração do Laurigram."
        : "A tua conta está suspensa temporariamente. Tenta novamente depois do fim da suspensão."}</p>
      {profile?.moderation_note && <p><strong>Motivo:</strong> {profile.moderation_note}</p>}
      {suspendedNow && <p>Fim da suspensão: {new Date(profile!.suspended_until!).toLocaleString("pt-AO")}</p>}
      <form action="/auth/signout" method="post"><button className="primary-button" type="submit">Terminar sessão</button></form>
    </section>
  </main>;
}
