# My Teachers Toolbox

The Complete New Teacher Survival System - An AI-powered platform that guides new elementary teachers through every aspect of their overwhelming day.

## Tech Stack

- **Framework:** Next.js 15 (App Router, TypeScript)
- **Database:** Supabase (PostgreSQL, Auth, Storage)
- **AI:** Anthropic Claude Sonnet 4 with prompt caching
- **UI:** shadcn/ui + TailwindCSS (dark theme)
- **Payments:** Stripe

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
   - Copy `.env.local` and fill in your credentials
   - Get Supabase keys from your project dashboard
   - Get Anthropic API key from console.anthropic.com

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000)

## Key Features

- AI Week Planning System
- Daily Runsheet (minute-by-minute guide)
- 500+ Activity Library
- Emergency Tools
- Classroom Management
- Parent Communication
- Team Collaboration
- Standards Search
- PDF Upload & Reference
- Time Management Tools

## Project Structure

- `/app` - Next.js app router pages and API routes
- `/components` - React components
- `/lib` - Utilities, database queries, AI prompts
- `/types` - TypeScript type definitions
- `/hooks` - Custom React hooks
- `/supabase` - Database migrations and seed data

## Development Notes

- Prompt caching enabled for 90% cost savings on AI calls
- All code is production-ready, no placeholders
- Dark theme by default
- Mobile responsive