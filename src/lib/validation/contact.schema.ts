
import { z } from "zod";
import {
  emailSchema,
  fullNameSchema,
  messageSchema,
  optionalPhoneSchema,
  subjectSchema,
} from "./common.schema";

export const contactSchema = z
  .object({
    fullName: fullNameSchema,
    email: emailSchema,
    phone: optionalPhoneSchema,
    subject: subjectSchema,
    message: messageSchema,
  })
  .strict();

export type ContactInput = z.infer<typeof contactSchema>;
