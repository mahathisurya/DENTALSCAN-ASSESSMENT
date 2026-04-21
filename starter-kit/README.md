# DentalScan AI - Engineering Challenge Starter Kit

Welcome to the DentalScan Engineering Challenge!

##  Getting Started

1. **Install Dependencies**:
   ```bash
   npm install
   ```
2. **Setup Database**:
   ```bash
   npx prisma generate
   ```
3. **Run Development Server**:
   ```bash
   npm run dev
   ```
##  **Open the App**:
    Navigate to [http://localhost:3000](http://localhost:3000) to see the Scanning Flow in action.

## Project Notes

-   **Database**: The database is located at `prisma/dev.db`. You can explore it using `npx prisma studio`.
-   **Framework**: Built with Next.js 14 (App Router) and Tailwind CSS.
-   **Structure**:
    -   `src/components/ScanningFlow.tsx`: The core capture component (Task 1).
    -   `src/app/api/notify/route.ts`: Notification logic (Task 2).
    -   `src/app/api/messaging/route.ts`: Messaging logic (Task 3).