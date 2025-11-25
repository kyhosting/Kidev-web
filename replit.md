# KIFZLDEV SERVER PANEL v4

## Overview

KIFZLDEV SERVER PANEL v4 is a dark-themed, neon-styled fullstack terminal panel application designed for server management. The application provides a web-based interface for server administration with features including real-time terminal access, file management, deployment automation, system monitoring, and activity logging. The UI follows a dark mode aesthetic with neon accents (cyan, purple, lime) and glassmorphism effects, using the JetBrains Mono and Inter font families.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18+ with TypeScript, using Vite as the build tool and development server.

**UI Component Library**: Radix UI primitives with custom shadcn/ui components styled using Tailwind CSS v4. The design system emphasizes a dark mode theme with neon color accents and glassmorphism effects.

**Routing**: Client-side routing implemented with Wouter, a lightweight alternative to React Router.

**State Management**: TanStack Query (React Query) for server state management and data fetching. Session authentication state is managed through protected routes that verify user authentication status.

**Styling Approach**: 
- Utility-first CSS using Tailwind CSS with custom CSS variables for theming
- Dark mode design with neon color scheme (cyan: #00e5ff, purple: #ff2d95, lime: #a6ff00)
- Custom neon card components with glow effects
- Glassmorphism with backdrop blur effects
- Responsive design supporting both desktop and mobile (768px breakpoint)

**Terminal Implementation**: Xterm.js library for terminal emulation in the browser, providing a real terminal-like experience with WebSocket communication for real-time command execution.

### Backend Architecture

**Runtime**: Node.js with Express.js web framework.

**Language**: TypeScript with ES modules.

**API Design**: RESTful API endpoints with session-based authentication. The backend follows a monorepo structure with shared types between client and server.

**WebSocket**: Socket.IO for real-time bidirectional communication, primarily used for terminal functionality and live system monitoring.

**Authentication & Authorization**:
- Session-based authentication using express-session
- In-memory session storage (development/demo mode)
- Password hashing with bcryptjs
- Protected route middleware that validates session userId
- Default credentials: username "admin", password "server123"

**File Structure**:
- `server/` - Backend Express application and routes
- `client/` - Frontend React application
- `shared/` - Shared TypeScript schemas and types
- Separation of development (`index-dev.ts`) and production (`index-prod.ts`) entry points

### Data Storage Solutions

**Database Schema**: Drizzle ORM configured for PostgreSQL with schema definition in `shared/schema.ts`. The schema currently defines a users table with fields for id (UUID), username, and password.

**Current Implementation**: In-memory storage using JavaScript Map for demo purposes (see `server/storage.ts`). This is explicitly noted as a temporary solution with plans to migrate to a proper database in production.

**Database Provider**: Configured to use Neon Database (serverless PostgreSQL) via `@neondatabase/serverless` driver.

**Migration Strategy**: Drizzle Kit configured with migrations output to `./migrations` directory. The application can be transitioned from in-memory storage to PostgreSQL database without significant code changes due to the IStorage interface abstraction.

### Authentication and Authorization

**Session Management**:
- Express-session middleware with cookie-based sessions
- Session secret configured via environment variable or fallback default
- 24-hour session expiration
- HTTP-only cookies for security

**Password Security**: bcryptjs for password hashing with salt rounds (10 rounds default).

**Protected Routes**: Middleware function `requireAuth` checks for valid userId in session before allowing access to protected endpoints.

**User Model**: Simple user schema with id, username, and hashed password fields.

### External Dependencies

**UI Component Libraries**:
- Radix UI: Comprehensive set of unstyled, accessible UI primitives (@radix-ui/react-*)
- Lucide React: Icon library for consistent iconography
- Xterm.js: Terminal emulator for web browsers

**Styling & Design**:
- Tailwind CSS v4: Utility-first CSS framework
- @tailwindcss/vite: Tailwind integration for Vite
- tailwindcss-animate: Animation utilities
- class-variance-authority: Component variant management
- Google Fonts: Inter and JetBrains Mono font families

**State Management & Data Fetching**:
- TanStack Query (React Query): Server state management
- React Hook Form: Form state and validation
- Zod: Schema validation for form inputs
- @hookform/resolvers: Integration between React Hook Form and Zod

**Backend Framework & Middleware**:
- Express.js: Web application framework
- Socket.IO: Real-time WebSocket communication
- express-session: Session management middleware
- bcryptjs: Password hashing library

**Database & ORM**:
- Drizzle ORM: Type-safe SQL ORM
- @neondatabase/serverless: PostgreSQL database driver for Neon
- drizzle-zod: Zod schema generation from Drizzle schemas

**Development Tools**:
- Vite: Frontend build tool and dev server
- TypeScript: Static type checking
- Wouter: Lightweight routing library
- @replit/vite-plugin-*: Replit-specific Vite plugins for development experience

**Build & Deployment**:
- esbuild: JavaScript bundler for production server builds
- tsx: TypeScript execution for development
- The application is designed to be deployed to static hosting (frontend) with separate backend deployment