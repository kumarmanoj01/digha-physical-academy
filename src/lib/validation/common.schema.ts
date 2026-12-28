
import { z } from "zod";

/**
 * Reusable validation schemas for DPA APIs.
 * These schemas validate input only; they do not store data.
 */

export const fullNameSchema = z
  .string()
  .trim()
  .min(2, "Name must contain at least 2 characters.")
  .max(80, "Name cannot exceed 80 characters.");

export const emailSchema = z
  .string()
  .trim()
  .email("Please enter a valid email address.")
  .max(254, "Email address is too long.");

export const phoneSchema = z
  .string()
  .trim()
  .min(10, "Please enter a valid phone number.")
  .max(16, "Phone number is too long.")
  .transform((value) => value.replace(/[\s-]/g, ""))
  .pipe(
    z
      .string()
      .regex(
        /^(?:\+91)?[6-9]\d{9}$/,
        "Please enter a valid Indian mobile number.",
      ),
  );

export const optionalPhoneSchema = z
  .union([phoneSchema, z.literal("")])
  .optional();

export const subjectSchema = z
  .string()
  .trim()
  .min(3, "Subject must contain at least 3 characters.")
  .max(120, "Subject cannot exceed 120 characters.");

export const messageSchema = z
  .string()
  .trim()
  .min(5, "Message must contain at least 5 characters.")
  .max(2000, "Message cannot exceed 2000 characters.");
