# My Teachers Toolbox

AI-powered lesson planning system for elementary teachers (K-5).

## Features

- 🎯 Complete 5-day lesson plan generation with AI
- 📚 Subject-specific planning (Reading, Math, Science, Social Studies, Writing)
- 🎨 Daily bell ringers with SEL focus
- 🌅 Morning and closing circle activities
- 🧠 Brain breaks and transition activities
- 📊 Differentiated materials (below, on-level, above)
- 💰 Cost-optimized AI with prompt caching

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Database:** Supabase (PostgreSQL)
- **Authentication:** Supabase Auth
- **AI:** Anthropic Claude (Sonnet 4)
- **UI:** shadcn/ui + TailwindCSS
- **Language:** TypeScript

## Getting Started

### Prerequisites

- Node.js 18+
- Supabase account
- Anthropic API key

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/my-teachers-toolbox.git
cd my-teachers-toolbox
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.local.example .env.local
```

Edit `.env.local` with your credentials:
- Supabase URL and keys
- Anthropic API key
- App URL

4. Run database migrations:
- Open Supabase SQL Editor
- Run `supabase/schema.sql`
- Run `supabase/api_usage_table.sql`

5. Start development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Project Structure
```
my-teachers-toolbox/
├── app/
│   ├── (auth)/          # Authentication pages
│   ├── (dashboard)/     # Dashboard pages
│   ├── api/             # API routes
│   └── globals.css      # Global styles
├── components/
│   ├── ui/              # shadcn/ui components
│   ├── auth/            # Auth forms
│   ├── dashboard/       # Dashboard components
│   └── week-planner/    # Week planner components
├── lib/
│   ├── actions/         # Server actions
│   ├── anthropic/       # Claude AI integration
│   ├── supabase/        # Database client
│   └── types/           # TypeScript types
└── supabase/            # SQL schemas
```

## Cost Optimization

The app implements several cost-saving strategies:

- **Prompt Caching:** 90% reduction on system prompt costs
- **Rate Limiting:** 5 free plans/month, unlimited for paid users
- **Token Budgets:** $100/month alert threshold
- **Usage Tracking:** Detailed cost analytics per user

## Subscription Tiers

- **Free:** 5 lesson plans per month
- **Teacher ($15/month):** Unlimited lesson plans
- **Premium ($25/month):** Unlimited + advanced features

## Development
```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint
```

## Environment Variables

Required variables in `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
ANTHROPIC_API_KEY=your_anthropic_api_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## License

Private - All rights reserved

## Author

Chris - Winchester, VA

## Status

🚧 In active development