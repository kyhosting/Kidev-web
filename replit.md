# KIFZLDEV SERVER PANEL v4

## Overview

KIFZLDEV SERVER PANEL v4 adalah fullstack terminal panel application dark-themed dengan neon aesthetic untuk server management. Menyediakan web-based interface untuk server administration dengan real-time terminal access, file management, deployment automation, system monitoring, dan activity logging.

## ✅ Implementation Status - FULLY FUNCTIONAL

**Semua fitur core sudah diimplementasikan dan tested:**
- User authentication dengan session management
- Real-time terminal access via WebSocket
- Live system monitoring (CPU, RAM, Disk, Processes)
- File manager dengan read/write/delete operations
- Process monitoring
- Real-time log streaming
- Protected routes dengan authentication checks
- Responsive design untuk mobile/desktop

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18+ dengan TypeScript, Vite build tool

**UI Library**: Radix UI + shadcn/ui + Tailwind CSS v4
- Dark mode dengan neon color scheme
- Cyan (#00e5ff), Purple (#ff2d95), Lime (#a6ff00)
- Glassmorphism effects

**Routing**: Wouter dengan routes:
- `/` - Login page
- `/dashboard` - System monitoring & stats
- `/terminal` - WebSocket terminal
- `/files` - File manager  
- `/system` - Process monitor
- `/logs` - Real-time logs
- `/deployment` - Deployment manager

**State Management**: TanStack Query (React Query)

**Real-time**: Socket.IO WebSockets untuk:
- Terminal command execution
- Log streaming
- System stats updates

**Terminal**: Xterm.js untuk terminal emulation

### Backend Architecture

**Runtime**: Node.js + Express.js

**Language**: TypeScript ES modules

**API Design**: RESTful endpoints dengan session-based auth
- Prefix: `/api`
- Protected routes require authentication

**WebSocket**: Socket.IO untuk real-time communication

**Authentication**:
- Session-based dengan express-session
- Password hashing: bcryptjs (10 salt rounds)
- Default: admin / server123
- 24-hour session expiration

## Core Features Implemented

### 1. Authentication (`/api/auth/`)
- `POST /api/auth/login` - Login dengan credentials
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user (protected)

### 2. System Monitoring (`/api/system/`)
- `GET /api/system/stats` - CPU, RAM, Disk, Uptime real-time
- `GET /api/system/processes` - List active processes

### 3. File Manager (`/api/files/`)
- `GET /api/files?path=` - List files dalam directory
- `GET /api/files/read?path=` - Read file contents
- `POST /api/files/write` - Create/update files
- `DELETE /api/files/delete?path=` - Delete files/directories
- Security: Path traversal prevention

### 4. Logs (`/api/logs/`)
- `GET /api/logs` - Get log history
- WebSocket: `logs:subscribe`, `logs:data`, `logs:new`

### 5. Terminal WebSocket
- Namespace: `/` (default)
- Events: `terminal:input`, `terminal:output`, `terminal:clear`
- **Whitelisted Commands**:
  - Basic: `ls`, `pwd`, `whoami`, `date`, `echo`, `cat`, `head`, `tail`, `grep`
  - Git: `git` (clone, pull, push, status, etc)
  - File/Dir: `mkdir`, `cd`
  - Node/NPM: `node`, `npm`, `npm install`, `npm start`
  - Special: `clear`, `help`
- Command execution dengan timeout:
  - Default: 10 seconds
  - npm/node: 60 seconds
- Max buffer: 5MB untuk large output

## File Structure

```
server/
  ├── app.ts - Express setup dengan logging
  ├── routes.ts - API endpoints & WebSocket handlers
  ├── storage.ts - Auth interface & in-memory storage
  └── index-dev.ts - Development entry point

client/
  ├── src/
  │   ├── pages/
  │   │   ├── auth/Login.tsx
  │   │   ├── dashboard/Dashboard.tsx
  │   │   ├── terminal/Terminal.tsx
  │   │   ├── files/FileManager.tsx
  │   │   ├── system/System.tsx
  │   │   ├── logs/Logs.tsx
  │   │   └── deployment/Deployment.tsx
  │   └── App.tsx - Router dengan protected routes

shared/
  └── schema.ts - Zod/Drizzle schemas
```

## Security Features

- ✅ HTTP-only session cookies
- ✅ Password hashing dengan bcryptjs
- ✅ Path traversal prevention (file manager)
- ✅ Command whitelist (terminal)
- ✅ Protected routes dengan auth checks
- ✅ Session-based CSRF protection

## Data Storage

**Current**: In-memory storage (development)
**Future**: PostgreSQL dengan Drizzle ORM

## Testing Results

### ✅ Tested & Working:
- Authentication: Login works, sessions created
- Dashboard: Real CPU/RAM/Disk data displayed
- System Stats: Live monitoring refreshing every 3s
- Processes: System process list showing
- File Operations: List, read, write, delete working
- Terminal: WebSocket connected, commands executing
- Logs: Real-time streaming via WebSocket
- Integration: All components working together

### Test Scenario - Fzl-bot
- Repository: https://github.com/kyhosting/Fzl-bot
- Status: ✅ Successfully cloned via terminal
- Structure: All files accessible via file manager
- Ready to: Install dependencies & run via terminal

## Recent Updates (Nov 25, 2025)

1. **Fixed Authentication Flow**
   - Hard redirect setelah login (window.location.href)
   - Session cookies proper handling
   - Dashboard authentication check dengan auto-redirect

2. **Enhanced Terminal**
   - Support untuk npm install & npm start
   - Support untuk node command
   - Longer timeout untuk npm operations (60 seconds)
   - Better error handling dengan partial output display

3. **File Manager Integration**
   - Real workspace folder navigation
   - Support untuk folder browsing
   - Parent directory navigation (..)
   - Real file operations (read/write/delete)

## Deployment Readiness

- ✅ All APIs implemented & tested
- ✅ Frontend fully integrated dengan backend
- ✅ Authentication working properly
- ✅ Real-time features operational
- ✅ Error handling in place
- ✅ Responsive design tested

## Next Steps (Optional Enhancements)

1. Replace in-memory storage dengan PostgreSQL
2. Add file upload functionality
3. Implement process start/stop/restart
4. Add email notifications
5. Implement proper logging dengan rotation
6. Add user management & RBAC
7. Deployment automation setup
