import { createClient } from "@/lib/supabase/server";
import AuthPanel from "@/components/auth-panel";
import BrandLogo from "@/components/brand-logo";
import { isAdminEmail } from "@/lib/admin";

export default async function Home() {
  let user: { email?: string; id: string } | null = null;
  let setupMissing = false;
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    user = data.user ? { id: data.user.id, email: data.user.email } : null;
  } catch { setupMissing = true; }
  return <main className="shell landing-shell">
    <header className="topbar"><a className="brand" href="/" aria-label="Laurigram início"><BrandLogo size={42}/> laurigram</a></header>
    <section className="hero landing-hero">
      <div className="hero-copy landing-copy"><span className="eyebrow">LAURIGRAM</span><h1>Bem-vindo<br/><em>à tua comunidade.</em></h1><p className="landing-signature">Universo Mbenza ✨</p></div>
      <div className="auth-wrap">{user ? <div className="welcome-card"><div className="online-dot"/><h2>Bem-vindo de volta!</h2><p>Sessão iniciada como <strong>{user.email}</strong></p><a className="primary-btn" href="/feed">Entrar no Laurigram <span>→</span></a>{isAdminEmail(user.email) && <a className="admin-link" href="/admin">Abrir painel administrativo</a>}</div> : <AuthPanel setupMissing={setupMissing}/>}</div>
    </section>
    <footer className="footer landing-footer"><span>© {new Date().getFullYear()} Laurigram</span><a href="/privacidade">Política de Privacidade</a><strong>Universo Mbenza ✨</strong></footer>
  </main>;
}