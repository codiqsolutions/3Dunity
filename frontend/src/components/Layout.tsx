import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import TopBar from "./TopBar";
import NavBar from "./NavBar";
import Footer from "./Footer";
import WhatsAppButton from "./WhatsAppButton";
import { QuoteModal } from "./QuoteModal";

export interface QuoteModalOptions {
  product?: string;
  image?: string;
  productUrl?: string;
  quantity?: number;
  color?: string;
  size?: string;
  price?: number;
  inquiryType?: string;
  whatsappMode?: boolean;
}

export const Layout: React.FC = () => {
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quoteDefaults, setQuoteDefaults] = useState<QuoteModalOptions>({});

  const handleOpenQuote = (options?: QuoteModalOptions) => {
    setQuoteDefaults(options || {});
    setQuoteOpen(true);
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <TopBar />
      <NavBar onOpenQuote={() => handleOpenQuote()} />
      <main style={{ flex: 1 }}>
        <Outlet context={{ openQuote: handleOpenQuote }} />
      </main>
      <Footer />
      <WhatsAppButton onOpenWhatsApp={() => handleOpenQuote({ whatsappMode: true, inquiryType: "whatsapp" })} />
      <QuoteModal
        isOpen={quoteOpen}
        onClose={() => setQuoteOpen(false)}
        defaultProduct={quoteDefaults.product}
        defaultImage={quoteDefaults.image}
        defaultProductUrl={quoteDefaults.productUrl}
        defaultQuantity={quoteDefaults.quantity}
        defaultColor={quoteDefaults.color}
        defaultSize={quoteDefaults.size}
        defaultPrice={quoteDefaults.price}
        defaultInquiryType={quoteDefaults.inquiryType}
        whatsappMode={quoteDefaults.whatsappMode}
      />
    </div>
  );
};

export default Layout;
