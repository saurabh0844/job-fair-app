import os
import secrets

import psycopg
from dotenv import load_dotenv
from fastapi import FastAPI, Header, HTTPException
from psycopg.rows import dict_row
from pydantic import BaseModel, EmailStr, Field

load_dotenv()
DATABASE_URL = os.environ["DATABASE_URL"]
ADMIN_KEY = os.environ["ADMIN_KEY"]
app = FastAPI(title="Job Fair API")


def db():
    return psycopg.connect(DATABASE_URL, row_factory=dict_row)


class Application(BaseModel):
    job_id: int
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    phone: str = Field(pattern=r"^[6-9]\d{9}$")
    qualification: str = Field(min_length=2, max_length=100)


@app.get("/api/jobs")
def list_jobs():
    with db() as conn:
        return conn.execute(
            """SELECT j.id, j.title, j.location, j.openings,
                      c.name AS company, c.stall_no
               FROM jobs j JOIN companies c ON c.id = j.company_id
               ORDER BY c.stall_no, j.title"""
        ).fetchall()


@app.post("/api/applications", status_code=201)
def apply(a: Application):
    try:
        with db() as conn:
            candidate = conn.execute(
                """INSERT INTO candidates (name, email, phone, qualification)
                   VALUES (%s, %s, %s, %s)
                   ON CONFLICT (email) DO UPDATE SET email = EXCLUDED.email
                   RETURNING id""",
                (a.name, a.email.lower(), a.phone, a.qualification),
            ).fetchone()
            conn.execute(
                "INSERT INTO applications (candidate_id, job_id) VALUES (%s, %s)",
                (candidate["id"], a.job_id),
            )
    except psycopg.errors.UniqueViolation:
        raise HTTPException(409, "You have already applied for this job.")
    except psycopg.errors.ForeignKeyViolation:
        raise HTTPException(404, "This job is no longer listed.")
    return {"message": "Application saved"}


@app.get("/api/applications")
def list_applications(x_admin_key: str = Header("")):
    if not secrets.compare_digest(x_admin_key.encode(), ADMIN_KEY.encode()):
        raise HTTPException(401, "Wrong admin key")
    with db() as conn:
        return conn.execute(
            """SELECT a.id, p.name, p.email, p.phone, p.qualification,
                      j.title, c.name AS company
               FROM applications a
               JOIN candidates p ON p.id = a.candidate_id
               JOIN jobs j ON j.id = a.job_id
               JOIN companies c ON c.id = j.company_id
               ORDER BY a.applied_at DESC"""
        ).fetchall()
