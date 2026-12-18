"use client";
export default function BrandLogo({ size = 42 }: { size?: number }) {
  return <img src="/laurigram-logo.svg" alt="Laurigram" width={size} height={size} style={{display:"block",width:size,height:size,objectFit:"cover",borderRadius:Math.round(size*.22)}} />;
}