import {
  type ILocation,
  type IRecovery,
} from "../../../shared/models/recovery.js";
import mongoose, { Schema, Document } from "mongoose";

const LocationSchema = new Schema<ILocation>({
  longitude: { type: Number, required: true },
  latitude: { type: Number, required: true },
  what3words: { type: String, required: true },
});

const RecoverySchema = new Schema<IRecovery>(
  {
    source: { type: LocationSchema, required: true },
    destination: { type: LocationSchema, required: true },
    regNumber: { type: String, required: true },
    vehicleFuelType: { type: String, required: true },
    vehicleWeight: { type: String, required: true },
    price: { type: String, required: true },
    status: {
      type: String,
      enum: ["new", "assigned", "in-progress", "completed"],
      default: "new",
    },
    assignedDriverId: { type: String, default: null },
  },
  {
    timestamps: true,
  }
);

export const Recovery = mongoose.model<IRecovery>("Recovery", RecoverySchema);
