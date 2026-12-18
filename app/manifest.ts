import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
 return {
  name: "Laurigram",
  short_name: "Laurigram",
  description: "A tua comunidade para partilhar fotografias e momentos.",
  start_url: "/feed",
  scope: "/",
  display: "standalone",
  orientation: "portrait",
  background_color: "#100b1d",
  theme_color: "#100b1d",
  lang: "pt-AO",
  categories: ["social"]
 };
}
