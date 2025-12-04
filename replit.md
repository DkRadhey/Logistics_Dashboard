# LogiTrack - Ecommerce Logistics Dashboard

## Overview

LogiTrack is a comprehensive logistics analytics dashboard for ecommerce operations. It provides real-time tracking and analysis of shipments across multiple logistics partners (FedEx, UPS, DHL, USPS, Amazon Logistics, OnTrac, LaserShip). The application enables users to monitor delivery performance, analyze partner efficiency, track costs, and generate reports for data-driven decision making in shipping operations.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack**: React 18 with TypeScript, using Vite as the build tool and development server.

**UI Framework**: The application uses shadcn/ui components built on Radix UI primitives, styled with Tailwind CSS. This provides a professional, accessible component library following the "new-york" style variant with neutral color scheme and CSS variables for theming.

**Design System**: Follows a system-based design approach inspired by Material Design and modern dashboard aesthetics (Linear, Vercel). Key principles include:
- Information density optimization for data-focused interfaces
- Clear visual hierarchy with scannable layouts
- Professional restraint prioritizing clarity over decoration
- Typography system using Inter for UI and JetBrains Mono for numerical data
- Consistent spacing primitives (2, 4, 6, 8, 12, 16 Tailwind units)

**Routing**: Uses Wouter for lightweight client-side routing with the following pages:
- Dashboard (/) - Main analytics view with KPIs and charts
- Shipments (/shipments) - Detailed shipment listing and filtering
- Reports (/reports) - Comprehensive reporting and data export
- Partners (/partners) - Partner performance analysis
- Settings (/settings) - Application preferences and configuration

**State Management**: TanStack Query (React Query) for server state management with these characteristics:
- Custom query client with disabled automatic refetching
- Infinite stale time for controlled data freshness
- Custom fetch wrapper for consistent error handling and authentication
- Centralized API request handling with credential inclusion

**Theming**: Comprehensive dark/light mode support via ThemeProvider with:
- System preference detection
- localStorage persistence
- CSS variable-based color system
- Smooth theme transitions

**Charts & Visualization**: Recharts library for data visualization including:
- Line charts for delivery trends
- Bar charts for partner performance comparison
- Pie charts for status distribution
- Area charts for cost analysis

### Backend Architecture

**Server Framework**: Express.js running on Node.js with TypeScript, bundled using esbuild for production.

**Development Setup**: Custom Vite middleware integration for hot module replacement during development, with Replit-specific plugins for enhanced development experience.

**API Structure**: RESTful endpoints organized by feature:
- `/api/dashboard/kpis` - Key performance indicators
- `/api/dashboard/daily-metrics` - Time-series metrics
- `/api/dashboard/partner-comparison` - Comparative partner analytics
- `/api/dashboard/status-distribution` - Shipment status breakdowns
- `/api/shipments` - Shipment listing with filtering and pagination

**Request Handling**: 
- JSON body parsing with raw body preservation for webhook verification
- URL-encoded form data support
- Comprehensive request/response logging with timing
- Query parameter parsing for filters (partners, date ranges, status, search, pagination)

**Static File Serving**: Production builds serve static files from the dist/public directory with HTML5 history fallback for client-side routing.

### Data Storage Solutions

**Database Configuration**: Drizzle ORM configured for PostgreSQL with schema-first approach:
- Schema definitions in `shared/schema.ts`
- Migrations directory structure
- Environment-based database URL configuration
- Zod integration for runtime validation

**Data Models**: Currently using in-memory mock data storage for development. The schema defines:
- Shipments: Order tracking with status, costs, delivery times
- Partner Metrics: Aggregated performance statistics
- Daily Metrics: Time-series analytics
- Dashboard KPIs: Real-time key performance indicators

**Mock Data Generation**: Sophisticated mock data system generating realistic:
- US city names for origins/destinations
- Customer names from common first/last name pools
- Order IDs with standard prefix formatting
- Date-based filtering and pagination support
- Statistical calculations for KPIs and metrics

### Authentication and Authorization

**Current State**: No authentication implemented. The application currently operates without user authentication or session management.

**Prepared Infrastructure**: Dependencies included (passport, passport-local, jsonwebtoken, express-session, connect-pg-simple) suggest planned session-based authentication with:
- Local strategy for username/password authentication
- JWT token support
- PostgreSQL-backed session storage
- Session store configuration ready

### External Dependencies

**UI Component Libraries**:
- @radix-ui/* - Unstyled, accessible component primitives (accordions, dialogs, dropdowns, tooltips, etc.)
- shadcn/ui - Pre-built component library built on Radix
- class-variance-authority - Component variant management
- tailwind-merge/clsx - Utility class composition

**Form Handling**:
- react-hook-form - Form state management
- @hookform/resolvers - Form validation
- zod - Schema validation and type safety

**Date Manipulation**:
- date-fns - Date utility functions for formatting, calculations, and comparisons

**Data Visualization**:
- recharts - Chart components for React
- embla-carousel-react - Carousel/slider functionality

**Development Tools**:
- TypeScript - Type safety across frontend and backend
- Vite - Fast development server and build tool
- esbuild - Production bundling for server code
- @replit/vite-plugin-* - Replit development environment enhancements

**Backend Utilities**:
- express-rate-limit - API rate limiting (included but not configured)
- cors - Cross-origin resource sharing (included but not configured)
- nanoid/uuid - Unique ID generation
- drizzle-zod - Database schema to Zod validation

**Styling**:
- Tailwind CSS - Utility-first CSS framework
- PostCSS with Autoprefixer - CSS processing