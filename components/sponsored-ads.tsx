"use client";
type Ad={id:string;title:string;body:string;image_url:string|null;destination_url:string|null};
export default function SponsoredAds({ads}:{ads:Ad[]}) {
 if(!ads.length)return null;
 return <section className="sponsored-section" aria-label="Publicações patrocinadas">
  <div className="sponsored-heading"><div><span className="eyebrow">EM DESTAQUE</span><h2>Patrocinado para ti</h2></div><span className="sponsored-label">PUBLICIDADE</span></div>
  <div className="sponsored-grid">{ads.map(ad=><article className="sponsored-card" key={ad.id}>
   <div className="sponsored-card-top"><span className="sponsored-mark">✦</span><span className="sponsored-tag">Patrocinado</span></div>
   <h3>{ad.title}</h3><p>{ad.body}</p>
   {ad.image_url&&<img className="sponsored-image" src={ad.image_url} alt={ad.title} loading="lazy"/>}
   {ad.destination_url&&<a href={ad.destination_url} target="_blank" rel="noopener noreferrer" className="sponsored-cta">Saber mais <span aria-hidden="true">→</span></a>}
  </article>)}</div>
 </section>;
}
