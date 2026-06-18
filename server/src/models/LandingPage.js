import mongoose from "mongoose";

const sectionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["hero", "text", "stats", "form", "cta"],
      required: true
    },
    heading: { type: String, default: "" },
    content: { type: String, default: "" },
    buttonLabel: { type: String, default: "" }
  },
  { _id: false }
);

const landingPageSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    campaign: { type: mongoose.Schema.Types.ObjectId, ref: "Campaign" },
    status: {
      type: String,
      enum: ["Draft", "Published", "Archived"],
      default: "Draft"
    },
    sections: { type: [sectionSchema], default: [] },
    seoTitle: { type: String, default: "" },
    seoDescription: { type: String, default: "" }
  },
  { timestamps: true }
);

export const LandingPage = mongoose.model("LandingPage", landingPageSchema);
