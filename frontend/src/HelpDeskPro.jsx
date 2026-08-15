import { useState, useEffect, createContext, useContext } from "react";
import {
  HelpCircle, Mail, Lock, LayoutDashboard, Ticket, Users, LogOut,
  Plus, Search, Bell, CheckCircle, Eye, MessageSquare,
  Send, ArrowLeft, Shield, UserPlus, Trash2,
  ChevronRight, Activity, AlertTriangle, AlertCircle
} from "lucide-react";

// ─── CONFIG ───────────────────────────────────────────────────────────────────
const API = "http://localhost:3000/api";

// ─── API HELPER ───────────────────────────────────────────────────────────────
async function apiFetch(path, options = {}) {
  const token = localStorage.getItem("hd_token");
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Error en la solicitud");
  return data;
}

// ─── SHARED COMPONENTS ────────────────────────────────────────────────────────
const priorityConfig = {
  critical: { label: "Crítico", color: "#EF4444", bg: "rgba(239,68,68,0.12)",  icon: <AlertCircle size={12} /> },
  high:     { label: "Alto",    color: "#F97316", bg: "rgba(249,115,22,0.12)", icon: <AlertTriangle size={12} /> },
  medium:   { label: "Medio",   color: "#EAB308", bg: "rgba(234,179,8,0.12)",  icon: <Activity size={12} /> },
  low:      { label: "Bajo",    color: "#22C55E", bg: "rgba(34,197,94,0.12)",  icon: <CheckCircle size={12} /> },
};

const statusConfig = {
  open:        { label: "Abierto",     color: "#3B82F6", bg: "rgba(59,130,246,0.12)"  },
  in_progress: { label: "En Progreso", color: "#A855F7", bg: "rgba(168,85,247,0.12)"  },
  resolved:    { label: "Resuelto",    color: "#22C55E", bg: "rgba(34,197,94,0.12)"   },
  closed:      { label: "Cerrado",     color: "#6B7280", bg: "rgba(107,114,128,0.12)" },
};

function PriorityBadge({ priority }) {
  const cfg = priorityConfig[priority] || priorityConfig.low;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, fontWeight: 600, padding: "3px 8px", borderRadius: 6, background: cfg.bg, color: cfg.color, letterSpacing: "0.03em", textTransform: "uppercase" }}>
      {cfg.icon} {cfg.label}
    </span>
  );
}

function StatusBadge({ status }) {
  const cfg = statusConfig[status] || statusConfig.open;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", fontSize: 11, fontWeight: 600, padding: "3px 8px", borderRadius: 6, background: cfg.bg, color: cfg.color, letterSpacing: "0.03em", textTransform: "uppercase" }}>
      {cfg.label}
    </span>
  );
}

function Avatar({ initials, size = 32, color = "#2563EB" }) {
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: color + "22", border: `1.5px solid ${color}44`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.35, fontWeight: 700, color, flexShrink: 0 }}>
      {initials}
    </div>
  );
}

