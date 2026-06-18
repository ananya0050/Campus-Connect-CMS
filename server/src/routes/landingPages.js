import { Router } from "express";
import { nanoid } from "nanoid";
import { LandingPage } from "../models/LandingPage.js";

const router = Router();

function toSlug(value) {
  const base = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return base || `page-${nanoid(6)}`;
}

router.get("/", async (_req, res, next) => {
  try {
    const pages = await LandingPage.find()
      .populate("campaign", "name status")
      .sort({ updatedAt: -1 });
    res.json(pages);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const page = await LandingPage.create({
      ...req.body,
      slug: req.body.slug ? toSlug(req.body.slug) : toSlug(req.body.title)
    });
    res.status(201).json(page);
  } catch (error) {
    next(error);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const payload = { ...req.body };
    if (payload.slug) payload.slug = toSlug(payload.slug);

    const page = await LandingPage.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true
    });
    if (!page) return res.status(404).json({ message: "Landing page not found" });
    res.json(page);
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const page = await LandingPage.findByIdAndDelete(req.params.id);
    if (!page) return res.status(404).json({ message: "Landing page not found" });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

export default router;
