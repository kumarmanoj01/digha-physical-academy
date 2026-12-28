
import { Resend } from "resend";

import type { RegistrationInput } from "@/lib/validation/registration.schema";
import type { ContactInput } from "@/lib/validation/contact.schema";

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

function getEmailConfiguration() {
  const apiKey = process.env.RESEND_API_KEY;
  const adminEmail = process.env.ADMIN_EMAIL;

  if (!apiKey || !adminEmail) {
    throw new Error("Email service configuration is incomplete.");
  }

  return {
    resend: new Resend(apiKey),
    adminEmail,
  };
}

export async function sendRegistrationNotification(
  registration: RegistrationInput,
) {
  const { resend, adminEmail } = getEmailConfiguration();

  const phone = registration.phone || "Not provided";
  const message = registration.message || "No additional message.";

  const { data, error } = await resend.emails.send({
    from: "Digha Physical Academy <onboarding@resend.dev>",
    to: adminEmail,
    subject: `New Registration - ${registration.course}`,
    html: `
      <h2>New Student Registration</h2>
      <p><strong>Name:</strong> ${escapeHtml(registration.fullName)}</p>
      <p><strong>Email:</strong> ${escapeHtml(registration.email)}</p>
      <p><strong>Phone:</strong> ${escapeHtml(phone)}</p>
      <p><strong>Course:</strong> ${escapeHtml(registration.course)}</p>
      <p><strong>Message:</strong> ${escapeHtml(message)}</p>
    `,
    text: `
New Student Registration

Name: ${registration.fullName}
Email: ${registration.email}
Phone: ${phone}
Course: ${registration.course}
Message: ${message}
    `,
  });

  if (error) {
    throw new Error("Registration notification email could not be sent.");
  }

  return {
    success: true,
    messageId: data?.id,
  };
}

export async function sendContactNotification(
  contact: ContactInput,
) {
  const { resend, adminEmail } = getEmailConfiguration();

  const phone = contact.phone || "Not provided";
  const safeSubject = contact.subject.replace(/[\r\n]+/g, " ");

  const { data, error } = await resend.emails.send({
    from: "Digha Physical Academy <onboarding@resend.dev>",
    to: adminEmail,
    replyTo: contact.email,
    subject: `Contact Enquiry - ${safeSubject}`,
    html: `
      <h2>New Contact Enquiry</h2>
      <p><strong>Name:</strong> ${escapeHtml(contact.fullName)}</p>
      <p><strong>Email:</strong> ${escapeHtml(contact.email)}</p>
      <p><strong>Phone:</strong> ${escapeHtml(phone)}</p>
      <p><strong>Subject:</strong> ${escapeHtml(contact.subject)}</p>
      <p><strong>Message:</strong></p>
      <p>${escapeHtml(contact.message).replace(/\n/g, "<br>")}</p>
    `,
    text: `
New Contact Enquiry

Name: ${contact.fullName}
Email: ${contact.email}
Phone: ${phone}
Subject: ${contact.subject}

Message:
${contact.message}
    `,
  });

  if (error) {
    throw new Error("Contact notification email could not be sent.");
  }

  return {
    success: true,
    messageId: data?.id,
  };
}
export async function sendRegistrationConfirmation(
  registration: RegistrationInput,
) {
  const { resend } = getEmailConfiguration();

  const { data, error } = await resend.emails.send({
    from: "Digha Physical Academy <onboarding@resend.dev>",
    to: registration.email,
    subject: "Registration Received - Digha Physical Academy",
    html: `
      <h2>Dear ${escapeHtml(registration.fullName)},</h2>
      <p>Thank you for registering with Digha Physical Academy.</p>
      <p>We have successfully received your registration.</p>
      <p><strong>Course:</strong> ${escapeHtml(registration.course)}</p>
      <p>Our academy team will contact you soon.</p>
      <p>Regards,<br>Digha Physical Academy</p>
    `,
    text: `
Dear ${registration.fullName},

Thank you for registering with Digha Physical Academy.

We have successfully received your registration.

Course: ${registration.course}

Our academy team will contact you soon.

Regards,
Digha Physical Academy
    `,
  });

  if (error) {
    throw new Error("Student confirmation email could not be sent.");
  }

  return {
    success: true,
    messageId: data?.id,
  };
}