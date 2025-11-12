# Hours Tracking Report Application

## Overview
A professional web application for generating time tracking reports, designed to be used during daily standup meetings to verify that all Project Managers have correctly logged their hours.

## Purpose
Help teams quickly identify:
- Total hours logged by each PM
- PMs with missing time entries
- Detailed breakdown of hours by project and date
- Overall team metrics

## Features Implemented

### MVP Features
1. **Date Range Filtering**
   - Calendar date pickers for "from" and "to" dates
   - Clear and apply filter buttons
   - Instant query on filter application

2. **Summary Metrics Dashboard**
   - Total hours across all PMs
   - Number of active PMs
   - Count of missing entries (PMs who haven't logged recently)

3. **PM Summary Table**
   - Sortable table showing all PMs
   - Columns: PM Name, Total Hours, Last Entry Date, Status, Expand/Collapse
   - Status badges (Complete/Missing) with icons
   - Sticky header for easy scanning
   - Alternating row backgrounds for readability
   - Expandable rows to show detail

4. **Detail View**
   - Nested table within expanded PM rows
   - Columns: Date, Project/Activity, Hours, Notes
   - Scrollable if many entries
   - Clear visual hierarchy

5. **Loading & Empty States**
   - Skeleton loaders during data fetch
   - Helpful empty state message when no data found

### Advanced Features

6. **PostgreSQL Database**
   - Persistent storage with PostgreSQL using Drizzle ORM
   - Database schema: hours_entries table with PM name, date, project, hours, notes
   - Migration-free schema updates using `npm run db:push`
   - Seed endpoint: POST /api/seed to populate with sample data

7. **Advanced Filtering**
   - Filter by PM name (dropdown with all available PMs)
   - Filter by status (All, Complete, Missing)
   - All filters work together (PM + Status + Date range)
   - Filters properly applied before data aggregation
   - PM selector remains populated regardless of active filters

8. **Export Functionality**
   - Export to Excel (.xlsx) using xlsx library
   - Export to PDF using jsPDF with autotable
   - Both exports respect active filters (date range, PM, status)
   - Professional formatting with headers, summaries, and detail tables

9. **Visual Charts**
   - Bar chart: Hours distribution by PM
   - Pie chart: Hours distribution by project
   - Line chart: Hours trend over time
   - Charts built with Recharts library
   - All charts respect active filters

10. **Automated Alerts**
    - Banner highlighting PMs with missing recent entries
    - Configurable threshold (default: 2 days)
    - Shows count and list of affected PMs
    - Dismissible alert banner
    - Alerts respect date filters

## Technology Stack

### Frontend
- React + TypeScript
- TailwindCSS for styling
- Shadcn UI components
- Wouter for routing
- TanStack Query for data fetching
- date-fns for date formatting (Spanish locale)

### Backend
- Express.js server
- PostgreSQL database with Drizzle ORM
- RESTful API endpoints:
  - GET /api/report (with filtering)
  - POST /api/seed (populate sample data)

### Design System
- Carbon Design System principles
- IBM Plex Sans typography
- Information clarity over visual flair
- Fast scanning and decision-making optimized

## Project Structure

```
/client
  /src
    /components
      - filter-panel.tsx       # Date range, PM, and status filters
      - summary-cards.tsx      # Metrics cards
      - pm-summary-table.tsx   # Main PM table
      - detail-table.tsx       # Detail view
      - charts.tsx             # Visual charts (bar, pie, line)
      - alerts-banner.tsx      # Automated alerts for missing entries
      - empty-state.tsx        # No data state
      - loading-state.tsx      # Loading skeletons
    /lib
      - export.ts              # Excel and PDF export utilities
    /pages
      - home.tsx               # Main page
    /index.css               # Design tokens
    
/server
  - storage.ts               # Storage interface + DBStorage implementation
  - db.ts                    # PostgreSQL database connection
  - routes.ts                # API endpoints
  - asana.ts                 # Asana integration
  
/shared
  - schema.ts                # TypeScript types/schemas + Drizzle models
```

## Sample Data
The application comes pre-loaded with sample data for 5 PMs:
- María González (Complete - 6 days of entries)
- Carlos Ruiz (Complete - 6 days of entries)
- Ana Martínez (Missing - last entry 3 days ago)
- Luis Fernández (Complete - 6 days of entries)
- Patricia Sánchez (Missing - last entry 2 days ago)

## API Endpoints

### GET /api/report
Query parameters:
- `from` (optional): ISO date string for start date
- `to` (optional): ISO date string for end date
- `pmName` (optional): Filter by specific PM name
- `status` (optional): Filter by status ("complete" or "missing")
- `source` (optional): "sample" to force sample data instead of Asana

Response:
```json
{
  "summary": {
    "totalHours": 184,
    "activePMs": 5,
    "missingEntries": 2
  },
  "pmSummaries": [
    {
      "pmName": "María González",
      "totalHours": 44,
      "lastEntryDate": "2025-11-12T00:00:00.000Z",
      "status": "complete",
      "entries": [...]
    }
  ],
  "availablePMs": ["Ana Martínez", "Carlos Ruiz", "Luis Fernández", ...]
}
```

### POST /api/seed
Populates the database with sample data for testing purposes.
No parameters required.

Response:
```json
{
  "message": "Database seeded with sample data",
  "entriesCreated": 30
}
```

## Status Determination
A PM is considered:
- **Complete**: If they have logged hours within the last 24 hours
- **Missing**: If their last entry is older than 24 hours

## Design Guidelines Followed
- IBM Plex Sans typography
- Spacing: 2, 4, 6, 8 units
- Card-based layout with subtle borders
- Sticky table headers for long lists
- Alternating row backgrounds
- Clear status indicators (icons + text)
- Responsive design (mobile, tablet, desktop)
- Minimal purposeful animations

## Asana Integration

### How It Works
The application now supports fetching real data from Asana:

1. **Automatic Data Sync**: By default, the app fetches tasks from your Asana workspace
2. **Fallback to Sample Data**: If Asana is unavailable or encounters an error, it falls back to sample data
3. **Empty Results**: If Asana returns zero tasks (a valid result), the app shows an empty report
4. **Custom Fields Support**: Looks for hours/time fields in Asana tasks (horas, hours, time, tiempo)
5. **Default Hours**: If no time field is found, defaults to 8 hours per task

### Data Mapping
- **PM Name**: Task assignee name
- **Date**: Task completion date (or modified date)
- **Project**: First project associated with the task
- **Hours**: Custom field value or default (8 hours)
- **Notes**: Task notes/description

### Query Parameters
- `from`: Start date (ISO format)
- `to`: End date (ISO format)  
- `source=sample`: Force use of sample data instead of Asana

### Setup Custom Fields in Asana
For accurate hour tracking, create a custom field in your Asana project:
1. Go to your Asana project
2. Click "Customize" 
3. Add a "Number" field named "Hours", "Horas", "Time", or "Tiempo"
4. Set the value for each task

## Recent Changes

### 2025-11-12: Advanced Features Complete
- **PostgreSQL Migration**: Migrated from in-memory storage to PostgreSQL with Drizzle ORM
  - Added DBStorage implementation with proper database persistence
  - Created seed endpoint for populating sample data
  
- **Advanced Filtering**: Implemented comprehensive filtering system
  - Added PM name filter (dropdown with all available PMs)
  - Added status filter (All/Complete/Missing)
  - All filters work together seamlessly
  - Backend returns availablePMs separately to maintain full PM list regardless of active filters
  - Filters correctly applied before data aggregation
  
- **Export Functionality**: Added professional export capabilities
  - Excel export (.xlsx) with formatted tables and summaries
  - PDF export with autotable formatting
  - Both exports respect all active filters
  
- **Visual Charts**: Implemented three chart types using Recharts
  - Bar chart showing hours distribution by PM
  - Pie chart showing hours distribution by project
  - Line chart showing hours trend over time
  - All charts respect active filters and use ISO date keys
  
- **Automated Alerts**: Created alert system for missing entries
  - Configurable threshold (default: 2 days without entries)
  - Dismissible banner highlighting affected PMs
  - Uses lastEntryDate from full history for accurate calculations
  - Alerts respect date filters

### 2025-11-12: Critical Bug Fixes
- **Filter Logic Corrections**:
  - Fixed entry filtering to show only entries within requested date range
  - PM selector now populated from unfiltered dataset for proper filter composition
  - Summary metrics now calculated from filtered datasets
  - Status determination uses filtered entries when date range is active

### 2025-11-12: Asana Integration
- Real-time data fetching from Asana API
- Custom fields support for hours tracking
- Automatic fallback to sample data
- Query parameter to toggle data source

### 2025-11-12: Initial MVP Implementation
- Complete schema design
- Backend API with date filtering
- Full frontend with Carbon Design System
- Sample data for 5 PMs
- Sticky headers and alternating rows in PM table
