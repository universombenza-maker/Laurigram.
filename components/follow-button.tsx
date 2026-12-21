"use client";
import {useState} from "react";
import {createClient} from "@/lib/supabase/client";
export default function FollowButton({userId,profileId}:{userId:string;profileId:string}){
 const [following,setFollowing]=useState(false),[busy,setBusy]=useState(false),[loaded,setLoaded]=useState(false);
 async function toggle(){
  if(busy)return;setBusy(true);const db=createClient();
  if(!loaded){const {data,error}=await db.from("laurigram_follows").select("follower_id").eq("follower_id",userId).eq("following_id",profileId).maybeSingle();if(error){setBusy(false);return;}setFollowing(!!data);setLoaded(true);if(data){const {error:delError}=await db.from("laurigram_follows").delete().eq("follower_id",userId).eq("following_id",profileId);if(!delError)setFollowing(false);}else{const {error:insError}=await db.from("laurigram_follows").insert({follower_id:userId,following_id:profileId});if(!insError)setFollowing(true);}setBusy(false);return;}
  if(following){const {error}=await db.from("laurigram_follows").delete().eq("follower_id",userId).eq("following_id",profileId);if(!error)setFollowing(false);}
  else{const {error}=await db.from("laurigram_follows").insert({follower_id:userId,following_id:profileId});if(!error)setFollowing(true);}
  setBusy(false);
 }
 return <button type="button" className={"follow-inline"+(following?" following":"")} disabled={busy} onClick={toggle}>{busy?"…":following?"A seguir":"＋ Seguir"}</button>;
}
