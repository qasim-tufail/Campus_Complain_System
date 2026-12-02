"use client";
import { useState, useEffect, useCallback } from "react";
const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const empty = { title: "", location: "", description: "", category: "" };
const statuses = ["Pending", "In Progress", "Resolved"];
export default function Home() {
  const [token, T] = useState(""),
    [user, U] = useState(null),
    [ready, R] = useState(false),
    [tab, B] = useState("Overview"),
    [rows, S] = useState([]),
    [cats, C] = useState([]),
    [users, V] = useState([]),
    [dash, D] = useState(null),
    [search, Q] = useState(""),
    [status, F] = useState(""),
    [category, G] = useState(""),
    [selected, J] = useState(null),
    [form, H] = useState(empty),
    [editing, E] = useState(null),
    [notice, N] = useState(""),
    [error, X] = useState(""),
    [busy, Y] = useState(false),
    [staff, A] = useState(""),
    [note, K] = useState(""),
    [login, L] = useState({ email: "", password: "" }),
    [newUser, W] = useState({
      name: "",
      email: "",
      role: "student",
      roll: "",
      password: "",
    }),
    [newCat, Z] = useState("");
  const api = useCallback(
    async (path, method = "GET", body) => {
      const r = await fetch(BASE + path, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: "Bearer " + token } : {}),
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      const data = await r.json();
      if (!r.ok) throw Error(data.message || "Request failed");
      return data;
    },
    [token],
  );
  useEffect(() => {
    T(sessionStorage.getItem("campusToken") || "");
    R(true);
  }, []);
  useEffect(() => {
    if (token)
      api("/me")
        .then(U)
        .catch((e) => {
          X(e.message);
          T("");
          sessionStorage.removeItem("campusToken");
        });
  }, [token, api]);
  const refresh = useCallback(async () => {
    if (!user) return;
    const p = new URLSearchParams();
    if (search) p.set("search", search);
    if (status) p.set("status", status);
    if (category) p.set("category", category);
    const [r, c, d, v] = await Promise.all([
      api("/complaints?" + p),
      api("/categories"),
      api("/dashboard?" + (category ? "category=" + category : "")),
      user.role === "admin" ? api("/users") : Promise.resolve([]),
    ]);
    S(r);
    C(c);
    D(d);
    V(v);
  }, [api, user, search, status, category]);
  useEffect(() => {
    refresh().catch((e) => X(e.message));
  }, [refresh]);
  async function run(fn, message) {
    Y(true);
    X("");
    N("");
    try {
      await fn();
      N(message || "Saved successfully.");
      await refresh();
    } catch (e) {
      X(e.message);
    } finally {
      Y(false);
    }
  }
  async function signIn(e) {
    e.preventDefault();
    Y(true);
    X("");
    try {
      const d = await api("/login", "POST", login);
      sessionStorage.setItem("campusToken", d.token);
      T(d.token);
      U(d.user);
      B("Overview");
    } catch (e) {
      X(e.message);
    } finally {
      Y(false);
    }
  }
  function logout() {
    sessionStorage.removeItem("campusToken");
    T("");
    U(null);
    J(null);
    S([]);
    D(null);
    X("");
    N("");
    Q("");
    F("");
    G("");
  }
  async function open(id) {
    X("");
    try {
      J(await api("/complaints/" + id));
      A("");
      K("");
    } catch (e) {
      X(e.message);
    }
  }
  function action(path, body) {
    run(async () => {
      await api("/complaints/" + selected._id + "/" + path, "POST", body);
      J(await api("/complaints/" + selected._id));
      A("");
      K("");
    });
  }
  const admin = user?.role === "admin",
    student = user?.role === "student";
  if (!ready) return <main className="loading">Loading CampusCare…</main>;
  if (!user)
    return (
      <main className="login">
        <section className="loginArt">
          <div className="brand">
            <span className="logo">C</span> CampusCare
          </div>
          <div>
            <p className="eyebrow">AIR UNIVERSITY · KHARIAN CAMPUS</p>
            <h1>A better campus starts with being heard.</h1>
            <p>
              Report facility issues, coordinate repairs and track every request
              from submission to resolution.
            </p>
          </div>
        </section>
        <section className="loginForm">
          <div>
            <p className="eyebrow">CAMPUS SERVICES</p>
            <h2>Welcome back</h2>
            <p className="muted">Sign in to your campus workspace.</p>
            <form onSubmit={signIn}>
              <label>
                Email
                <input
                  type="email"
                  required
                  value={login.email}
                  onChange={(e) => L({ ...login, email: e.target.value })}
                  placeholder="you@campus.test"
                />
              </label>
              <label>
                Password
                <input
                  type="password"
                  required
                  value={login.password}
                  onChange={(e) => L({ ...login, password: e.target.value })}
                />
              </label>
              {error && (
                <p className="error" role="alert">
                  {error}
                </p>
              )}
              <button disabled={busy}>
                {busy ? "Signing in…" : "Sign in →"}
              </button>
            </form>
          </div>
        </section>
      </main>
    );
  const nav = [
    "Overview",
    "Complaints",
    ...(student ? ["New complaint"] : []),
    ...(admin ? ["Users", "Categories"] : []),
  ];
  return (
    <div className="shell">
      <aside>
        <div className="brand">
          <span className="logo">C</span> CampusCare
        </div>
        <p className="sideLabel">WORKSPACE</p>
        <nav>
          {nav.map((n, i) => (
            <button
              key={n}
              className={tab === n ? "active" : ""}
              onClick={() => {
                B(n);
                J(null);
                if (n === "New complaint") {
                  H(empty);
                  E(null);
                }
              }}
            >
              <span>{["▦", "▤", "＋", "♙", "◇"][i]}</span>
              {n}
            </button>
          ))}
        </nav>
        <div className="sideBottom">
          <p>
            Air University
            <br />
            <small>Kharian Campus</small>
          </p>
          <button onClick={logout}>Sign out ↗</button>
        </div>
      </aside>
      <main className="workspace">
        <header>
          <div>
            <p className="eyebrow">CAMPUS MAINTENANCE / {tab.toUpperCase()}</p>
            <h1>{tab}</h1>
          </div>
          <div className="profile">
            <span className="avatar">{user.name[0]}</span>
            <div>
              <strong>{user.name}</strong>
              <small>{user.role}</small>
            </div>
          </div>
        </header>
        {error && (
          <div className="error" role="alert">
            {error}
            <button onClick={() => X("")}>×</button>
          </div>
        )}
        {notice && (
          <div className="success" role="status">
            {notice}
            <button onClick={() => N("")}>×</button>
          </div>
        )}
        {tab === "Overview" && (
          <>
            <section className="hero">
              <div>
                <p className="eyebrow">YOUR CAMPUS WORKSPACE</p>
                <h2>Welcome, {user.name}.</h2>
                <p>
                  Keep campus facilities running smoothly, one request at a
                  time.
                </p>
              </div>
              <button
                onClick={() => B(student ? "New complaint" : "Complaints")}
              >
                {student ? "Report an issue" : "View complaints"} →
              </button>
            </section>
            <div className="sectionHead">
              <h2>Complaint overview</h2>
              <select
                aria-label="Report category"
                value={category}
                onChange={(e) => G(e.target.value)}
              >
                <option value="">All categories</option>
                {cats.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="stats">
              {["total", ...statuses].map((s, i) => (
                <article key={s}>
                  <span className={"statIcon color" + i}>
                    {["▦", "◷", "↻", "✓"][i]}
                  </span>
                  <p>{s === "total" ? "Total complaints" : s}</p>
                  <strong>{dash?.counts[s] ?? "—"}</strong>
                </article>
              ))}
            </div>
            <div className="panel">
              <h2>Status distribution</h2>
              {statuses.map((s, i) => (
                <div className="barRow" key={s}>
                  <span>{s}</span>
                  <div className="track">
                    <div
                      className={"bar color" + (i + 1)}
                      style={{
                        width:
                          (dash?.counts.total
                            ? (100 * dash.counts[s]) / dash.counts.total
                            : 0) + "%",
                      }}
                    />
                  </div>
                  <strong>{dash?.counts[s] ?? 0}</strong>
                </div>
              ))}
            </div>
            {admin && (
              <div className="panel">
                <h2>Maintenance workload</h2>
                <p className="muted">
                  Active assignments · maximum 3 per staff member
                </p>
                {dash?.workload.map((w) => (
                  <div className="barRow" key={w.name}>
                    <span>{w.name}</span>
                    <div className="track">
                      <div
                        className="bar color2"
                        style={{ width: (w.active / 3) * 100 + "%" }}
                      />
                    </div>
                    <strong>{w.active}/3</strong>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
        {tab === "Complaints" && (
          <section className="panel">
            <div className="sectionHead">
              <div>
                <h2>
                  {student
                    ? "My complaints"
                    : admin
                      ? "All complaints"
                      : "Assigned work"}
                </h2>
                <p className="muted">View, search and manage requests.</p>
              </div>
              {student && (
                <button
                  onClick={() => {
                    H(empty);
                    E(null);
                    B("New complaint");
                  }}
                >
                  + New complaint
                </button>
              )}
            </div>
            <div className="filters">
              <input
                aria-label="Search complaints"
                placeholder="Search ID, title or location…"
                value={search}
                onChange={(e) => Q(e.target.value)}
              />
              <select
                aria-label="Status"
                value={status}
                onChange={(e) => F(e.target.value)}
              >
                <option value="">All statuses</option>
                {statuses.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <select
                aria-label="Category"
                value={category}
                onChange={(e) => G(e.target.value)}
              >
                <option value="">All categories</option>
                {cats.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="tableWrap">
              <table>
                <thead>
                  <tr>
                    <th>Request</th>
                    <th>Location</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Assigned to</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((c) => (
                    <tr key={c._id}>
                      <td>
                        <small>{c.code}</small>
                        <strong>{c.title}</strong>
                      </td>
                      <td>{c.location}</td>
                      <td>{c.category?.name}</td>
                      <td>
                        <span className={"pill " + c.status.replace(" ", "")}>
                          {c.awaitingVerification
                            ? "Awaiting verification"
                            : c.status}
                        </span>
                      </td>
                      <td>{c.staff?.name || "Unassigned"}</td>
                      <td>
                        <button
                          className="secondary"
                          onClick={() => open(c._id)}
                        >
                          View →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!rows.length && <p className="empty">No matching complaints.</p>}
            </div>
          </section>
        )}
        {tab === "New complaint" && student && (
          <section className="panel formPanel">
            <h2>{editing ? "Edit complaint" : "Report a facility issue"}</h2>
            <p className="muted">
              Provide enough detail for maintenance staff to locate the problem.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                run(async () => {
                  await api(
                    "/complaints" + (editing ? "/" + editing : ""),
                    editing ? "PUT" : "POST",
                    form,
                  );
                  H(empty);
                  E(null);
                  B("Complaints");
                });
              }}
            >
              {["title", "location"].map((k) => (
                <label key={k}>
                  {k === "title" ? "Issue title" : "Location"}
                  <input
                    required
                    value={form[k]}
                    onChange={(e) => H({ ...form, [k]: e.target.value })}
                  />
                </label>
              ))}
              <label>
                Category
                <select
                  required
                  value={form.category}
                  onChange={(e) => H({ ...form, category: e.target.value })}
                >
                  <option value="">Select category</option>
                  {cats.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Description
                <textarea
                  required
                  rows="5"
                  value={form.description}
                  onChange={(e) => H({ ...form, description: e.target.value })}
                />
              </label>
              <button disabled={busy}>
                {editing ? "Save changes" : "Submit complaint"}
              </button>
            </form>
          </section>
        )}
        {tab === "Users" && admin && (
          <>
            <section className="panel">
              <h2>Create user</h2>
              <form
                className="userForm"
                onSubmit={(e) => {
                  e.preventDefault();
                  run(async () => {
                    await api("/users", "POST", newUser);
                    W({
                      name: "",
                      email: "",
                      role: "student",
                      roll: "",
                      password: "",
                    });
                  });
                }}
              >
                {["name", "email", "password"].map((k) => (
                  <label key={k}>
                    {k}
                    <input
                      required
                      type={
                        k === "password"
                          ? "password"
                          : k === "email"
                            ? "email"
                            : "text"
                      }
                      value={newUser[k]}
                      onChange={(e) => W({ ...newUser, [k]: e.target.value })}
                    />
                  </label>
                ))}
                <label>
                  Role
                  <select
                    value={newUser.role}
                    onChange={(e) => W({ ...newUser, role: e.target.value })}
                  >
                    {["student", "staff", "admin"].map((r) => (
                      <option key={r}>{r}</option>
                    ))}
                  </select>
                </label>
                {newUser.role === "student" && (
                  <label>
                    Roll number
                    <input
                      required
                      value={newUser.roll}
                      onChange={(e) => W({ ...newUser, roll: e.target.value })}
                    />
                  </label>
                )}
                <button disabled={busy}>Create account</button>
              </form>
            </section>
            <section className="panel">
              <h2>Campus users</h2>
              <div className="tableWrap">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Roll</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u._id}>
                        <td>{u.name}</td>
                        <td>{u.email}</td>
                        <td>{u.role}</td>
                        <td>{u.roll || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
        {tab === "Categories" && admin && (
          <section className="panel">
            <h2>Complaint categories</h2>
            <form
              className="actions"
              onSubmit={(e) => {
                e.preventDefault();
                run(async () => {
                  await api("/categories", "POST", { name: newCat });
                  Z("");
                });
              }}
            >
              <input
                aria-label="New category"
                required
                placeholder="New category name"
                value={newCat}
                onChange={(e) => Z(e.target.value)}
              />
              <button disabled={busy}>Add category</button>
            </form>
            <div className="categoryGrid">
              {cats.map((c) => (
                <article key={c._id}>
                  ◇ <strong>{c.name}</strong>
                </article>
              ))}
            </div>
          </section>
        )}
        {selected && (
          <div className="overlay">
            <section
              className="drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Complaint details"
            >
              <div className="sectionHead">
                <p className="eyebrow">{selected.code}</p>
                <button className="secondary" onClick={() => J(null)}>
                  Close ×
                </button>
              </div>
              <h2>{selected.title}</h2>
              <span className={"pill " + selected.status.replace(" ", "")}>
                {selected.status}
              </span>
              <p className="muted">
                {selected.location} · {selected.category?.name} ·{" "}
                {new Date(selected.createdAt).toLocaleDateString()}
              </p>
              <p>{selected.description}</p>
              <p>
                <strong>Reported by:</strong> {selected.student?.name}
                <br />
                <strong>Assigned to:</strong>{" "}
                {selected.staff?.name || "Unassigned"}
              </p>
              {error && <p className="error">{error}</p>}
              {notice && <p className="success">{notice}</p>}
              {student && selected.status === "Pending" && !selected.staff && (
                <button
                  onClick={() => {
                    H({
                      title: selected.title,
                      location: selected.location,
                      description: selected.description,
                      category: selected.category._id,
                    });
                    E(selected._id);
                    J(null);
                    B("New complaint");
                  }}
                >
                  Edit complaint
                </button>
              )}
              {admin &&
                selected.status !== "Resolved" &&
                !selected.awaitingVerification && (
                  <div className="actionPanel">
                    <h3>
                      {selected.staff
                        ? "Reassign maintenance staff"
                        : "Assign maintenance staff"}
                    </h3>
                    <select
                      aria-label="Maintenance staff"
                      value={staff}
                      onChange={(e) => A(e.target.value)}
                    >
                      <option value="">Choose staff</option>
                      {users
                        .filter((u) => u.role === "staff")
                        .map((u) => (
                          <option key={u._id} value={u._id}>
                            {u.name}
                          </option>
                        ))}
                    </select>
                    <button
                      disabled={busy || !staff}
                      onClick={() =>
                        action("assign", { staff, reassign: !!selected.staff })
                      }
                    >
                      {selected.staff ? "Confirm reassignment" : "Assign staff"}
                    </button>
                  </div>
                )}
              {user.role === "staff" && selected.status === "Pending" && (
                <button disabled={busy} onClick={() => action("start", {})}>
                  Start work
                </button>
              )}
              {user.role === "staff" &&
                selected.status === "In Progress" &&
                !selected.awaitingVerification && (
                  <div className="actionPanel">
                    <label>
                      Repair note
                      <textarea
                        value={note}
                        onChange={(e) => K(e.target.value)}
                      />
                    </label>
                    <button
                      disabled={busy}
                      onClick={() => action("complete", { note })}
                    >
                      Mark work completed
                    </button>
                  </div>
                )}
              {selected.completionNote && (
                <div className="actionPanel">
                  <strong>Repair note</strong>
                  <p>{selected.completionNote}</p>
                  {selected.awaitingVerification && (
                    <p>Awaiting administrator verification</p>
                  )}
                  {admin && selected.awaitingVerification && (
                    <button
                      disabled={busy}
                      onClick={() => action("verify", {})}
                    >
                      Verify and resolve
                    </button>
                  )}
                </div>
              )}
              <h3>Activity history</h3>
              <div className="timeline">
                {selected.history.map((h, i) => (
                  <article key={i}>
                    <strong>{h.action}</strong>
                    <small>
                      {h.actor} · {new Date(h.at).toLocaleString()}
                    </small>
                    {h.note && <p>{h.note}</p>}
                  </article>
                ))}
              </div>
            </section>
          </div>
        )}
        <footer>CampusCare · Air University Kharian</footer>
      </main>
    </div>
  );
}
