import { ImageAsset } from "@core/siteModel";

// Resolves an image *description* to a URL that is guaranteed to load.
// With UNSPLASH_ACCESS_KEY set, we search the real Unsplash API; otherwise
// we fall back to deterministic placeholders (picsum for scenes, pravatar
// for people) so generated sites never contain dead image links.

function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 40) || "photo";
}

function seedNumber(s: string, max: number): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return (Math.abs(h) % max) + 1;
}

export type ImageKind = "scene" | "portrait";

export async function resolveImage(
  query: string,
  alt: string,
  width = 800,
  height = 600,
  kind: ImageKind = "scene"
): Promise<ImageAsset> {
  const key = process.env.UNSPLASH_ACCESS_KEY;

  if (key) {
    try {
      const orientation = height > width ? "portrait" : width > height ? "landscape" : "squarish";
      const res = await fetch(
        `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=1&orientation=${orientation}`,
        { headers: { Authorization: `Client-ID ${key}` } }
      );
      if (res.ok) {
        const data = await res.json();
        const photo = data?.results?.[0];
        if (photo?.urls?.raw) {
          return {
            type: "stock",
            url: `${photo.urls.raw}&w=${width}&h=${height}&fit=crop`,
            alt,
          };
        }
      } else {
        console.warn(`[images] Unsplash search returned ${res.status} for "${query}"`);
      }
    } catch (e) {
      console.warn(`[images] Unsplash search failed for "${query}":`, e);
    }
  }

  if (kind === "portrait") {
    return {
      type: "placeholder",
      url: `https://i.pravatar.cc/${Math.max(width, height, 150)}?img=${seedNumber(query, 70)}`,
      alt,
    };
  }

  return {
    type: "placeholder",
    url: `https://picsum.photos/seed/${slugify(query)}/${width}/${height}`,
    alt,
  };
}
