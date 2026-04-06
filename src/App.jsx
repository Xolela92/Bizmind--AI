import { useState, useEffect, useRef } from "react";
import { Analytics } from "@vercel/analytics/react";

// ─── CONFIGURATION ──────────────────────────────────────────────────────────
const CONFIG = {
  PRODUCT_NAME: "BizMind AI",
  TAGLINE: "The Complete AI Business Suite",
  PRICE: 4.99,
  CURRENCY: "USD",
  PAYPAL_CLIENT_ID: "YOUR_PAYPAL_CLIENT_ID", // ← Replace with your PayPal Client ID
  OWNER_PASSWORD: "BizMind2026!", // ← Change this to your own password
  SESSION_HOURS: 24,
};

// ─── TOOLS ──────────────────────────────────────────────────────────────────
const TOOLS = [
  { id: "bizplan", icon: "📋", label: "Business Plan", color: "#D4AF37", desc: "Generate investor-ready business plans" },
  { id: "marketing", icon: "📣", label: "Marketing Copy", color: "#C0813A", desc: "Ad copy, slogans & campaigns" },
  { id: "email", icon: "✉️", label: "Email Writer", color: "#8B6914", desc: "Professional emails in seconds" },
  { id: "invoice", icon: "🧾", label: "Invoice Builder", color: "#A0784A", desc: "Create and format invoices" },
  { id: "hr", icon: "👥", label: "HR Policies", color: "#6B5B3E", desc: "Employee handbooks & policies" },
  { id: "financial", icon: "📊", label: "Financial Advisor", color: "#B8860B", desc: "Cash flow & financial guidance" },
  { id: "legal", icon: "⚖️", label: "Legal Drafts", color: "#967E55", desc: "Contracts, NDAs & agreements" },
  { id: "social", icon: "📱", label: "Social Media", color: "#C9A84C", desc: "Posts, captions & content plans" },
];

const TOOL_PROMPTS = {
  bizplan: (i) => `You are an expert business consultant. Create a comprehensive, professional business plan based on: "${i}". Include: Executive Summary, Company Description, Market Analysis, Products/Services, Marketing Strategy, Financial Projections, and Implementation Timeline. Format clearly with headers.`,
  marketing: (i) => `You are a world-class marketing copywriter. Create compelling marketing copy for: "${i}". Include: a punchy headline, 3 tagline variations, a 30-second elevator pitch, and a social media ad copy set (Facebook, Instagram, LinkedIn). Make it persuasive and conversion-focused.`,
  email: (i) => `You are a professional business communication expert. Write a polished, professional email for the following situation: "${i}". Include subject line, greeting, body with clear purpose, call to action, and professional sign-off. Offer 2 tone variations: formal and friendly.`,
  invoice: (i) => `You are a business accounting assistant. Create a detailed invoice template based on: "${i}". Format it professionally with line items, subtotals, taxes, payment terms, and notes. Present it clearly formatted as if it were a real invoice document.`,
  hr: (i) => `You are an experienced HR consultant and employment law specialist. Draft a professional HR policy document for: "${i}". Include purpose, scope, policy details, employee responsibilities, enforcement, and acknowledgment section. Make it legally sensible and clear.`,
  financial: (i) => `You are a certified financial advisor specializing in small to medium businesses. Provide detailed financial guidance for: "${i}". Include analysis, recommendations, risk considerations, cash flow advice, and actionable next steps. Be specific and practical.`,
  legal: (i) => `You are a business law specialist. Draft a professional legal document for: "${i}". Include all standard clauses, definitions, terms, obligations, dispute resolution, and signature blocks. Add a disclaimer that this is a template and professional legal review is recommended.`,
  social: (i) => `You are a social media strategist. Create a complete social media content plan for: "${i}". Include: 5 post ideas with captions for Instagram, 3 LinkedIn posts, 3 Twitter/X posts, 2 Facebook posts, and a 2-week posting schedule. Include relevant hashtags and engagement tips.`,
};

// ─── UTILS ──────────────────────────────────────────────────────────────────
const getStorage = async (key) => { try { const r = await window.storage.get(key); return r ? JSON.parse(r.value) : null; } catch { return null; } };
const setStorage = async (key, val) => { try { await window.storage.set(key, JSON.stringify(val)); } catch { /* ignore storage errors */ } };

const callClaude = async (prompt) => {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  const data = await res.json();
  return data.content?.map(b => b.text || "").join("") || "No response received.";
};

// ─── PAYPAL LOADER ──────────────────────────────────────────────────────────
const loadPayPal = (clientId) => new Promise((resolve, reject) => {
  if (window.paypal) { resolve(window.paypal); return; }
  const script = document.createElement("script");
  script.src = `https://www.paypal.com/sdk/js?client-id=${clientId}&currency=USD`;
  script.onload = () => resolve(window.paypal);
  script.onerror = reject;
  document.body.appendChild(script);
});

