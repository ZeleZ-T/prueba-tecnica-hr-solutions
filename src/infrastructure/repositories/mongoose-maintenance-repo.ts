import type MaintenanceRepository from "../../models/maintenance-repo-interface.js";
import Maintenance from "../../models/maintenance.js";
import { MaintenanceModel } from "../schemas/maintenance-schema.js";

export default class MongooseMaintenanceRepository implements MaintenanceRepository {
    async getMaintenances(page: number, limit: number): Promise<Maintenance[]> {
        const docs = await MaintenanceModel.find()
            .sort({ created_at: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .lean()
            .exec();

        return docs.map(
            (d) =>
                new Maintenance(
                    d.id,
                    d.start_cycle,
                    d.end_cycle,
                    d.recurrence_type,
                    d.every,
                    d.result,
                    d.created_at instanceof Date ? d.created_at : new Date(d.created_at)
                )
        );
    }

    async getAllMaintenances(): Promise<Maintenance[]> {
        const docs = await MaintenanceModel.find().lean().exec();
        return docs.map(
            (d) =>
                new Maintenance(
                    d.id,
                    d.start_cycle,
                    d.end_cycle,
                    d.recurrence_type,
                    d.every,
                    d.result,
                    d.created_at instanceof Date ? d.created_at : new Date(d.created_at)
                )
        );
    }

    async createMaintenance(maintenance: Maintenance): Promise<void> {
        await MaintenanceModel.create({
            id: maintenance.id,
            start_cycle: maintenance.start_cycle,
            end_cycle: maintenance.end_cycle,
            recurrence_type: maintenance.recurrence_type,
            every: maintenance.every,
            result: maintenance.result,
            created_at:
                maintenance.created_at instanceof Date
                    ? maintenance.created_at
                    : new Date(maintenance.created_at),
        });
    }
}
