import Editor from "../components/Editor";
import { Project } from "@core/siteModel";

const initial: Project = {
  "id": "demo1",
  "title": "Boutique Bakery TLV",
  "brandVoice": "warm, artisanal, playful",
  "sitemap": [
    {
      "id": "p1",
      "slug": "home",
      "title": "Home",
      "sections": [
        {
          "id": "s1",
          "blockType": "HERO",
          "data": {
            "headline": "Handcrafted Sourdough, Baked Daily in Tel Aviv",
            "subheadline": "Organic flours, wild yeast, and a lot of love.",
            "ctaLabel": "Order Now",
            "ctaHref": "#contact"
          }
        },
        {
          "id": "s2",
          "blockType": "FEATURES",
          "data": {
            "title": "Why Our Bread?",
            "items": [
              {
                "heading": "Wild Fermentation",
                "text": "72-hour cold ferment for deep flavor."
              },
              {
                "heading": "Local Ingredients",
                "text": "We source grains from Israeli farmers."
              },
              {
                "heading": "No Additives",
                "text": "Just flour, water, salt\u2014and patience."
              }
            ]
          }
        },
        {
          "id": "s3",
          "blockType": "CONTACT",
          "data": {
            "title": "Get in Touch",
            "description": "Wholesale? Custom loaves? Drop us a line.",
            "emailTo": "hello@example.com"
          }
        }
      ]
    }
  ]
};

export default function Page() {
  return <Editor initial={initial} />;
}