// ═══════════════════════════════════════════════════════════════════════════════
// COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════════

// ─── TERMS MODAL ────────────────────────────────────────────────────────────
function TermsModal({ onClose }) {
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.85)", zIndex:1000, display:"flex", alignItems:"center", justifyContent:"center", padding:"20px" }}>
      <div style={{ background:"#0D0D0D", border:"1px solid #D4AF37", borderRadius:"12px", maxWidth:"700px", width:"100%", maxHeight:"85vh", overflow:"hidden", display:"flex", flexDirection:"column" }}>
        <div style={{ padding:"24px 28px 16px", borderBottom:"1px solid #2A2A2A", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <h2 style={{ color:"#D4AF37", fontFamily:"Georgia, serif", fontSize:"1.3rem", margin:0 }}>Terms & Conditions — {CONFIG.PRODUCT_NAME}</h2>
          <button onClick={onClose} style={{ background:"none", border:"1px solid #555", color:"#aaa", borderRadius:"6px", padding:"4px 12px", cursor:"pointer", fontSize:"0.9rem" }}>Close</button>
        </div>
        <div style={{ overflowY:"auto", padding:"24px 28px", color:"#bbb", fontSize:"0.82rem", lineHeight:"1.7", fontFamily:"Georgia, serif" }}>
          <p style={{ color:"#888", marginTop:0 }}>Last Updated: April 6, 2026 &nbsp;|&nbsp; Effective Date: April 6, 2026</p>

          {[
            ["1. Agreement to Terms", `By accessing or using ${CONFIG.PRODUCT_NAME} ("the Service," "Platform," or "Software"), you ("User," "Business," or "Customer") agree to be bound by these Terms and Conditions ("Terms"). If you do not agree, you may not use the Service. These Terms constitute a legally binding agreement between you and ${CONFIG.PRODUCT_NAME} ("Company," "we," "us," or "our").`],
            ["2. Description of Service", `${CONFIG.PRODUCT_NAME} is an AI-powered business productivity platform that provides tools including but not limited to: business plan generation, marketing copy creation, HR policy drafting, financial guidance, legal document templates, email writing assistance, invoice creation, and social media content planning. The Service is powered by third-party artificial intelligence technology and is intended as an assistive tool for business professionals.`],
            ["3. License and Permitted Use", `Subject to full payment of applicable fees, we grant you a limited, non-exclusive, non-transferable, revocable license to access and use the Service for your internal business purposes during the applicable session or subscription period. You may not: (a) resell, sublicense, or redistribute access to the Service; (b) use the Service to develop a competing product; (c) reverse engineer or attempt to extract source code; (d) use automated means to access the Service in excess of permitted usage; or (e) use the Service for any unlawful purpose.`],
            ["4. Payment Terms", `The Service operates on a pay-per-use model at ${CONFIG.CURRENCY} $${CONFIG.PRICE} per ${CONFIG.SESSION_HOURS}-hour session. All payments are processed securely through PayPal. Payments are non-refundable once a session is activated and AI outputs have been generated. We reserve the right to modify pricing with 30 days' notice. Failed or disputed payments will result in immediate suspension of access. You are responsible for all applicable taxes.`],
            ["5. AI-Generated Content Disclaimer", `IMPORTANT: All content generated by the Service is produced by artificial intelligence and is provided for informational and assistive purposes ONLY. ${CONFIG.PRODUCT_NAME} makes NO representations or warranties regarding the accuracy, completeness, legality, or fitness for any particular purpose of AI-generated content. AI-generated legal documents, financial advice, HR policies, and business plans are TEMPLATES ONLY and do NOT constitute professional legal, financial, tax, or business advice. You MUST consult qualified licensed professionals (attorneys, accountants, financial advisors) before implementing any AI-generated content in your business. The Company shall NOT be liable for any decisions made based on AI-generated content.`],
            ["6. Intellectual Property", `You retain ownership of all inputs you provide to the Service. You own the AI-generated outputs produced using your inputs, subject to our license rights. We retain all rights to the Platform, its underlying technology, branding, and infrastructure. You grant us a limited license to process your inputs solely to provide the Service. You must not claim that AI-generated content was authored by a human professional in any context where such misrepresentation would be misleading or fraudulent.`],
            ["7. Data Privacy & Security", `We collect only the data necessary to provide the Service, including payment information (processed by PayPal and not stored by us), usage data, and content inputs. We do not sell your personal data to third parties. Session inputs may be used in anonymized form to improve Service quality. By using the Service, you consent to our data practices. We implement industry-standard security measures but cannot guarantee absolute security. You are responsible for the confidentiality of any sensitive business information you input into the Service.`],
            ["8. Prohibited Conduct", `You agree NOT to use the Service to: generate content that is defamatory, harassing, or threatening; create fraudulent documents intended to deceive third parties; generate content that violates any applicable law or regulation; infringe upon the intellectual property rights of others; circumvent, disable, or interfere with security-related features; or generate spam or unsolicited commercial communications at scale.`],
            ["9. Limitation of Liability", `TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, THE COMPANY SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, PUNITIVE, OR EXEMPLARY DAMAGES, INCLUDING BUT NOT LIMITED TO LOSS OF PROFITS, DATA, BUSINESS OPPORTUNITIES, OR GOODWILL, ARISING FROM YOUR USE OF OR INABILITY TO USE THE SERVICE. OUR TOTAL LIABILITY SHALL NOT EXCEED THE AMOUNT PAID BY YOU IN THE THREE (3) MONTHS PRECEDING THE CLAIM.`],
            ["10. Indemnification", `You agree to indemnify, defend, and hold harmless ${CONFIG.PRODUCT_NAME}, its owners, operators, employees, and affiliates from and against any claims, damages, liabilities, costs, and expenses (including reasonable attorneys' fees) arising from: (a) your use of the Service; (b) your violation of these Terms; (c) your violation of any third-party rights; or (d) any content you submit to or generate using the Service.`],
            ["11. Modifications to Service & Terms", `We reserve the right to modify, suspend, or discontinue the Service at any time with reasonable notice. We may update these Terms periodically. Continued use of the Service after modifications constitutes acceptance of revised Terms. Material changes will be communicated via the Platform.`],
            ["12. Governing Law & Dispute Resolution", `These Terms shall be governed by and construed in accordance with the laws of the United States. Any disputes arising from these Terms or use of the Service shall first be attempted to be resolved through good-faith negotiation. If unresolved, disputes shall be submitted to binding arbitration under the rules of the American Arbitration Association. You waive any right to participate in class action lawsuits.`],
            ["13. Entire Agreement", `These Terms, together with our Privacy Policy, constitute the entire agreement between you and ${CONFIG.PRODUCT_NAME} regarding use of the Service and supersede all prior agreements. If any provision is found unenforceable, the remaining provisions shall remain in full force. Our failure to enforce any right shall not constitute a waiver.`],
            ["14. Contact", `For questions regarding these Terms, payment issues, or service concerns, contact us through the Platform's official support channel. We aim to respond to all inquiries within 2 business days.`],
          ].map(([title, text]) => (
            <div key={title} style={{ marginBottom:"20px" }}>
              <h3 style={{ color:"#D4AF37", fontSize:"0.9rem", margin:"0 0 6px 0", fontFamily:"Georgia, serif" }}>{title}</h3>
              <p style={{ margin:0 }}>{text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── LANDING PAGE ────────────────────────────────────────────────────────────
function LandingPage({ onPaid, onOwner, onTerms }) {
  const paypalRef = useRef(null);
  const [ppError, setPpError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (CONFIG.PAYPAL_CLIENT_ID === "YOUR_PAYPAL_CLIENT_ID") {
      setPpError("demo");
      setLoading(false);
      return;
    }
    loadPayPal(CONFIG.PAYPAL_CLIENT_ID).then((paypal) => {
      paypal.Buttons({
        style: { layout: "vertical", color: "gold", shape: "rect", label: "pay" },
        createOrder: (data, actions) => actions.order.create({
          purchase_units: [{ amount: { value: CONFIG.PRICE.toString() }, description: `${CONFIG.PRODUCT_NAME} — ${CONFIG.SESSION_HOURS}hr Session` }],
        }),
        onApprove: async (data, actions) => {
          const order = await actions.order.capture();
          if (order.status === "COMPLETED") {
            const stats = await getStorage("bizmind_stats") || { sessions: 0, revenue: 0, history: [] };
            stats.sessions += 1;
            stats.revenue = parseFloat((stats.revenue + CONFIG.PRICE).toFixed(2));
            stats.history.unshift({ date: new Date().toISOString(), id: order.id, amount: CONFIG.PRICE });
            if (stats.history.length > 100) stats.history = stats.history.slice(0, 100);
            await setStorage("bizmind_stats", stats);
            onPaid();
          }
        },
        onError: () => setPpError("Payment failed. Please try again."),
      }).render(paypalRef.current);
      setLoading(false);
    }).catch(() => { setPpError("Could not load PayPal. Check your Client ID."); setLoading(false); });
  }, [onPaid]);

  const demoAccess = async () => {
    const stats = await getStorage("bizmind_stats") || { sessions: 0, revenue: 0, history: [] };
    stats.sessions += 1;
    stats.revenue = parseFloat((stats.revenue + CONFIG.PRICE).toFixed(2));
    stats.history.unshift({ date: new Date().toISOString(), id: "DEMO-" + Date.now(), amount: CONFIG.PRICE });
    await setStorage("bizmind_stats", stats);
    onPaid();
  };

  return (
    <div style={{ minHeight:"100vh", background:"#080808", color:"#E8E0D0", fontFamily:"'Georgia', serif", overflow:"hidden" }}>
      {/* Background */}
      <div style={{ position:"fixed", inset:0, background:"radial-gradient(ellipse 80% 60% at 50% -10%, rgba(212,175,55,0.12) 0%, transparent 70%)", pointerEvents:"none" }} />

      {/* Nav */}
      <nav style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"20px 40px", borderBottom:"1px solid rgba(212,175,55,0.15)", position:"relative", zIndex:10 }}>
        <div style={{ display:"flex", alignItems:"center", gap:"10px" }}>
          <span style={{ fontSize:"1.5rem" }}>⚡</span>
          <span style={{ color:"#D4AF37", fontWeight:"700", fontSize:"1.2rem", letterSpacing:"0.05em" }}>{CONFIG.PRODUCT_NAME}</span>
        </div>
        <div style={{ display:"flex", gap:"16px" }}>
          <button onClick={onTerms} style={{ background:"none", border:"1px solid rgba(212,175,55,0.3)", color:"#999", padding:"7px 16px", borderRadius:"6px", cursor:"pointer", fontSize:"0.8rem" }}>Terms & Conditions</button>
          <button onClick={onOwner} style={{ background:"rgba(212,175,55,0.1)", border:"1px solid rgba(212,175,55,0.4)", color:"#D4AF37", padding:"7px 16px", borderRadius:"6px", cursor:"pointer", fontSize:"0.8rem" }}>Owner Login</button>
        </div>
      </nav>

      {/* Hero */}
      <div style={{ textAlign:"center", padding:"80px 24px 40px", position:"relative", zIndex:5 }}>
        <div style={{ display:"inline-block", background:"rgba(212,175,55,0.08)", border:"1px solid rgba(212,175,55,0.2)", borderRadius:"100px", padding:"6px 20px", fontSize:"0.78rem", color:"#D4AF37", letterSpacing:"0.15em", textTransform:"uppercase", marginBottom:"28px" }}>
          AI-Powered Business Intelligence
        </div>
        <h1 style={{ fontSize:"clamp(2.2rem,6vw,4.5rem)", fontWeight:"400", lineHeight:"1.15", margin:"0 0 20px", color:"#F0E8D0" }}>
          Every Business Tool<br />
          <span style={{ color:"#D4AF37", fontStyle:"italic" }}>Your Business Needs.</span>
        </h1>
        <p style={{ fontSize:"1.05rem", color:"#999", maxWidth:"520px", margin:"0 auto 50px", lineHeight:"1.7" }}>
          Generate business plans, marketing copy, HR policies, legal drafts, invoices and more — powered by cutting-edge AI. Built for entrepreneurs and enterprises alike.
        </p>

        {/* Pricing Card */}
        <div style={{ maxWidth:"380px", margin:"0 auto", background:"linear-gradient(145deg, #141410, #1A1A14)", border:"1px solid rgba(212,175,55,0.35)", borderRadius:"16px", padding:"36px 32px" }}>
          <div style={{ fontSize:"0.78rem", color:"#D4AF37", letterSpacing:"0.15em", textTransform:"uppercase", marginBottom:"12px" }}>One-Time Session Access</div>
          <div style={{ fontSize:"3.2rem", fontWeight:"700", color:"#F0E8D0", lineHeight:1, marginBottom:"4px" }}>
            ${CONFIG.PRICE}
          </div>
          <div style={{ color:"#777", fontSize:"0.85rem", marginBottom:"28px" }}>per {CONFIG.SESSION_HOURS}-hour unlimited session</div>
          <ul style={{ textAlign:"left", listStyle:"none", padding:0, margin:"0 0 28px", display:"flex", flexDirection:"column", gap:"10px" }}>
            {["8 AI Business Tools", "Unlimited AI outputs per session", "Download & copy all results", "No subscription required", "PayPal secure checkout"].map(f => (
              <li key={f} style={{ display:"flex", gap:"10px", color:"#ccc", fontSize:"0.88rem", alignItems:"center" }}>
                <span style={{ color:"#D4AF37", fontSize:"0.75rem" }}>✦</span> {f}
              </li>
            ))}
          </ul>

          {loading && <div style={{ color:"#888", fontSize:"0.85rem", padding:"20px 0" }}>Loading payment...</div>}
          {ppError === "demo" ? (
            <div>
              <button onClick={demoAccess} style={{ width:"100%", background:"linear-gradient(135deg,#C9A84C,#D4AF37)", border:"none", color:"#000", padding:"15px", borderRadius:"10px", fontSize:"1rem", fontWeight:"700", cursor:"pointer", letterSpacing:"0.05em" }}>
                ▶ Try Demo Access
              </button>
              <p style={{ color:"#666", fontSize:"0.75rem", marginTop:"12px" }}>Demo mode — add your PayPal Client ID to enable live payments</p>
            </div>
          ) : ppError ? (
            <p style={{ color:"#e57373", fontSize:"0.82rem" }}>{ppError}</p>
          ) : null}
          <div ref={paypalRef} style={{ display: ppError ? "none" : "block" }} />
          <p style={{ color:"#555", fontSize:"0.72rem", marginTop:"16px" }}>
            By paying you agree to our{" "}
            <span onClick={onTerms} style={{ color:"#D4AF37", cursor:"pointer", textDecoration:"underline" }}>Terms & Conditions</span>
          </p>
        </div>
      </div>

      {/* Tools Grid */}
      <div style={{ padding:"60px 24px 80px", maxWidth:"900px", margin:"0 auto" }}>
        <h2 style={{ textAlign:"center", color:"#D4AF37", fontWeight:"400", fontSize:"1.5rem", marginBottom:"10px" }}>8 Powerful Business Modules</h2>
        <p style={{ textAlign:"center", color:"#666", fontSize:"0.88rem", marginBottom:"40px" }}>Everything you need to operate, grow and protect your business</p>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))", gap:"16px" }}>
          {TOOLS.map(t => (
            <div key={t.id} style={{ background:"#111", border:"1px solid #222", borderRadius:"12px", padding:"22px 20px", transition:"border-color 0.2s" }}
              onMouseEnter={e => e.currentTarget.style.borderColor="#D4AF37"}
              onMouseLeave={e => e.currentTarget.style.borderColor="#222"}>
              <div style={{ fontSize:"1.8rem", marginBottom:"10px" }}>{t.icon}</div>
              <div style={{ color:"#F0E8D0", fontWeight:"600", fontSize:"0.95rem", marginBottom:"6px" }}>{t.label}</div>
              <div style={{ color:"#777", fontSize:"0.8rem" }}>{t.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── BUSINESS SUITE ──────────────────────────────────────────────────────────
function BusinessSuite({ onLogout }) {
  const [activeTool, setActiveTool] = useState(TOOLS[0]);
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [copied, setCopied] = useState(false);

  const generate = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setOutput("");
    try {
      const prompt = TOOL_PROMPTS[activeTool.id](input);
      const result = await callClaude(prompt);
      setOutput(result);
      setHistory(h => [{ tool: activeTool.label, input: input.slice(0, 60), time: new Date().toLocaleTimeString() }, ...h].slice(0, 10));
      // Track tool usage
      const stats = await getStorage("bizmind_stats") || {};
      const tools = stats.toolUsage || {};
      tools[activeTool.id] = (tools[activeTool.id] || 0) + 1;
      await setStorage("bizmind_stats", { ...stats, toolUsage: tools });
    } catch (e) {
      setOutput("Error generating content. Please try again.");
    }
    setLoading(false);
  };

  const copy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ minHeight:"100vh", background:"#080808", color:"#E8E0D0", fontFamily:"Georgia, serif", display:"flex" }}>
      {/* Sidebar */}
      <div style={{ width:"220px", flexShrink:0, background:"#0D0D0D", borderRight:"1px solid #1E1E1E", display:"flex", flexDirection:"column", padding:"20px 0" }}>
        <div style={{ padding:"0 20px 24px", borderBottom:"1px solid #1E1E1E" }}>
          <div style={{ color:"#D4AF37", fontWeight:"700", fontSize:"1rem", letterSpacing:"0.05em" }}>⚡ {CONFIG.PRODUCT_NAME}</div>
          <div style={{ color:"#555", fontSize:"0.72rem", marginTop:"4px" }}>Business Suite</div>
        </div>
        <div style={{ flex:1, overflowY:"auto", padding:"12px 0" }}>
          {TOOLS.map(t => (
            <button key={t.id} onClick={() => { setActiveTool(t); setOutput(""); setInput(""); }}
              style={{ width:"100%", display:"flex", alignItems:"center", gap:"10px", padding:"11px 20px", background: activeTool.id === t.id ? "rgba(212,175,55,0.08)" : "none", border:"none", borderLeft: activeTool.id === t.id ? "2px solid #D4AF37" : "2px solid transparent", color: activeTool.id === t.id ? "#D4AF37" : "#888", cursor:"pointer", textAlign:"left", fontSize:"0.85rem", transition:"all 0.15s" }}>
              <span>{t.icon}</span> {t.label}
            </button>
          ))}
        </div>
        <div style={{ padding:"16px 20px", borderTop:"1px solid #1E1E1E" }}>
          <button onClick={onLogout} style={{ background:"none", border:"1px solid #333", color:"#666", padding:"8px 14px", borderRadius:"6px", cursor:"pointer", fontSize:"0.78rem", width:"100%" }}>⬅ Exit Session</button>
        </div>
      </div>

      {/* Main */}
      <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden" }}>
        {/* Header */}
        <div style={{ padding:"20px 32px", borderBottom:"1px solid #1E1E1E", display:"flex", alignItems:"center", gap:"12px" }}>
          <span style={{ fontSize:"1.6rem" }}>{activeTool.icon}</span>
          <div>
            <h1 style={{ margin:0, fontSize:"1.1rem", color:"#F0E8D0", fontWeight:"600" }}>{activeTool.label}</h1>
            <p style={{ margin:0, color:"#666", fontSize:"0.8rem" }}>{activeTool.desc}</p>
          </div>
        </div>

        <div style={{ flex:1, overflow:"auto", padding:"28px 32px", display:"flex", flexDirection:"column", gap:"20px" }}>
          {/* Input */}
          <div>
            <label style={{ display:"block", color:"#999", fontSize:"0.8rem", marginBottom:"8px", letterSpacing:"0.05em", textTransform:"uppercase" }}>Describe your request</label>
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder={`Tell ${CONFIG.PRODUCT_NAME} what you need for ${activeTool.label.toLowerCase()}...`}
              style={{ width:"100%", minHeight:"110px", background:"#111", border:"1px solid #2A2A2A", borderRadius:"10px", padding:"16px", color:"#E8E0D0", fontSize:"0.92rem", fontFamily:"Georgia, serif", resize:"vertical", outline:"none", lineHeight:"1.6", boxSizing:"border-box" }}
              onFocus={e => e.target.style.borderColor="#D4AF37"}
              onBlur={e => e.target.style.borderColor="#2A2A2A"}
            />
          </div>
          <button onClick={generate} disabled={loading || !input.trim()}
            style={{ alignSelf:"flex-start", background: loading ? "#1A1A0A" : "linear-gradient(135deg,#B8860B,#D4AF37)", border:"none", color: loading ? "#666" : "#000", padding:"13px 32px", borderRadius:"8px", cursor: loading ? "not-allowed" : "pointer", fontWeight:"700", fontSize:"0.9rem", fontFamily:"Georgia, serif", letterSpacing:"0.05em", transition:"all 0.2s" }}>
            {loading ? "⏳ Generating..." : `✦ Generate ${activeTool.label}`}
          </button>

          {/* Output */}
          {(output || loading) && (
            <div style={{ background:"#0D0D0A", border:"1px solid #2A2A1A", borderRadius:"12px", overflow:"hidden" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"12px 20px", borderBottom:"1px solid #1E1E0E" }}>
                <span style={{ color:"#D4AF37", fontSize:"0.8rem", letterSpacing:"0.1em", textTransform:"uppercase" }}>AI Output</span>
                {output && (
                  <button onClick={copy} style={{ background:"rgba(212,175,55,0.1)", border:"1px solid rgba(212,175,55,0.3)", color:"#D4AF37", padding:"5px 14px", borderRadius:"5px", cursor:"pointer", fontSize:"0.75rem" }}>
                    {copied ? "✓ Copied!" : "⎘ Copy"}
                  </button>
                )}
              </div>
              <div style={{ padding:"20px", color:"#CCC", fontSize:"0.88rem", lineHeight:"1.8", whiteSpace:"pre-wrap", fontFamily:"Georgia, serif", maxHeight:"460px", overflowY:"auto" }}>
                {loading ? (
                  <div style={{ color:"#555", display:"flex", gap:"8px", alignItems:"center" }}>
                    <span style={{ animation:"pulse 1.5s infinite" }}>●</span>
                    <span style={{ animation:"pulse 1.5s infinite 0.3s" }}>●</span>
                    <span style={{ animation:"pulse 1.5s infinite 0.6s" }}>●</span>
                    <span style={{ marginLeft:"8px" }}>BizMind AI is thinking...</span>
                  </div>
                ) : output}
              </div>
            </div>
          )}

          {/* Session history */}
          {history.length > 0 && (
            <div>
              <div style={{ color:"#555", fontSize:"0.75rem", letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:"10px" }}>Session History</div>
              <div style={{ display:"flex", flexDirection:"column", gap:"6px" }}>
                {history.map((h, i) => (
                  <div key={i} style={{ display:"flex", gap:"12px", alignItems:"center", background:"#111", border:"1px solid #1E1E1E", borderRadius:"6px", padding:"8px 14px" }}>
                    <span style={{ color:"#D4AF37", fontSize:"0.75rem" }}>{h.tool}</span>
                    <span style={{ color:"#666", fontSize:"0.78rem", flex:1 }}>{h.input}...</span>
                    <span style={{ color:"#444", fontSize:"0.72rem" }}>{h.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <style>{`@keyframes pulse{0%,100%{opacity:0.3}50%{opacity:1}}`}</style>
    </div>
  );
}

// ─── OWNER DASHBOARD ─────────────────────────────────────────────────────────
function OwnerDashboard({ onBack }) {
  const [pw, setPw] = useState("");
  const [auth, setAuth] = useState(false);
  const [err, setErr] = useState("");
  const [stats, setStats] = useState(null);

  const login = () => {
    if (pw === CONFIG.OWNER_PASSWORD) {
      setAuth(true);
      loadStats();
    } else setErr("Incorrect password.");
  };

  const loadStats = async () => {
    const s = await getStorage("bizmind_stats") || { sessions: 0, revenue: 0, history: [], toolUsage: {} };
    setStats(s);
  };

  const topTool = stats?.toolUsage ? Object.entries(stats.toolUsage).sort((a,b)=>b[1]-a[1])[0] : null;
  const topToolName = topTool ? TOOLS.find(t=>t.id===topTool[0])?.label : "—";

  if (!auth) return (
    <div style={{ minHeight:"100vh", background:"#080808", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"Georgia, serif" }}>
      <div style={{ background:"#0D0D0D", border:"1px solid rgba(212,175,55,0.3)", borderRadius:"16px", padding:"48px 44px", width:"340px", textAlign:"center" }}>
        <div style={{ fontSize:"2rem", marginBottom:"12px" }}>🔐</div>
        <h2 style={{ color:"#D4AF37", fontWeight:"400", fontSize:"1.2rem", margin:"0 0 6px" }}>Owner Dashboard</h2>
        <p style={{ color:"#555", fontSize:"0.82rem", marginBottom:"28px" }}>Enter your owner password to view revenue & analytics</p>
        <input type="password" value={pw} onChange={e => { setPw(e.target.value); setErr(""); }} onKeyDown={e => e.key==="Enter"&&login()}
          placeholder="Password" style={{ width:"100%", background:"#141414", border:"1px solid #2A2A2A", borderRadius:"8px", padding:"12px 16px", color:"#E8E0D0", fontSize:"0.9rem", fontFamily:"Georgia, serif", outline:"none", boxSizing:"border-box", marginBottom:"12px" }} />
        {err && <p style={{ color:"#e57373", fontSize:"0.8rem", margin:"0 0 10px" }}>{err}</p>}
        <button onClick={login} style={{ width:"100%", background:"linear-gradient(135deg,#B8860B,#D4AF37)", border:"none", color:"#000", padding:"13px", borderRadius:"8px", fontWeight:"700", cursor:"pointer", fontSize:"0.92rem", fontFamily:"Georgia, serif" }}>Unlock Dashboard</button>
        <button onClick={onBack} style={{ marginTop:"14px", background:"none", border:"none", color:"#555", cursor:"pointer", fontSize:"0.8rem" }}>← Back to Platform</button>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight:"100vh", background:"#080808", color:"#E8E0D0", fontFamily:"Georgia, serif", padding:"32px" }}>
      <div style={{ maxWidth:"900px", margin:"0 auto" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"32px" }}>
          <div>
            <h1 style={{ margin:0, color:"#D4AF37", fontWeight:"400", fontSize:"1.5rem" }}>⚡ Owner Dashboard</h1>
            <p style={{ margin:"4px 0 0", color:"#555", fontSize:"0.82rem" }}>Real-time revenue & usage analytics</p>
          </div>
          <div style={{ display:"flex", gap:"12px" }}>
            <button onClick={loadStats} style={{ background:"rgba(212,175,55,0.08)", border:"1px solid rgba(212,175,55,0.3)", color:"#D4AF37", padding:"8px 18px", borderRadius:"6px", cursor:"pointer", fontSize:"0.82rem" }}>↻ Refresh</button>
            <button onClick={onBack} style={{ background:"none", border:"1px solid #333", color:"#666", padding:"8px 18px", borderRadius:"6px", cursor:"pointer", fontSize:"0.82rem" }}>← Back</button>
          </div>
        </div>

        {/* KPI Cards */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))", gap:"16px", marginBottom:"28px" }}>
          {[
            { label:"Total Revenue", value: stats ? `$${stats.revenue.toFixed(2)}` : "$0.00", icon:"💰", color:"#D4AF37" },
            { label:"Total Sessions", value: stats?.sessions || 0, icon:"⚡", color:"#C0813A" },
            { label:"Avg Per Session", value:`$${CONFIG.PRICE}`, icon:"📈", color:"#8B6914" },
            { label:"Top Tool Used", value: topToolName, icon:"🏆", color:"#A0784A" },
          ].map(k => (
            <div key={k.label} style={{ background:"#111", border:"1px solid #1E1E1E", borderRadius:"12px", padding:"22px 20px" }}>
              <div style={{ fontSize:"1.5rem", marginBottom:"10px" }}>{k.icon}</div>
              <div style={{ color:k.color, fontSize:"1.5rem", fontWeight:"700", marginBottom:"4px" }}>{k.value}</div>
              <div style={{ color:"#666", fontSize:"0.78rem" }}>{k.label}</div>
            </div>
          ))}
        </div>

        {/* Tool Usage Breakdown */}
        <div style={{ background:"#111", border:"1px solid #1E1E1E", borderRadius:"12px", padding:"24px", marginBottom:"24px" }}>
          <h3 style={{ color:"#D4AF37", fontWeight:"400", margin:"0 0 20px", fontSize:"1rem" }}>Tool Usage Breakdown</h3>
          {stats?.toolUsage && Object.keys(stats.toolUsage).length > 0 ? (
            <div style={{ display:"flex", flexDirection:"column", gap:"10px" }}>
              {Object.entries(stats.toolUsage).sort((a,b)=>b[1]-a[1]).map(([id, count]) => {
                const tool = TOOLS.find(t=>t.id===id);
                const max = Math.max(...Object.values(stats.toolUsage));
                return (
                  <div key={id} style={{ display:"flex", gap:"14px", alignItems:"center" }}>
                    <div style={{ width:"110px", color:"#999", fontSize:"0.82rem", flexShrink:0 }}>{tool?.icon} {tool?.label}</div>
                    <div style={{ flex:1, background:"#1A1A1A", borderRadius:"100px", height:"8px", overflow:"hidden" }}>
                      <div style={{ height:"100%", width:`${(count/max)*100}%`, background:"linear-gradient(90deg,#8B6914,#D4AF37)", borderRadius:"100px", transition:"width 0.5s" }} />
                    </div>
                    <div style={{ color:"#D4AF37", fontSize:"0.82rem", width:"30px", textAlign:"right" }}>{count}</div>
                  </div>
                );
              })}
            </div>
          ) : <p style={{ color:"#555", fontSize:"0.85rem" }}>No tool usage data yet.</p>}
        </div>

        {/* Recent Transactions */}
        <div style={{ background:"#111", border:"1px solid #1E1E1E", borderRadius:"12px", padding:"24px" }}>
          <h3 style={{ color:"#D4AF37", fontWeight:"400", margin:"0 0 20px", fontSize:"1rem" }}>Recent Transactions</h3>
          {stats?.history?.length > 0 ? (
            <table style={{ width:"100%", borderCollapse:"collapse" }}>
              <thead>
                <tr style={{ borderBottom:"1px solid #1E1E1E" }}>
                  {["Date & Time","Transaction ID","Amount"].map(h => (
                    <th key={h} style={{ textAlign:"left", color:"#555", fontSize:"0.75rem", letterSpacing:"0.08em", textTransform:"uppercase", padding:"0 0 12px" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stats.history.map((tx, i) => (
                  <tr key={i} style={{ borderBottom:"1px solid #141414" }}>
                    <td style={{ padding:"12px 0", color:"#999", fontSize:"0.82rem" }}>{new Date(tx.date).toLocaleString()}</td>
                    <td style={{ padding:"12px 0", color:"#666", fontSize:"0.75rem", fontFamily:"monospace" }}>{tx.id}</td>
                    <td style={{ padding:"12px 0", color:"#D4AF37", fontSize:"0.88rem", fontWeight:"600" }}>${tx.amount.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <p style={{ color:"#555", fontSize:"0.85rem" }}>No transactions yet. Share your platform link to start earning!</p>}
        </div>

        {/* Setup Instructions */}
        <div style={{ marginTop:"24px", background:"rgba(212,175,55,0.04)", border:"1px solid rgba(212,175,55,0.15)", borderRadius:"12px", padding:"24px" }}>
          <h3 style={{ color:"#D4AF37", fontWeight:"400", margin:"0 0 16px", fontSize:"1rem" }}>⚙️ Setup Checklist</h3>
          <div style={{ display:"flex", flexDirection:"column", gap:"10px" }}>
            {[
              ["1", "Get your PayPal Client ID from developer.paypal.com → Apps & Credentials"],
              ["2", "Replace YOUR_PAYPAL_CLIENT_ID at the top of the code with your real Client ID"],
              ["3", "Change the OWNER_PASSWORD in CONFIG to a strong personal password"],
              ["4", "Share your platform link with businesses — every session pays you $" + CONFIG.PRICE],
              ["5", "Log in here anytime to monitor revenue and usage"],
            ].map(([n, step]) => (
              <div key={n} style={{ display:"flex", gap:"12px", alignItems:"flex-start" }}>
                <div style={{ background:"rgba(212,175,55,0.15)", color:"#D4AF37", borderRadius:"50%", width:"22px", height:"22px", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"0.72rem", fontWeight:"700", flexShrink:0, marginTop:"1px" }}>{n}</div>
                <span style={{ color:"#999", fontSize:"0.85rem", lineHeight:"1.5" }}>{step}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ROOT APP
// ═══════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [view, setView] = useState("landing"); // landing | suite | owner
  const [showTerms, setShowTerms] = useState(false);

  return (
    <>
      {view === "landing" && <LandingPage onPaid={() => setView("suite")} onOwner={() => setView("owner")} onTerms={() => setShowTerms(true)} />}
      {view === "suite" && <BusinessSuite onLogout={() => setView("landing")} />}
      {view === "owner" && <OwnerDashboard onBack={() => setView("landing")} />}
      {showTerms && <TermsModal onClose={() => setShowTerms(false)} />}
      <Analytics />
    </>
  );
}
