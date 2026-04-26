import { useState, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import PowerBIEmbed from "../components/PowerBIEmbed";

// ── Mock KPI data — replace with: const { data } = useFetch("/api/kpis")
const MOCK_KPIS = [
  { label: "Total revenue", value: "$2.84M", delta: "+12.4%", up: true },
  { label: "Active users", value: "18,420", delta: "+5.1%", up: true },
  { label: "Avg. session", value: "4m 32s", delta: "-0.8%", up: false },
  { label: "Conversion rate", value: "3.67%", delta: "+0.3%", up: true },
];

// ── Mock reports — replace with: fetch("/api/reports")
const MOCK_REPORTS = [
  { id: "r1", name: "Sales Performance Q1 2026", updated: "Today, 09:14", type: "Sales" },
  { id: "r2", name: "Customer Retention Analysis", updated: "Yesterday", type: "CRM" },
  { id: "r3", name: "Marketing Funnel Overview", updated: "Apr 8", type: "Marketing" },
  { id: "r4", name: "Inventory & Supply Chain", updated: "Apr 5", type: "Ops" },
];

const NAV = [
  { id: "dashboard", label: "Dashboard", icon: GridIcon },
  { id: "reports", label: "Reports", icon: FileIcon },
  { id: "analytics", label: "Analytics", icon: ChartIcon },
  { id: "settings", label: "Settings", icon: CogIcon },
];

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [activeNav, setActiveNav] = useState("dashboard");
  const [activeReport, setActiveReport] = useState(MOCK_REPORTS[0]);
  const printRef = useRef(null);

  const handlePrint = () => {
    const printWindow = window.open("", "_blank");
    printWindow.document.write(`
      <html><head>
        <title>${activeReport.name}</title>
        <style>
          body { margin: 0; font-family: 'DM Sans', sans-serif; background: #fff; }
          .header { padding: 24px 32px; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: center; }
          .title { font-size: 20px; font-weight: 700; color: #111; }
          .meta { font-size: 12px; color: #888; }
          .badge { background: #fef9e7; color: #854F0B; font-size: 11px; padding: 3px 10px; border-radius: 20px; border: 1px solid #F2C94C55; }
          iframe { width: 100%; height: 90vh; border: none; }
          @media print { .header { break-after: avoid; } }
        </style>
      </head><body>
        <div class="header">
          <div>
            <div class="title">${activeReport.name}</div>
            <div class="meta">Exported by ${user?.name} · ${new Date().toLocaleString()}</div>
          </div>
          <span class="badge">${activeReport.type}</span>
        </div>
        <iframe src="${document.querySelector("#pbi-iframe")?.src || "about:blank"}"></iframe>
      </body></html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => { printWindow.print(); printWindow.close(); }, 800);
  };

  return (
    <div style={s.root}>
      {/* ── Sidebar ── */}
      <aside style={s.sidebar}>
        <div style={s.sideTop}>
          <div style={s.sideLogoRow}>
            <div style={s.sideLogoBox}><BarIcon size={16} /></div>
            <span style={s.sideLogoName}>DataLens</span>
          </div>
          <nav style={{ marginTop: 32 }}>
            {NAV.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                style={{ ...s.navBtn, ...(activeNav === id ? s.navBtnActive : {}) }}
                onClick={() => setActiveNav(id)}
              >
                <Icon active={activeNav === id} />
                <span>{label}</span>
              </button>
            ))}
          </nav>
        </div>
        <div style={s.sideBottom}>
          <div style={s.userRow}>
            <div style={s.avatar}>{user?.avatar || "DA"}</div>
            <div style={{ flex: 1, overflow: "hidden" }}>
              <p style={s.userName}>{user?.name || "Analyst"}</p>
              <p style={s.userRole}>{user?.role || "Data Analyst"}</p>
            </div>
            <button onClick={logout} style={s.logoutBtn} title="Sign out">⏻</button>
          </div>
        </div>
      </aside>

      {/* ── Main ── */}
      <main style={s.main}>
        {/* Top bar */}
        <header style={s.topbar}>
          <div>
            <h1 style={s.pageTitle}>Dashboard</h1>
            <p style={s.pageDate}>{new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button style={s.printBtn} onClick={handlePrint}>
              <PrintIcon /> Print report
            </button>
            <div style={s.notifBell}>🔔</div>
          </div>
        </header>

        {/* KPI cards */}
        <section style={s.kpiGrid}>
          {MOCK_KPIS.map(({ label, value, delta, up }) => (
            <div key={label} style={s.kpiCard}>
              <p style={s.kpiLabel}>{label}</p>
              <p style={s.kpiValue}>{value}</p>
              <span style={{ ...s.kpiBadge, background: up ? "#0f2a1a" : "#2a0f0f", color: up ? "#4ade80" : "#f87171", border: `1px solid ${up ? "#16532a" : "#531616"}` }}>
                {up ? "▲" : "▼"} {delta}
              </span>
            </div>
          ))}
        </section>

        {/* Reports list + Power BI */}
        <div style={s.contentRow}>
          {/* Report list */}
          <aside style={s.reportList}>
            <p style={s.sectionTitle}>Reports</p>
            {MOCK_REPORTS.map(r => (
              <button
                key={r.id}
                style={{ ...s.reportBtn, ...(activeReport.id === r.id ? s.reportBtnActive : {}) }}
                onClick={() => setActiveReport(r)}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <span style={s.reportName}>{r.name}</span>
                  <span style={s.typeBadge}>{r.type}</span>
                </div>
                <span style={s.reportDate}>{r.updated}</span>
              </button>
            ))}
          </aside>

          {/* Power BI Panel */}
          <div style={s.pbiPanel} ref={printRef}>
            <div style={s.pbiHeader}>
              <div>
                <p style={s.pbiTitle}>{activeReport.name}</p>
                <p style={s.pbiUpdated}>Last updated: {activeReport.updated}</p>
              </div>
              <button style={s.pbiPrintBtn} onClick={handlePrint}>
                <PrintIcon /> Export PDF
              </button>
            </div>
            <div style={s.pbiFrame}>
              <PowerBIEmbed
                // embedUrl={embedUrl}       ← from powerbiAPI.getEmbedToken()
                // embedToken={token}        ← Azure AD embed token
                // reportId={activeReport.id}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

// ── Icons ────────────────────────────────────────────────
function BarIcon({ size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 18 18" fill="none"><rect x="2" y="10" width="3" height="6" rx="1" fill="#F2C94C"/><rect x="7" y="6" width="3" height="10" rx="1" fill="#F2C94C"/><rect x="12" y="2" width="3" height="14" rx="1" fill="#F2C94C"/></svg>;
}
function GridIcon({ active }) {
  return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1" y="1" width="6" height="6" rx="1.5" fill={active ? "#F2C94C" : "#4b5270"}/><rect x="9" y="1" width="6" height="6" rx="1.5" fill={active ? "#F2C94C" : "#4b5270"}/><rect x="1" y="9" width="6" height="6" rx="1.5" fill={active ? "#F2C94C" : "#4b5270"}/><rect x="9" y="9" width="6" height="6" rx="1.5" fill={active ? "#F2C94C" : "#4b5270"}/></svg>;
}
function FileIcon({ active }) {
  return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 2h7l3 3v9a1 1 0 01-1 1H3a1 1 0 01-1-1V3a1 1 0 011-1z" stroke={active ? "#F2C94C" : "#4b5270"} strokeWidth="1.5" fill="none"/><path d="M10 2v3h3" stroke={active ? "#F2C94C" : "#4b5270"} strokeWidth="1.5"/></svg>;
}
function ChartIcon({ active }) {
  return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 12l4-4 3 3 5-6" stroke={active ? "#F2C94C" : "#4b5270"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}
function CogIcon({ active }) {
  return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="2.5" stroke={active ? "#F2C94C" : "#4b5270"} strokeWidth="1.5"/><path d="M8 1v2M8 13v2M1 8h2M13 8h2M3.05 3.05l1.41 1.41M11.54 11.54l1.41 1.41M3.05 12.95l1.41-1.41M11.54 4.46l1.41-1.41" stroke={active ? "#F2C94C" : "#4b5270"} strokeWidth="1.5" strokeLinecap="round"/></svg>;
}
function PrintIcon() {
  return <svg width="14" height="14" viewBox="0 0 16 16" fill="none" style={{ verticalAlign: "middle" }}><rect x="4" y="1" width="8" height="5" rx="1" stroke="currentColor" strokeWidth="1.5"/><path d="M4 11H2a1 1 0 01-1-1V7a1 1 0 011-1h12a1 1 0 011 1v3a1 1 0 01-1 1h-2" stroke="currentColor" strokeWidth="1.5"/><rect x="4" y="10" width="8" height="5" rx="1" stroke="currentColor" strokeWidth="1.5"/></svg>;
}

// ── Styles ───────────────────────────────────────────────
const s = {
  root: { display: "flex", minHeight: "100vh", background: "#0b0e14", fontFamily: "'DM Sans', sans-serif", color: "#fff" },
  sidebar: { width: 220, background: "#0f1117", borderRight: "1px solid #1e2230", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "1.5rem 0" },
  sideTop: { padding: "0 1rem" },
  sideLogoRow: { display: "flex", alignItems: "center", gap: 10, padding: "0 0.5rem 0" },
  sideLogoBox: { width: 30, height: 30, background: "#1a1f2e", border: "1px solid #2a3045", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" },
  sideLogoName: { fontSize: 14, fontWeight: 700, color: "#fff", letterSpacing: 0.5 },
  navBtn: { display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "9px 12px", borderRadius: 10, background: "none", border: "none", color: "#6b7394", fontSize: 13, fontWeight: 500, cursor: "pointer", marginBottom: 2, fontFamily: "inherit", textAlign: "left" },
  navBtnActive: { background: "#1a1f2e", color: "#F2C94C" },
  sideBottom: { padding: "1rem" },
  userRow: { display: "flex", alignItems: "center", gap: 10, background: "#1a1f2e", border: "1px solid #1e2230", borderRadius: 12, padding: "10px 12px" },
  avatar: { width: 32, height: 32, borderRadius: "50%", background: "#F2C94C22", border: "1px solid #F2C94C44", color: "#F2C94C", fontSize: 11, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  userName: { fontSize: 13, fontWeight: 600, color: "#fff", margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  userRole: { fontSize: 11, color: "#4b5270", margin: 0 },
  logoutBtn: { background: "none", border: "none", color: "#4b5270", cursor: "pointer", fontSize: 14, flexShrink: 0 },
  main: { flex: 1, display: "flex", flexDirection: "column", overflow: "auto" },
  topbar: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1.5rem 2rem", borderBottom: "1px solid #1e2230" },
  pageTitle: { fontSize: 20, fontWeight: 700, color: "#fff", margin: 0 },
  pageDate: { fontSize: 12, color: "#4b5270", margin: "4px 0 0" },
  printBtn: { display: "flex", alignItems: "center", gap: 6, background: "#F2C94C", color: "#0b0e14", border: "none", borderRadius: 8, padding: "8px 14px", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" },
  notifBell: { fontSize: 18, cursor: "pointer" },
  kpiGrid: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, padding: "1.5rem 2rem" },
  kpiCard: { background: "#13161f", border: "1px solid #1e2230", borderRadius: 14, padding: "1.1rem 1.25rem" },
  kpiLabel: { fontSize: 12, color: "#6b7394", margin: "0 0 8px" },
  kpiValue: { fontSize: 22, fontWeight: 700, color: "#fff", margin: "0 0 10px" },
  kpiBadge: { fontSize: 11, padding: "3px 8px", borderRadius: 20, fontWeight: 600 },
  contentRow: { display: "flex", flex: 1, gap: 0, padding: "0 2rem 2rem", gap: 16 },
  reportList: { width: 220, flexShrink: 0, display: "flex", flexDirection: "column", gap: 6 },
  sectionTitle: { fontSize: 11, fontWeight: 700, color: "#4b5270", letterSpacing: 1, textTransform: "uppercase", margin: "0 0 10px" },
  reportBtn: { background: "#13161f", border: "1px solid #1e2230", borderRadius: 10, padding: "10px 12px", cursor: "pointer", textAlign: "left", display: "flex", flexDirection: "column", gap: 4, fontFamily: "inherit" },
  reportBtnActive: { border: "1px solid #F2C94C44", background: "#1a1f2e" },
  reportName: { fontSize: 12, color: "#c8cedf", fontWeight: 500, lineHeight: 1.4 },
  typeBadge: { fontSize: 10, background: "#1a1f2e", border: "1px solid #2a3045", color: "#6b7394", padding: "2px 7px", borderRadius: 20, flexShrink: 0 },
  reportDate: { fontSize: 11, color: "#4b5270" },
  pbiPanel: { flex: 1, background: "#13161f", border: "1px solid #1e2230", borderRadius: 14, overflow: "hidden", display: "flex", flexDirection: "column" },
  pbiHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1rem 1.25rem", borderBottom: "1px solid #1e2230" },
  pbiTitle: { fontSize: 14, fontWeight: 600, color: "#fff", margin: 0 },
  pbiUpdated: { fontSize: 11, color: "#4b5270", margin: "3px 0 0" },
  pbiPrintBtn: { display: "flex", alignItems: "center", gap: 6, background: "none", border: "1px solid #2a3045", borderRadius: 8, padding: "6px 12px", fontSize: 12, color: "#9aa3bf", cursor: "pointer", fontFamily: "inherit" },
  pbiFrame: { flex: 1 },
};
