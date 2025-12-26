# Pregnancy Care Companion

## Overview

A personal pregnancy care companion web application built with React and Express. The app helps expectant mothers track their health, manage reminders for medications and hydration, maintain a mood journal, store emergency contacts, manage diet plans, and get AI-powered assistance through a chat interface.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **Animations**: Framer Motion for smooth transitions
- **Forms**: React Hook Form with Zod validation
- **Build Tool**: Vite with hot module replacement

The frontend follows a pages-based architecture with:
- Custom hooks in `client/src/hooks/` for data fetching (use-auth, use-reminders, use-contacts, etc.)
- Reusable UI components in `client/src/components/ui/` (shadcn/ui)
- Layout shell component for authenticated navigation
- Protected routes requiring authentication

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Replit OpenID Connect (OIDC) with Passport.js
- **Session Storage**: PostgreSQL-backed sessions via connect-pg-simple
- **API Design**: RESTful endpoints with Zod schema validation

Key backend patterns:
- Shared schema definitions in `shared/schema.ts` using Drizzle
- Route definitions with type-safe schemas in `shared/routes.ts`
- Storage abstraction layer in `server/storage.ts` for database operations
- Replit integrations organized in `server/replit_integrations/` (auth, chat, image, batch)

### Data Models
- **Users**: Managed via Replit Auth with sessions table
- **Reminders**: Daily health reminders (hydration, medication, sleep)
- **Emergency Contacts**: Quick-dial contacts for emergencies
- **Journal Entries**: Mood tracking with content
- **Medical Profile**: Due date, doctor info, hospital details
- **Prescriptions**: Medical prescriptions with doctor details
- **Diet Plans**: AI-generated meal plans based on prescriptions
- **Conversations/Messages**: Chat history for AI assistant

### API Structure
All API endpoints are prefixed with `/api/` and include:
- `/api/auth/user` - Get authenticated user
- `/api/reminders` - CRUD for reminders
- `/api/contacts` - CRUD for emergency contacts
- `/api/journal` - Journal entries
- `/api/profile` - Medical profile
- `/api/prescriptions` - Prescription management
- `/api/diet-plans` - Diet plan management
- `/api/conversations` - AI chat conversations
- `/api/generate-image` - AI image generation

## External Dependencies

### Database
- **PostgreSQL**: Primary database accessed via `DATABASE_URL` environment variable
- **Drizzle ORM**: Type-safe database queries and migrations
- **Drizzle Kit**: Schema push via `npm run db:push`

### Authentication
- **Replit Auth**: OpenID Connect via `ISSUER_URL` (defaults to https://replit.com/oidc)
- **Session Secret**: `SESSION_SECRET` environment variable for session encryption

### AI Services (via Replit AI Integrations)
- **OpenAI API**: Chat completions and image generation
  - `AI_INTEGRATIONS_OPENAI_API_KEY`: API key
  - `AI_INTEGRATIONS_OPENAI_BASE_URL`: Base URL for Replit's OpenAI proxy
- **Models Used**: 
  - Chat: Standard OpenAI chat models
  - Image: `gpt-image-1` for image generation

### Third-Party Libraries
- **Radix UI**: Accessible component primitives
- **Lucide React**: Icon library
- **date-fns**: Date formatting and manipulation
- **Recharts**: Data visualization (mood trends)
- **Passport.js**: Authentication middleware
- **p-limit/p-retry**: Rate limiting and retry logic for batch processing