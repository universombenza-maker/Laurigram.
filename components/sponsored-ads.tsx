"use client";
type Ad={id:string;title:string;body:string;image_url:string|null;destination_url:string|null};
export default function SponsoredAds({ads}:{ads:Ad[]}) {
 if(!ads.length)return null;
 return <section aria-label="Publicações patrocinadas" style={{display:"grid",gap:14,marginBottom:18}}>
  {ads.map(ad=><article key={ad.id} style={{background:"var(--card, #fff)",border:"1px solid var(--border, #ddd)",borderRadius:16,padding:16,overflow:"hidden"}}>
   <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}><strong>{ad.title}</strong><span className="eyebrow">PATROCINADO</span></div>
   <p>{ad.body}</p>
   {ad.image_url&&<img src={ad.image_url} alt={ad.title} loading="lazy" style={{display:"block",width:"100%",maxHeight:360,objectFit:"cover",borderRadius:12,marginTop:10}}/>}
   {ad.destination_url&&<a href={ad.destination_url} target="_blank" rel="noopener noreferrer" className="primary-button" style={{display:"inline-block",marginTop:12}}>Saber mais</a>}
  </article>)}
 </section>;
}
