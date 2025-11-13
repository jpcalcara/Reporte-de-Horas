# Hours Tracking Report Application

## Overview
A professional web application for generating time tracking reports, designed to be used during daily standup meetings. Its primary purpose is to help teams verify that Project Managers have correctly logged their hours, quickly identify missing entries, and provide a detailed breakdown of hours by project and date. The application aims to improve accountability and efficiency in time tracking for project management.

## User Preferences
I prefer detailed explanations and clear, concise language. I want iterative development with frequent updates and demonstrations. Ask before making major architectural changes or introducing new dependencies. Ensure the application prioritizes information clarity over visual flair and is optimized for fast scanning and decision-making during daily standups.

## System Architecture

### UI/UX Decisions
The application adheres to Carbon Design System principles, utilizing IBM Plex Sans typography and WiseCX institutional branding with a purple/violet color scheme. It features a card-based layout with subtle borders, sticky table headers, alternating row backgrounds, and clear status indicators. The design is responsive, supporting mobile, tablet, and desktop views, with minimal, purposeful animations.

### Technical Implementations
The frontend is built with React and TypeScript, styled using TailwindCSS and Shadcn UI components. Wouter handles routing, and TanStack Query manages data fetching. `date-fns` is used for date formatting with a Spanish locale. The backend is an Express.js server interacting with a PostgreSQL database via Drizzle ORM. Data synchronization from Pipefy is cached in PostgreSQL, with automatic syncing every 10 minutes and a manual sync option.

### Feature Specifications
- **Date Range Filtering**: Calendar date pickers with a default to the previous day, and a quarter selector for quick date range selection.
- **Summary Metrics Dashboard**: Displays total hours, active PMs, and missing entry counts.
- **PM Summary Table**: Sortable table of PMs with total hours, last entry date, and status, with expandable rows for detail.
- **Detail View**: Nested tables showing date, project, hours, notes, and direct links to Pipefy cards.
- **Loading & Empty States**: Skeleton loaders during data fetch and helpful messages for no data.
- **Advanced Filtering**: Filters by PM name (dropdown), status (All, Complete, Missing), and date range, all working conjunctively.
- **Export Functionality**: Exports data to Excel (.xlsx) and PDF, respecting active filters.
- **Automated Alerts**: A dismissible banner highlights PMs with missing entries (configurable threshold, default: 2 days), respecting date filters.
- **Data Synchronization**: A manual sync button triggers immediate data refresh from Pipefy, with background syncing to a PostgreSQL cache.
- **Status Determination**: A PM is "Complete" if they logged hours within the last 24 hours, "Missing" otherwise.

### System Design Choices
The application leverages a RESTful API for data retrieval and synchronization. It implements a production-ready intelligent caching system with PostgreSQL:

**Cache Architecture**:
- **Cache-first reads**: /api/report serves data from PostgreSQL for sub-200ms response times
- **Automatic background sync**: Pipefy data syncs to PostgreSQL every 10 minutes
- **Manual sync capability**: POST /api/sync endpoint for on-demand synchronization
- **Atomic transactions**: bulkReplaceAllEntries uses db.transaction() to guarantee rollback on failures
- **Startup resilience**: Server retries sync 3 times with 5-second backoff before failing fatally
- **Graceful degradation**: Preserves existing cache when Pipefy returns zero entries
- **Blocking startup**: Server waits for successful first sync before accepting requests

This design ensures data freshness while maintaining fast response times and system reliability.

## External Dependencies

-   **PostgreSQL**: Primary database for persistent storage and caching, managed by Drizzle ORM.
-   **Pipefy GraphQL API**: Data source for time entries from pipe 302700898 with child relation "Horas Invertidas". Uses `created_at` field from child cards to capture the actual date when hours were registered. Requires a Personal Access Token (PIPEFY_TOKEN) for authentication.
-   **xlsx library**: Used for exporting data to Excel (.xlsx) format.
-   **jsPDF with autotable**: Used for exporting data to PDF format.
-   **React**: Frontend JavaScript library.
-   **TypeScript**: Superset of JavaScript for type safety.
-   **TailwindCSS**: Utility-first CSS framework for styling.
-   **Shadcn UI**: UI component library.
-   **Wouter**: Small routing library for React.
-   **TanStack Query**: Data fetching and state management library.
-   **date-fns**: Date utility library (used with Spanish locale).
-   **Express.js**: Backend web application framework.