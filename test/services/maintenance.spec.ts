import { describe, it, expect, beforeEach } from '@jest/globals';
import MaintenanceService from '../../src/services/maintenance.js';
import type MaintenanceRepository from '../../src/models/maintenance-repo-interface.js';
import MaintenanceRequestDTO from '../../src/models/dto/maintenance-request.js';
import type Maintenance from '../../src/models/maintenance.js';

// Mock implementation of MaintenanceRepository
class MockMaintenanceRepository implements MaintenanceRepository {
    async getMaintenances(page: number, limit: number): Promise<Maintenance[]> {
        return [];
    }

    async getAllMaintenances(): Promise<Maintenance[]> {
        return [];
    }

    async createMaintenance(maintenance: Maintenance): Promise<void> {
        return;
    }
}

describe('MaintenanceService', () => {
    let maintenanceService: MaintenanceService;
    let mockRepository: MaintenanceRepository;

    beforeEach(() => {
        mockRepository = new MockMaintenanceRepository();
        maintenanceService = new MaintenanceService(mockRepository);
    });

    describe('getMaintenanceCycles', () => {
        it('should return correct cycles for recurrenceType "cycles" with startCycle=1, endCycle=15, every=3', async () => {
            // Arrange
            const request = new MaintenanceRequestDTO(1, 15, 'cycles', 3);

            // Act
            const result = await maintenanceService.getMaintenanceCycles(request);

            // Assert
            expect(result).toEqual([1, 4, 7, 10, 13]);
        });

        it('should return correct cycles for recurrenceType "maintenance" with startCycle=1, endCycle=15, every=3', async () => {
            // Arrange
            const request = new MaintenanceRequestDTO(1, 15, 'maintenance', 3);

            // Act
            const result = await maintenanceService.getMaintenanceCycles(request);

            // Assert
            expect(result).toEqual([5, 11]);
        });
    });
});
