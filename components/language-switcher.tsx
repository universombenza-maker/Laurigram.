"use client";
import {useEffect,useState} from "react";
declare global { interface Window { google?: any; googleTranslateElementInit?: () => void } }
const languages=[{code:"pt",label:"Português"},{code:"en",label:"English"},{code:"fr",label:"Français"},{code:"es",label:"Español"},{code:"ar",label:"العربية"}];
export default function LanguageSwitcher(){
 const [language,setLanguage]=useState("pt");
 useEffect(()=>{
  const apply=(code:string)=>{const combo=document.querySelector<HTMLSelectElement>(".goog-te-combo");if(combo){combo.value=code==="pt"?"":code;combo.dispatchEvent(new Event("change",{bubbles:true}));}};
  const init=()=>{if(!window.google?.translate?.TranslateElement)return;const root=document.getElementById("google_translate_element");if(root&&!root.dataset.ready){new window.google.translate.TranslateElement({pageLanguage:"pt",includedLanguages:"en,fr,es,ar",autoDisplay:false},root);root.dataset.ready="1";}const saved=window.localStorage.getItem("laurigram-language")||"pt";setLanguage(saved);window.setTimeout(()=>apply(saved),900);};
  window.googleTranslateElementInit=init;
  if(window.google?.translate?.TranslateElement)init();
  else if(!document.getElementById("google-translate-script")){const script=document.createElement("script");script.id="google-translate-script";script.src="https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";script.async=true;document.body.appendChild(script);}
 },[]);
 function change(code:string){setLanguage(code);window.localStorage.setItem("laurigram-language",code);const combo=document.querySelector<HTMLSelectElement>(".goog-te-combo");if(combo){combo.value=code==="pt"?"":code;combo.dispatchEvent(new Event("change",{bubbles:true}));}else if(code==="pt"){window.location.reload();}}
 return <div className="language-switcher"><span aria-hidden="true">◎</span><select aria-label="Escolher idioma" value={language} onChange={e=>change(e.target.value)}>{languages.map(l=><option value={l.code} key={l.code}>{l.label}</option>)}</select><div id="google_translate_element" aria-hidden="true"/></div>;
}
