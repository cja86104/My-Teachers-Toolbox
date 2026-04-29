# My Teachers Toolbox

**The AI-powered command center for K-5 teachers.**

A production-ready Next.js 15 SaaS application that helps elementary teachers plan lessons, manage classrooms, communicate with parents, and handle emergencies—all powered by cost-optimized AI.

![Next.js](https://img.shields.io/badge/Next.js-15-black)
![React](https://img.shields.io/badge/React-19-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-green)
![Stripe](https://img.shields.io/badge/Stripe-Billing-purple)

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy environment template
cp .env.example .env.local

# 3. Add your API keys (see Environment Variables below)

# 4. Push database schema to Supabase
npx supabase db push

# 5. Start development server
npm run dev
```

Visit `http://localhost:3000`

---

## ✨ Features Overview

### 📚 AI Lesson Planning
- **Weekly Planner**: Generate complete 5-day lesson plans aligned to standards
- **Subject Coverage**: Reading, Math, Science, Social Studies, Writing
- **Grade Levels**: Kindergarten through 5th grade
- **Differentiation**: Below-level, on-level, and above-level modifications
- **Components Generated**:
  - Bell ringers (SEL, academic, creative)
  - Morning/closing circles
  - Mini lessons with guided & independent practice
  - Brain breaks with energy levels
  - Transition activities (songs, chants, movement)
  - Fast finisher activities
  - Materials lists

### 🆘 Emergency Toolkit (35+ Scenarios)
Complete coverage for classroom situations:

| Category | Tools |
|----------|-------|
| **Sub Readiness** | Sub plans, sub bundle generator, sub feedback forms |
| **Safety** | Emergency procedures, medical info, allergy cards |
| **Behavior** | Behavior plans, calming strategies, incident logging |
| **Assessment** | Rubric generator, standards filler, pacing guides |
| **Communication** | Parent email templates, conference kits, referral templates |
| **Logistics** | Supply lists, inventory tracking, room reset checklists |
| **Planning** | Schedule changes, coverage requests, day-at-glance |
| **SEL** | Calming strategies, data meeting prep |

### 📬 Parent Communication
- **Newsletter Builder**: AI-generated classroom newsletters
- **Email Templates**: Professional parent communication
- **Conference Prep**: Organized talking points and data
- **Communication Log**: Track all parent interactions
- **Parent Portal**: Secure portal for parents to view updates

### 👥 Team Collaboration
- **Grade Teams**: Create and manage grade-level teams
- **Resource Sharing**: Share lesson plans and materials
- **Student Teams**: Collaborate on student support
- **Comments & Feedback**: Team discussion on shared resources

### 📊 Standards & Curriculum
- **Standards Search**: Find and align to state standards
- **Curriculum Mapping**: Track curriculum coverage
- **Pacing Guides**: Stay on track with pacing

### 📄 Document Export
- **PDF Export**: Print-ready lesson plans
- **DOCX Export**: Editable Word documents
- **Formatted Output**: Professional formatting preserved

### 💳 Subscription Billing
- **Stripe Integration**: Complete subscription management
- **Customer Portal**: Self-service billing management
- **Usage Tracking**: Monitor AI generation usage
- **Webhook Handling**: Automatic subscription updates

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|------------|
| **Framework** | Next.js 15 (App Router) |
| **Language** | TypeScript 5.7 (strict mode) |
| **React** | React 19 |
| **Database** | Supabase (PostgreSQL) |
| **Auth** | Supabase Auth |
| **AI** | DeepSeek V3 (`deepseek/deepseek-chat`) via OpenRouter |
| **Payments** | Stripe |
| **Styling** | Tailwind CSS |
| **UI Components** | shadcn/ui + Radix UI |
| **PDF Generation** | jsPDF + pdf-lib |
| **DOCX Generation** | docx library |
| **Notifications** | Sonner |
| **Validation** | Zod |

---

## 📁 Project Structure

```
my-teachers-toolbox/
├── app/
│   ├── (auth)/                    # Authentication pages
│   │   ├── login/
│   │   ├── signup/
│   │   └── callback/
│   ├── (dashboard)/               # Protected dashboard
│   │   ├── dashboard/             # Main dashboard
│   │   ├── planner/               # Lesson planning
│   │   │   ├── new/               # Create new plan
│   │   │   └── [id]/              # View/edit plan
│   │   ├── runsheet/              # Daily runsheets
│   │   ├── emergency/             # Emergency toolkit
│   │   │   ├── sub-readiness/
│   │   │   ├── safety/
│   │   │   ├── assessment/
│   │   │   ├── communication/
│   │   │   └── ... (12 categories)
│   │   ├── communication/         # Parent communication
│   │   │   ├── newsletters/
│   │   │   ├── templates/
│   │   │   ├── conferences/
│   │   │   └── log/
│   │   ├── team/                  # Team collaboration
│   │   │   ├── grade/[id]/
│   │   │   └── students/[id]/
│   │   ├── standards/             # Standards browser
│   │   ├── activities/            # Activity library
│   │   ├── curriculum/            # Curriculum mapping
│   │   └── settings/              # User settings
│   │       ├── profile/
│   │       ├── subscription/
│   │       ├── portal/
│   │       └── preferences/
│   ├── (legal)/                   # Legal pages
│   │   ├── privacy/
│   │   └── terms/
│   ├── (onboarding)/              # New user onboarding
│   ├── api/                       # API routes (100+)
│   │   ├── ai/                    # AI endpoints
│   │   ├── emergency/             # 35+ emergency endpoints
│   │   ├── planner/               # Lesson planning
│   │   ├── stripe/                # Billing
│   │   └── teams/                 # Collaboration
│   └── portal/[code]/             # Parent portal
├── components/
│   ├── ai/                        # AI UI components
│   ├── auth/                      # Auth forms
│   ├── communication/             # Newsletter, email
│   ├── dashboard/                 # Dashboard widgets
│   ├── documents/                 # Export components
│   ├── emergency/                 # Emergency toolkit UI
│   ├── planner/                   # Lesson planner UI
│   ├── settings/                  # Settings panels
│   ├── teams/                     # Team components
│   └── ui/                        # shadcn/ui components
├── lib/
│   ├── ai/                        # AI integration
│   │   ├── deepseek.ts            # DeepSeek client
│   │   ├── embeddings.ts          # Vector embeddings
│   │   ├── reflection-coach.ts    # AI coaching
│   │   └── prompts/               # AI prompts
│   ├── database/                  # Database queries
│   ├── export/                    # PDF/DOCX generation
│   ├── stripe/                    # Stripe utilities
│   ├── supabase/                  # Supabase clients
│   └── types/                     # Type definitions
├── hooks/                         # Custom React hooks
└── types/                         # Global TypeScript types
```

---

## 🔑 Environment Variables

Create `.env.local` with:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# AI Provider (single-model setup via OpenRouter)
OPENROUTER_API_KEY=your_openrouter_key    # For all AI generation (DeepSeek V3)
NEXT_PUBLIC_SITE_URL=https://your-domain  # Sent as HTTP-Referer to OpenRouter
OPENAI_API_KEY=your_openai_key            # For embeddings (optional)

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...

# Stripe Price IDs
STRIPE_PRICE_MONTHLY=price_...
STRIPE_PRICE_YEARLY=price_...

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 🗄 Database Schema

Key tables (created via Supabase migrations):

| Table | Purpose |
|-------|---------|
| `profiles` | User profiles and preferences |
| `lesson_plans` | Weekly lesson plans |
| `daily_lessons` | Individual day lessons |
| `activities` | Activity library |
| `teams` | Grade-level teams |
| `team_members` | Team membership |
| `students` | Student information |
| `student_goals` | Student goals tracking |
| `communication_logs` | Parent communication records |
| `emergency_procedures` | Saved emergency procedures |
| `subscriptions` | Stripe subscription data |
| `api_usage` | Per-call AI cost/billing audit trail (tokens + dollar amount) |
| `usage_tracking` | Per-action quota counts backing the Essential-tier cap |

All tables include Row Level Security (RLS) policies.

Migrations live in `supabase/migrations/` (001–005):

| File | Purpose |
|------|---------|
| `001_prevent_profile_tampering.sql` | Locks down profile mutation paths |
| `002_webhook_idempotency.sql` | Stripe webhook idempotency keys |
| `003_add_profile_preferences.sql` | Adds preferences JSONB to profiles |
| `004_usage_tracking_indexes.sql` | Composite index for Essential-tier cap query |
| `005_payment_failed_grace.sql` | Grace-period handling for failed payments |

---

## 🤖 AI Architecture

All AI calls are routed through a single shared client at `lib/ai/deepseek.ts`, which calls **DeepSeek V3** (`deepseek/deepseek-chat`) via **OpenRouter**.

| Model | Use Case | Cost (OpenRouter) |
|-------|----------|-------------------|
| **DeepSeek V3** (`deepseek/deepseek-chat`) | All prose and JSON generation | $0.32/M input, $0.89/M output |

Pricing is enforced in `lib/utils/cost-calculator.ts` and reflected in every `api_usage` row written by `logApiUsage` in `lib/ai/usage.ts`.

### Client Behavior

- **Provider routing pinned**: `deepseek → novita → fireworks` with `allow_fallbacks: true`
- **Hard request timeout**: 90 seconds per call via `AbortController`
- **Streaming**: `generateStreamWithAI` exposes a `ReadableStream<string>` of incremental deltas
- **JSON mode**: `generateJSONWithAI` appends a strict JSON system suffix
- **Backward-compatible aliases**: `generateWithClaude` and `generateStreamWithClaude` still resolve to the same client

### Switching AI Providers

To use a different provider, edit `lib/ai/deepseek.ts` (the only file that talks to OpenRouter):

```typescript
// Example: Switch to OpenAI
const response = await openai.chat.completions.create({
  model: 'gpt-4o-mini',
  messages: [{ role: 'user', content: prompt }],
});
```

Do not introduce direct `fetch` calls to AI providers from API routes — every route must go through `generateWithAI` / `generateStreamWithAI` / `generateJSONWithAI`.

---

## 📜 Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run type-check   # TypeScript validation
```

---

## 🚢 Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import to Vercel
3. Add environment variables
4. Deploy

### Environment Variables in Vercel

Add all variables from `.env.local` to your Vercel project settings.

### Stripe Webhook

Configure webhook endpoint:
```
https://your-domain.com/api/stripe/webhook
```

Events to listen for:
- `checkout.session.completed`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.payment_failed`

---

## 📊 Metrics

| Metric | Value |
|--------|-------|
| TypeScript Files | 340 |
| Lines of Code | 57,700+ |
| API Routes | 95 |
| Components | 70+ |
| Emergency Scenarios | 35+ |

---

## 🔒 Security

- ✅ Row Level Security (RLS) on all tables
- ✅ Supabase Auth with email verification
- ✅ Stripe webhook signature verification
- ✅ Environment variable protection
- ✅ Input validation with Zod — every POST/PATCH route uses `parseRequestBody` (82 of 95 routes; the 13 exemptions are GET-only handlers, FormData uploads, and the Stripe webhook)
- ✅ CSRF protection via Next.js
- ✅ Auth check before any DB access on every route
- ✅ Service-role key restricted to webhooks, crons, and admin routes

---

## 📄 License

This codebase is sold under a single-use commercial license. You may:
- ✅ Use for one commercial project
- ✅ Modify the code freely
- ✅ Deploy to production

You may not:
- ❌ Resell the codebase
- ❌ Use for multiple projects without additional license
- ❌ Redistribute the source code

---

## 🆘 Support

For setup questions, refer to:
- [Next.js Documentation](https://nextjs.org/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Stripe Documentation](https://stripe.com/docs)

---

## 🙏 Credits

Built with:
- [Next.js](https://nextjs.org/)
- [Supabase](https://supabase.com/)
- [Stripe](https://stripe.com/)
- [shadcn/ui](https://ui.shadcn.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [DeepSeek](https://deepseek.com/)

---

**Built for teachers, by someone who understands the chaos of the classroom.**
