CREATE TABLE IF NOT EXISTS companies (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  stall_no INT NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS jobs (
  id SERIAL PRIMARY KEY,
  company_id INT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  location TEXT NOT NULL,
  openings INT NOT NULL CHECK (openings > 0),
  UNIQUE (company_id, title)
);
CREATE TABLE IF NOT EXISTS candidates (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL,
  qualification TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS applications (
  id SERIAL PRIMARY KEY,
  candidate_id INT NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
  job_id INT NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (candidate_id, job_id)
);

-- Sample data
INSERT INTO companies (name, stall_no) VALUES
  ('Sahyadri Software', 1), ('Deccan Motors', 2), ('Mula Finance', 3)
ON CONFLICT DO NOTHING;
INSERT INTO jobs (company_id, title, location, openings)
SELECT c.id, v.title, v.location, v.openings
FROM (VALUES
  ('Sahyadri Software', 'Python Developer', 'Pune', 4),
  ('Sahyadri Software', 'React Developer', 'Pune', 3),
  ('Deccan Motors', 'Mechanical Trainee', 'Chakan', 10),
  ('Mula Finance', 'Accounts Executive', 'Mumbai', 2)
) AS v(company, title, location, openings)
JOIN companies c ON c.name = v.company
ON CONFLICT DO NOTHING;
