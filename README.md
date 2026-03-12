# SIRH - Système d'Information des Ressources Humaines

A comprehensive HR Management System designed for Pan-African organizations, built with Next.js 16, TypeScript, Prisma, and modern web technologies.

## 🌟 Features

### Core HR Modules
- **Employee Management** - Complete employee lifecycle management with detailed profiles
- **Contract Management** - Contract tracking with expiry alerts and FTE calculations
- **Leave & Absences** - Leave requests, approvals, and balance tracking
- **Payroll & Compensation** - Salary records, bonuses, overtime management
- **Health & Safety (HSE)** - Incident tracking, health records, prevention actions
- **Training** - Training catalog, sessions, attendance tracking, budget management
- **Recruitment** - Job openings, candidate pipeline, application tracking
- **Performance** - Performance cycles, reviews, goals, promotions
- **Mobility** - Internal transfers, promotions, career progression
- **Projects** - Project assignments and staff allocation

### Dashboard & Analytics
- **Executive Dashboard** - Key HR KPIs at a glance
- **Diversity & Inclusion** - Gender equality and diversity metrics
- **Reports Hub** - Export capabilities for various HR reports
- **Alerts System** - Automated alerts for critical HR events

### Security & Access Control
- **RBAC System** - 8 role types with granular permissions
- **Audit Logging** - Track all sensitive operations
- **Protected Routes** - Server-side authentication checks

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Bun or npm
- PostgreSQL (production) or SQLite (development)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd sirh
```

2. Install dependencies:
```bash
bun install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Update the `.env` file with your configuration:
```env
DATABASE_URL="file:./db/custom.db"  # SQLite for development
# DATABASE_URL="postgresql://user:password@localhost:5432/sirh"  # PostgreSQL for production
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"
```

5. Initialize the database:
```bash
bun run db:push
bun run db:seed
```

6. Start the development server:
```bash
bun run dev
```

7. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Demo Accounts

All demo accounts use the password: `Admin123!`

| Email | Role |
|-------|------|
| superadmin@sirh.org | Super Admin |
| hradmin@sirh.org | HR Admin |
| hrofficer@sirh.org | HR Officer |
| manager@sirh.org | Manager |
| finance@sirh.org | Finance |
| hseadmin@sirh.org | HSE Admin |
| executive@sirh.org | Executive |
| employee@sirh.org | Employee |

## 🏗️ Project Structure

```
src/
├── app/
│   ├── (auth)/           # Authentication pages
│   ├── (dashboard)/      # Dashboard pages (protected)
│   └── api/              # API routes
├── components/
│   ├── ui/               # shadcn/ui components
│   ├── layout/           # Layout components
│   ├── dashboard/        # Dashboard widgets
│   ├── employees/        # Employee module components
│   ├── contracts/        # Contract module components
│   ├── leave/            # Leave module components
│   ├── hse/              # HSE module components
│   ├── training/         # Training module components
│   ├── recruitment/      # Recruitment components
│   ├── payroll/          # Payroll components
│   ├── mobility/         # Mobility components
│   └── performance/      # Performance components
├── lib/
│   ├── auth.ts           # NextAuth configuration
│   ├── db.ts             # Prisma client
│   ├── permissions.ts    # RBAC system
│   └── utils.ts          # Utility functions
├── services/             # Business logic services
│   ├── employee-service.ts
│   ├── contract-service.ts
│   ├── leave-service.ts
│   ├── hse-service.ts
│   ├── training-service.ts
│   ├── recruitment-service.ts
│   ├── payroll-service.ts
│   ├── mobility-service.ts
│   ├── performance-service.ts
│   ├── project-service.ts
│   └── dashboard-service.ts
├── hooks/                # Custom React hooks
└── types/                # TypeScript type definitions

prisma/
├── schema.prisma         # Database schema
└── seed.ts               # Demo data seed
```

## 🔐 Role-Based Access Control (RBAC)

### Roles

| Role | Access Level |
|------|--------------|
| SUPER_ADMIN | Full system access |
| HR_ADMIN | Full HR module access |
| HR_OFFICER | Operational HR access |
| MANAGER | Team data and approvals |
| FINANCE | Payroll and financial reports |
| HSE_ADMIN | Health & Safety module |
| EXECUTIVE | Read-only dashboards |
| EMPLOYEE | Self-service access |

### Permissions

Each role has granular permissions for:
- View, Create, Edit, Delete operations
- Module-specific actions (approve, reject, etc.)
- Report access and exports

## 📊 Key HR Metrics (KPIs)

The dashboard tracks 15+ key HR indicators:

1. **Workforce**
   - Total headcount
   - Full-time equivalents (FTE)
   - Entries and exits
   - Net variation
   - Turnover rate

2. **Compensation**
   - Total payroll
   - Average salary (SMPT)
   - Salary distribution

3. **Leave & Absences**
   - Absenteeism rate
   - Leave utilization
   - Pending requests

4. **Health & Safety**
   - Incident count
   - Days lost
   - Accident rate

5. **Training**
   - Training rate
   - Budget utilization
   - Hours delivered

6. **Diversity**
   - Gender distribution
   - Women in leadership
   - Women in technical roles
   - Salary gap analysis

## 🌍 Pan-African Features

Designed for multinational African organizations:

- **Multi-country operations** - Track staff across African regions
- **Regional analytics** - West, East, Central, North, Southern Africa
- **Multi-language support** - French, English, Portuguese, Arabic, Swahili
- **Project funding tracking** - External funding source management
- **International staff management** - Track national vs. international employees

## 🛠️ Technology Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4 + shadcn/ui
- **Database**: Prisma ORM (SQLite/PostgreSQL)
- **Authentication**: NextAuth.js v4
- **Charts**: Recharts
- **Tables**: TanStack Table
- **Forms**: React Hook Form + Zod
- **State**: Zustand (minimal usage)
- **Dates**: date-fns

## 📝 API Routes

All API routes follow RESTful conventions:

- `/api/employees` - Employee CRUD
- `/api/contracts` - Contract management
- `/api/leave/*` - Leave requests, balances, absences
- `/api/hse/*` - Incidents, health records, prevention
- `/api/training/*` - Trainings, sessions, attendance
- `/api/recruitment/*` - Job openings, candidates, applications
- `/api/payroll/*` - Salaries, bonuses, overtime
- `/api/mobility/*` - Promotions, transfers
- `/api/performance/*` - Cycles, reviews, goals
- `/api/projects` - Projects and assignments
- `/api/dashboard/kpis` - Dashboard statistics
- `/api/admin/*` - User management, reference data

## 🚀 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in Vercel
3. Set environment variables:
   - `DATABASE_URL` - PostgreSQL connection string
   - `NEXTAUTH_SECRET` - Random secret key
   - `NEXTAUTH_URL` - Your production URL

4. Deploy!

### Manual Deployment

1. Build the application:
```bash
bun run build
```

2. Start the production server:
```bash
bun run start
```

## 📄 License

This project is proprietary and confidential.

## 🤝 Support

For support, please contact the development team.
