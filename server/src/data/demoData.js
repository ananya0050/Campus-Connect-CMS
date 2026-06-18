export function createDemoStore() {
  const templates = [
    {
      _id: "template-admissions",
      name: "Admissions Open 2026",
      subject: "Applications are open for {{program}}",
      previewText: "Explore programs, scholarships, and campus life.",
      category: "Admissions",
      body: "Hi {{firstName}}, applications are now open. Visit the landing page to learn about programs, scholarships, and deadlines.",
      updatedBy: "Marketing Team",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      _id: "template-visit",
      name: "Campus Visit Invite",
      subject: "Join us for a guided campus visit",
      previewText: "Meet faculty, students, and admissions counselors.",
      category: "Events",
      body: "Reserve your seat for a guided tour and department showcase.",
      updatedBy: "Outreach Team",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];

  const landingPages = [
    {
      _id: "page-admissions",
      title: "Undergraduate Admissions",
      slug: "undergraduate-admissions",
      status: "Published",
      sections: [
        {
          type: "hero",
          heading: "Build your future at Campus Connect University",
          content: "Apply for undergraduate programs with merit scholarships."
        },
        {
          type: "stats",
          heading: "94% placement assistance",
          content: "Industry-connected departments and student success teams."
        },
        {
          type: "form",
          heading: "Request counseling",
          content: "Collect name, email, program interest, and phone."
        }
      ],
      seoTitle: "Undergraduate Admissions",
      seoDescription: "Apply to Campus Connect University undergraduate programs.",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      _id: "page-open-house",
      title: "Open House 2026",
      slug: "open-house-2026",
      status: "Published",
      sections: [
        {
          type: "hero",
          heading: "Experience campus life",
          content: "Attend labs, studios, residences, and student club showcases."
        },
        {
          type: "cta",
          heading: "Reserve your visit",
          content: "Choose a guided tour slot for your family.",
          buttonLabel: "Book a slot"
        }
      ],
      seoTitle: "Open House 2026",
      seoDescription: "Register for the 2026 campus open house.",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];

  const campaigns = [
    {
      _id: "campaign-fall",
      name: "Fall 2026 Admissions Drive",
      audience: "Prospective undergraduate students",
      college: "Campus Connect University",
      channel: "Email",
      status: "Live",
      startsAt: "2026-06-01",
      endsAt: "2026-08-31",
      template: templates[0],
      landingPage: landingPages[0],
      goal: 1200,
      budget: 45000,
      owner: "Admissions Office",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      _id: "campaign-open-house",
      name: "June Open House",
      audience: "Parents and applicants",
      college: "Campus Connect University",
      channel: "Webinar",
      status: "Scheduled",
      startsAt: "2026-06-24",
      endsAt: "2026-06-28",
      template: templates[1],
      landingPage: landingPages[1],
      goal: 400,
      budget: 12000,
      owner: "Outreach Team",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];

  landingPages[0].campaign = { _id: campaigns[0]._id, name: campaigns[0].name, status: campaigns[0].status };
  landingPages[1].campaign = { _id: campaigns[1]._id, name: campaigns[1].name, status: campaigns[1].status };

  const events = [
    ...makeEvents(campaigns[0], landingPages[0], "sent", 4200),
    ...makeEvents(campaigns[0], landingPages[0], "open", 2750),
    ...makeEvents(campaigns[0], landingPages[0], "click", 960),
    ...makeEvents(campaigns[0], landingPages[0], "conversion", 318),
    ...makeEvents(campaigns[1], landingPages[1], "sent", 1100),
    ...makeEvents(campaigns[1], landingPages[1], "open", 690),
    ...makeEvents(campaigns[1], landingPages[1], "click", 240),
    ...makeEvents(campaigns[1], landingPages[1], "conversion", 72)
  ];

  return { campaigns, templates, landingPages, events };
}

function makeEvents(campaign, landingPage, type, count) {
  return Array.from({ length: count }, (_, index) => ({
    _id: `${campaign._id}-${type}-${index}`,
    campaign: campaign._id,
    landingPage: landingPage._id,
    type,
    visitorId: `${campaign._id}-${type}-${index}`,
    source: index % 3 === 0 ? "social" : "email",
    metadata: { program: index % 2 === 0 ? "Engineering" : "Management" },
    createdAt: new Date(Date.now() - index * 3600000).toISOString()
  }));
}
