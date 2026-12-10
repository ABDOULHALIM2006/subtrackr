export function pageHead(title: string, description: string) {
  return {
    meta: [
      { title: `${title} · SubTrackr` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} · SubTrackr` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
