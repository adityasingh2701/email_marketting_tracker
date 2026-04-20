# 📧 Email Marketing Tracker

A **full-stack email marketing campaign management and analytics platform** built with React, FastAPI, PostgreSQL, and a Python ETL pipeline.

---

## 📁 Project Structure

```
email-marketing-tracker/
│
├── frontend/                   # React + Vite + Tailwind CSS
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   ├── pages/              # Page-level components
│   │   ├── services/           # API & auth services
│   │   ├── App.jsx             # Main app with routing
│   │   ├── main.jsx            # Entry point
│   │   └── index.css           # Global styles + Tailwind
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
│
├── backend/                    # Python FastAPI
│   └── app/
│       ├── routes/             # API route handlers
│       ├── models/             # SQLAlchemy ORM models
│       ├── schemas/            # Pydantic validation schemas
│       ├── services/           # Business logic layer
│       ├── database.py         # DB engine & session
│       ├── config.py           # Environment config
│       └── main.py             # FastAPI app entry
│
├── etl/                        # Data Engineering
│   ├── pipeline.py             # ETL pipeline script
│   └── sample_emails.csv       # Sample test data
│
├── requirements.txt            # Python dependencies
├── .env.example                # Environment variables template
└── README.md                   # This file
```

---

## 🚀 Features

### 🔐 Authentication
- User signup & login with JWT tokens
- Password hashing with bcrypt
- Protected API routes & frontend route guards

### 📊 Dashboard
- Total Emails Sent, Open Rate, Click Rate, Bounce Rate
- Interactive area charts (daily trends)
- Pie chart (campaign distribution)
- Campaign performance table

### 📧 Campaign Management
- Create new campaigns with name, subject, body template
- Upload email recipient lists via CSV
- Simulate sending emails (realistic outcomes)
- Track email status: sent, failed, pending, bounced

### 👁️ Email Tracking
- Tracking pixel simulation (open events)
- Link click tracking simulation
- Full tracking event logs with IP & user agent

### 📈 Analytics (Data Engineering Focus)
- **Daily analytics** — last 30 days breakdown
- **Weekly analytics** — last 12 weeks breakdown
- **Campaign-wise analytics** — per campaign metrics
- Optimized SQL aggregation queries

### 🔄 ETL Pipeline
- **Extract**: Read CSV files
- **Transform**: Validate emails, remove duplicates, clean data
- **Load**: Batch insert into PostgreSQL
- Standalone Python script with CLI

---

## ⚙️ Setup Instructions

### Prerequisites
- **Python 3.9+**
- **Node.js 18+**
- **PostgreSQL 14+**

### 1. Database Setup

```sql
-- Open PostgreSQL shell (psql) and create the database:
CREATE DATABASE email_tracker;
```

### 2. Environment Configuration

```bash
# In the project root, copy the example env file:
cp .env.example .env

# Edit .env with your actual PostgreSQL credentials:
# DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/email_tracker
# SECRET_KEY=your-random-secret-key
```

### 3. Backend Setup

```bash
# Navigate to project root
cd email-marketing-tracker

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt

# Run the FastAPI server
uvicorn backend.app.main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at: `http://localhost:8000`
API docs: `http://localhost:8000/docs`

### 4. Frontend Setup

```bash
# Open a new terminal tab/window
cd email-marketing-tracker/frontend

# Install Node.js dependencies
npm install

# Start the development server
npm run dev
```

The frontend will be available at: `http://localhost:5173`

### 5. ETL Pipeline

```bash
# Generate sample CSV data
python etl/pipeline.py --generate-sample

# Run ETL pipeline (requires a campaign ID from the API)
python etl/pipeline.py --csv etl/sample_emails.csv --campaign-id <CAMPAIGN_UUID>
```

---

## 🗄️ Database Schema

### users
| Column          | Type         | Constraints            |
|-----------------|--------------|------------------------|
| id              | UUID         | PK                     |
| username        | VARCHAR(50)  | UNIQUE, NOT NULL, IDX  |
| email           | VARCHAR(100) | UNIQUE, NOT NULL, IDX  |
| hashed_password | VARCHAR(255) | NOT NULL               |
| created_at      | TIMESTAMP    | DEFAULT now()          |
| updated_at      | TIMESTAMP    | DEFAULT now()          |

