import React, { useState, useEffect } from "react";
import { WhatsAppIcon, Search, RefreshCw } from "../../components/icons";
import { inquiriesAPI } from "../../services/api";

interface InquiryRecord {
  _id: string;
  name: string;
  phone: string;
  email: string;
  inquiryType: string;
  source?: string;
  productName?: string;
  preferredSize?: string;
  preferredColour?: string;
  quantity?: number;
  message: string;
  status: "new" | "contacted" | "in-progress" | "completed" | "closed" | string;
  createdAt: string;
}

export const AdminInquiries: React.FC = () => {
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>("All");
  const [filterChannel, setFilterChannel] = useState<string>("All");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>(new Date().toLocaleTimeString());

  const fetchInquiries = async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    setRefreshing(true);
    try {
      const res = await inquiriesAPI.getAll();
      setInquiries(Array.isArray(res.data) ? res.data : []);
      setLastUpdated(new Date().toLocaleTimeString());
    } catch (err) {
      console.error("Failed to load inquiries", err);
    } finally {
      if (showSpinner) setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchInquiries(true);
    // Auto-poll every 15 seconds so new WhatsApp & form inquiries arrive in real-time
    const interval = setInterval(() => {
      fetchInquiries(false);
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  const updateStatus = async (id: string, newStatus: string) => {
    try {
      await inquiriesAPI.updateStatus(id, newStatus);
      setInquiries((prev) =>
        prev.map((inq) => (inq._id === id ? { ...inq, status: newStatus } : inq))
      );
    } catch (err) {
      alert("Failed to update status on server");
    }
  };

  const newCount = inquiries.filter((inq) => inq.status === "new").length;
  const whatsappCount = inquiries.filter(
    (inq) => inq.inquiryType === "whatsapp" || inq.source === "whatsapp" || inq.source === "floating-whatsapp"
  ).length;

  const filteredInquiries = inquiries.filter((inq) => {
    const matchesStatus = filterStatus === "All" || inq.status.toLowerCase() === filterStatus.toLowerCase();
    
    let matchesChannel = true;
    const isWhatsApp = inq.inquiryType === "whatsapp" || inq.source === "whatsapp" || inq.source === "floating-whatsapp";
    if (filterChannel === "WhatsApp") {
      matchesChannel = isWhatsApp;
    } else if (filterChannel === "Website Form") {
      matchesChannel = !isWhatsApp;
    }

    const matchesSearch =
      inq.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inq.phone.includes(searchTerm) ||
      (inq.productName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (inq.message || "").toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesChannel && matchesSearch;
  });

  const renderMessageWithLinks = (text: string) => {
    if (!text) return null;
    const urlRegex = /(https?:\/\/[^\s"'<>]+)/g;
    const parts = text.split(urlRegex);
    return parts.map((part, idx) => {
      if (/^https?:\/\/[^\s"'<>]+$/i.test(part)) {
        return (
          <a
            key={idx}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "#0084ff", fontWeight: 600, textDecoration: "underline", wordBreak: "break-all" }}
          >
            {part}
          </a>
        );
      }
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    });
  };

  return (
    <div>
      {/* Page Header */}
      <div className="admin-page-header" style={{ alignItems: "flex-start" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap", marginBottom: "4px" }}>
            <h1 className="admin-page-title" style={{ margin: 0 }}>
              Customer Inquiries & Quotes
            </h1>
            {newCount > 0 && (
              <span style={{
                background: "#ef4444",
                color: "#ffffff",
                padding: "3px 10px",
                borderRadius: "9999px",
                fontSize: "0.8rem",
                fontWeight: 700,
                boxShadow: "0 2px 8px rgba(239, 68, 68, 0.3)"
              }}>
                {newCount} New
              </span>
            )}
          </div>
          <p style={{ color: "#64748b", fontSize: "0.9rem", margin: 0 }}>
            Live incoming inquiries from website forms, custom quote requests, and WhatsApp interactions.
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <span style={{ fontSize: "0.78rem", color: "#64748b", display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#10b981", display: "inline-block" }}></span>
            Live (Updated: {lastUpdated})
          </span>
          <button
            onClick={() => fetchInquiries(true)}
            disabled={refreshing}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "8px 16px",
              minHeight: "40px",
              borderRadius: "10px",
              border: "1.5px solid #cbd5e1",
              background: "#ffffff",
              color: "#334155",
              fontSize: "0.85rem",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <RefreshCw size={14} className={refreshing ? "spin-icon" : ""} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* Summary Stat Pills */}
      <div className="admin-stat-pills" style={{ display: "flex", gap: "14px", flexWrap: "wrap", marginBottom: "20px" }}>
        <div style={{ background: "#ffffff", padding: "12px 18px", borderRadius: "14px", border: "1px solid #edf2f7", display: "flex", alignItems: "center", gap: "10px" }}>
          <span style={{ fontSize: "0.82rem", color: "#64748b" }}>Total Inquiries:</span>
          <span style={{ fontSize: "1.1rem", fontWeight: 800, color: "#0f172a" }}>{inquiries.length}</span>
        </div>
        <div style={{ background: "#ffffff", padding: "12px 18px", borderRadius: "14px", border: "1px solid #edf2f7", display: "flex", alignItems: "center", gap: "10px" }}>
          <span style={{ fontSize: "0.82rem", color: "#64748b" }}>New / Unread:</span>
          <span style={{ fontSize: "1.1rem", fontWeight: 800, color: "#ef4444" }}>{newCount}</span>
        </div>
        <div style={{ background: "#f0fdf4", padding: "12px 18px", borderRadius: "14px", border: "1px solid #bbf7d0", display: "flex", alignItems: "center", gap: "10px" }}>
          <WhatsAppIcon size={18} color="#16a34a" />
          <span style={{ fontSize: "0.82rem", color: "#166534", fontWeight: 600 }}>WhatsApp:</span>
          <span style={{ fontSize: "1.1rem", fontWeight: 800, color: "#16a34a" }}>{whatsappCount}</span>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="admin-toolbar">
        <div className="admin-search-wrap">
          <input
            type="text"
            placeholder="Search inquiries by name, phone, product or message..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: "100%",
              padding: "10px 14px 10px 36px",
              borderRadius: "10px",
              border: "1.5px solid #cbd5e1",
              fontSize: "0.88rem",
              outline: "none",
            }}
          />
          <Search size={16} color="#94a3b8" style={{ position: "absolute", left: "12px", top: "12px" }} />
        </div>

        {/* Channel Filter (All / WhatsApp / Forms) */}
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
          {["All", "WhatsApp", "Website Form"].map((ch) => (
            <button
              key={ch}
              onClick={() => setFilterChannel(ch)}
              style={{
                padding: "8px 14px",
                borderRadius: "8px",
                border: "none",
                background: filterChannel === ch ? "#071328" : "#f1f5f9",
                color: filterChannel === ch ? "#ffffff" : "#475569",
                fontSize: "0.82rem",
                fontWeight: 600,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "5px",
              }}
            >
              {ch === "WhatsApp" && <WhatsAppIcon size={14} />}
              {ch}
            </button>
          ))}
        </div>

        {/* Status Filter */}
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
          {["All", "New", "Contacted", "In-Progress", "Completed"].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              style={{
                padding: "8px 14px",
                borderRadius: "8px",
                border: "none",
                background: filterStatus === status ? "#0084ff" : "#f1f5f9",
                color: filterStatus === status ? "#ffffff" : "#475569",
                fontSize: "0.82rem",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Inquiry Cards Grid */}
      {loading ? (
        <div style={{ textAlign: "center", padding: "60px", color: "#64748b" }}>
          <RefreshCw size={24} className="spin-icon" style={{ margin: "0 auto 12px" }} />
          <div>Loading customer inquiries from database...</div>
        </div>
      ) : filteredInquiries.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px", background: "#ffffff", borderRadius: "20px", border: "1px dashed #cbd5e1" }}>
          <p style={{ color: "#64748b", fontSize: "1rem", margin: 0 }}>No inquiries matching your criteria.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {filteredInquiries.map((inq) => {
            const isWhatsApp =
              inq.inquiryType === "whatsapp" || inq.source === "whatsapp" || inq.source === "floating-whatsapp";
            const rawDigits = inq.phone ? inq.phone.replace(/[^0-9]/g, "") : "";
            const cleanPhone = rawDigits.length === 10 ? `91${rawDigits}` : rawDigits;
            const hasDirectPhone = cleanPhone.length >= 10;

            return (
              <div
                key={inq._id}
                className="admin-card"
                style={{
                  border: inq.status === "new" ? "1.5px solid #fed7aa" : "1px solid #edf2f7",
                  position: "relative",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px", marginBottom: "14px" }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                      <h3 style={{ fontSize: "1.2rem", fontWeight: 700, color: "#071328", margin: 0 }}>
                        {inq.name}
                      </h3>

                      {isWhatsApp ? (
                        <span style={{
                          fontSize: "0.78rem",
                          fontWeight: 700,
                          color: "#166534",
                          background: "#dcfce7",
                          border: "1px solid #86efac",
                          padding: "3px 10px",
                          borderRadius: "9999px",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "5px",
                        }}>
                          <WhatsAppIcon size={14} /> WhatsApp Inquiry
                        </span>
                      ) : (
                        <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "#0084ff", background: "#e0f2fe", padding: "3px 10px", borderRadius: "9999px" }}>
                          {inq.inquiryType}
                        </span>
                      )}

                      {inq.status === "new" && (
                        <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "#dc2626", background: "#fee2e2", padding: "2px 8px", borderRadius: "6px" }}>
                          NEW
                        </span>
                      )}
                    </div>

                    <div style={{ display: "flex", gap: "16px", marginTop: "6px", fontSize: "0.85rem", color: "#64748b", flexWrap: "wrap" }}>
                      <span>Contact / Source: <strong style={{ color: "#0f172a" }}>{inq.phone}</strong></span>
                      {inq.email && <span>Email: {inq.email}</span>}
                      <span>Received: {new Date(inq.createdAt).toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Status and Actions */}
                  <div className="responsive-cta-group" style={{ gap: "10px" }}>
                    <select
                      value={inq.status}
                      onChange={(e) => updateStatus(inq._id, e.target.value)}
                      style={{
                        padding: "8px 12px",
                        minHeight: "40px",
                        borderRadius: "8px",
                        border: "1.5px solid #cbd5e1",
                        fontSize: "0.82rem",
                        fontWeight: 700,
                        background:
                          inq.status === "new"
                            ? "#fee2e2"
                            : inq.status === "in-progress"
                            ? "#fef3c7"
                            : inq.status === "completed"
                            ? "#dcfce7"
                            : "#e0f2fe",
                        color:
                          inq.status === "new"
                            ? "#dc2626"
                            : inq.status === "in-progress"
                            ? "#d97706"
                            : inq.status === "completed"
                            ? "#16a34a"
                            : "#0284c7",
                        cursor: "pointer",
                        textTransform: "capitalize",
                      }}
                    >
                      <option value="new">Status: New</option>
                      <option value="contacted">Status: Contacted</option>
                      <option value="in-progress">Status: In Progress</option>
                      <option value="completed">Status: Completed</option>
                      <option value="closed">Status: Closed</option>
                    </select>

                    {hasDirectPhone ? (
                      <a
                        href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                          `Hello ${inq.name}! Thank you for reaching out to 3D Unity regarding ${inq.productName || "your custom 3D requirement"}. How can we assist you with slicing, materials, and pricing?`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-mobile-full"
                        style={{
                          background: "#25d366",
                          color: "#ffffff",
                          fontWeight: 700,
                          fontSize: "0.85rem",
                          borderRadius: "8px",
                          padding: "8px 16px",
                          minHeight: "40px",
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: "6px",
                          textDecoration: "none",
                        }}
                      >
                        <WhatsAppIcon size={16} /> Reply on WhatsApp
                      </a>
                    ) : (
                      <a
                        href="https://web.whatsapp.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-mobile-full"
                        style={{
                          background: "#25d366",
                          color: "#ffffff",
                          fontWeight: 700,
                          fontSize: "0.85rem",
                          borderRadius: "8px",
                          padding: "8px 16px",
                          minHeight: "40px",
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: "6px",
                          textDecoration: "none",
                        }}
                      >
                        <WhatsAppIcon size={16} /> Open WhatsApp Web
                      </a>
                    )}
                  </div>
                </div>

                {/* Inquiry Details Box */}
                <div style={{ background: "#f8fafc", borderRadius: "12px", padding: "14px 18px", border: "1px solid #e2e8f0" }}>
                  <div style={{ display: "flex", gap: "24px", marginBottom: "8px", fontSize: "0.85rem", color: "#334155", flexWrap: "wrap" }}>
                    {inq.productName && (
                      <span>
                        <strong>Product / Reference:</strong> {inq.productName}
                      </span>
                    )}
                    {inq.preferredColour && (
                      <span>
                        <strong>Material / Color:</strong> {inq.preferredColour}
                      </span>
                    )}
                    {inq.preferredSize && (
                      <span>
                        <strong>Size:</strong> {inq.preferredSize}
                      </span>
                    )}
                    {inq.quantity && (
                      <span>
                        <strong>Quantity:</strong> {inq.quantity} pcs
                      </span>
                    )}
                  </div>
                  <p style={{ margin: 0, fontSize: "0.9rem", color: "#475569", lineHeight: 1.6, whiteSpace: "pre-line" }}>
                    {renderMessageWithLinks(inq.message)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminInquiries;
