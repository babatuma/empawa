# Legal Brand Protection - Empawa Platform

## Brand Name Restrictions

This document outlines the legal requirements for brand name usage within the Empawa platform codebase and user interfaces.

### Prohibited References

**STRICTLY FORBIDDEN**: Direct references to external social media platforms and messaging services in code, UI, comments, tests, or documentation:

- WhatsApp, TikTok, Facebook, Instagram, Twitter
- YouTube, LinkedIn, Snapchat, Telegram, Discord
- Slack, Shopify, Amazon, Alibaba, eBay, Etsy
- Any other external platform or service names

### Legal Rationale

1. **Trademark Protection**: Avoid potential trademark infringement claims
2. **Brand Independence**: Establish Empawa as a unique, standalone platform
3. **Competitive Positioning**: Prevent association with competitors
4. **User Confusion**: Avoid misleading users about platform relationships

### Empawa Terminology

Use ONLY official Empawa terms defined in `client/src/constants/naming.ts`:

- **Stand** (not "shop" or "store")
- **Product Feed** (not "timeline" or "feed") 
- **Direct Messages** (not "DMs" or "chat")
- **Price Check Hub** (not "marketplace")
- **Digital Safe** (not "wallet")
- **Credit Ledger** (not "payment history")
- **Empawa Coins** (not "points" or "rewards")
- **Community Courier** (not "delivery driver")

### CI Enforcement

The build system automatically scans for banned terms:

```bash
# Automated check runs on every commit
npm run check-terms
```

**Build fails if banned terms are detected in:**
- Source code files (.ts, .tsx, .js, .jsx)
- Template files (.html, .md)
- Configuration files (.json, .yaml)
- Test files (.test.ts, .spec.ts)

### Compliance Requirements

1. **Developers**: Use only approved Empawa terminology
2. **Content Writers**: Reference the naming constants file
3. **QA Teams**: Verify no banned terms in user-facing content
4. **Legal Review**: All public-facing materials must use Empawa terms

### Exceptions

Limited exceptions for technical implementation details:
- OAuth provider names in configuration (when required by API)
- Third-party library names in package.json
- Technical documentation referencing specific APIs

### Violations

Violations of this policy may result in:
- Build failures and deployment blocks
- Code review rejections
- Legal review requirements for affected releases

---

*This policy ensures Empawa maintains its unique brand identity while avoiding potential legal complications with other platforms.*