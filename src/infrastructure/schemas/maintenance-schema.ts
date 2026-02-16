import mongoose from "mongoose";

const maintenanceSchema = new mongoose.Schema(
    {
        id: { type: String, required: true, unique: true },
        start_cycle: { type: Number, required: true },
        end_cycle: { type: Number, required: true },
        recurrence_type: { type: String, required: true },
        every: { type: Number, required: true },
        result: { type: String, required: true },
        created_at: { type: Date, required: true, default: Date.now },
    },
    { collection: "mantenimientos" }
);

export const MaintenanceModel = mongoose.model(
    "Mantenimiento",
    maintenanceSchema,
    "mantenimientos"
);
