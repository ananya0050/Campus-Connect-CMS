import { Router } from "express";
import { nanoid } from "nanoid";
import { createDemoStore } from "../data/demoData.js";

export function createMemoryRouter() {
  const router = Router();
  const store = createDemoStore();

  router.get("/campaigns", (_req, res) => {
    res.json([...store.campaigns].sort(sortNewest));
  });

  router.post("/campaigns", (req, res) => {
    const campaign = withTimestamps({
      _id: `campaign-${nanoid(8)}`,
      ...req.body
    });
    store.campaigns.unshift(campaign);
    res.status(201).json(campaign);
  });

  router.get("/campaigns/:id", (req, res) => {
    const campaign = store.campaigns.find((item) => item._id === req.params.id);
    if (!campaign) return res.status(404).json({ message: "Campaign not found" });
    res.json(campaign);
  });

  router.patch("/campaigns/:id", (req, res) => {
    updateById(store.campaigns, req.params.id, req.body, res, "Campaign not found");
  });

  router.delete("/campaigns/:id", (req, res) => {
    deleteById(store.campaigns, req.params.id, res, "Campaign not found");
  });

  router.get("/templates", (_req, res) => {
    res.json([...store.templates].sort(sortUpdated));
  });

  router.post("/templates", (req, res) => {
    const template = withTimestamps({
      _id: `template-${nanoid(8)}`,
      updatedBy: "Marketing Team",
      ...req.body
    });
    store.templates.unshift(template);
    res.status(201).json(template);
  });

  router.patch("/templates/:id", (req, res) => {
    updateById(store.templates, req.params.id, req.body, res, "Template not found");
  });

  router.delete("/templates/:id", (req, res) => {
    deleteById(store.templates, req.params.id, res, "Template not found");
  });

  router.get("/landing-pages", (_req, res) => {
    res.json([...store.landingPages].sort(sortUpdated));
  });

  router.post("/landing-pages", (req, res) => {
    const page = withTimestamps({
      _id: `page-${nanoid(8)}`,
      ...req.body,
      slug: req.body.slug ? toSlug(req.body.slug) : toSlug(req.body.title)
    });
    store.landingPages.unshift(page);
    res.status(201).json(page);
  });

  router.patch("/landing-pages/:id", (req, res) => {
    const payload = { ...req.body };
    if (payload.slug) payload.slug = toSlug(payload.slug);
    updateById(store.landingPages, req.params.id, payload, res, "Landing page not found");
  });

  router.delete("/landing-pages/:id", (req, res) => {
    deleteById(store.landingPages, req.params.id, res, "Landing page not found");
  });

  router.get("/events", (req, res) => {
    let events = store.events;
    if (req.query.campaign) events = events.filter((event) => event.campaign === req.query.campaign);
    if (req.query.type) events = events.filter((event) => event.type === req.query.type);
    res.json(events.slice(-200).reverse());
  });

  router.post("/events", (req, res) => {
    const event = {
      _id: `event-${nanoid(8)}`,
      visitorId: req.body.visitorId || nanoid(12),
      source: "email",
      metadata: {},
      ...req.body,
      createdAt: new Date().toISOString()
    };
    store.events.push(event);
    res.status(201).json(event);
  });

  router.get("/analytics/summary", (_req, res) => {
    const totals = countEvents(store.events);
    const byCampaign = store.campaigns.map((campaign) => {
      const metrics = countEvents(store.events.filter((event) => event.campaign === campaign._id));
      return {
        ...campaign,
        metrics,
        clickRate: ratio(metrics.click, metrics.open),
        conversionRate: ratio(metrics.conversion, metrics.click),
        goalProgress: campaign.goal ? Math.min(100, Math.round((metrics.conversion / campaign.goal) * 100)) : 0
      };
    });

    res.json({
      totals,
      rates: {
        openRate: ratio(totals.open, totals.sent),
        clickRate: ratio(totals.click, totals.open),
        conversionRate: ratio(totals.conversion, totals.click)
      },
      byCampaign
    });
  });

  return router;
}

function withTimestamps(item) {
  const now = new Date().toISOString();
  return { createdAt: now, updatedAt: now, ...item };
}

function updateById(items, id, payload, res, notFoundMessage) {
  const index = items.findIndex((item) => item._id === id);
  if (index === -1) return res.status(404).json({ message: notFoundMessage });
  items[index] = { ...items[index], ...payload, updatedAt: new Date().toISOString() };
  res.json(items[index]);
}

function deleteById(items, id, res, notFoundMessage) {
  const index = items.findIndex((item) => item._id === id);
  if (index === -1) return res.status(404).json({ message: notFoundMessage });
  items.splice(index, 1);
  res.status(204).end();
}

function countEvents(events) {
  return events.reduce(
    (acc, event) => ({ ...acc, [event.type]: (acc[event.type] || 0) + 1 }),
    { sent: 0, open: 0, click: 0, conversion: 0 }
  );
}

function ratio(value, base) {
  if (!base) return 0;
  return Number(((value / base) * 100).toFixed(1));
}

function toSlug(value = "") {
  return (
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || `page-${nanoid(6)}`
  );
}

function sortNewest(a, b) {
  return new Date(b.createdAt) - new Date(a.createdAt);
}

function sortUpdated(a, b) {
  return new Date(b.updatedAt) - new Date(a.updatedAt);
}