### campaigns
| Column           | Type         | Constraints            |
|------------------|--------------|------------------------|
| id               | UUID         | PK                     |
| user_id          | UUID         | FK → users.id, IDX     |
| name             | VARCHAR(200) | NOT NULL               |
| subject          | VARCHAR(500) | NOT NULL               |
| body_template    | TEXT         | NOT NULL               |
| status           | VARCHAR(20)  | DEFAULT 'draft', IDX   |
| total_recipients | INTEGER      | DEFAULT 0              |
| created_at       | TIMESTAMP    | DEFAULT now()          |
| updated_at       | TIMESTAMP    | DEFAULT now()          |

### email_logs
| Column          | Type         | Constraints            |
|-----------------|--------------|------------------------|
| id              | UUID         | PK                     |
| campaign_id     | UUID         | FK → campaigns.id, IDX |
| recipient_email | VARCHAR(255) | NOT NULL, IDX          |
| status          | VARCHAR(20)  | DEFAULT 'pending', IDX |
| sent_at         | TIMESTAMP    | NULLABLE               |
| created_at      | TIMESTAMP    | DEFAULT now()          |

### tracking_events
| Column       | Type         | Constraints              |
|--------------|--------------|--------------------------|
| id           | UUID         | PK                       |
| email_log_id | UUID         | FK → email_logs.id, IDX  |
| event_type   | VARCHAR(20)  | NOT NULL, IDX            |
| metadata     | TEXT         | NULLABLE (JSON)          |
| ip_address   | VARCHAR(45)  | NULLABLE                 |
| user_agent   | VARCHAR(500) | NULLABLE                 |
| created_at   | TIMESTAMP    | DEFAULT now()            |

---

## 🧪 API Endpoints

### Authentication
| Method | Endpoint        | Description          |
|--------|-----------------|----------------------|
| POST   | /api/auth/signup | Register new user   |
| POST   | /api/auth/login  | Login & get JWT     |
| GET    | /api/auth/me     | Get current user    |

### Campaigns
| Method | Endpoint                                | Description                  |
|--------|-----------------------------------------|------------------------------|
| POST   | /api/campaigns/                         | Create campaign              |
| GET    | /api/campaigns/                         | List user campaigns          |
| GET    | /api/campaigns/{id}                     | Get campaign details         |
| GET    | /api/campaigns/{id}/emails              | List campaign emails         |
| POST   | /api/campaigns/{id}/upload              | Upload CSV recipients        |
| POST   | /api/campaigns/{id}/send                | Simulate sending emails      |
| POST   | /api/campaigns/{id}/simulate-tracking   | Simulate tracking events     |

### Tracking
| Method | Endpoint                        | Description              |
|--------|---------------------------------|--------------------------|
| POST   | /api/tracking/open              | Record email open        |
| POST   | /api/tracking/click             | Record link click        |
| GET    | /api/tracking/events/{id}       | Get tracking events      |

### Analytics
| Method | Endpoint                 | Description              |
|--------|--------------------------|--------------------------|
| GET    | /api/analytics/dashboard | Dashboard statistics     |
| GET    | /api/analytics/daily     | Daily analytics          |
| GET    | /api/analytics/weekly    | Weekly analytics         |
| GET    | /api/analytics/campaigns | Campaign-wise analytics  |

---

## ✅ Final Checklist

- [x] User authentication (signup, login, JWT)
- [x] Password hashing with bcrypt
- [x] Protected routes (frontend + backend)
- [x] Dashboard with 4 stat cards
- [x] Interactive charts (Recharts)
- [x] Campaign CRUD operations
- [x] CSV upload for email lists
- [x] Email send simulation
- [x] Tracking pixel simulation (opens)
- [x] Link click tracking
- [x] Daily analytics with SQL aggregation
- [x] Weekly analytics with date_trunc
- [x] Campaign-wise analytics
- [x] ETL pipeline (Extract → Transform → Load)
- [x] Normalized database (users, campaigns, email_logs, tracking_events)
- [x] Proper indexing for performance
- [x] Foreign keys with CASCADE deletes
- [x] Error handling throughout
- [x] Responsive UI with Tailwind CSS
- [x] Clean, modular code structure

---

## 📝 Tech Stack

| Layer            | Technology                          |
|------------------|-------------------------------------|
| Frontend         | React 18, Vite 5, Tailwind CSS 3   |
| HTTP Client      | Axios                               |
| Routing          | React Router DOM v6                 |
| Charts           | Recharts                            |
| Backend          | Python FastAPI                      |
| Database         | PostgreSQL                          |
| ORM              | SQLAlchemy 2.0                      |
| Auth             | JWT (python-jose) + bcrypt          |
| Data Engineering | Pandas, custom ETL pipeline         |

---

Built with ❤️ for email marketing analytics.
