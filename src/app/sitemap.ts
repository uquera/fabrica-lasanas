import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: "https://donnaany.com/", changeFrequency: "weekly", priority: 1 },
    { url: "https://donnaany.com/pos/tienda", changeFrequency: "daily", priority: 0.9 },
    { url: "https://donnaany.com/pos/carta", changeFrequency: "weekly", priority: 0.7 },
    { url: "https://donnaany.com/landing", changeFrequency: "monthly", priority: 0.6 },
  ];
}
