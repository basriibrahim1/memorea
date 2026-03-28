# Environment Setup Guide

## Quick Start

### 1. Copy Environment Template
```bash
cp .env.local.example .env.local
```

### 2. Generate Secret Key
```bash
# macOS/Linux
openssl rand -base64 32

# Windows (PowerShell)
[System.Web.Security.Membership]::GeneratePassword(64, 0)

# Or use Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### 3. Update .env.local
```env
NEXTAUTH_SECRET=<your-generated-secret>
NEXTAUTH_URL=http://localhost:3000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 4. Setup Database
```bash
npm run db:generate
npm run db:migrate
npm run seed:all
```

### 5. Start Development
```bash
npm run dev
```

---

## Environment Variables Reference

### Required Variables

| Variable | Description | Default | Example |
|----------|-------------|---------|---------|
| `NEXTAUTH_SECRET` | Secret for NextAuth JWT | - | `your-secret-key` |
| `NEXTAUTH_URL` | Auth callback URL | `http://localhost:3000` | `https://yourdomain.com` |
| `NEXT_PUBLIC_SITE_URL` | Public site URL | `http://localhost:3000` | `https://yourdomain.com` |
| `DATABASE_URL` | Database connection | `file:./memorea.db` | `postgresql://...` |

### Optional Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_SITE_NAME` | Site name for metadata | `Memorea` |
| `NEXT_PUBLIC_GA_ID` | Google Analytics ID | - |
| `DEBUG` | Enable debug mode | `false` |

---

## Database Configuration

### SQLite (Development)
```env
DATABASE_URL=file:./memorea.db
```

### PostgreSQL (Production)
```env
DATABASE_URL=postgresql://username:password@localhost:5432/memorea
```

### Connection String Format

**PostgreSQL:**
```
postgresql://[user][:password]@[host][:port][/database][?param1=value1&...]
```

**MySQL:**
```
mysql://[user][:password]@[host][:port][/database][?param1=value1&...]
```

**SQLite:**
```
file:./path/to/database.db
```

---

## OAuth Configuration

### Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create new project
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URI: `http://localhost:3000/api/auth/callback/google`

```env
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
```

### GitHub OAuth

1. Go to [GitHub Settings](https://github.com/settings/developers)
2. Create new OAuth App
3. Set Authorization callback URL: `http://localhost:3000/api/auth/callback/github`

```env
GITHUB_CLIENT_ID=your-client-id
GITHUB_CLIENT_SECRET=your-client-secret
```

### Facebook OAuth

1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Create new app
3. Add Facebook Login product
4. Set Valid OAuth Redirect URIs: `http://localhost:3000/api/auth/callback/facebook`

```env
FACEBOOK_CLIENT_ID=your-client-id
FACEBOOK_CLIENT_SECRET=your-client-secret
```

---

## Email Configuration (Optional)

### SMTP Settings

```env
EMAIL_SERVER=smtp://username:password@smtp.gmail.com:587
EMAIL_FROM=noreply@memorea.com
```

### Provider Examples

**Gmail:**
```env
EMAIL_SERVER=smtp://username:password@smtp.gmail.com:587
```

**SendGrid:**
```env
EMAIL_SERVER=smtp://apikey:your-sendgrid-api-key@smtp.sendgrid.net:587
```

**Mailgun:**
```env
EMAIL_SERVER=smtp://postmaster@your-domain.mailgun.org:your-password@smtp.mailgun.org:587
```

---

## Production Deployment

### Vercel

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

```env
# Vercel Environment Variables
NEXTAUTH_SECRET=<production-secret>
NEXTAUTH_URL=https://your-app.vercel.app
NEXT_PUBLIC_SITE_URL=https://your-app.vercel.app
DATABASE_URL=postgresql://...
```

### Self-Hosted (VPS)

```bash
# Install dependencies
npm ci

# Build application
npm run build

# Setup PM2
pm2 start npm --name "memorea" -- start

# Setup Nginx reverse proxy
# Configure SSL with Let's Encrypt
```

### Environment Variables (Production)

```env
# Security
NEXTAUTH_SECRET=<strong-production-secret>
NODE_ENV=production

# URLs
NEXTAUTH_URL=https://yourdomain.com
NEXT_PUBLIC_SITE_URL=https://yourdomain.com

# Database
DATABASE_URL=postgresql://user:pass@host:5432/memorea

# Optional
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
SENTRY_DSN=https://xxx@sentry.io/xxx
```

---

## Security Best Practices

### 1. Secret Management

**DO:**
- Use environment variables
- Use secret managers (Vercel, AWS Secrets Manager)
- Rotate secrets regularly
- Use different secrets per environment

**DON'T:**
- Commit `.env` files
- Hardcode secrets in code
- Share secrets via chat/email
- Use weak secrets

### 2. Generate Strong Secrets

```bash
# Strong secret (64 characters)
openssl rand -base64 48

# Ultra strong secret (128 characters)
openssl rand -base64 96
```

### 3. File Permissions

```bash
# Restrict .env.local permissions
chmod 600 .env.local

# Verify permissions
ls -la .env.local
# Should show: -rw------- 1 user user ...
```

---

## Troubleshooting

### Database Connection Error

```bash
# Check database file exists
ls -la memorea.db

# Reset database
rm memorea.db
npm run db:migrate
npm run seed:all
```

### Auth Not Working

```bash
# Verify NEXTAUTH_SECRET is set
echo $NEXTAUTH_SECRET

# Regenerate secret
openssl rand -base64 32

# Restart dev server
npm run dev
```

### Environment Variables Not Loading

```bash
# Check .env.local exists
ls -la .env.local

# Verify format (no spaces around =)
cat .env.local

# Restart dev server (required after env changes)
# Press Ctrl+C and run npm run dev again
```

---

## Environment-Specific Configs

### Development (.env.local)
```env
NEXTAUTH_URL=http://localhost:3000
DEBUG=true
DATABASE_URL=file:./memorea.db
```

### Staging (.env.staging.local)
```env
NEXTAUTH_URL=https://staging.memorea.com
DATABASE_URL=postgresql://...
NEXT_PUBLIC_SITE_URL=https://staging.memorea.com
```

### Production (.env.production.local)
```env
NEXTAUTH_URL=https://memorea.com
DATABASE_URL=postgresql://...
NEXT_PUBLIC_SITE_URL=https://memorea.com
SENTRY_DSN=https://...
```

---

## Backup & Restore

### Backup Database

```bash
# SQLite
cp memorea.db memorea.backup.db

# PostgreSQL
pg_dump -U username memorea > backup.sql
```

### Restore Database

```bash
# SQLite
cp memorea.backup.db memorea.db

# PostgreSQL
psql -U username memorea < backup.sql
```

---

## Additional Resources

- [Next.js Environment Variables](https://nextjs.org/docs/basic-features/environment-variables)
- [NextAuth.js Configuration](https://next-auth.js.org/configuration/options)
- [Drizzle ORM Configuration](https://orm.drizzle.team/docs/get-started)
- [12 Factor App](https://12factor.net/config)

---

**Last Updated:** March 2026  
**Version:** 1.0.0
