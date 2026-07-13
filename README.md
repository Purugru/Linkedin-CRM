# LinkedIn CRM Dashboard

A lightning-fast, sleek, and highly efficient CRM dashboard built for managing LinkedIn outreach campaigns. This application allows you to manage hundreds of prospects through a powerful side-by-side interface with real-time data synchronization.

## Features

- **Split-Pane Master-Detail Layout**: Work on the data table and view individual prospect profiles side-by-side without overlapping windows.
- **Optimistic UI Updates**: All priority, status, and assignee changes happen instantaneously (0ms delay) on the front-end while syncing realtime with the database.
- **Real-time Synchronization**: Built with Supabase real-time WebSockets, changes made by you are instantly reflected across all team members' devices.
- **Inline Editing**: Edit prospect names, LinkedIn URLs, priorities, and statuses directly from the list view with smart confirmation dialogues.
- **Dynamic Data Table**: The list view automatically collapses unnecessary columns to save space when the side pane is opened.
- **Excel Bulk Import**: Upload `.xlsx` or `.csv` files to instantly bulk-insert hundreds of prospects. Built-in auto-formatting ensures data conforms to strict database constraints.
- **Settings Hub & Data Management**: Dedicated settings modal to handle full JSON database backups, data restoration, and safe "Wipe All Data" functionality with automatic backups.
- **Team Management**: Add and remove teammates dynamically. Removing a teammate securely unassigns all their prospects instantly.
- **Interaction Logging & Bump at Scale**: Track the `last_interacted` timestamp for prospects with a lightning-fast 'Zap' (⚡) action to instantly log new interactions.
- **Sleek Inline Confirmations**: Contextual inline popovers seamlessly replace intrusive browser alerts for editing and deleting.
- **Advanced Filtering & Sorting**: Robust filter popovers allow you to sort and isolate prospects by team member, priority, and status instantly.
- **Visual Hierarchy**: Tasteful color hues and accents categorize prospects by High (Rose), Medium (Amber), and Low (Emerald) priority, alongside completely dynamic assignment colors.

## Tech Stack

- **Framework**: [Next.js 15 (App Router)](https://nextjs.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Database / Backend**: [Supabase](https://supabase.com/) (PostgreSQL)
- **Icons**: [Lucide React](https://lucide.dev/)
- **File Parsing**: [SheetJS (xlsx)](https://sheetjs.com/)

## Getting Started

### Prerequisites
- Node.js (v18+)
- A Supabase Project with the required tables (`teammates`, `prospects`, `interaction_logs`, `prospect_assignments`).

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/Purugru/Linkedin-CRM.git
   cd Linkedin-CRM
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env.local` file in the root directory and add your Supabase keys:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```

### Docker Deployment
The application includes a highly optimized multi-stage `Dockerfile` and uses Next.js `standalone` mode.
```bash
docker-compose up --build -d
```

## Database Schema Constraints
The Supabase database utilizes strict Check Constraints to ensure data integrity:
- **Priority**: Must be exactly `HIGH`, `MEDIUM`, or `LOW`.
- **Status**: Must be exactly `Prospect`, `Warming`, `Active`, `Pivot`, `Nurture`, or `Failed`.

## Status Guide
Understanding the standard progression of a prospect:
- **Prospect**: New prospect, not communicated with yet.
- **Warming**: Communications have started.
- **Active**: Connected on LinkedIn.
- **Pivot**: Put on the back burner.
- **Nurture**: Successful connection / ongoing relationship.
- **Failed**: Prospect connections failed before getting active.
