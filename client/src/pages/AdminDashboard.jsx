import React, { useState, useEffect } from "react";
import api from "../api/axios";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

function AdminDashboard() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const res = await api.get("/scholarship-applications");
      setApplications(res.data);
    } catch (err) {
      console.error("Error fetching applications:", err);
    } finally {
      setLoading(false);
    }
  };

  const renderStatusBadge = (status, deletedAt) => {
    if (deletedAt) {
      return (
        <span
          style={{
            ...styles.badge,
            backgroundColor: "#e2e8f0",
            color: "#475569",
          }}
        >
          ถูกลบแล้ว
        </span>
      );
    }

    const statusMap = {
      APPROVED: { label: "อนุมัติแล้ว", bg: "#c6f6d5", color: "#22543d" },
      REJECTED: { label: "ไม่อนุมัติ", bg: "#fed7d7", color: "#742a2a" },
      PENDING: { label: "รอพิจารณา", bg: "#feebc8", color: "#744210" },
    };

    const config = statusMap[status] || {
      label: status,
      bg: "#edf2f7",
      color: "#4a5568",
    };

    return (
      <span
        style={{
          ...styles.badge,
          backgroundColor: config.bg,
          color: config.color,
        }}
      >
        {config.label}
      </span>
    );
  };

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: "3rem" }}>
        กำลังโหลดข้อมูลแดชบอร์ด...
      </div>
    );
  }

  const totalApps = applications.length;
  const statusCounts = { PENDING: 0, APPROVED: 0, REJECTED: 0 };
  const typeStats = {};

  applications.forEach((app) => {
    if (statusCounts[app.status] !== undefined && !app.deleted_at) {
      statusCounts[app.status]++;
    }

    const typeName =
      app.scholarship_type_name || `Type ${app.scholarship_type_id}`;
    if (!typeStats[typeName]) {
      typeStats[typeName] = { count: 0, amount: 0 };
    }
    if (!app.deleted_at) {
      typeStats[typeName].count++;
      typeStats[typeName].amount += Number(app.requested_amount);
    }
  });

  const pieData = [
    { name: "รอพิจารณา", value: statusCounts.PENDING, color: "#f6ad55" },
    { name: "อนุมัติ", value: statusCounts.APPROVED, color: "#48bb78" },
    { name: "ไม่อนุมัติ", value: statusCounts.REJECTED, color: "#f56565" },
  ];

  const barData = Object.keys(typeStats).map((key) => ({
    name: key,
    amount: typeStats[key].amount,
    count: typeStats[key].count,
  }));

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <div style={styles.kicker}>Overview</div>
          <h2 style={styles.title}>📊 แดชบอร์ดสรุปภาพรวม</h2>
        </div>
      </div>

      <div style={styles.statsGrid}>
        <div style={{ ...styles.statCard, borderTop: "4px solid #3182ce" }}>
          <div style={styles.statLabel}>คำขอทั้งหมด</div>
          <div style={styles.statValue}>{totalApps}</div>
        </div>
        <div style={{ ...styles.statCard, borderTop: "4px solid #ed8936" }}>
          <div style={styles.statLabel}>รอพิจารณา</div>
          <div style={styles.statValue}>{statusCounts.PENDING}</div>
        </div>
        <div style={{ ...styles.statCard, borderTop: "4px solid #48bb78" }}>
          <div style={styles.statLabel}>อนุมัติแล้ว</div>
          <div style={styles.statValue}>{statusCounts.APPROVED}</div>
        </div>
        <div style={{ ...styles.statCard, borderTop: "4px solid #f56565" }}>
          <div style={styles.statLabel}>ไม่อนุมัติ</div>
          <div style={styles.statValue}>{statusCounts.REJECTED}</div>
        </div>
      </div>

      <div style={styles.chartsGrid}>
        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>สัดส่วนสถานะคำขอทุน</h3>
          <div style={{ width: "100%", height: 300 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>ยอดเงินรวมที่ขอแยกตามประเภททุน</h3>
          <div style={{ width: "100%", height: 300 }}>
            <ResponsiveContainer>
              <BarChart
                data={barData}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip
                  formatter={(value) => `${Number(value).toLocaleString()} บาท`}
                />
                <Legend />
                <Bar
                  dataKey="amount"
                  name="จำนวนเงินที่ขอ (บาท)"
                  fill="#3182ce"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div style={styles.chartCard}>
        <h3 style={styles.chartTitle}>สรุปจำนวนและยอดเงินตามประเภททุน</h3>
        <table style={styles.table}>
          <thead>
            <tr style={styles.theadRow}>
              <th style={styles.th}>ประเภททุน</th>
              <th style={{ ...styles.th, textAlign: "center" }}>
                จำนวนคำขอ (รายการ)
              </th>
              <th style={{ ...styles.th, textAlign: "right" }}>
                ยอดเงินรวม (บาท)
              </th>
            </tr>
          </thead>
          <tbody>
            {barData.map((item, idx) => (
              <tr key={idx} style={styles.tbodyRow}>
                <td style={styles.td}>{item.name}</td>
                <td style={{ ...styles.td, textAlign: "center" }}>
                  {item.count}
                </td>
                <td
                  style={{
                    ...styles.td,
                    textAlign: "right",
                    fontWeight: "bold",
                  }}
                >
                  {item.amount.toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: "2rem",
    background: "linear-gradient(180deg, #edf5ff 0%, #f7fafc 100%)",
    minHeight: "calc(100vh - 72px)",
    fontFamily: "sans-serif",
  },
  header: {
    marginBottom: "1.5rem",
    padding: "1.4rem 1.6rem",
    backgroundColor: "#ffffff",
    borderRadius: "18px",
    boxShadow: "0 10px 28px rgba(15, 23, 42, 0.05)",
    border: "1px solid #dfeaff",
  },
  kicker: {
    color: "#1d4ed8",
    fontWeight: "700",
    fontSize: "0.72rem",
    textTransform: "uppercase",
    marginBottom: "0.4rem",
  },
  title: { margin: 0, color: "#0f172a", fontSize: "1.9rem" },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "1.5rem",
    marginBottom: "2rem",
  },
  statCard: {
    backgroundColor: "#ffffff",
    padding: "1.5rem",
    borderRadius: "16px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.03)",
    border: "1px solid #e2e8f0",
  },
  statLabel: {
    color: "#718096",
    fontWeight: "600",
    fontSize: "0.9rem",
    marginBottom: "0.5rem",
  },
  statValue: { color: "#2d3748", fontWeight: "bold", fontSize: "2rem" },
  chartsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
    gap: "1.5rem",
    marginBottom: "2rem",
  },
  chartCard: {
    backgroundColor: "#ffffff",
    padding: "1.5rem",
    borderRadius: "16px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.03)",
    border: "1px solid #e2e8f0",
    marginBottom: "1.5rem",
  },
  chartTitle: { margin: "0 0 1.5rem 0", color: "#2d3748", fontSize: "1.2rem" },
  table: { width: "100%", borderCollapse: "collapse" },
  theadRow: { backgroundColor: "#f7fafc" },
  th: {
    padding: "1rem",
    borderBottom: "2px solid #e2e8f0",
    color: "#4a5568",
    textAlign: "left",
  },
  tbodyRow: { borderBottom: "1px solid #e2e8f0" },
  td: { padding: "1rem", color: "#2d3748" },
  badge: {
    padding: "0.35rem 0.75rem",
    borderRadius: "999px",
    fontSize: "0.8rem",
    fontWeight: "700",
    display: "inline-block",
  },
  tableWrapper: {
    overflowX: "auto",
    backgroundColor: "#fff",
    borderRadius: "12px",
    border: "1px solid #e2e8f0",
  },
  manageTable: { width: "100%", borderCollapse: "collapse", minWidth: "760px" },
  actionBtn: {
    border: "none",
    borderRadius: "8px",
    color: "#fff",
    fontWeight: "700",
    padding: "0.55rem 0.85rem",
  },
};

export default AdminDashboard;
