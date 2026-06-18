import BarChart3 from "lucide-react/dist/esm/icons/bar-chart-3.js";
import ClipboardList from "lucide-react/dist/esm/icons/clipboard-list.js";
import Eye from "lucide-react/dist/esm/icons/eye.js";
import FileText from "lucide-react/dist/esm/icons/file-text.js";
import LayoutTemplate from "lucide-react/dist/esm/icons/layout-template.js";
import Link2 from "lucide-react/dist/esm/icons/link-2.js";
import Mail from "lucide-react/dist/esm/icons/mail.js";
import MousePointerClick from "lucide-react/dist/esm/icons/mouse-pointer-click.js";
import Plus from "lucide-react/dist/esm/icons/plus.js";
import Rocket from "lucide-react/dist/esm/icons/rocket.js";
import Save from "lucide-react/dist/esm/icons/save.js";
import TrendingUp from "lucide-react/dist/esm/icons/trending-up.js";
import Users from "lucide-react/dist/esm/icons/users.js";
import React, { useEffect, useMemo, useState } from "react";
import { api } from "./api.js";

const navItems = [
  { id: "overview", label: "Overview", icon: BarChart3 },
  { id: "campaigns", label: "Campaigns", icon: Rocket },
  { id: "templates", label: "Templates", icon: Mail },
  { id: "pages", label: "Landing Pages", icon: LayoutTemplate },
  { id: "reports", label: "Reports", icon: ClipboardList }
];

const emptyCampaign = {
  name: "",
  audience: "",
  college: "Campus Connect University",
  channel: "Email",
  status: "Draft",
  startsAt: new Date().toISOString().slice(0, 10),
  endsAt: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
  goal: 100,
  budget: 0,
  owner: "Admissions Office"
};

const emptyTemplate = {
  name: "",
  subject: "",
  previewText: "",
  category: "Admissions",
  body: ""
};

const emptyPage = {
  title: "",
  status: "Draft",
  seoTitle: "",
  seoDescription: "",
  sections: [
    { type: "hero", heading: "", content: "", buttonLabel: "" },
    { type: "form", heading: "", content: "", buttonLabel: "Submit" }
  ]
};

const demoTemplates = [
  {
    _id: "template-admissions",
    name: "Admissions Open 2026",
    subject: "Applications are open for {{program}}",
    previewText: "Explore programs, scholarships, and campus life.",
    category: "Admissions",
    body: "Hi {{firstName}}, applications are now open. Visit the landing page to learn about programs, scholarships, and deadlines."
  },
  {
    _id: "template-visit",
    name: "Campus Visit Invite",
    subject: "Join us for a guided campus visit",
    previewText: "Meet faculty, students, and admissions counselors.",
    category: "Events",
    body: "Reserve your seat for a guided tour and department showcase."
  }
];

const demoPages = [
  {
    _id: "page-admissions",
    title: "Undergraduate Admissions",
    slug: "undergraduate-admissions",
    status: "Published",
    sections: [
      { type: "hero", heading: "Build your future at Campus Connect University", content: "Apply for undergraduate programs with merit scholarships." },
      { type: "stats", heading: "94% placement assistance", content: "Industry-connected departments and student success teams." }
    ]
  },
  {
    _id: "page-open-house",
    title: "Open House 2026",
    slug: "open-house-2026",
    status: "Published",
    sections: [
      { type: "hero", heading: "Experience campus life", content: "Attend labs, studios, residences, and student club showcases." },
      { type: "cta", heading: "Reserve your visit", content: "Choose a guided tour slot for your family." }
    ]
  }
];

const demoCampaigns = [
  {
    _id: "campaign-fall",
    name: "Fall 2026 Admissions Drive",
    audience: "Prospective undergraduate students",
    college: "Campus Connect University",
    channel: "Email",
    status: "Live",
    owner: "Admissions Office",
    goal: 1200,
    landingPage: demoPages[0],
    metrics: { sent: 4200, open: 2750, click: 960, conversion: 318 }
  },
  {
    _id: "campaign-open-house",
    name: "June Open House",
    audience: "Parents and applicants",
    college: "Campus Connect University",
    channel: "Webinar",
    status: "Scheduled",
    owner: "Outreach Team",
    goal: 400,
    landingPage: demoPages[1],
    metrics: { sent: 1100, open: 690, click: 240, conversion: 72 }
  }
];

const demoSummary = {
  totals: { sent: 5300, open: 3440, click: 1200, conversion: 390 },
  rates: { openRate: 64.9, clickRate: 34.9, conversionRate: 32.5 },
  byCampaign: demoCampaigns.map((campaign) => ({
    ...campaign,
    clickRate: Number(((campaign.metrics.click / campaign.metrics.open) * 100).toFixed(1)),
    conversionRate: Number(((campaign.metrics.conversion / campaign.metrics.click) * 100).toFixed(1)),
    goalProgress: Math.round((campaign.metrics.conversion / campaign.goal) * 100)
  }))
};

