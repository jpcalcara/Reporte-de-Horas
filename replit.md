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
- In-memory storage with sample data
- RESTful API endpoint: GET /api/report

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
      - filter-panel.tsx       # Date range filters
      - summary-cards.tsx      # Metrics cards
      - pm-summary-table.tsx   # Main PM table
      - detail-table.tsx       # Detail view
      - empty-state.tsx        # No data state
      - loading-state.tsx      # Loading skeletons
    /pages
      - home.tsx              # Main page
    /index.css              # Design tokens
    
/server
  - storage.ts              # In-memory storage + sample data
  - routes.ts              # API endpoints
  
/shared
  - schema.ts              # TypeScript types/schemas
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
  ]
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
- 2025-11-12: Asana integration added
  - Real-time data fetching from Asana API
  - Custom fields support for hours tracking
  - Automatic fallback to sample data
  - Query parameter to toggle data source
- 2025-11-12: Initial MVP implementation
  - Complete schema design
  - Backend API with date filtering
  - Full frontend with Carbon Design System
  - Sample data for 5 PMs
  - Sticky headers and alternating rows in PM table
