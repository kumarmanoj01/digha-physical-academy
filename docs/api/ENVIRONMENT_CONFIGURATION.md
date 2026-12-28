# DPA Environment Configuration Guide

**Project:** Digha Physical Academy  
**Status:** Configuration Planning

## 1. Purpose

This document explains how environment variables and sensitive credentials are managed in the DPA project.

## 2. Environment Files

| File | Purpose | Git Policy |
|---|---|---|
| .env.example | Sample variable names | Allowed |
| .env.local | Local development secrets | Ignored |
| .env.production | Production secrets | Ignored |

## 3. Environment Variables

| Variable | Purpose |
|---|---|
| ADMIN_EMAIL | Academy admin email |
| EMAIL_PROVIDER_API_KEY | Email service authentication |
| EMAIL_FROM_ADDRESS | Sender email address |
| AI_PROVIDER_API_KEY | AI provider authentication |
| AI_MODEL | Selected AI model |
| ANALYTICS_PROVIDER_KEY | Analytics authentication |
| ANALYTICS_PROVIDER_URL | Analytics service endpoint |

## 4. Security Rules

1. Never commit real API keys.
2. Never expose secret variables in frontend code.
3. Never use NEXT_PUBLIC_ for secret credentials.
4. Keep local secrets in .env.local.
5. Configure production secrets through the hosting provider.
6. Use separate credentials for development and production.
7. Rotate credentials if they are accidentally exposed.
8. Do not log passwords, API keys, or sensitive form contents.

## 5. Configuration Policy

- No real credentials are stored in .env.example.
- External providers will be selected before actual credentials are configured.
- Environment variables will be accessed only by server-side modules where appropriate.
- Missing required configuration must produce a safe and understandable server-side error.

## 6. Current Status

Environment file structure: Complete  
Git ignore configuration: Complete  
Environment variable documentation: Complete

---

End of Document</Writing