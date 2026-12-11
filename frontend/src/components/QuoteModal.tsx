import React, { useState, useEffect } from "react";
import { X, Check, Send, WhatsAppIcon } from "./icons";
import { inquiriesAPI } from "../services/api";

interface QuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultProduct?: string;
  defaultImage?: string;
  defaultProductUrl?: string;
  defaultQuantity?: number;
  defaultColor?: string;
  defaultSize?: string;
  defaultPrice?: number;
  defaultInquiryType?: string;
  whatsappMode?: boolean;
}

export const QuoteModal: React.FC<QuoteModalProps> = ({
  isOpen,
  onClose,
  defaultProduct = "",
  defaultImage = "",
  defaultProductUrl = "",
  defaultQuantity = 1,
  defaultColor = "",
  defaultSize = "",
  defaultPrice,
  defaultInquiryType = "custom",
  whatsappMode = false,
}) => {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    inquiryType: defaultInquiryType || "custom",
    product: defaultProduct,
    material: defaultColor || "PLA",
    size: defaultSize || "Standard",
    quantity: defaultQuantity || 1,
    message: defaultProduct ? `Hi, I am interested in custom order for ${defaultProduct}.` : "",
  });
  const [referenceImage, setReferenceImage] = useState(defaultImage);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setSubmitted(false);
      setError("");
      setReferenceImage(defaultImage);
      const specParts = [
        defaultPrice ? `Price: ₹${defaultPrice}` : "",
        defaultColor ? `Color: ${defaultColor}` : "",
        defaultSize ? `Size: ${defaultSize}` : "",
        defaultQuantity ? `Qty: ${defaultQuantity}` : "",
      ].filter(Boolean);
      setFormData((prev) => ({
        ...prev,
        inquiryType: defaultInquiryType || (whatsappMode ? "whatsapp" : "custom"),
        product: defaultProduct,
        material: defaultColor || prev.material || "PLA",
        size: defaultSize || "Standard",
        quantity: defaultQuantity || 1,
        message: defaultProduct
          ? `Hi, I am interested in "${defaultProduct}"${specParts.length ? ` (${specParts.join(" | ")})` : ""}.`
          : "",
      }));
    }
  }, [isOpen, defaultProduct, defaultImage, defaultQuantity, defaultColor, defaultSize, defaultPrice, defaultInquiryType, whatsappMode]);

  if (!isOpen) return null;

  const buildPublicUrl = (pathOrUrl: string) => {
    if (!pathOrUrl) return "";
    const siteOrigin = (import.meta.env.VITE_SITE_URL || window.location.origin).replace(/\/+$/, "");
    if (/^https?:\/\//i.test(pathOrUrl)) {
      try {
        const parsed = new URL(pathOrUrl);
        if (import.meta.env.VITE_SITE_URL) {
          return encodeURI(`${siteOrigin}${parsed.pathname}${parsed.search}`);
        }
        return encodeURI(pathOrUrl);
      } catch {
        return encodeURI(pathOrUrl);
      }
    }
    const normalized = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
    return encodeURI(`${siteOrigin}${normalized}`);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validateContactFields = () => {
    if (formData.name.trim().length < 2) {
      setError("Please enter your full name before proceeding.");
      return false;
    }
    const phoneDigits = formData.phone.replace(/[^0-9]/g, "");
    if (phoneDigits.length < 10) {
      setError("Please enter a valid 10-digit mobile / WhatsApp number.");
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      setError("Please enter a valid email address.");
      return false;
    }
    return true;
  };

  const handleSaveInquiry = async (asWhatsapp = false) => {
    if (!validateContactFields()) return false;
    setLoading(true);
    setError("");
    const fullImageUrl = buildPublicUrl(referenceImage);
    const fullProductUrl = buildPublicUrl(defaultProductUrl);
    const baseMsg =
      formData.message ||
      (asWhatsapp ? "Customer requested WhatsApp inquiry." : "Custom quote inquiry.");
    const fullMessage = fullProductUrl
      ? `${baseMsg}\n\nProduct Link:\n${fullProductUrl}`
      : baseMsg;
    try {
      await inquiriesAPI.create({
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        inquiryType: asWhatsapp ? "whatsapp" : formData.inquiryType,
        source: asWhatsapp ? "whatsapp" : "website",
        productName: formData.product || (asWhatsapp ? "WhatsApp Inquiry" : "Custom Quote"),
        preferredColour: formData.material,
        preferredSize: formData.size,
        quantity: Number(formData.quantity) || 1,
        message: fullMessage,
        referenceImage: fullImageUrl,
      });
      return true;
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to submit inquiry. Please check your connection and try again.");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (whatsappMode) {
      await handleWhatsAppDirect(false);
      return;
    }
    const ok = await handleSaveInquiry(false);
    if (ok) {
      setSubmitted(true);
    }
  };

  const openWhatsAppWindow = () => {
    const phone = import.meta.env.VITE_WHATSAPP_NUMBER || "918128355328";
    const fullImageUrl = buildPublicUrl(referenceImage);
    const fullProductUrl = buildPublicUrl(defaultProductUrl);
    const lines = [
      "Hello 3D Unity! I would like to inquire:",
      `Name: ${formData.name.trim()}`,
      `Mobile: ${formData.phone.trim()}`,
      `Email: ${formData.email.trim()}`,
      formData.product ? `Product: ${formData.product}` : "",
      defaultPrice ? `Price: ₹${defaultPrice}` : "",
      `Color / Material: ${formData.material}`,
      formData.size ? `Size: ${formData.size}` : "",
      `Qty: ${formData.quantity}`,
      `Details: ${formData.message || "Custom 3D requirement"}`,
      fullProductUrl ? `\nProduct Link:\n${fullProductUrl}` : "",
      fullImageUrl ? `\nReference Image:\n${fullImageUrl}` : "",
    ].filter(Boolean);
    const text = encodeURIComponent(lines.join("\n"));
    window.open(`https://wa.me/${phone}?text=${text}`, "_blank");
  };

  const handleWhatsAppDirect = async (skipSave = false) => {
    if (!skipSave) {
      if (!validateContactFields()) return;
      await handleSaveInquiry(true);
    }
    openWhatsAppWindow();
    onClose();
  };

  return (
    <div className="quote-modal-overlay">
      <div className="quote-modal-card">
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: "20px",
            right: "20px",
            background: "#f1f5f9",
            border: "none",
            borderRadius: "50%",
            width: "36px",
            height: "36px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            color: "#64748b",
          }}
        >
          <X size={20} />
        </button>

        {submitted ? (
          <div style={{ textAlign: "center", padding: "30px 10px" }}>
            <div style={{
              width: "64px",
              height: "64px",
              borderRadius: "50%",
              background: "#dcfce7",
              color: "#16a34a",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 20px",
            }}>
              <Check size={32} />
            </div>
            <h3 style={{ fontSize: "1.5rem", fontWeight: 700, color: "#0f172a", marginBottom: "10px" }}>Quote Request Received!</h3>
            <p style={{ color: "#64748b", fontSize: "0.95rem", lineHeight: 1.6, marginBottom: "24px" }}>
              Thank you for sharing your requirements. Our 3D printing engineering team will review your specifications and get in touch within 2-4 hours.
            </p>
            <div className="responsive-cta-group" style={{ justifyContent: "center" }}>
              <button onClick={() => handleWhatsAppDirect(true)} className="btn-primary-gradient" style={{ background: "#25d366" }}>
                <WhatsAppIcon size={18} /> Chat Directly on WhatsApp
              </button>
              <button onClick={onClose} className="btn-secondary-outline">Close</button>
            </div>
          </div>
        ) : (
          <div>
            <div style={{ marginBottom: "20px" }}>
              <span className="hero-badge">
                {whatsappMode ? "WHATSAPP INQUIRY • CUSTOMER DETAILS" : "FAST ESTIMATE & SLICING"}
              </span>
              <h2 style={{ fontSize: "1.65rem", fontWeight: 700, color: "#071328", margin: "4px 0 8px" }}>
                {whatsappMode ? "Enter Your Details for WhatsApp Inquiry" : "Get a Custom 3D Quote"}
              </h2>
              <p style={{ color: "#64748b", fontSize: "0.9rem", margin: 0 }}>
                {whatsappMode
                  ? "Please enter your name, mobile number, and email address before continuing to WhatsApp so our team can contact you directly."
                  : "Upload or describe your model requirements. We will analyze volume, material and deliver a transparent estimate."}
              </p>
            </div>

            {(referenceImage || formData.product) && (
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                background: "#f8fafc",
                border: "1px solid #e2e8f0",
                borderRadius: "12px",
                padding: "10px 12px",
                marginBottom: "16px",
              }}>
                {referenceImage && (
                  <img
                    src={referenceImage}
                    alt={formData.product || "Selected creation"}
                    style={{ width: "52px", height: "52px", borderRadius: "8px", objectFit: "contain", background: "#ffffff", flexShrink: 0 }}
                  />
                )}
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#0084ff", textTransform: "uppercase" }}>
                    Reference Product
                  </div>
                  <div style={{ fontSize: "0.92rem", fontWeight: 700, color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {formData.product || "Selected Gallery Creation"}
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div style={{ background: "#fee2e2", color: "#dc2626", padding: "10px 14px", borderRadius: "10px", fontSize: "0.85rem", marginBottom: "16px" }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="quote-form-grid">
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, color: "#334155", marginBottom: "4px" }}>Your Name *</label>
                  <input
                    type="text"
                    name="name"
                    required
                    placeholder="Enter your name"
                    value={formData.name}
                    onChange={handleChange}
                    style={{
                      width: "100%",
                      padding: "10px 14px",
                      borderRadius: "10px",
                      border: "1.5px solid #cbd5e1",
                      fontSize: "0.9rem",
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, color: "#334155", marginBottom: "4px" }}>Mobile / WhatsApp No *</label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    placeholder="+91 98765 43210"
                    value={formData.phone}
                    onChange={handleChange}
                    style={{
                      width: "100%",
                      padding: "10px 14px",
                      borderRadius: "10px",
                      border: "1.5px solid #cbd5e1",
                      fontSize: "0.9rem",
                    }}
                  />
                </div>
              </div>

              <div className="quote-form-grid">
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, color: "#334155", marginBottom: "4px" }}>Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    style={{
                      width: "100%",
                      padding: "10px 14px",
                      borderRadius: "10px",
                      border: "1.5px solid #cbd5e1",
                      fontSize: "0.9rem",
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, color: "#334155", marginBottom: "4px" }}>Inquiry Category</label>
                  <select
                    name="inquiryType"
                    value={formData.inquiryType}
                    onChange={handleChange}
                    style={{
                      width: "100%",
                      padding: "10px 14px",
                      borderRadius: "10px",
                      border: "1.5px solid #cbd5e1",
                      fontSize: "0.9rem",
                      background: "#ffffff",
                    }}
                  >
                    <option value="whatsapp">WhatsApp Inquiry</option>
                    <option value="custom">Custom 3D Printing</option>
                    <option value="product">Product Inquire / Bulk</option>
                    <option value="service">CAD Modeling & Design</option>
                    <option value="general">General Support</option>
                  </select>
                </div>
              </div>

              <div className="quote-form-grid">
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, color: "#334155", marginBottom: "4px" }}>Preferred Material</label>
                  <select
                    name="material"
                    value={formData.material}
                    onChange={handleChange}
                    style={{
                      width: "100%",
                      padding: "10px 14px",
                      borderRadius: "10px",
                      border: "1.5px solid #cbd5e1",
                      fontSize: "0.9rem",
                      background: "#ffffff",
                    }}
                  >
                    <option value="PLA">PLA (Standard & Decor)</option>
                    <option value="PETG">PETG (Durable & Heat)</option>
                    <option value="ABS">ABS (Engineering Parts)</option>
                    <option value="Resin">Ultra-HD SLA Resin</option>
                    <option value="Other">Not Sure (Advise Me)</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, color: "#334155", marginBottom: "4px" }}>Quantity</label>
                  <input
                    type="number"
                    name="quantity"
                    min="1"
                    value={formData.quantity}
                    onChange={handleChange}
                    style={{
                      width: "100%",
                      padding: "10px 14px",
                      borderRadius: "10px",
                      border: "1.5px solid #cbd5e1",
                      fontSize: "0.9rem",
                    }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: "20px" }}>
                <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, color: "#334155", marginBottom: "4px" }}>Project Requirements / Dimensions / Notes</label>
                <textarea
                  name="message"
                  rows={3}
                  placeholder="Tell us about the size, dimensions, intended use or link to 3D STL files..."
                  value={formData.message}
                  onChange={handleChange}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: "10px",
                    border: "1.5px solid #cbd5e1",
                    fontSize: "0.9rem",
                  }}
                />
              </div>

              <div className="responsive-cta-group">
                {whatsappMode ? (
                  <>
                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-primary-gradient"
                      style={{
                        flex: 1,
                        background: "#25d366",
                        padding: "12px 20px",
                        boxShadow: "0 4px 14px rgba(37, 211, 102, 0.3)",
                      }}
                    >
                      <WhatsAppIcon size={18} /> {loading ? "Opening WhatsApp..." : "Continue to WhatsApp"}
                    </button>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={async () => {
                        const ok = await handleSaveInquiry(false);
                        if (ok) setSubmitted(true);
                      }}
                      className="btn-secondary-outline"
                      style={{ padding: "12px 18px" }}
                    >
                      <Send size={16} /> Submit Only
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-primary-gradient"
                      style={{ flex: 1, padding: "12px 20px" }}
                    >
                      <Send size={18} /> {loading ? "Submitting..." : "Submit Quote Request"}
                    </button>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => handleWhatsAppDirect(false)}
                      className="btn-primary-gradient"
                      style={{
                        background: "#25d366",
                        padding: "12px 20px",
                        boxShadow: "0 4px 14px rgba(37, 211, 102, 0.3)",
                      }}
                    >
                      <WhatsAppIcon size={18} /> WhatsApp
                    </button>
                  </>
                )}
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuoteModal;
