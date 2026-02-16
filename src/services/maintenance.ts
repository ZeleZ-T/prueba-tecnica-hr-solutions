import type MaintenanceRepository from "../models/maintenance-repo-interface.js";
import type Maintenance from "../models/maintenance.js";
import type MaintenanceRequestDTO from "../models/dto/maintenance-request.js";

export default class MaintenanceService {
    constructor(
        private readonly maintenanceRepository: MaintenanceRepository) { }

    async getMaintenanceCycles(maintenanceRequest: MaintenanceRequestDTO): Promise<number[]> {
        const { startCycle, endCycle, recurrenceType, every } = maintenanceRequest;
        let output: number[] = [];

        if (recurrenceType === "cycles") {
            for (let i = startCycle; i <= endCycle; i += every) {
                output.push(i);
            }
        } else if (recurrenceType === "maintenance") {
            const firstOdd: number = startCycle % 2 === 1 ? startCycle : startCycle + 1;
            let oddCount = 0;
            for (let i = firstOdd; i <= endCycle; i += 2) {
                oddCount++;
                if (oddCount % every === 0) {
                    output.push(i);
                }
            }
        } else {
            throw new Error("Invalid recurrence type");
        }

        return output;
    }

    async getMaintenancesHistory(): Promise<Maintenance[]> {
        return this.maintenanceRepository.getAllMaintenances();
    }

    async getMaintenancesPage(page: number, limit: number): Promise<Maintenance[]> {
        return this.maintenanceRepository.getMaintenances(page, limit);
    }

    async createMaintenance(maintenance: Maintenance): Promise<void> {
        return this.maintenanceRepository.createMaintenance(maintenance);
    }
}