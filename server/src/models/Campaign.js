import mongoose from "mongoose";

const campaignSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    audience: { type: String, required: true, trim: true },
    college: { type: String, required: true, trim: true },
    channel: {
      type: String,
      enum: ["Email", "Social", "SMS", "Webinar", "Admissions Fair"],
      default: "Email"
    },
    status: {
      type: String,
      enum: ["Draft", "Scheduled", "Live", "Paused", "Completed"],
      default: "Draft"
    },
    startsAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },
    template: { type: mongoose.Schema.Types.ObjectId, ref: "Template" },
    landingPage: { type: mongoose.Schema.Types.ObjectId, ref: "LandingPage" },
    goal: { type: Number, default: 0 },
    budget: { type: Number, default: 0 },
    owner: { type: String, default: "Admissions Office" }
  },
  { timestamps: true }
);

export const Campaign = mongoose.model("Campaign", campaignSchema);