export function App() {
  const [active, setActive] = useState("overview");
  const [campaigns, setCampaigns] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [pages, setPages] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [campaignForm, setCampaignForm] = useState(emptyCampaign);
  const [templateForm, setTemplateForm] = useState(emptyTemplate);
  const [pageForm, setPageForm] = useState(emptyPage);

  async function loadData() {
    setLoading(true);
    setError("");
    try {
      const [campaignData, templateData, pageData, summaryData] = await Promise.all([
        api("/campaigns"),
        api("/templates"),
        api("/landing-pages"),
        api("/analytics/summary")
      ]);
      setCampaigns(campaignData);
      setTemplates(templateData);
      setPages(pageData);
      setSummary(summaryData);
    } catch (err) {
      setError(err.message);
      setCampaigns(demoCampaigns);
      setTemplates(demoTemplates);
      setPages(demoPages);
      setSummary(demoSummary);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const totals = summary?.totals || { sent: 0, open: 0, click: 0, conversion: 0 };
  const rates = summary?.rates || { openRate: 0, clickRate: 0, conversionRate: 0 };

  const activeCampaigns = useMemo(
    () => campaigns.filter((campaign) => ["Live", "Scheduled"].includes(campaign.status)).length,
    [campaigns]
  );

  async function createCampaign(event) {
    event.preventDefault();
    await api("/campaigns", {
      method: "POST",
      body: JSON.stringify(campaignForm)
    });
    setCampaignForm(emptyCampaign);
    setActive("campaigns");
    await loadData();
  }

  async function createTemplate(event) {
    event.preventDefault();
    await api("/templates", {
      method: "POST",
      body: JSON.stringify(templateForm)
    });
    setTemplateForm(emptyTemplate);
    setActive("templates");
    await loadData();
  }

  async function createPage(event) {
    event.preventDefault();
    await api("/landing-pages", {
      method: "POST",
      body: JSON.stringify(pageForm)
    });
    setPageForm(emptyPage);
    setActive("pages");
    await loadData();
  }

  async function recordEvent(campaign, type) {
    await api("/events", {
      method: "POST",
      body: JSON.stringify({
        campaign: campaign._id,
        landingPage: campaign.landingPage?._id,
        type,
        visitorId: crypto.randomUUID(),
        source: "dashboard"
      })
    });
    await loadData();
  }

  return (
    <main className="app-shell">
      <aside className="sidebar" aria-label="Primary navigation">
        <div className="brand">
          <div className="brand-mark">CC</div>
          <div>
            <span>Campus Connect</span>
            <small>College CMS</small>
          </div>
        </div>
        <nav>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                className={active === item.id ? "nav-item active" : "nav-item"}
                key={item.id}
                onClick={() => setActive(item.id)}
                type="button"
              >
                <Icon size={18} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <p>Admissions Marketing</p>
            <h1>Campus Connect CMS</h1>
          </div>
          <div className="topbar-actions">
            <button className="icon-button" title="Refresh data" type="button" onClick={loadData}>
              <TrendingUp size={18} />
            </button>
            <button className="primary-action" type="button" onClick={() => setActive("campaigns")}>
              <Plus size={18} />
              New campaign
            </button>
          </div>
        </header>

        {error && <div className="notice">API unavailable: {error}. You can still inspect the interface.</div>}
        {loading ? <div className="loading">Loading CMS data...</div> : null}

        {active === "overview" && (
          <Overview
            activeCampaigns={activeCampaigns}
            campaigns={campaigns}
            pages={pages}
            rates={rates}
            templates={templates}
            totals={totals}
          />
        )}

        {active === "campaigns" && (
          <Campaigns
            campaigns={campaigns}
            form={campaignForm}
            onChange={setCampaignForm}
            onCreate={createCampaign}
            onRecord={recordEvent}
          />
        )}

        {active === "templates" && (
          <Templates
            form={templateForm}
            onChange={setTemplateForm}
            onCreate={createTemplate}
            templates={templates}
          />
        )}

        {active === "pages" && (
          <LandingPages form={pageForm} onChange={setPageForm} onCreate={createPage} pages={pages} />
        )}

        {active === "reports" && <Reports summary={summary} totals={totals} rates={rates} />}
      </section>
    </main>
  );
}

function Overview({ activeCampaigns, campaigns, pages, rates, templates, totals }) {
  return (
    <>
      <section className="metric-grid">
        <Metric icon={Rocket} label="Active campaigns" value={activeCampaigns} tone="green" />
        <Metric icon={Mail} label="Email templates" value={templates.length} tone="amber" />
        <Metric icon={LayoutTemplate} label="Landing pages" value={pages.length} tone="blue" />
        <Metric icon={Users} label="Conversions" value={totals.conversion.toLocaleString()} tone="red" />
      </section>

      <section className="content-grid">
        <div className="panel wide">
          <PanelHeader title="Campaign Tracking" action="Live performance" />
          <div className="tracking-bars">
            {campaigns.map((campaign) => (
              <div className="tracking-row" key={campaign._id}>
                <div>
                  <strong>{campaign.name}</strong>
                  <small>{campaign.audience}</small>
                </div>
                <progress value={campaign.goal ? Math.min(100, ((campaign.metrics?.conversion || 0) / campaign.goal) * 100) : 0} max="100" />
                <span>{campaign.status}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="panel">
          <PanelHeader title="Conversion Funnel" action={`${rates.conversionRate}% CVR`} />
          <div className="funnel">
            <FunnelStep label="Sent" value={totals.sent} />
            <FunnelStep label="Opened" value={totals.open} />
            <FunnelStep label="Clicked" value={totals.click} />
            <FunnelStep label="Converted" value={totals.conversion} />
          </div>
        </div>
      </section>
    </>
  );
}

function Campaigns({ campaigns, form, onChange, onCreate, onRecord }) {
  return (
    <section className="two-column">
      <form className="panel form-panel" onSubmit={onCreate}>
        <PanelHeader title="Campaign Creation" action="Draft setup" />
        <Field label="Campaign name" value={form.name} onChange={(name) => onChange({ ...form, name })} required />
        <Field label="Audience" value={form.audience} onChange={(audience) => onChange({ ...form, audience })} required />
        <Field label="College" value={form.college} onChange={(college) => onChange({ ...form, college })} required />
        <div className="field-row">
          <Select label="Channel" value={form.channel} options={["Email", "Social", "SMS", "Webinar", "Admissions Fair"]} onChange={(channel) => onChange({ ...form, channel })} />
          <Select label="Status" value={form.status} options={["Draft", "Scheduled", "Live", "Paused", "Completed"]} onChange={(status) => onChange({ ...form, status })} />
        </div>
        <div className="field-row">
          <Field label="Starts" type="date" value={form.startsAt} onChange={(startsAt) => onChange({ ...form, startsAt })} required />
          <Field label="Ends" type="date" value={form.endsAt} onChange={(endsAt) => onChange({ ...form, endsAt })} required />
        </div>
        <div className="field-row">
          <Field label="Goal" type="number" value={form.goal} onChange={(goal) => onChange({ ...form, goal: Number(goal) })} />
          <Field label="Budget" type="number" value={form.budget} onChange={(budget) => onChange({ ...form, budget: Number(budget) })} />
        </div>
        <button className="primary-action full" type="submit">
          <Save size={18} />
          Save campaign
        </button>
      </form>

      <div className="stack">
        {campaigns.map((campaign) => (
          <article className="record-card" key={campaign._id}>
            <div className="record-main">
              <span className={`status ${campaign.status.toLowerCase()}`}>{campaign.status}</span>
              <h3>{campaign.name}</h3>
              <p>{campaign.audience}</p>
            </div>
            <div className="record-meta">
              <span>{campaign.channel}</span>
              <span>{campaign.owner}</span>
              <span>Goal {campaign.goal?.toLocaleString()}</span>
            </div>
            <div className="quick-events">
              <button type="button" onClick={() => onRecord(campaign, "open")}>
                <Eye size={16} />
                Open
              </button>
              <button type="button" onClick={() => onRecord(campaign, "click")}>
                <MousePointerClick size={16} />
                Click
              </button>
              <button type="button" onClick={() => onRecord(campaign, "conversion")}>
                <Users size={16} />
                Convert
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Templates({ form, onChange, onCreate, templates }) {
  return (
    <section className="two-column">
      <form className="panel form-panel" onSubmit={onCreate}>
        <PanelHeader title="Email Template Management" action="Reusable content" />
        <Field label="Template name" value={form.name} onChange={(name) => onChange({ ...form, name })} required />
        <Field label="Subject" value={form.subject} onChange={(subject) => onChange({ ...form, subject })} required />
        <Field label="Preview text" value={form.previewText} onChange={(previewText) => onChange({ ...form, previewText })} />
        <Select label="Category" value={form.category} options={["Admissions", "Events", "Alumni", "Placement", "General"]} onChange={(category) => onChange({ ...form, category })} />
        <label className="field">
          <span>Body</span>
          <textarea value={form.body} onChange={(event) => onChange({ ...form, body: event.target.value })} required />
        </label>
        <button className="primary-action full" type="submit">
          <Save size={18} />
          Save template
        </button>
      </form>

      <div className="stack">
        {templates.map((template) => (
          <article className="record-card email-preview" key={template._id}>
            <span className="status draft">{template.category}</span>
            <h3>{template.subject}</h3>
            <p>{template.previewText}</p>
            <div className="email-body">{template.body}</div>
          </article>
        ))}
      </div>
    </section>
  );
}

function LandingPages({ form, onChange, onCreate, pages }) {
  const updateSection = (index, key, value) => {
    const sections = form.sections.map((section, sectionIndex) =>
      sectionIndex === index ? { ...section, [key]: value } : section
    );
    onChange({ ...form, sections });
  };

  return (
    <section className="two-column">
      <form className="panel form-panel" onSubmit={onCreate}>
        <PanelHeader title="Landing Page Builder" action="Sections" />
        <Field label="Page title" value={form.title} onChange={(title) => onChange({ ...form, title })} required />
        <Select label="Status" value={form.status} options={["Draft", "Published", "Archived"]} onChange={(status) => onChange({ ...form, status })} />
        <Field label="SEO title" value={form.seoTitle} onChange={(seoTitle) => onChange({ ...form, seoTitle })} />
        <Field label="SEO description" value={form.seoDescription} onChange={(seoDescription) => onChange({ ...form, seoDescription })} />
        {form.sections.map((section, index) => (
          <div className="builder-section" key={`${section.type}-${index}`}>
            <Select label="Block type" value={section.type} options={["hero", "text", "stats", "form", "cta"]} onChange={(type) => updateSection(index, "type", type)} />
            <Field label="Heading" value={section.heading} onChange={(heading) => updateSection(index, "heading", heading)} />
            <Field label="Content" value={section.content} onChange={(content) => updateSection(index, "content", content)} />
          </div>
        ))}
        <button className="primary-action full" type="submit">
          <Save size={18} />
          Publish page
        </button>
      </form>

      <div className="stack">
        {pages.map((page) => (
          <article className="page-preview" key={page._id}>
            <div className="page-hero">
              <span className={`status ${page.status.toLowerCase()}`}>{page.status}</span>
              <h3>{page.title}</h3>
              <p>/{page.slug}</p>
            </div>
            <div className="page-sections">
              {page.sections?.map((section, index) => (
                <div key={`${section.type}-${index}`}>
                  <span>{section.type}</span>
                  <strong>{section.heading}</strong>
                  <p>{section.content}</p>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Reports({ summary, totals, rates }) {
  return (
    <section className="content-grid">
      <div className="panel wide">
        <PanelHeader title="Click Analytics" action={`${totals.click.toLocaleString()} clicks`} />
        <table>
          <thead>
            <tr>
              <th>Campaign</th>
              <th>Open rate</th>
              <th>Click rate</th>
              <th>Conversion rate</th>
              <th>Goal progress</th>
            </tr>
          </thead>
          <tbody>
            {summary?.byCampaign?.map((campaign) => (
              <tr key={campaign._id}>
                <td>{campaign.name}</td>
                <td>{campaign.metrics.open}</td>
                <td>{campaign.clickRate}%</td>
                <td>{campaign.conversionRate}%</td>
                <td>
                  <progress value={campaign.goalProgress} max="100" />
                  {campaign.goalProgress}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="panel">
        <PanelHeader title="Conversion Reports" action={`${rates.openRate}% opens`} />
        <div className="report-list">
          <ReportLine icon={Mail} label="Sent" value={totals.sent} />
          <ReportLine icon={Eye} label="Opened" value={totals.open} />
          <ReportLine icon={Link2} label="Clicked" value={totals.click} />
          <ReportLine icon={FileText} label="Converted" value={totals.conversion} />
        </div>
      </div>
    </section>
  );
}

function Metric({ icon: Icon, label, value, tone }) {
  return (
    <article className={`metric ${tone}`}>
      <Icon size={20} />
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function PanelHeader({ title, action }) {
  return (
    <div className="panel-header">
      <h2>{title}</h2>
      <span>{action}</span>
    </div>
  );
}

function FunnelStep({ label, value }) {
  return (
    <div className="funnel-step">
      <span>{label}</span>
      <strong>{value.toLocaleString()}</strong>
    </div>
  );
}

function Field({ label, value, onChange, type = "text", required = false }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input type={type} value={value} onChange={(event) => onChange(event.target.value)} required={required} />
    </label>
  );
}

function Select({ label, value, options, onChange }) {
  return (
    <label className="field">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

function ReportLine({ icon: Icon, label, value }) {
  return (
    <div className="report-line">
      <Icon size={18} />
      <span>{label}</span>
      <strong>{value.toLocaleString()}</strong>
    </div>
  );
}
