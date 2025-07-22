import { z } from "zod";
export const FeatureSchema = z.object({
  title: z.string(),
  items: z.array(z.object({
    icon: z.string().optional(),
    heading: z.string(),
    text: z.string()
  }))
});
export type FeatureData = z.infer<typeof FeatureSchema>;
