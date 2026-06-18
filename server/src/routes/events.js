import { Router } from "express";
import { nanoid } from "nanoid";
import { Event } from "../models/Event.js";

const router = Router();

router.post("/", async (req, res, next) => {
  try {
    const event = await Event.create({
      ...req.body,
      visitorId: req.body.visitorId || nanoid(12)
    });
    res.status(201).json(event);
  } catch (error) {
    next(error);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.campaign) filter.campaign = req.query.campaign;
    if (req.query.type) filter.type = req.query.type;

    const events = await Event.find(filter)
      .populate("campaign", "name")
      .populate("landingPage", "title slug")
      .sort({ createdAt: -1 })
      .limit(200);
    res.json(events);
  } catch (error) {
    next(error);
  }
});

export default router;
