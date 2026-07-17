# Zanzibar Tourism Advertisement System - Setup Guide

## Prerequisites

- Python 3.10+
- Node.js 18+
- pip (Python package manager)
- npm (Node.js package manager)

## Project Structure

```
zanzadvertisement/
├── backend/                    # Django REST API
│   ├── zanzibar_system/       # Django project settings
│   ├── core/                  # Main app (models will be added in Phase 2)
│   ├── requirements.txt       # Python dependencies
│   └── manage.py              # Django management script
└── frontend/                  # React + Vite application
    ├── src/
    │   ├── api/               # API client (axiosClient.js)
    │   ├── components/        # Reusable components
    │   ├── context/           # React context providers
    │   └── pages/             # Page components
    ├── package.json           # Node.js dependencies
    └── vite.config.js         # Vite configuration
```

## Running the Backend (Django)

### Terminal 1 - Backend Server

```bash
# Navigate to backend directory
cd backend

# Create virtual environment (optional but recommended)
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Start the development server
python manage.py runserver
```

The backend will be available at: **http://localhost:8000**

## Running the Frontend (React + Vite)

### Terminal 2 - Frontend Server

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will be available at: **http://localhost:5173**

## Quick Start Commands

### Backend (Terminal 1)
```bash
cd backend && python manage.py runserver
```

### Frontend (Terminal 2)
```bash
cd frontend && npm run dev
```

## API Endpoints

The backend API will be available at:
- Base URL: `http://localhost:8000/api/`
- Admin Panel: `http://localhost:8000/admin/`

## Technology Stack

### Backend
- Django 5.x
- Django REST Framework
- django-cors-headers (CORS support)
- djangorestframework-simplejwt (JWT authentication)
- Pillow (image processing)
- SQLite (database)

### Frontend
- React 19.x
- Vite 6.x
- Tailwind CSS 4.x
- React Router DOM
- Axios (HTTP client)

## Development Notes

1. **CORS Configuration**: The backend is configured to allow requests from `http://localhost:5173`
2. **JWT Authentication**: Configured with 60-minute access tokens and 7-day refresh tokens
3. **Database**: Using SQLite (default) for simplicity
4. **API Base URL**: Frontend is configured to connect to `http://localhost:8000/api`

## Troubleshooting

### Backend Issues
- If you get database errors, run: `python manage.py migrate`
- Check that all dependencies are installed: `pip install -r requirements.txt`

### Frontend Issues
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Check Node.js version: `node --version` (should be 18+)

### CORS Issues
- Ensure the backend is running on port 8000
- Check that `http://localhost:5173` is in `CORS_ALLOWED_ORIGINS` in `backend/zanzibar_system/settings.py`
