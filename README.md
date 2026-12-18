# Job Fair (React + Python FastAPI + PostgreSQL)

## 1. Database
1. PostgreSQL ani pgAdmin install kara.
2. pgAdmin madhe: Servers > Databases > right click > Create > Database > `jobfair`.
3. `jobfair` var right click > Query Tool > `backend/schema.sql` open karun Execute (F5).

## 2. Backend
    cd backend
    python -m venv venv
    venv\Scripts\activate        (Mac/Linux: source venv/bin/activate)
    pip install -r requirements.txt
    copy .env.example .env       (Mac/Linux: cp .env.example .env)
`.env` madhe PostgreSQL password ani ADMIN_KEY badla, mag:

    uvicorn main:app --reload

Password madhe @ # : / asel tar URL-encode kara (udaharan: @ = %40).

## 3. Frontend (navin terminal, Node.js LTS lagel)
    cd frontend
    npm install
    npm run dev

Browser madhe http://localhost:5173 ughda.
