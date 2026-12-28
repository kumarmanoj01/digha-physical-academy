# DPA Website â€” API Architecture Documentation

**Project:** Digha Physical Academy (DPA)  
**Architecture:** Next.js App Router API Routes  
**Language:** TypeScript  
**Status:** Architecture Defined

---

## 1. Purpose

This document defines the architecture, responsibilities, data flow, security requirements, and expected behavior of the DPA website APIs.

The APIs will connect the website frontend with external services such as email providers, AI/LLM providers, and analytics providers.

## 2. API Structure

All APIs will be developed inside:

`src/app/api/`

| API | Endpoint | Method | Responsibility |
|---|---|---|---|
| Registration | `/api/registration` | POST | Validate registration and send email |
| Contact | `/api/contact` | POST | Validate contact message and send email |
| Chatbot | `/api/chatbot` | POST | Process AI chatbot requests |
| Analytics | `/api/analytics` | POST | Forward permitted analytics events |

## 3. Registration API

**Endpoint:** `/api/registration`

Responsibilities:
- Receive registration form submissions.
- Validate submitted data on the server.
- Reject invalid or incomplete requests.
- Apply spam and abuse protection.
- Send registration details to the configured academy admin email.
- Send a confirmation email to the applicant when configured.
- Return a suitable success or error response.

**Data policy:**
- No student database.
- No permanent registration storage.
- No student account or registration history.
- No permanent registration reference ID.
- Email providers and infrastructure may retain messages, metadata, and logs according to their policies.

## 4. Contact API

**Endpoint:** `/api/contact`

Responsibilities:
- Receive contact form submissions.
- Validate all submitted fields on the server.
- Apply spam protection and rate limiting.
- Send the message to the configured admin email.
- Return a clear response to the website.

**Data policy:**
- No permanent enquiry storage.
- No CRM or follow-up history.
- No permanent contact-message database.

## 5. AI Chatbot API

**Endpoint:** `/api/chatbot`

Responsibilities:
- Receive user questions.
- Validate request size and input.
- Apply rate limiting and abuse protection.
- Communicate with the configured external AI/LLM provider.
- Return a controlled response to the frontend.
- Handle provider errors and timeouts safely.

**Security requirements:**
- AI provider API keys must remain server-side.
- Never expose secret keys in frontend code.
- Limit request size and response length.
- Do not trust user input as system instructions.
- Avoid sending unnecessary personal information to external AI services.

## 6. Analytics API

**Endpoint:** `/api/analytics`

Responsibilities:
- Receive permitted website interaction events.
- Validate event names and payloads.
- Exclude sensitive form contents and personal information.
- Forward permitted events to the configured external analytics provider.
- Handle provider failures without breaking the website.

**Data policy:**
- No self-managed analytics database.
- No student or registration records.
- Analytics provider retention depends on its own policies and configuration.

## 7. Common API Response Format

Successful response:

    {
      "success": true,
      "message": "Request processed successfully."
    }

Error response:

    {
      "success": false,
      "message": "Unable to process the request."
    }

The API must not expose internal server errors, API keys, credentials, or sensitive technical details.

## 8. HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | Request processed successfully |
| 400 | Invalid request |
| 401 | Authentication required, where applicable |
| 403 | Request not permitted |
| 404 | Endpoint not found |
| 413 | Request payload too large |
| 429 | Too many requests |
| 500 | Internal server error |
| 502 | External provider error |
| 503 | Service temporarily unavailable |

## 9. Security Architecture

Every API must follow these requirements:

1. Server-side input validation.
2. Request body size limits.
3. Rate limiting and spam protection.
4. Secure handling of environment variables.
5. Safe error messages.
6. Protection against automated abuse.
7. No secret keys in client-side code.
8. HTTPS in production.
9. Appropriate security headers.
10. Logging must not expose sensitive form data or credentials.

## 10. Environment Configuration

External service credentials will be configured through environment variables.

Planned variable names:

- `ADMIN_EMAIL`
- `EMAIL_PROVIDER_API_KEY`
- `EMAIL_FROM_ADDRESS`
- `AI_PROVIDER_API_KEY`
- `AI_MODEL`
- `ANALYTICS_PROVIDER_KEY`
- `ANALYTICS_PROVIDER_URL`

These are planned names, not actual credentials. Their exact requirements will be confirmed when each integration is implemented.

Never commit real credentials to GitHub.

## 11. API Development Sequence

| Order | Task | Status |
|---|---|---|
| 1 | API architecture documentation | Complete |
| 2 | Environment configuration | Complete |
| 3 | Validation and security utilities | Pending |
| 4 | Registration API | Pending |
| 5 | Contact API | Pending |
| 6 | AI Chatbot API | Pending |
| 7 | Analytics API | Pending |
| 8 | API testing | Pending |

## 12. Important Architecture Rules

- Use Next.js App Router route handlers.
- Use TypeScript for API implementation.
- Keep external integrations inside service modules.
- Keep validation logic reusable.
- Do not create a student or enquiry database.
- Do not introduce Prisma, ORM, or a self-managed database.
- Do not claim zero data retention.
- Handle external provider failures gracefully.
- Test every API before connecting it to the frontend.

---

**End of Document**

