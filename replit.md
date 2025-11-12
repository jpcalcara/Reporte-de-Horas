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
   - **Defaults to previous day**: Application automatically loads with yesterday's date pre-populated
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
   - Columns: Date, Project/Activity, Hours, Notes, Link Asana
   - Direct links to Asana tasks for quick access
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
   - Quarter selector (Q1-Q4) for quick date range selection
   - All filters work together (PM + Status + Date range + Quarter)
   - Filters properly applied before data aggregation
   - PM selector remains populated regardless of active filters
   - "Buscar" button to apply filters

8. **Export Functionality**
   - Export to Excel (.xlsx) using xlsx library
   - Export to PDF using jsPDF with autotable
   - Both exports respect active filters (date range, PM, status)
   - Professional formatting with headers, summaries, and detail tables

9. **Automated Alerts**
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
- WiseCX institutional branding (purple/violet color scheme)
- WiseCX logo in header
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
The application fetches real-time data from a specific Asana project:

1. **Specific Project**: Only fetches data from the project "Status Proyectos Imple Técnica"
2. **Automatic Data Sync**: By default, the app fetches tasks from this project
3. **Fallback to Sample Data**: If Asana is unavailable or encounters an error, it falls back to sample data
4. **Hours Validation**: Only includes tasks that have hours registered (skips tasks with 0 hours)
5. **Client Tracking**: Uses the "ID Cliente" field to identify which client each task belongs to

### Data Mapping
- **PM Name**: Task assignee name
- **Date**: Task completion date (or modified date)
- **Project**: Value from "ID Cliente" custom field (or "Sin Cliente" if not set)
- **Hours**: Value from "Tiempo Invertido (PMs)" custom field
- **Notes**: Task notes/description
- **Asana Link**: Direct URL to the task in Asana (task.permalink_url)

### Required Custom Fields in Asana
The integration requires these specific custom fields in your Asana project:

1. **Tiempo Invertido (PMs)** (Number field)
   - This field stores the hours logged by each PM
   - Only tasks with hours > 0 will be included in reports

2. **ID Cliente** (Text or Dropdown field)
   - This field identifies which client the task belongs to
   - Used as the "Project" identifier in reports
   - Tasks without this field will show as "Sin Cliente"

### Query Parameters
- `from`: Start date (ISO format)
- `to`: End date (ISO format)  
- `source=sample`: Force use of sample data instead of Asana

## Recent Changes

### 2025-11-12: Default Date to Yesterday
- **Default Date Behavior**: Application now defaults to showing previous day's records
  - Both "from" and "to" dates automatically set to yesterday on page load
  - Filters applied automatically with yesterday's date
  - Clear filters button resets to yesterday (not empty dates)
  - Ensures standup meetings always start with relevant recent data

### 2025-11-12: Visual Simplification
- **Charts Removed**: Removed bar, pie, and line charts per user request
  - Focus on tabular data and metrics cards
  - Cleaner, faster interface optimized for daily standup usage

### 2025-11-12: WiseCX Branding and UX Enhancements
- **WiseCX Branding**: Applied institutional color scheme and logo
  - Added WiseCX logo to application header
  - Updated color scheme to purple/violet (HSL 260 50% 30% for primary)
  - Applied brand colors throughout UI components (buttons, badges)
  
- **Quarter Selector**: Added quick date range selection
  - Dropdown with Q1, Q2, Q3, Q4 options
  - Automatically sets date range for selected quarter
  - "Personalizado" option for custom date ranges
  
- **Asana Task Links**: Enhanced detail table with direct links
  - Added "Link Asana" column to detail tables
  - Clickable links to individual tasks in Asana
  - Quick access to task details from the report
  
- **UI Text Updates**: Improved button labels
  - Changed "Aplicar Filtros" to "Buscar" for clarity
  - More intuitive search/filter workflow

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
