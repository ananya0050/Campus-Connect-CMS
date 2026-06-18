import dotenv from "dotenv";
import mongoose from "mongoose";
import { connectDatabase } from "./lib/database.js";
import { Campaign } from "./models/Campaign.js";
import { Event } from "./models/Event.js";
import { LandingPage } from "./models/LandingPage.js";
import { Template } from "./models/Template.js";

dotenv.config();

await connectDatabase(process.env.MONGODB_URI);

await Promise.all([
  Campaign.deleteMany({}),
  Template.deleteMany({}),
  LandingPage.deleteMany({}),
  Event.deleteMany({})
]);

const templates = await Template.insertMany([
  {
    name: "Admissions Open 2026",
    subject: "Applications are open for {{program}}",
    previewText: "Explore programs, scholarships, and campus life.",
    category: "Admissions",
    body: "Hi {{firstName}}, applications are now open. Visit the landing page to learn about programs, scholarships, and deadlines."
  },
  {
    name: "Campus Visit Invite",
    subject: "Join us for a guided campus visit",
    previewText: "Meet faculty, students, and admissions counselors.",
    category: "Events",
    body: "Reserve your seat for a guided tour and department showcase."
  }
]);

const pages = await LandingPage.insertMany([
  {
    title: "Undergraduate Admissions",
    slug: "undergraduate-admissions",
    status: "Published",
    sections: [
      { type: "hero", heading: "Build your future at Campus Connect University", content: "Apply for undergraduate programs with merit scholarships." },
      { type: "stats", heading: "94% placement assistance", content: "Industry-connected departments and student success teams." },
      { type: "form", heading: "Request counseling", content: "Collect name, email, program interest, and phone." }
    ],
    seoTitle: "Undergraduate Admissions",
    seoDescription: "Apply to Campus Connect University undergraduate programs."
  },
  {
    title: "Open House 2026",
    slug: "open-house-2026",
    status: "Published",
    sections: [
      { type: "hero", heading: "Experience campus life", content: "Attend labs, studios, residences, and student club showcases." },
      { type: "cta", heading: "Reserve your visit", buttonLabel: "Book a slot" }
    ],
    seoTitle: "Open House 2026",
    seoDescription: "Register for the 2026 campus open house."
  }
]);

const campaigns = await Campaign.insertMany([
  {
    name: "Fall 2026 Admissions Drive",
    audience: "Prospective undergraduate students",
    college: "Campus Connect University",
    channel: "Email",
    status: "Live",
    startsAt: new Date("2026-06-01"),
    endsAt: new Date("2026-08-31"),
    template: templates[0]._id,
    landingPage: pages[0]._id,
    goal: 1200,
    budget: 45000,
    owner: "Admissions Office"
  },
  {
    name: "June Open House",
    audience: "Parents and applicants",
    college: "Campus Connect University",
    channel: "Webinar",
    status: "Scheduled",
    startsAt: new Date("2026-06-24"),
    endsAt: new Date("2026-06-28"),
    template: templates[1]._id,
    landingPage: pages[1]._id,
    goal: 400,
    budget: 12000,
    owner: "Outreach Team"
  }
]);

pages[0].campaign = campaigns[0]._id;
pages[1].campaign = campaigns[1]._id;
await Promise.all(pages.map((page) => page.save()));

const eventDocs = [];
const plan = [
  [campaigns[0], pages[0], 4200, 2750, 960, 318],
  [campaigns[1], pages[1], 1100, 690, 240, 72]
];

for (const [campaign, page, sent, open, click, conversion] of plan) {
  eventDocs.push(...makeEvents(campaign, page, "sent", sent));
  eventDocs.push(...makeEvents(campaign, page, "open", open));
  eventDocs.push(...makeEvents(campaign, page, "click", click));
  eventDocs.push(...makeEvents(campaign, page, "conversion", conversion));
}

await Event.insertMany(eventDocs);

console.log("Seeded Campus Connect CMS demo data");
await mongoose.disconnect();

function makeEvents(campaign, landingPage, type, count) {
  return Array.from({ length: count }, (_, index) => ({
    campaign: campaign._id,
    landingPage: landingPage._id,
    type,
    visitorId: `${campaign._id}-${type}-${index}`,
    source: index % 3 === 0 ? "social" : "email",
    metadata: { program: index % 2 === 0 ? "Engineering" : "Management" },
    createdAt: new Date(Date.now() - index * 3600000)
  }));
}
