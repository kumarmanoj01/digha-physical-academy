
import { z } from "zod";
import {
  emailSchema,
  fullNameSchema,
  optionalPhoneSchema,
} from "./common.schema";

export const registrationSchema = z
  .object({
    fullName: fullNameSchema,
    email: emailSchema,
    phone: optionalPhoneSchema,
    course: z
      .string()
      .trim()
      .min(2, "Please select a valid course.")
      .max(100, "Course name is too long."),
    message: z
      .string()
      .trim()
      .max(1000, "Message cannot exceed 1000 characters.")
      .optional(),
  })
  .strict();

export type RegistrationInput = z.infer<
  typeof registrationSchema
>;
