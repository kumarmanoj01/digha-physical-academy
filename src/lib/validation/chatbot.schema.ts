
import { z } from "zod";

export const chatbotSchema = z
  .object({
    message: z
      .string()
      .trim()
      .min(1, "Please enter a message.")
      .max(2000, "Message cannot exceed 2000 characters."),
    language: z.enum(["hi", "en"]).default("hi"),
  })
  .strict();

export type ChatbotInput = z.infer<typeof chatbotSchema>;
