import React, { useState } from "react";
import { useReports } from "../context/ReportsContext";

// ✅ Standardized status
const STATUS = {
  ONGOING: "ONGOING",
  SOLVED: "SOLVED",
  ARCHIVED: "ARCHIVED",
  IGNORED: "IGNORED",
};

const ReportManagement = () => {
  const { reports, updateReportStatus } = useReports();

  const [activeTab, setActiveTab] = useState("active");
  const [search, setSearch] = useState("");
  const [loadingId, setLoadingId] = useState(null);

  const handleUpdate = async (id, status) => {
    try {
      setLoadingId(id);
      await updateReportStatus(id, status);
    } finally {
      setLoadingId(null);
    }
  };

  // ✅ counts
  const counts = {
    active: reports.filter(
      r => r.status !== STATUS.ARCHIVED && r.status !== STATUS.IGNORED
    ).length,
    archived: reports.filter(r => r.status === STATUS.ARCHIVED).length,
    ignored: reports.filter(r => r.status === STATUS.IGNORED).length,
  };

  // ✅ filter + search
  const filteredReports = reports
    .filter(report => {
      if (activeTab === "archived") return report.status === STATUS.ARCHIVED;
      if (activeTab === "ignored") return report.status === STATUS.IGNORED;
      return (
        report.status !== STATUS.ARCHIVED &&
        report.status !== STATUS.IGNORED
      );
    })
    .filter(report =>
      Object.values(report)
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase())
    );

  const badgeClass = (status) => {
    switch (status) {
      case STATUS.SOLVED:
        return "rm-badge solved";
      case STATUS.ONGOING:
        return "rm-badge ongoing";
      case STATUS.ARCHIVED:
        return "rm-badge archived";
      case STATUS.IGNORED:
        return "rm-badge ignored";
      default:
        return "rm-badge";
    }
  };

  return (
    <>
      {/* ✅ RESTORED STYLES */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&family=Open+Sans:wght@400;500;600&display=swap');

        .rm-wrap {
          flex: 1;
          overflow-y: auto;
          padding: 24px;
          background: #904a00;
          font-family: 'Open Sans', sans-serif;
        }

        .rm-page-title {
          font-family: 'Montserrat', sans-serif;
          font-size: 20px; font-weight: 800;
          color: #f0a500; margin-bottom: 6px;
        }
        .rm-page-sub { font-size: 12px; color: #c9a8a8; margin-bottom: 24px; }

        .rm-tabs { display: flex; gap: 4px; margin-bottom: 20px; }
        .rm-tab-btn {
          padding: 9px 20px;
          border-radius: 8px;
          border: 1px solid rgba(139,26,26,0.2);
          background: rgba(139,26,26,0.05);
          color: #666;
          font-size: 12px; font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          display: flex; align-items: center; gap: 8px;
        }
        .rm-tab-btn.active {
          background: rgba(240,165,0,0.15);
          color: #f0a500;
        }
        .rm-tab-count {
          font-size: 10px; font-weight: 700;
          padding: 1px 7px; border-radius: 10px;
        }

        .rm-tbl-card {
          background: #fbe7e7;
          border-radius: 16px;
          overflow: hidden;
        }
        .rm-tbl-head {
          padding: 16px 20px;
          display: flex; justify-content: space-between;
        }
        .rm-tbl-search {
          padding: 6px 12px;
          border-radius: 7px;
          border: 1px solid #ccc;
        }

        .rm-table { width: 100%; border-collapse: collapse; }
        .rm-table th, .rm-table td {
          padding: 10px;
          font-size: 12px;
        }

        .rm-badge {
          padding: 3px 10px;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 700;
        }
        .rm-badge.solved   { background: #d4efdf; color: #1e8449; }
        .rm-badge.ongoing  { background: #d6eaf8; color: #1a6fa0; }
        .rm-badge.archived { background: #ecf0f1; color: #5d6d7e; }
        .rm-badge.ignored  { background: #f2f3f4; color: #5d6d7e; }

        .rm-act-btn {
          padding: 4px 8px;
          margin-right: 4px;
          cursor: pointer;
        }
      `}</style>

      <div className="rm-wrap">
        <div className="rm-page-title">Report Management</div>
        <div className="rm-page-sub">
          View, update, archive, or ignore submitted reports
        </div>

        {/* Tabs */}
        <div className="rm-tabs">
          {["active", "archived", "ignored"].map(tab => (
            <button
              key={tab}
              className={`rm-tab-btn${activeTab === tab ? " active" : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
              <span className="rm-tab-count">{counts[tab]}</span>
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="rm-tbl-card">
          <div className="rm-tbl-head">
            <div>{activeTab.toUpperCase()} REPORTS</div>
            <input
              className="rm-tbl-search"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <table className="rm-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Reporter</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredReports.map((report, i) => (
                <tr key={report.id}>
                  <td>{i + 1}</td>
                  <td>{report.reporter}</td>

                  <td>
                    <span className={badgeClass(report.status)}>
                      {report.status}
                    </span>
                  </td>

                  <td>
                    <button onClick={() => handleUpdate(report.id, STATUS.ONGOING)}>Ongoing</button>
                    <button onClick={() => handleUpdate(report.id, STATUS.ARCHIVED)}>Archive</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default ReportManagement;