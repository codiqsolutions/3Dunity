import React, { useState } from "react";
import { NavLink, Link, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import logo from "../assets/logo.jpg";
import {
  Box,
  Layers,
  Mail,
  Settings,
  LogOut,
  ExternalLink,
  Sliders,
  X,
} from "../components/icons";

export const AdminLayout: React.FC = () => {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    setSidebarOpen(false);
    logout();
    navigate("/admin/login");
  };

  const navItems = [
    { name: "Overview", to: "/admin/dashboard", icon: <Sliders size={18} /> },
    { name: "Products", to: "/admin/products", icon: <Box size={18} /> },
    { name: "Categories", to: "/admin/categories", icon: <Layers size={18} /> },
    { name: "Inquiries", to: "/admin/inquiries", icon: <Mail size={18} /> },
    { name: "Website Settings", to: "/admin/settings", icon: <Settings size={18} /> },
  ];

  return (
    <div className="admin-shell">
      {/* Mobile / Tablet Backdrop */}
      {sidebarOpen && (
        <div
          className="admin-sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Admin Sidebar (Drawer on <992px, Sticky on Desktop) */}
      <aside className={`admin-sidebar ${sidebarOpen ? "is-open" : ""}`}>
        {/* Admin Brand */}
        <div style={{ padding: "20px", borderBottom: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <img
              src={logo}
              alt="3D Unity"
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "8px",
                objectFit: "cover",
                flexShrink: 0,
              }}
            />
            <div>
              <div style={{ fontSize: "1.2rem", fontWeight: 800, color: "#ffffff", letterSpacing: "-0.02em" }}>
                3D<span style={{ color: "#00b4d8" }}>unity</span>
              </div>
              <span style={{ fontSize: "0.68rem", fontWeight: 700, color: "#94a3b8", letterSpacing: "0.08em" }}>
                ADMIN CONSOLE
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="d-lg-none"
            aria-label="Close sidebar"
            style={{
              background: "rgba(255,255,255,0.1)",
              border: "none",
              borderRadius: "8px",
              width: "36px",
              height: "36px",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#ffffff",
              cursor: "pointer",
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Links */}
        <nav style={{ padding: "18px 12px", display: "flex", flexDirection: "column", gap: "6px", flex: 1 }}>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              style={({ isActive }) => ({
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: "12px 16px",
                borderRadius: "12px",
                fontSize: "0.92rem",
                fontWeight: isActive ? 700 : 500,
                color: isActive ? "#ffffff" : "#94a3b8",
                background: isActive ? "var(--brand-gradient)" : "transparent",
                textDecoration: "none",
                transition: "all 0.2s",
                minHeight: "44px",
              })}
            >
              {item.icon}
              {item.name}
            </NavLink>
          ))}
        </nav>

        {/* Bottom Actions */}
        <div style={{ padding: "18px 16px", borderTop: "1px solid rgba(255,255,255,0.08)", display: "flex", flexDirection: "column", gap: "8px" }}>
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setSidebarOpen(false)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "10px 14px",
              borderRadius: "10px",
              color: "#94a3b8",
              fontSize: "0.86rem",
              textDecoration: "none",
              minHeight: "44px",
            }}
          >
            <ExternalLink size={16} /> View Public Website
          </Link>
          <button
            onClick={handleLogout}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "10px 14px",
              borderRadius: "10px",
              color: "#ef4444",
              background: "rgba(239, 68, 68, 0.1)",
              border: "none",
              fontSize: "0.86rem",
              fontWeight: 600,
              cursor: "pointer",
              textAlign: "left",
              minHeight: "44px",
            }}
          >
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <div className="admin-main-wrap">
        {/* Top Header */}
        <header className="admin-topbar">
          <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="d-lg-none d-inline-flex align-items-center justify-content-center"
              aria-label="Open admin menu"
              style={{
                background: "#f1f5f9",
                border: "1px solid #cbd5e1",
                borderRadius: "10px",
                width: "42px",
                height: "42px",
                flexShrink: 0,
                color: "#071328",
                cursor: "pointer",
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>

            <div className="d-none d-sm-block" style={{ fontSize: "0.9rem", color: "#64748b", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              Workspace: <strong style={{ color: "#071328" }}>3D Unity Production Manager</strong>
            </div>
            <div className="d-sm-none" style={{ fontSize: "1rem", fontWeight: 800, color: "#071328" }}>
              3D<span style={{ color: "#0084ff" }}>unity</span> Admin
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "12px", flexShrink: 0 }}>
            <span className="d-none d-md-inline" style={{ fontSize: "0.85rem", color: "#64748b" }}>
              Logged in as: <strong>{admin?.email || "3dunity1@gmail.com"}</strong>
            </span>
            <div style={{
              width: "38px",
              height: "38px",
              borderRadius: "50%",
              background: "#e0f2fe",
              color: "#0284c7",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 700,
              fontSize: "0.85rem",
            }}>
              AD
            </div>
          </div>
        </header>

        {/* Subpage Content */}
        <main className="admin-main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
