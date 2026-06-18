import { Router } from "express";
import { Campaign } from "../models/Campaign.js";
import { Event } from "../models/Event.js";

const router = Router();

router.get("/summary", async (_req, res, next) => {
  try {
    const [campaigns, eventsByType, campaignBreakdown] = await Promise.all([
      Campaign.find().sort({ startsAt: 1 }).lean(),
      Event.aggregate([{ $group: { _id: "$type", count: { $sum: 1 } } }]),
      Event.aggregate([
        {
          $group: {
            _id: { campaign: "$campaign", type: "$type" },
            count: { $sum: 1 }
          }
        }
      ])
    ]);

    const totals = eventsByType.reduce(
      (acc, item) => ({ ...acc, [item._id]: item.count }),
      { sent: 0, open: 0, click: 0, conversion: 0 }
    );

    const byCampaign = campaigns.map((campaign) => {
      const metrics = campaignBreakdown
        .filter((item) => String(item._id.campaign) === String(campaign._id))
        .reduce(
          (acc, item) => ({ ...acc, [item._id.type]: item.count }),
          { sent: 0, open: 0, click: 0, conversion: 0 }
        );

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
  } catch (error) {
    next(error);
  }
});

function ratio(value, base) {
  if (!base) return 0;
  return Number(((value / base) * 100).toFixed(1));
}

export default router;
