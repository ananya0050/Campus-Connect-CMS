import mongoose from "mongoose";

const templateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    previewText: { type: String, default: "" },
    body: { type: String, required: true },
    category: {
      type: String,
      enum: ["Admissions", "Events", "Alumni", "Placement", "General"],
      default: "Admissions"
    },
    updatedBy: { type: String, default: "Marketing Team" }
  },
  { timestamps: true }
);

export const Template = mongoose.model("Template", templateSchema);
