# AI-Powered Appointment Scheduling Assistant

A Calendly-like web application for the Indian market. Built with React + TypeScript + Tailwind (frontend) and FastAPI + PostgreSQL (backend).

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.11+
- Docker & Docker Compose (for PostgreSQL)

### 1. Start the Database

```bash
docker-compose up -d
```

This starts PostgreSQL on port 5432.

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy and configure environment
cp .env.example .env
# Edit .env with your settings

# Run the server
uvicorn app.main:app --reload --port 8000
```

The API will be available at http://localhost:8000

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies (already done during project creation)
npm install

# Start dev server
npm run dev
```

The app will be available at http://localhost:5173

## 📁 Project Structure

```
indian-calendly/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI entry point
│   │   ├── config.py        # Settings
│   │   ├── database.py      # SQLAlchemy setup
│   │   ├── models/          # Database models
│   │   ├── schemas/         # Pydantic schemas
│   │   ├── routers/         # API routes
│   │   └── utils/           # Utilities
│   ├── requirements.txt
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   ├── hooks/           # Custom hooks
│   │   └── services/        # API services
│   ├── package.json
│   └── vite.config.ts
└── docker-compose.yml
```

## 🔗 Key Features

- **Public Booking Pages**: `/book/{username}`
- **User Authentication**: JWT-based login/register
- **Availability Management**: Set working hours per day
- **Double-Booking Prevention**: Database-level constraints
- **Calendar Sync**: Google & Outlook integration (planned)
- **WhatsApp Reminders**: Twilio integration (planned)
- **UPI Payments**: Razorpay integration (planned)

## 📝 API Documentation

Once the backend is running, visit:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## 🛠️ Development

### Running Tests

```bash
# Backend tests
cd backend
pytest

# Frontend tests
cd frontend
npm run test
```

### Building for Production

```bash
# Frontend build
cd frontend
npm run build

# Backend - use Docker or deploy to Cloud Run
```

## 📄 License

MIT
