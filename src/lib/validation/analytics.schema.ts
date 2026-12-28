
import { z } from "zod";

export const analyticsEventSchema = z
  .object({
    event: z.enum([
      "page_view",
      "button_click",
      "form_start",
      "form_success",
      "chatbot_open",
    ]),
    page: z
      .string()
      .trim()
      .min(1)
      .max(200),
    language: z.enum(["hi", "en"]).default("hi"),
  })
  .strict();

export type AnalyticsEventInput = z.infer<
  typeof analyticsEventSchema
>;
