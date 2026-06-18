import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    campaign: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Campaign",
      required: true,
      index: true
    },
    landingPage: { type: mongoose.Schema.Types.ObjectId, ref: "LandingPage" },
    type: {
      type: String,
      enum: ["sent", "open", "click", "conversion"],
      required: true,
      index: true
    },
    visitorId: { type: String, required: true, index: true },
    email: { type: String, default: "" },
    source: { type: String, default: "email" },
    metadata: { type: Map, of: String, default: {} }
  },
  { timestamps: true }
);

export const Event = mongoose.model("Event", eventSchema);
