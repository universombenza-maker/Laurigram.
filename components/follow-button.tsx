"use client";
import {useEffect,useState} from "react";
import {createClient} from "@/lib/supabase/client";
export default function FollowButton({userId,profileId}:{userId:string;profileId:string}){
 const [following,setFollowing]=useState(false),[busy,setBusy]=useState(true),[error,setError]=useState("");
 useEffect(()=>{let active=true;async function load(){const {data,error}=await createClient().from("laurigram_follows").select("follower_id").eq("follower_id",userId).eq("following_id",profileId).maybeSingle();if(active){setFollowing(!!data);if(error)setError(error.message);setBusy(false);}}void load();return()=>{active=false}},[userId,profileId]);
 async function toggle(){setBusy(true);setError("");const db=createClient();const result=following?await db.from("laurigram_follows").delete().eq("follower_id",userId).eq("following_id",profileId):await db.from("laurigram_follows").insert({follower_id:userId,following_id:profileId});if(result.error)setError(result.error.message);else setFollowing(!following);setBusy(false);}
 return <span className="profile-follow-wrap"><button type="button" className={following?"profile-follow-button following":"profile-follow-button"} disabled={busy} onClick={toggle}>{busy?"…":following?"✓ A seguir":"＋ Seguir"}</button>{error&&<small className="follow-error">{error}</small>}</span>;
}