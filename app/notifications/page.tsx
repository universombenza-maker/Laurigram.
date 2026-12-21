import {createClient} from "@/lib/supabase/server";
import {redirect} from "next/navigation";
import BrandLogo from "@/components/brand-logo";
import NotificationList from "@/components/notification-list";
export const dynamic="force-dynamic";
export default async function NotificationsPage(){
 const db=await createClient();const {data:{user}}=await db.auth.getUser();if(!user)redirect("/");
 const {data}=await db.from("laurigram_notifications").select("id,title,message,notification_type,is_read,created_at").eq("user_id",user.id).order("created_at",{ascending:false}).limit(100);
 return <main className="shell"><header className="topbar"><a className="brand" href="/feed"><BrandLogo size={40}/> laurigram</a><a className="top-note" href="/feed">Voltar ao feed</a></header><NotificationList initial={data||[]}/></main>;
}