function Spinner() {
  return (
    <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", background: "#0F172A" }}>
      <div style={{ width: 36, height: 36, border: "3px solid #334155", borderTop: "3px solid #2563EB", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function ErrorMsg({ msg }) {
  return (
    <div style={{ background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 8, padding: "10px 14px", color: "#FCA5A5", fontSize: 13, margin: "8px 0" }}>{msg}</div>
  );
}

const avatarColors = ["#2563EB", "#A855F7", "#22C55E", "#F97316", "#EF4444", "#06B6D4"];

// ─── LOGIN ────────────────────────────────────────────────────────────────────
function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem("hd_token", data.token);
      localStorage.setItem("hd_user", JSON.stringify(data.user));
      onLogin(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0F172A", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        <div style={{ background: "#1E293B", borderRadius: 20, border: "1px solid #334155", padding: "40px 36px", boxShadow: "0 32px 80px rgba(0,0,0,0.5)" }}>
          <div style={{ textAlign: "center", marginBottom: 36 }}>
            <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 64, height: 64, background: "linear-gradient(135deg,#2563EB,#1D4ED8)", borderRadius: 16, marginBottom: 16, boxShadow: "0 8px 24px rgba(37,99,235,0.4)" }}>
              <HelpCircle size={32} color="white" />
            </div>
            <h1 style={{ color: "#F8FAFC", fontSize: 26, fontWeight: 700, margin: "0 0 6px" }}>Help Desk Pro</h1>
            <p style={{ color: "#94A3B8", fontSize: 14, margin: 0 }}>Sistema de Gestión de Tickets</p>
          </div>
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div>
              <label style={{ color: "#CBD5E1", fontSize: 13, fontWeight: 500, display: "block", marginBottom: 8 }}>Correo Electrónico</label>
              <div style={{ position: "relative" }}>
                <Mail size={16} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#64748B" }} />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="usuario@empresa.com" required style={{ width: "100%", background: "#0F172A", border: "1px solid #334155", borderRadius: 10, padding: "11px 14px 11px 38px", color: "#F8FAFC", fontSize: 14, outline: "none", boxSizing: "border-box" }} />
              </div>
            </div>
            <div>
              <label style={{ color: "#CBD5E1", fontSize: 13, fontWeight: 500, display: "block", marginBottom: 8 }}>Contraseña</label>
              <div style={{ position: "relative" }}>
                <Lock size={16} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#64748B" }} />
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required style={{ width: "100%", background: "#0F172A", border: "1px solid #334155", borderRadius: 10, padding: "11px 14px 11px 38px", color: "#F8FAFC", fontSize: 14, outline: "none", boxSizing: "border-box" }} />
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <a href="#" style={{ color: "#60A5FA", fontSize: 13, textDecoration: "none" }}>¿Olvidaste tu contraseña?</a>
            </div>
            {error && <ErrorMsg msg={error} />}
            <button type="submit" disabled={loading} style={{ background: "linear-gradient(135deg,#2563EB,#1D4ED8)", color: "white", border: "none", borderRadius: 10, padding: "13px", fontSize: 15, fontWeight: 600, cursor: loading ? "not-allowed" : "pointer", boxShadow: "0 4px 16px rgba(37,99,235,0.35)" }}>
              {loading ? "Verificando..." : "Iniciar Sesión"}
            </button>
          </form>
          <p style={{ textAlign: "center", color: "#334155", fontSize: 12, marginTop: 20, marginBottom: 0 }}>© 2026 Help Desk Pro. Todos los derechos reservados.</p>
        </div>
      </div>
    </div>
  );
}

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
function Sidebar({ page, setPage, user, onLogout }) {
  const navItems = [
    { id: "dashboard", label: "Dashboard",  icon: <LayoutDashboard size={18} /> },
    { id: "tickets",   label: "Tickets",    icon: <Ticket size={18} /> },
    ...(user.role === "admin" ? [{ id: "users", label: "Usuarios", icon: <Users size={18} /> }] : []),
  ];

  return (
    <div style={{ width: 240, minHeight: "100vh", background: "#1E293B", borderRight: "1px solid #334155", display: "flex", flexDirection: "column", flexShrink: 0 }}>
      <div style={{ padding: "24px 20px 20px", borderBottom: "1px solid #334155" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, background: "linear-gradient(135deg,#2563EB,#1D4ED8)", borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <HelpCircle size={20} color="white" />
          </div>
          <div>
            <div style={{ color: "#F8FAFC", fontWeight: 700, fontSize: 15 }}>Help Desk</div>
            <div style={{ color: "#60A5FA", fontSize: 11, fontWeight: 600, letterSpacing: "0.05em" }}>PRO</div>
          </div>
        </div>
      </div>
      <nav style={{ flex: 1, padding: "16px 12px" }}>
        {navItems.map(item => (
          <button key={item.id} onClick={() => setPage(item.id)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 9, border: "none", cursor: "pointer", background: page === item.id ? "rgba(37,99,235,0.15)" : "transparent", color: page === item.id ? "#60A5FA" : "#94A3B8", fontWeight: page === item.id ? 600 : 400, fontSize: 14, marginBottom: 2, borderLeft: page === item.id ? "2px solid #2563EB" : "2px solid transparent" }}>
            {item.icon} {item.label}
          </button>
        ))}
      </nav>
      <div style={{ padding: "16px 12px", borderTop: "1px solid #334155" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", background: "#0F172A", borderRadius: 10, marginBottom: 8 }}>
          <Avatar initials={user.avatar} size={34} color={avatarColors[user.id % avatarColors.length]} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ color: "#F1F5F9", fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user.name}</div>
            <div style={{ color: "#64748B", fontSize: 11, display: "flex", alignItems: "center", gap: 4 }}>
              {user.role === "admin" && <Shield size={10} color="#A855F7" />}
              <span style={{ color: user.role === "admin" ? "#C084FC" : "#64748B", textTransform: "capitalize" }}>{user.role}</span>
            </div>
          </div>
        </div>
        <button onClick={onLogout} style={{ width: "100%", display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", borderRadius: 8, border: "none", cursor: "pointer", background: "transparent", color: "#64748B", fontSize: 13 }} onMouseEnter={e => { e.currentTarget.style.background = "rgba(239,68,68,0.1)"; e.currentTarget.style.color = "#FCA5A5"; }} onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#64748B"; }}>
          <LogOut size={16} /> Cerrar Sesión
        </button>
      </div>
    </div>
  );
}

// ─── TOP BAR ──────────────────────────────────────────────────────────────────
function TopBar({ title, user, onNew }) {
  return (
    <div style={{ height: 60, background: "#1E293B", borderBottom: "1px solid #334155", display: "flex", alignItems: "center", padding: "0 24px", gap: 16, flexShrink: 0 }}>
      <h1 style={{ flex: 1, color: "#F8FAFC", fontSize: 18, fontWeight: 700, margin: 0 }}>{title}</h1>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {onNew && (
          <button onClick={onNew} style={{ display: "flex", alignItems: "center", gap: 6, background: "#2563EB", color: "white", border: "none", borderRadius: 8, padding: "7px 14px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
            <Plus size={15} /> Nuevo Ticket
          </button>
        )}
        <Avatar initials={user.avatar} size={34} color={avatarColors[user.id % avatarColors.length]} />
      </div>
    </div>
  );
}

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
function Dashboard({ setPage, setSelectedTicket }) {
  const [stats, setStats] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const [s, t] = await Promise.all([
          apiFetch("/tickets/stats/summary"),
          apiFetch("/tickets"),
        ]);
        setStats(s);
        setTickets(t);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <Spinner />;

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: 24, background: "#0F172A", display: "flex", flexDirection: "column", gap: 24 }}>
      {error && <ErrorMsg msg={error} />}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16 }}>
        {[
          { label: "Total Tickets", value: stats?.total,      icon: <Ticket size={20} color="#2563EB" />,      color: "#2563EB" },
          { label: "Abiertos",      value: stats?.open,       icon: <AlertCircle size={20} color="#EF4444" />, color: "#EF4444" },
          { label: "En Progreso",   value: stats?.inProgress, icon: <Activity size={20} color="#A855F7" />,    color: "#A855F7" },
          { label: "Resueltos",     value: stats?.resolved,   icon: <CheckCircle size={20} color="#22C55E" />, color: "#22C55E" },
        ].map(card => (
          <div key={card.label} style={{ background: "#1E293B", border: "1px solid #334155", borderRadius: 14, padding: "20px 22px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <p style={{ color: "#64748B", fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", margin: "0 0 8px" }}>{card.label}</p>
                <p style={{ color: "#F8FAFC", fontSize: 30, fontWeight: 800, margin: 0 }}>{card.value ?? "—"}</p>
              </div>
              <div style={{ width: 44, height: 44, background: card.color + "1A", borderRadius: 11, display: "flex", alignItems: "center", justifyContent: "center" }}>{card.icon}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ background: "#1E293B", border: "1px solid #334155", borderRadius: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 22px", borderBottom: "1px solid #334155" }}>
          <h2 style={{ color: "#F8FAFC", fontSize: 15, fontWeight: 700, margin: 0 }}>Tickets Recientes</h2>
          <button onClick={() => setPage("tickets")} style={{ display: "flex", alignItems: "center", gap: 4, color: "#60A5FA", background: "transparent", border: "none", cursor: "pointer", fontSize: 13 }}>
            Ver todos <ChevronRight size={14} />
          </button>
        </div>
        {tickets.slice(0, 5).map((t, i, arr) => (
          <div key={t.id} onClick={() => { setSelectedTicket(t); setPage("ticket_detail"); }} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 22px", borderBottom: i < arr.length - 1 ? "1px solid #1E3A5F" : "none", cursor: "pointer" }} onMouseEnter={e => e.currentTarget.style.background = "rgba(37,99,235,0.05)"} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <span style={{ color: "#64748B", fontSize: 12, fontWeight: 600 }}>{t.id}</span>
                <PriorityBadge priority={t.priority} />
              </div>
              <p style={{ color: "#E2E8F0", fontSize: 14, margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t.title}</p>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, flexShrink: 0 }}>
              <StatusBadge status={t.status} />
              <span style={{ color: "#475569", fontSize: 12 }}>{t.created_at?.split("T")[0]}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── TICKETS LIST ─────────────────────────────────────────────────────────────
function TicketsList({ setPage, setSelectedTicket }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filterStatus !== "all")   params.append("status", filterStatus);
    if (filterPriority !== "all") params.append("priority", filterPriority);
    if (search)                   params.append("search", search);
    apiFetch(`/tickets?${params}`)
      .then(setTickets)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [search, filterStatus, filterPriority]);

  if (loading) return <Spinner />;

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: 24, background: "#0F172A", display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 200, position: "relative" }}>
          <Search size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#64748B" }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar tickets..." style={{ width: "100%", background: "#1E293B", border: "1px solid #334155", borderRadius: 9, padding: "9px 14px 9px 36px", color: "#F8FAFC", fontSize: 13, outline: "none", boxSizing: "border-box" }} />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={{ background: "#1E293B", border: "1px solid #334155", borderRadius: 9, padding: "9px 14px", color: "#94A3B8", fontSize: 13, outline: "none" }}>
          <option value="all">Todos los estados</option>
          <option value="open">Abiertos</option>
          <option value="in_progress">En Progreso</option>
          <option value="resolved">Resueltos</option>
          <option value="closed">Cerrados</option>
        </select>
        <select value={filterPriority} onChange={e => setFilterPriority(e.target.value)} style={{ background: "#1E293B", border: "1px solid #334155", borderRadius: 9, padding: "9px 14px", color: "#94A3B8", fontSize: 13, outline: "none" }}>
          <option value="all">Todas las prioridades</option>
          <option value="critical">Crítico</option>
          <option value="high">Alto</option>
          <option value="medium">Medio</option>
          <option value="low">Bajo</option>
        </select>
      </div>

      <div style={{ background: "#1E293B", border: "1px solid #334155", borderRadius: 14, overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateColumns: "80px 1fr 100px 110px 160px 100px 40px", padding: "11px 18px", borderBottom: "1px solid #334155", background: "#162032" }}>
          {["ID", "Título", "Prioridad", "Estado", "Asignado a", "Fecha", ""].map((h, i) => (
            <span key={i} style={{ color: "#475569", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em" }}>{h}</span>
          ))}
        </div>
        {tickets.length === 0 && <div style={{ padding: 40, textAlign: "center", color: "#475569" }}>No se encontraron tickets</div>}
        {tickets.map((t, i) => (
          <div key={t.id} onClick={() => { setSelectedTicket(t); setPage("ticket_detail"); }} style={{ display: "grid", gridTemplateColumns: "80px 1fr 100px 110px 160px 100px 40px", padding: "13px 18px", borderBottom: i < tickets.length - 1 ? "1px solid #1B2D45" : "none", alignItems: "center", cursor: "pointer" }} onMouseEnter={e => e.currentTarget.style.background = "rgba(37,99,235,0.05)"} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
            <span style={{ color: "#60A5FA", fontSize: 12, fontWeight: 600 }}>{t.id}</span>
            <span style={{ color: "#E2E8F0", fontSize: 13, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", paddingRight: 12 }}>{t.title}</span>
            <PriorityBadge priority={t.priority} />
            <StatusBadge status={t.status} />
            <span style={{ color: "#64748B", fontSize: 12 }}>{t.assignee_name || "—"}</span>
            <span style={{ color: "#475569", fontSize: 12 }}>{t.created_at?.split("T")[0]}</span>
            <Eye size={15} color="#475569" />
          </div>
        ))}
      </div>
      <p style={{ color: "#475569", fontSize: 12, margin: 0 }}>{tickets.length} ticket{tickets.length !== 1 ? "s" : ""} encontrado{tickets.length !== 1 ? "s" : ""}</p>
    </div>
  );
}

// ─── CREATE TICKET ────────────────────────────────────────────────────────────
function CreateTicket({ setPage }) {
  const [form, setForm] = useState({ title: "", category: "Software", priority: "medium", description: "" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await apiFetch("/tickets", { method: "POST", body: JSON.stringify(form) });
      setSuccess(true);
      setTimeout(() => setPage("tickets"), 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (success) return (
    <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", background: "#0F172A" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ width: 64, height: 64, background: "rgba(34,197,94,0.15)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
          <CheckCircle size={32} color="#22C55E" />
        </div>
        <h2 style={{ color: "#F8FAFC", margin: "0 0 8px" }}>Ticket creado exitosamente</h2>
        <p style={{ color: "#64748B" }}>Redirigiendo...</p>
      </div>
    </div>
  );

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: 24, background: "#0F172A" }}>
      <button onClick={() => setPage("tickets")} style={{ display: "flex", alignItems: "center", gap: 6, color: "#64748B", background: "transparent", border: "none", cursor: "pointer", fontSize: 13, marginBottom: 20 }}>
        <ArrowLeft size={15} /> Volver a Tickets
      </button>
      <div style={{ maxWidth: 640, margin: "0 auto" }}>
        <div style={{ background: "#1E293B", border: "1px solid #334155", borderRadius: 16, padding: 28 }}>
          <h2 style={{ color: "#F8FAFC", fontSize: 18, fontWeight: 700, margin: "0 0 24px" }}>Crear Nuevo Ticket</h2>
          {error && <ErrorMsg msg={error} />}
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div>
              <label style={{ color: "#CBD5E1", fontSize: 13, fontWeight: 500, display: "block", marginBottom: 8 }}>Título del problema *</label>
              <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Describe brevemente el problema..." required style={{ width: "100%", background: "#0F172A", border: "1px solid #334155", borderRadius: 9, padding: "10px 14px", color: "#F8FAFC", fontSize: 14, outline: "none", boxSizing: "border-box" }} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <div>
                <label style={{ color: "#CBD5E1", fontSize: 13, fontWeight: 500, display: "block", marginBottom: 8 }}>Categoría</label>
                <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} style={{ width: "100%", background: "#0F172A", border: "1px solid #334155", borderRadius: 9, padding: "10px 14px", color: "#F8FAFC", fontSize: 14, outline: "none" }}>
                  <option>Software</option><option>Hardware</option><option>Red</option><option>Accesos</option><option>Otro</option>
                </select>
              </div>
              <div>
                <label style={{ color: "#CBD5E1", fontSize: 13, fontWeight: 500, display: "block", marginBottom: 8 }}>Prioridad</label>
                <select value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))} style={{ width: "100%", background: "#0F172A", border: "1px solid #334155", borderRadius: 9, padding: "10px 14px", color: "#F8FAFC", fontSize: 14, outline: "none" }}>
                  <option value="low">Bajo</option><option value="medium">Medio</option><option value="high">Alto</option><option value="critical">Crítico</option>
                </select>
              </div>
            </div>
            <div>
              <label style={{ color: "#CBD5E1", fontSize: 13, fontWeight: 500, display: "block", marginBottom: 8 }}>Descripción detallada *</label>
              <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Describe el problema con el mayor detalle posible..." required rows={5} style={{ width: "100%", background: "#0F172A", border: "1px solid #334155", borderRadius: 9, padding: "10px 14px", color: "#F8FAFC", fontSize: 14, outline: "none", boxSizing: "border-box", resize: "vertical", fontFamily: "inherit" }} />
            </div>
            <button type="submit" disabled={loading} style={{ background: "#2563EB", color: "white", border: "none", borderRadius: 9, padding: "12px", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
              {loading ? "Enviando..." : "Crear Ticket"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

// ─── TICKET DETAIL ────────────────────────────────────────────────────────────
function TicketDetail({ ticket, user, setPage }) {
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [technicians, setTechnicians] = useState([]);

  useEffect(() => {
    Promise.all([
      apiFetch(`/tickets/${ticket.id}`),
      apiFetch("/users/list/technicians"),
    ]).then(([t, techs]) => {
      setDetail(t);
      setTechnicians(techs);
    }).catch(console.error).finally(() => setLoading(false));
  }, [ticket.id]);

  const handleStatusChange = async (newStatus) => {
    try {
      const updated = await apiFetch(`/tickets/${detail.id}`, { method: "PUT", body: JSON.stringify({ status: newStatus }) });
      setDetail(d => ({ ...d, status: updated.status }));
    } catch (err) { console.error(err); }
  };

  const handleAssign = async (assignee_id) => {
    try {
      await apiFetch(`/tickets/${detail.id}`, { method: "PUT", body: JSON.stringify({ assignee_id: assignee_id || null }) });
    } catch (err) { console.error(err); }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSaving(true);
    try {
      const newComment = await apiFetch(`/tickets/${detail.id}/comments`, { method: "POST", body: JSON.stringify({ text: comment }) });
      setDetail(d => ({ ...d, comments: [...(d.comments || []), newComment] }));
      setComment("");
    } catch (err) { console.error(err); } finally { setSaving(false); }
  };

  if (loading) return <Spinner />;
  if (!detail) return <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "#64748B" }}>Ticket no encontrado</div>;

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: 24, background: "#0F172A", display: "flex", flexDirection: "column", gap: 20 }}>
      <button onClick={() => setPage("tickets")} style={{ display: "flex", alignItems: "center", gap: 6, color: "#64748B", background: "transparent", border: "none", cursor: "pointer", fontSize: 13, alignSelf: "flex-start" }}>
        <ArrowLeft size={15} /> Volver a Tickets
      </button>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 20 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ background: "#1E293B", border: "1px solid #334155", borderRadius: 14, padding: 22 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
              <span style={{ color: "#60A5FA", fontSize: 13, fontWeight: 700 }}>{detail.id}</span>
              <PriorityBadge priority={detail.priority} />
              <StatusBadge status={detail.status} />
            </div>
            <h2 style={{ color: "#F8FAFC", fontSize: 18, fontWeight: 700, margin: "0 0 14px" }}>{detail.title}</h2>
            <div style={{ color: "#64748B", fontSize: 12, marginBottom: 16 }}>
              Categoría: <span style={{ color: "#94A3B8" }}>{detail.category}</span> · Solicitado por: <span style={{ color: "#94A3B8" }}>{detail.requester_name}</span> · {detail.created_at?.split("T")[0]}
            </div>
            <p style={{ color: "#CBD5E1", fontSize: 14, lineHeight: 1.6, margin: 0, background: "#0F172A", borderRadius: 9, padding: 16 }}>{detail.description}</p>
          </div>

          <div style={{ background: "#1E293B", border: "1px solid #334155", borderRadius: 14, padding: 22 }}>
            <h3 style={{ color: "#F8FAFC", fontSize: 15, fontWeight: 600, margin: "0 0 16px", display: "flex", alignItems: "center", gap: 8 }}>
              <MessageSquare size={16} color="#60A5FA" /> Comentarios ({detail.comments?.length || 0})
            </h3>
            {(!detail.comments || detail.comments.length === 0) && <p style={{ color: "#475569", fontSize: 13 }}>No hay comentarios aún.</p>}
            <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 18 }}>
              {detail.comments?.map((c, i) => (
                <div key={i} style={{ display: "flex", gap: 12 }}>
                  <Avatar initials={c.avatar || "?"} size={32} color={avatarColors[i % avatarColors.length]} />
                  <div style={{ flex: 1, background: "#0F172A", borderRadius: 10, padding: "12px 14px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                      <span style={{ color: "#E2E8F0", fontSize: 13, fontWeight: 600 }}>{c.author_name}</span>
                      <span style={{ color: "#475569", fontSize: 12 }}>{c.created_at?.split("T")[0]}</span>
                    </div>
                    <p style={{ color: "#94A3B8", fontSize: 13, margin: 0, lineHeight: 1.5 }}>{c.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <form onSubmit={handleAddComment} style={{ display: "flex", gap: 10 }}>
              <input value={comment} onChange={e => setComment(e.target.value)} placeholder="Escribe un comentario..." style={{ flex: 1, background: "#0F172A", border: "1px solid #334155", borderRadius: 9, padding: "9px 14px", color: "#F8FAFC", fontSize: 13, outline: "none" }} />
              <button type="submit" disabled={saving} style={{ background: "#2563EB", color: "white", border: "none", borderRadius: 9, padding: "9px 14px", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 600 }}>
                <Send size={14} /> {saving ? "..." : "Enviar"}
              </button>
            </form>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ background: "#1E293B", border: "1px solid #334155", borderRadius: 14, padding: 18 }}>
            <h3 style={{ color: "#94A3B8", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", margin: "0 0 14px" }}>Cambiar Estado</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {Object.entries(statusConfig).map(([key, cfg]) => (
                <button key={key} onClick={() => handleStatusChange(key)} style={{ padding: "8px 12px", borderRadius: 8, border: `1px solid ${detail.status === key ? cfg.color + "66" : "#334155"}`, background: detail.status === key ? cfg.bg : "transparent", color: detail.status === key ? cfg.color : "#64748B", fontSize: 13, cursor: "pointer", textAlign: "left", fontWeight: detail.status === key ? 600 : 400 }}>
                  {cfg.label}
                </button>
              ))}
            </div>
          </div>

          {(user.role === "admin" || user.role === "technician") && (
            <div style={{ background: "#1E293B", border: "1px solid #334155", borderRadius: 14, padding: 18 }}>
              <h3 style={{ color: "#94A3B8", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", margin: "0 0 14px" }}>Asignar Técnico</h3>
              <select defaultValue={detail.assignee_id || ""} onChange={e => handleAssign(e.target.value)} style={{ width: "100%", background: "#0F172A", border: "1px solid #334155", borderRadius: 9, padding: "9px 12px", color: "#F8FAFC", fontSize: 13, outline: "none" }}>
                <option value="">Sin asignar</option>
                {technicians.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
          )}

          <div style={{ background: "#1E293B", border: "1px solid #334155", borderRadius: 14, padding: 18 }}>
            <h3 style={{ color: "#94A3B8", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", margin: "0 0 12px" }}>Detalles</h3>
            {[["Categoría", detail.category], ["Prioridad", priorityConfig[detail.priority]?.label], ["Solicitante", detail.requester_name], ["Creado", detail.created_at?.split("T")[0]]].map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: "1px solid #1E3A5F", fontSize: 13 }}>
                <span style={{ color: "#475569" }}>{k}</span>
                <span style={{ color: "#CBD5E1" }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── USER MANAGEMENT ──────────────────────────────────────────────────────────
function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "user", dept: "" });
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch("/users").then(setUsers).catch(e => setError(e.message)).finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const newUser = await apiFetch("/users", { method: "POST", body: JSON.stringify(form) });
      setUsers(u => [...u, newUser]);
      setForm({ name: "", email: "", password: "", role: "user", dept: "" });
      setShowForm(false);
    } catch (err) { setError(err.message); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Eliminar este usuario?")) return;
    try {
      await apiFetch(`/users/${id}`, { method: "DELETE" });
      setUsers(u => u.filter(x => x.id !== id));
    } catch (err) { setError(err.message); }
  };

  const roleColors = { admin: "#A855F7", technician: "#2563EB", user: "#22C55E" };
  const roleLabels = { admin: "Admin", technician: "Técnico", user: "Usuario" };

  if (loading) return <Spinner />;

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: 24, background: "#0F172A", display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h2 style={{ color: "#F8FAFC", fontSize: 18, fontWeight: 700, margin: "0 0 4px" }}>Gestión de Usuarios</h2>
          <p style={{ color: "#64748B", fontSize: 13, margin: 0 }}>{users.length} usuarios registrados</p>
        </div>
        <button onClick={() => setShowForm(s => !s)} style={{ display: "flex", alignItems: "center", gap: 6, background: "#2563EB", color: "white", border: "none", borderRadius: 9, padding: "9px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
          <UserPlus size={15} /> Nuevo Usuario
        </button>
      </div>

      {error && <ErrorMsg msg={error} />}

      {showForm && (
        <div style={{ background: "#1E293B", border: "1px solid #2563EB44", borderRadius: 14, padding: 22 }}>
          <h3 style={{ color: "#F8FAFC", fontSize: 15, fontWeight: 600, margin: "0 0 18px" }}>Crear Usuario</h3>
          <form onSubmit={handleCreate} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            {[["name","Nombre completo","text"],["email","Correo electrónico","email"],["password","Contraseña","password"],["dept","Departamento","text"]].map(([field, label, type]) => (
              <div key={field}>
                <label style={{ color: "#CBD5E1", fontSize: 12, fontWeight: 500, display: "block", marginBottom: 6 }}>{label}</label>
                <input type={type} value={form[field]} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))} required style={{ width: "100%", background: "#0F172A", border: "1px solid #334155", borderRadius: 8, padding: "9px 12px", color: "#F8FAFC", fontSize: 13, outline: "none", boxSizing: "border-box" }} />
              </div>
            ))}
            <div>
              <label style={{ color: "#CBD5E1", fontSize: 12, fontWeight: 500, display: "block", marginBottom: 6 }}>Rol</label>
              <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))} style={{ width: "100%", background: "#0F172A", border: "1px solid #334155", borderRadius: 8, padding: "9px 12px", color: "#F8FAFC", fontSize: 13, outline: "none" }}>
                <option value="user">Usuario</option>
                <option value="technician">Técnico</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div style={{ gridColumn: "1 / -1", display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button type="button" onClick={() => setShowForm(false)} style={{ background: "transparent", color: "#64748B", border: "1px solid #334155", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontSize: 13 }}>Cancelar</button>
              <button type="submit" style={{ background: "#2563EB", color: "white", border: "none", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontSize: 13, fontWeight: 600 }}>Crear Usuario</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ background: "#1E293B", border: "1px solid #334155", borderRadius: 14, overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 200px 100px 90px 80px 60px", padding: "11px 18px", borderBottom: "1px solid #334155", background: "#162032" }}>
          {["Usuario", "Email", "Rol", "Depto.", "Estado", ""].map((h, i) => (
            <span key={i} style={{ color: "#475569", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em" }}>{h}</span>
          ))}
        </div>
        {users.map((u, i) => (
          <div key={u.id} style={{ display: "grid", gridTemplateColumns: "1fr 200px 100px 90px 80px 60px", padding: "13px 18px", borderBottom: i < users.length - 1 ? "1px solid #1B2D45" : "none", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Avatar initials={u.avatar} size={34} color={avatarColors[u.id % avatarColors.length]} />
              <span style={{ color: "#E2E8F0", fontSize: 14, fontWeight: 500 }}>{u.name}</span>
            </div>
            <span style={{ color: "#64748B", fontSize: 13 }}>{u.email}</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, fontWeight: 600, padding: "3px 8px", borderRadius: 6, background: (roleColors[u.role] || "#6B7280") + "1A", color: roleColors[u.role] || "#6B7280", textTransform: "uppercase" }}>
              {u.role === "admin" && <Shield size={10} />} {roleLabels[u.role]}
            </span>
            <span style={{ color: "#64748B", fontSize: 13 }}>{u.dept}</span>
            <span style={{ fontSize: 11, fontWeight: 600, padding: "3px 8px", borderRadius: 6, background: u.status === "active" ? "rgba(34,197,94,0.12)" : "rgba(107,114,128,0.12)", color: u.status === "active" ? "#22C55E" : "#6B7280", textTransform: "uppercase" }}>
              {u.status === "active" ? "Activo" : "Inactivo"}
            </span>
            <button onClick={() => handleDelete(u.id)} style={{ background: "transparent", border: "none", cursor: "pointer", color: "#64748B", padding: 4 }} onMouseEnter={e => e.currentTarget.style.color = "#EF4444"} onMouseLeave={e => e.currentTarget.style.color = "#64748B"}><Trash2 size={14} /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [authUser, setAuthUser] = useState(() => {
    const saved = localStorage.getItem("hd_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [page, setPage] = useState("dashboard");
  const [selectedTicket, setSelectedTicket] = useState(null);

  const pageTitles = {
    dashboard:     "Dashboard",
    tickets:       "Tickets",
    ticket_detail: "Detalle del Ticket",
    create_ticket: "Crear Ticket",
    users:         "Gestión de Usuarios",
  };

  const handleLogout = () => {
    localStorage.removeItem("hd_token");
    localStorage.removeItem("hd_user");
    setAuthUser(null);
  };

  if (!authUser) return <Login onLogin={setAuthUser} />;

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "'Segoe UI', system-ui, sans-serif", overflow: "hidden" }}>
      <Sidebar page={page} setPage={(p) => { setPage(p); if (p !== "ticket_detail") setSelectedTicket(null); }} user={authUser} onLogout={handleLogout} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <TopBar title={pageTitles[page] || "Help Desk Pro"} user={authUser} onNew={page !== "create_ticket" ? () => setPage("create_ticket") : null} />
        {page === "dashboard"     && <Dashboard setPage={setPage} setSelectedTicket={setSelectedTicket} />}
        {page === "tickets"       && <TicketsList setPage={setPage} setSelectedTicket={setSelectedTicket} />}
        {page === "create_ticket" && <CreateTicket setPage={setPage} />}
        {page === "ticket_detail" && selectedTicket && <TicketDetail ticket={selectedTicket} user={authUser} setPage={setPage} />}
        {page === "users" && authUser.role === "admin" && <UserManagement />}
        {page === "users" && authUser.role !== "admin" && (
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", background: "#0F172A" }}>
            <div style={{ textAlign: "center" }}>
              <Shield size={48} color="#334155" style={{ display: "block", margin: "0 auto 16px" }} />
              <h2 style={{ color: "#64748B" }}>Acceso restringido</h2>
              <p style={{ color: "#475569" }}>Solo los administradores pueden gestionar usuarios.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
