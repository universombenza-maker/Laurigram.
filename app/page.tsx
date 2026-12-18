import { createClient } from "@/lib/supabase/server";
import AuthPanel from "@/components/auth-panel";
import { isAdminEmail } from "@/lib/admin";

export default async function Home() {
  let user: { email?: string; id: string } | null = null;
  let setupMissing = false;
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    user = data.user ? { id: data.user.id, email: data.user.email } : null;
  } catch {
    setupMissing = true;
  }

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Laurigram início"><span className="brand-mark">L</span> laurigram</a>
        <span className="top-note">A tua comunidade, mais perto.</span>
      </header>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">PARTILHA • DESCOBRE • CONECTA</span>
          <h1>Os teus momentos<br/><em>merecem ser vistos.</em></h1>
          <p>Um espaço simples para partilhares fotografias, ideias e momentos com as pessoas que fazem parte da tua vida.</p>
          <div className="feature-pills"><span>✦ Fotografias leves</span><span>♡ Amigos</span><span>◎ Comunidade</span></div>
        </div>
        <div className="auth-wrap">
          {user ? (
            <div className="welcome-card">
              <div className="online-dot"/>
              <h2>Bem-vindo de volta!</h2>
              <p>Sessão iniciada como <strong>{user.email}</strong></p>
              <a className="primary-btn" href="/feed">Entrar no Laurigram <span>→</span></a>
              {isAdminEmail(user.email) && <a className="admin-link" href="/admin">Abrir painel administrativo</a>}
            </div>
          ) : <AuthPanel setupMissing={setupMissing} />}
        </div>
      </section>
      <footer className="footer"><span>© {new Date().getFullYear()} Laurigram</span><span>Feito para aproximar pessoas.</span><a href="/privacidade">Política de Privacidade</a></footer>
    </main>
  );
}