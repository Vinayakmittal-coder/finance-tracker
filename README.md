# Personal Finance Tracker

A modern, full-featured personal finance tracking application built with React, TypeScript, Tailwind CSS, and Supabase.

## Features

### 🔐 Authentication
- Secure email/password authentication
- User registration and login
- Protected routes and session management

### 📊 Dashboard & Analytics
- Real-time financial overview with key metrics
- Interactive data visualizations:
  - Monthly income vs expenses (Bar Chart)
  - Spending by category (Pie Chart)  
  - Balance trends over time (Line Chart)
- Export functionality (CSV & PDF)

### 💰 Transaction Management
- Add, edit, and delete transactions
- Support for both income and expenses
- Advanced filtering by date range, category, and type
- Bulk operations and search functionality

### 🏷️ Category System
- Pre-seeded default categories
- Custom category creation
- Color-coded organization
- Separate income and expense categories

### 📱 Responsive Design
- Mobile-first approach
- Optimized for all screen sizes (320px - 1920px+)
- Modern, clean interface with smooth animations
- Professional gradient color scheme

### ⚡ Performance & UX
- Fast loading with optimized components
- Smooth transitions and micro-interactions
- Loading states and error handling
- Real-time data synchronization

## Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS
- **Charts**: Recharts
- **Routing**: React Router DOM
- **Forms**: React Hook Form
- **Backend**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Build Tool**: Vite
- **Export**: jsPDF, html2canvas

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Supabase account

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd personal-finance-tracker
```

2. Install dependencies:
```bash
npm install
```

3. Set up Supabase:
   - Create a new Supabase project at https://supabase.com
   - Get your project URL and anon key from Settings > API
   - Update the `.env` file with your actual Supabase credentials
   - **IMPORTANT**: Create the database tables by following these steps:
     
     a. Go to your Supabase project dashboard
     b. Navigate to "SQL Editor" in the left sidebar
     c. Copy and paste the contents of `supabase/migrations/create_categories_table.sql`
     d. Click "Run" to execute the SQL
     e. Copy and paste the contents of `supabase/migrations/create_transactions_table.sql`
     f. Click "Run" to execute the SQL
     
   - The database schema is now ready!

4. Start the development server:
```bash
npm run dev
```

### Database Schema

The application automatically creates these tables in Supabase:

#### Categories Table
- `id` (UUID, Primary Key)
- `name` (Text) - Category name
- `type` ('income' | 'expense') - Category type
- `color` (Text) - Color hex code
- `is_default` (Boolean) - Whether it's a default category
- `user_id` (UUID) - Foreign key to auth.users
- `created_at` (Timestamp)

#### Transactions Table
- `id` (UUID, Primary Key)
- `amount` (Numeric) - Transaction amount
- `description` (Text) - Transaction description
- `category_id` (UUID) - Foreign key to categories
- `type` ('income' | 'expense') - Transaction type
- `date` (Date) - Transaction date
- `user_id` (UUID) - Foreign key to auth.users
- `created_at` (Timestamp)

### Default Categories

The system includes pre-seeded categories:

**Expense Categories:**
- Food & Dining
- Transportation
- Entertainment
- Utilities
- Healthcare
- Shopping
- Other Expenses

**Income Categories:**
- Salary
- Freelance
- Investments
- Other Income

## Usage

### Adding Transactions
1. Click "Add Transaction" from the dashboard or navigation
2. Fill in amount, description, category, type, and date
3. Submit to record the transaction

### Viewing Analytics
- Dashboard shows summary cards with total income, expenses, and net balance
- Interactive charts display spending patterns and trends
- Filter transactions by date range, category, or type

### Managing Categories
1. Go to "Categories" page
2. Add custom categories with names, types, and colors
3. View organized lists of income and expense categories

### Exporting Data
- Export transactions to CSV for spreadsheet analysis
- Generate PDF reports with summary and transaction details

## Deployment

### Frontend (Recommended: Bolt Hosting)
```bash
npm run build
```
Deploy the `dist` folder to your preferred hosting service.

### Environment Variables
Create a `.env` file with:
```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Development

### Project Structure
```
src/
├── components/          # Reusable UI components
├── contexts/           # React contexts (Auth)
├── hooks/              # Custom hooks
├── lib/                # Utilities and configurations
├── pages/              # Page components
└── types/              # TypeScript type definitions
```

### Key Components
- `AuthContext` - Manages authentication state
- `useTransactions` - Hook for transaction and category operations
- `Layout` - Main app layout with navigation
- `TransactionChart` - Recharts-based data visualizations
- `TransactionList` - Filtered transaction display
- `TransactionModal` - Add/edit transaction form

### Styling
- Tailwind CSS for utility-first styling
- Custom gradient themes (blue to purple)
- Consistent spacing system (4px, 8px, 16px, 24px, 32px)
- Professional color palette with semantic colors

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support or questions, please open an issue on the GitHub repository.