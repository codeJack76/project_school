# DepEd Inventory Management System

A comprehensive web-based inventory management system designed for the Department of Education (DepEd) to efficiently manage educational materials, track issuances to schools, and maintain detailed records of completed deliveries.

## 🎯 Features

### Core Functionality
- **Material Management**: Add, edit, and track educational materials with detailed information
- **School Management**: Manage school information and track material issuances
- **Issue Tracking**: Monitor material issuances and deliveries to schools
- **Dashboard Analytics**: Real-time overview of inventory metrics and recent activities
- **User Authentication**: Secure login system for authorized personnel
- **History Tracking**: Complete audit trail of all material movements

### Key Modules
- 📚 **Materials Inventory**: Comprehensive material catalog with subject categorization
- 🏫 **School Management**: School database with location and type information
- 📋 **Issue Management**: Track material issuances and deliveries
- 📊 **Dashboard**: Real-time metrics and activity monitoring
- 📈 **Reports**: Historical data and completion tracking

## 🛠️ Technology Stack

- **Frontend**: Next.js 14 with React 18
- **Styling**: Tailwind CSS
- **Database**: SQLite with Prisma ORM
- **Authentication**: Custom user management system
- **Icons**: React Icons
- **Animations**: Framer Motion
- **Data Export**: XLSX support for Excel file generation

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- Node.js (version 18 or higher)
- npm, yarn, pnpm, or bun package manager
- Git

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd project_next
```

### 2. Install Dependencies
```bash
npm install
# or
yarn install
# or
pnpm install
```

### 3. Database Setup
```bash
# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev

# Seed the database with initial data
npx prisma db seed
```

### 4. Environment Configuration
Create a `.env.local` file in the root directory (if not already present):
```env
DATABASE_URL="file:./dev.db"
```

### 5. Start Development Server
```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to access the application.

## 📁 Project Structure

```
project_next/
├── prisma/                 # Database schema and migrations
│   ├── schema.prisma      # Database schema definition
│   ├── seed.ts           # Database seeding script
│   └── dev.db            # SQLite database file
├── public/               # Static assets
│   ├── Logo-DepEd-1.png # DepEd logo
│   └── ...              # Other static files
├── src/
│   ├── app/             # Next.js app directory
│   │   ├── api/         # API routes
│   │   │   ├── history/ # Issue history endpoints
│   │   │   ├── issue/   # Issue management endpoints
│   │   │   ├── login/   # Authentication endpoints
│   │   │   ├── materials/ # Material management endpoints
│   │   │   ├── schools/ # School management endpoints
│   │   │   └── subjects/ # Subject management endpoints
│   │   ├── components/  # React components
│   │   │   ├── dashboard/ # Dashboard-specific components
│   │   │   ├── history/   # History page components
│   │   │   ├── issueItems/ # Issue management components
│   │   │   ├── material/   # Material management components
│   │   │   ├── school/     # School management components
│   │   │   └── ui/         # Reusable UI components
│   │   ├── dashboard/   # Dashboard page
│   │   ├── history/     # Issue history page
│   │   ├── inventory/   # Inventory management pages
│   │   ├── issueItems/  # Issue management pages
│   │   ├── profile/     # User profile page
│   │   └── school/      # School management pages
│   └── lib/            # Utility libraries
│       └── prisma.ts   # Prisma client configuration
├── package.json        # Project dependencies and scripts
├── tailwind.config.ts # Tailwind CSS configuration
└── tsconfig.json      # TypeScript configuration
```

## 🗄️ Database Schema

The application uses the following main entities:

- **Subject**: Educational subjects with categories and strands
- **Material**: Educational materials with detailed specifications
- **School**: School information and location details
- **Issuance**: Material issuance records
- **CompletedIssuance**: Completed delivery records
- **User**: System user accounts

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npx prisma studio` - Open Prisma Studio for database management
- `npx prisma generate` - Generate Prisma client
- `npx prisma migrate dev` - Run database migrations
- `npx prisma db seed` - Seed database with initial data

## 🔐 Authentication

The system includes a secure authentication system:
- User login with username and password
- Session management
- Protected routes for authenticated users

## 📊 Dashboard Features

The main dashboard provides:
- **Metric Cards**: Total materials, schools, issues, and available materials
- **Quick Actions**: Fast access to common tasks
- **Recent Activities**: Latest issues and material updates
- **Alerts**: System notifications and warnings
- **Real-time Updates**: Live data refresh

## 🎨 UI/UX Features

- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Modern Interface**: Clean, professional design with Tailwind CSS
- **Interactive Components**: Smooth animations with Framer Motion
- **Accessibility**: WCAG compliant design patterns
- **Loading States**: Proper loading indicators and error handling

## 📈 Data Management

- **CRUD Operations**: Full Create, Read, Update, Delete functionality
- **Data Validation**: Input validation and error handling
- **Search & Filter**: Advanced filtering and search capabilities
- **Export Functionality**: Excel export for reports and data analysis
- **Audit Trail**: Complete history tracking for all operations

## 🚀 Deployment

### Production Build
```bash
npm run build
npm run start
```

### Environment Variables for Production
Ensure all necessary environment variables are set in your production environment:
- `DATABASE_URL`: Production database connection string
- Additional security configurations as needed

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is developed for the Department of Education (DepEd) and is intended for educational institution use.

## 🆘 Support

For support and questions:
- Check the existing issues in the repository
- Create a new issue with detailed information
- Contact the development team

## 🔄 Version History

- **v0.1.0**: Initial release with core inventory management features
- Basic CRUD operations for materials, schools, and issues
- Dashboard with key metrics
- User authentication system
- Database integration with Prisma ORM

---

**Note**: This application is specifically designed for DepEd's inventory management needs and includes features tailored to educational material tracking and school management requirements.
