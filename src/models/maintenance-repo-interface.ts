import Maintenance from "./maintenance.js";

export default interface MaintenanceRepository {
    getMaintenances(page: number, limit: number): Promise<Maintenance[]>;
    getAllMaintenances(): Promise<Maintenance[]>;
    createMaintenance(maintenance: Maintenance): Promise<void>;
}