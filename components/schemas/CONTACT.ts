import { z } from "zod";
export const ContactSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  emailTo: z.string().email()
});
export type ContactData = z.infer<typeof ContactSchema>;
