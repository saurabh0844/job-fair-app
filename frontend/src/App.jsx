import { useEffect, useState } from "react";

async function api(url, options) {
  const res = await fetch(url, options);
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const d = data?.detail;
    throw new Error(
      Array.isArray(d) ? `Check this field: ${d[0].loc.at(-1)}` : d || "Server is not reachable."
    );
  }
  return data;
}

const fields = [
  ["name", "Full name", "text"],
  ["email", "Email", "email"],
  ["phone", "Mobile number (10 digits)", "tel"],
  ["qualification", "Qualification", "text"],
];

function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [job, setJob] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", qualification: "" });
  const [msg, setMsg] = useState("");

  useEffect(() => {
    api("/api/jobs").then(setJobs).catch((e) => setMsg(e.message));
  }, []);

  async function submit(e) {
    e.preventDefault();
    try {
      await api("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, job_id: job.id }),
      });
      setMsg(`Application saved. Visit stall ${job.stall_no}.`);
      setJob(null);
    } catch (err) {
      setMsg(err.message);
    }
  }

  return (
    <>
      {msg && <p className="msg" role="status">{msg}</p>}
      {job && (
        <form onSubmit={submit}>
          <h2>Apply for {job.title} at {job.company}</h2>
          {fields.map(([key, label, type]) => (
            <label key={key}>
              {label}
              <input required type={type} value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
            </label>
          ))}
          <button>Apply</button>
          <button type="button" className="plain" onClick={() => setJob(null)}>Cancel</button>
        </form>
      )}
      <ul>
        {jobs.map((j) => (
          <li key={j.id}>
            <span className="stall" aria-label={`Stall ${j.stall_no}`}>{j.stall_no}</span>
            <div>
              <h3>{j.title}</h3>
              <p>{j.company}, {j.location}. Openings: {j.openings}</p>
            </div>
            <button onClick={() => { setJob(j); setMsg(""); window.scrollTo(0, 0); }}>Apply</button>
          </li>
        ))}
      </ul>
    </>
  );
}

function Admin() {
  const [key, setKey] = useState("");
  const [rows, setRows] = useState(null);
  const [msg, setMsg] = useState("");

  async function load(e) {
    e.preventDefault();
    try {
      setRows(await api("/api/applications", { headers: { "X-Admin-Key": key } }));
      setMsg("");
    } catch (err) {
      setRows(null);
      setMsg(err.message);
    }
  }

  return (
    <>
      <form onSubmit={load}>
        <label>
          Admin key
          <input type="password" required value={key} onChange={(e) => setKey(e.target.value)} />
        </label>
        <button>Show applications</button>
      </form>
      {msg && <p className="msg" role="alert">{msg}</p>}
      {rows?.length === 0 && <p>No applications yet.</p>}
      {rows?.length > 0 && (
        <div className="scroll">
          <table>
            <thead>
              <tr><th>Name</th><th>Email</th><th>Mobile</th><th>Qualification</th><th>Job</th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{r.name}</td><td>{r.email}</td><td>{r.phone}</td>
                  <td>{r.qualification}</td><td>{r.title}, {r.company}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export default function App() {
  const [admin, setAdmin] = useState(false);
  return (
    <main>
      <header>
        <h1>Job Fair</h1>
        <button className="plain" onClick={() => setAdmin(!admin)}>
          {admin ? "View jobs" : "Admin"}
        </button>
      </header>
      {admin ? <Admin /> : <Jobs />}
    </main>
  );
}
