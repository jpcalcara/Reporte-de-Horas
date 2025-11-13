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
   - **Sync button**: Small refresh button next to title for manual data synchronization from Pipefy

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
   - Columns: Date, Project/Activity, Hours, Notes, Link Pipefy
   - Direct links to Pipefy cards for quick access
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
  - pipefy-integration.ts    # Pipefy GraphQL API integration
  - asana-integration.ts     # Legacy Asana integration (deprecated)
  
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
- `source` (optional): "sample" to force sample data instead of Pipefy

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

## Pipefy Integration

### How It Works
The application fetches real-time data from a specific Pipefy pipe using GraphQL API:

1. **Specific Pipe**: Only fetches data from pipe 302700898
2. **Automatic Data Sync**: By default, the app fetches cards from this pipe
3. **Fallback to Sample Data**: If Pipefy is unavailable or encounters an error, it falls back to sample data
4. **Hours Validation**: Only includes entries that have hours registered (skips entries with 0 hours)
5. **Child Relations**: Uses nested "Horas Invertidas" relationship to extract individual time entries

### Data Mapping
- **PM Name**: Card assignee name (first assignee in the assignees array from parent card)
- **Date**: "Fecha" field from child card in "Horas Invertidas" relation (parsed from DD/MM/YYYY format)
- **Project**: Parent card title
- **Hours**: "Horas" field value from each child card in "Horas Invertidas" relation (float_value or value parsed as float)
- **Notes**: "Comentario" field from child card, or child card title if not available
- **Pipefy Link**: Direct URL to the parent card in Pipefy (https://app.pipefy.com/pipes/{PIPE_ID}/cards/{CARD_ID})

### Required Fields in Pipefy
The integration requires these specific fields in your Pipefy pipe:

**Parent Card (Project card in pipe 302700898):**
1. **assignees** (Standard field)
   - Standard card field that tracks who is assigned to the card
   - First assignee is used as the PM name
2. **title** (Standard field)
   - Used as the project name in time entries
3. **child_relations: Horas Invertidas** (Card relationship)
   - Nested relationship pointing to "Horas PMs" pipe (305893317)
   - Each child card represents one time entry

**Child Card (Time entry card in "Horas PMs" pipe):**
1. **Fecha** (Custom text field)
   - Date field in DD/MM/YYYY format (e.g., "12/11/2025")
   - Tracks when the hours were logged
2. **Horas** (Custom number field)
   - Float value representing hours logged (e.g., 1.5)
3. **Comentario** (Optional custom text field)
   - Notes or description for the time entry
4. **title** (Standard field)
   - Used as fallback if Comentario is not available

### Query Parameters
- `from`: Start date (ISO format)
- `to`: End date (ISO format)  
- `pmName`: Filter by specific PM name
- `status`: Filter by status (complete or missing)
- `source=sample`: Force use of sample data instead of Pipefy

### Authentication
Uses Personal Access Token stored in PIPEFY_TOKEN environment variable. Token can be generated at https://app.pipefy.com/tokens.

## Recent Changes

### 2025-11-13: Manual Sync Button Added
- **Sync Button**: Added small refresh icon button in header next to title
  - Manually triggers data refresh from Pipefy
  - Shows spinning animation while loading
  - Ensures users always see the most up-to-date data
  - Positioned centrally for easy access during standups

### 2025-11-13: Intelligent Cache Implementation
- **PostgreSQL Cache**: Implemented smart caching system for optimal performance
  - **Automatic sync every 10 minutes**: Background job syncs Pipefy → PostgreSQL
  - **Manual sync button**: Users can trigger immediate sync via UI button
  - **Cache-first architecture**: /api/report reads from PostgreSQL for fast response times
  - **653+ time entries** cached in database
- **Sync endpoints**: 
  - POST /api/sync: Force manual synchronization
  - GET /api/sync/status: Check last sync time
- **Schema optimized**: Only essential fields stored (pmName, date, project, hours, notes, pipefyLink)
- **Decimal hours support**: Changed hours field from integer to real for 0.5, 1.5 hour entries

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
  
- **Pipefy Card Links**: Enhanced detail table with direct links
  - Added "Link Pipefy" column to detail tables
  - Clickable links to individual cards in Pipefy
  - Quick access to card details from the report
  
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

### 2025-11-12: Pipefy Integration
- **Migrated from Asana to Pipefy**: Complete integration overhaul
  - Real-time data fetching from Pipefy GraphQL API
  - Support for nested child relations to extract time entries
  - Custom fields support for hours tracking (Fecha, Comentario, Horas)
  - Automatic fallback to sample data
  - Query parameter to toggle data source
  - Personal Access Token authentication (PIPEFY_TOKEN)
  
- **Data Structure**: Adapted to Pipefy's card-based model
  - Parent cards represent projects/tasks
  - Child cards in "Horas Invertidas" relation represent individual time entries
  - Each child card contains hours logged and project information

### 2025-11-12: Initial MVP Implementation
- Complete schema design
- Backend API with date filtering
- Full frontend with Carbon Design System
- Sample data for 5 PMs
- Sticky headers and alternating rows in PM table
