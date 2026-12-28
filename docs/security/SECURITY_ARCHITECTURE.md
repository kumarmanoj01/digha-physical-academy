# DPA — Security Architecture

**Project:** Digha Physical Academy  
**Module:** API Security Layer  
**Status:** Architecture Definition

## 1. Security Objectives

The DPA platform must protect:

- Public API endpoints
- Registration and contact submissions
- AI chatbot endpoints
- Analytics events
- Email provider credentials
- Administrative configuration
- User-submitted content

Security must be implemented using server-side controls. Client-side validation alone is not sufficient.

## 2. API Request Validation

All incoming API requests must be validated on the server.

- Use Zod schemas from `src/lib/validation`.
- Reject invalid request bodies.
- Reject unexpected properties using strict schemas.
- Validate content type.
- Apply request body size limits.
- Never trust client-submitted values.

## 3. Spam Protection

Public forms and chatbot endpoints must include spam protection.

Planned controls:

- Honeypot field where appropriate.
- Minimum form submission time checks.
- Repeated submission detection.
- Server-side input validation.
- Rate limiting.

Spam protection must not unnecessarily block genuine users.

## 4. Rate Limiting

Rate limiting must protect public API endpoints from excessive requests.

Requirements:

- Use a shared external rate-limiting provider in production.
- Do not depend on an in-memory Map as the production solution.
- Apply endpoint-specific limits.
- Return HTTP 429 when the request limit is exceeded.
- Avoid exposing internal provider details.

**Provider selection:** Pending.

## 5. Secure Error Handling

API responses must not expose:

- Stack traces.
- Internal file paths.
- API keys or credentials.
- Provider secrets.
- Internal implementation details.
- Sensitive server configuration.

Use consistent error response formats and appropriate HTTP status codes.

## 6. Environment and Secret Management

- Keep real credentials in local environment files or secure deployment environment variables.
- Never commit `.env.local` or production secrets.
- Never expose secret keys through client-side code.
- Use `.env.example` only for sample values.
- Rotate compromised credentials.

## 7. Origin and Request Protection

- Restrict browser-originated requests to approved origins where applicable.
- Do not enable unrestricted CORS.
- Validate request methods.
- Apply appropriate CSRF protections where required.
- Use HTTPS in production.

## 8. Data Handling and Privacy

DPA follows an Email-First Registration Architecture.

- Registration submissions are validated and sent to the administrator by email.
- Contact submissions are validated and sent to the administrator by email.
- No permanent student or enquiry database is maintained by this application.
- Do not create persistent registration records or enquiry histories.
- Do not unnecessarily log personal information.
- Email and hosting providers may retain messages, metadata, and delivery logs.

## 9. AI Chatbot Security

- Keep AI provider credentials server-side.
- Validate and limit user messages.
- Apply rate limiting.
- Avoid sending unnecessary personal information to AI providers.
- Handle provider failures safely.
- Do not expose internal prompts, credentials, or server configuration.

## 10. Analytics Security

- Accept only approved analytics event names.
- Validate page and language values.
- Do not collect sensitive personal information.
- Do not use analytics as a student or enquiry database.
- Forward permitted events to the configured external analytics provider.

## 11. Security Utilities

The following reusable security modules have been implemented:

| Module | Responsibility | Status |
|---|---|---|
| `request-validation.ts` | JSON body validation, size limits, Zod validation | Implemented |
| `request-security.ts` | HTTP method and origin validation | Implemented |
| `spam-protection.ts` | Honeypot and submission-time checks | Basic implementation |
| `rate-limit.ts` | Provider-independent rate-limiting interface | Interface implemented |
| `safe-error.ts` | Consistent and safe API error responses | Implemented |

Actual API integration must follow the project's Next.js 16 documentation and current API conventions.

## 12. Implementation Order

1. Security architecture documentation
2. Common request validation utilities
3. Request security checks
4. Basic spam protection
5. Rate-limiting abstraction
6. Safe error handling
7. API route integration
8. Runtime security testing
9. External provider integration
10. Production security verification

## 13. Current Status

Security architecture documentation: Complete  
Request validation utilities: Implemented — runtime tests pending  
Request security checks: Implemented — runtime tests pending  
Spam protection: Basic implementation — runtime tests pending  
Rate limiting: Interface implemented — provider pending  
Safe error handling: Implemented — runtime tests pending  
API security integration: Pending  
Runtime security testing: Pending  
Production security verification: Pending

**Important:** The security utilities are not yet production-ready. External rate limiting, trusted anti-spam mechanisms, API integration, and runtime testing are required before production deployment.