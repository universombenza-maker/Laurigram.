import {createClient} from "@/lib/supabase/server";
import {redirect} from "next/navigation";
import BrandLogo from "@/components/brand-logo";
import ProfileEditor from "@/components/profile-editor";
export const dynamic="force-dynamic";
export default async function ProfilePage(){
 const db=await createClient();const {data:{user}}=await db.auth.getUser();if(!user)redirect("/");
 const {data}=await db.from("profiles").select("full_name,username,bio,avatar_url,cover_url").eq("id",user.id).maybeSingle();
 return <main className="shell"><header className="topbar"><a className="brand" href="/feed"><BrandLogo size={40}/> laurigram</a><a className="top-note" href="/feed">Voltar ao feed</a></header><section className="profile-page"><span className="eyebrow">A TUA CONTA</span><h1>Editar perfil</h1><p>Actualiza a tua fotografia, capa e informações pessoais.</p><ProfileEditor userId={user.id} initial={{full_name:data?.full_name||"",username:data?.username||"",bio:data?.bio||"",avatar_url:data?.avatar_url||null,cover_url:data?.cover_url||null}}/></section></main>;
}