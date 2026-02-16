import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import Maintenance from '../../../src/models/maintenance.js';
import type MaintenanceRepository from '../../../src/models/maintenance-repo-interface.js';

type LeanMaintenanceDoc = {
    id: string;
    start_cycle: number;
    end_cycle: number;
    recurrence_type: string;
    every: number;
    result: string;
    created_at: Date | string;
};

const mockFind = jest.fn<() => Promise<LeanMaintenanceDoc[]>>();
const mockCreate = jest.fn<(_doc: unknown) => Promise<void>>();

const createFindChain = () => {
    const exec = () => mockFind();
    return {
        sort: () => ({
            skip: () => ({
                limit: () => ({
                    lean: () => ({ exec }),
                }),
            }),
        }),
        lean: () => ({ exec }),
    };
};

jest.unstable_mockModule('../../../src/infrastructure/schemas/maintenance-schema.js', () => ({
    MaintenanceModel: {
        find: () => createFindChain(),
        create: (doc: unknown) => mockCreate(doc),
    },
}));

describe('MongooseMaintenanceRepository', () => {
    let repo: MaintenanceRepository;

    beforeEach(async () => {
        jest.clearAllMocks();
        const { default: MongooseMaintenanceRepositoryClass } = await import(
            '../../../src/infrastructure/repositories/mongoose-maintenance-repo.js'
        );
        repo = new MongooseMaintenanceRepositoryClass();
    });

    describe('getMaintenances', () => {
        it('should return paginated maintenances sorted by created_at descending', async () => {
            const createdAt = new Date('2025-01-15T10:00:00Z');
            mockFind.mockResolvedValue([
                {
                    id: 'm1',
                    start_cycle: 1,
                    end_cycle: 10,
                    recurrence_type: 'cycles',
                    every: 3,
                    result: '[1,4,7]',
                    created_at: createdAt,
                },
            ]);

            const result = await repo.getMaintenances(1, 5);

            expect(result).toHaveLength(1);
            expect(result[0]).toBeInstanceOf(Maintenance);
            expect(result[0]).toEqual(
                new Maintenance('m1', 1, 10, 'cycles', 3, '[1,4,7]', createdAt)
            );
            expect(mockFind).toHaveBeenCalledTimes(1);
        });

        it('should map string created_at to Date', async () => {
            mockFind.mockResolvedValue([
                {
                    id: 'm2',
                    start_cycle: 2,
                    end_cycle: 20,
                    recurrence_type: 'maintenance',
                    every: 2,
                    result: '[5,11]',
                    created_at: '2025-01-10T12:00:00.000Z',
                },
            ]);

            const result = await repo.getMaintenances(1, 10);

            expect(result[0].created_at).toEqual(new Date('2025-01-10T12:00:00.000Z'));
        });

        it('should return empty array when no maintenances exist', async () => {
            mockFind.mockResolvedValue([]);

            const result = await repo.getMaintenances(1, 10);

            expect(result).toEqual([]);
        });
    });

    describe('getAllMaintenances', () => {
        it('should return all maintenances without pagination', async () => {
            const createdAt = new Date('2025-01-01T00:00:00Z');
            mockFind.mockResolvedValue([
                {
                    id: 'a1',
                    start_cycle: 1,
                    end_cycle: 5,
                    recurrence_type: 'cycles',
                    every: 1,
                    result: '[1,2,3,4,5]',
                    created_at: createdAt,
                },
            ]);

            const result = await repo.getAllMaintenances();

            expect(result).toHaveLength(1);
            expect(result[0]).toBeInstanceOf(Maintenance);
            expect(result[0].id).toBe('a1');
            expect(mockFind).toHaveBeenCalledTimes(1);
        });

        it('should map multiple docs to Maintenance instances', async () => {
            const date1 = new Date('2025-01-01T00:00:00Z');
            const date2 = new Date('2025-01-02T00:00:00Z');
            mockFind.mockResolvedValue([
                {
                    id: 'x1',
                    start_cycle: 1,
                    end_cycle: 10,
                    recurrence_type: 'cycles',
                    every: 2,
                    result: '[1,3,5]',
                    created_at: date1,
                },
                {
                    id: 'x2',
                    start_cycle: 1,
                    end_cycle: 10,
                    recurrence_type: 'maintenance',
                    every: 2,
                    result: '[3,7]',
                    created_at: date2,
                },
            ]);

            const result = await repo.getAllMaintenances();

            expect(result).toHaveLength(2);
            expect(result[0].id).toBe('x1');
            expect(result[1].id).toBe('x2');
        });
    });

    describe('createMaintenance', () => {
        it('should call MaintenanceModel.create with maintenance data', async () => {
            const created_at = new Date('2025-02-01T08:00:00Z');
            const maintenance = new Maintenance(
                'new-id',
                1,
                20,
                'cycles',
                4,
                '[1,5,9,13,17]',
                created_at
            );

            mockCreate.mockResolvedValue(undefined);

            await repo.createMaintenance(maintenance);

            expect(mockCreate).toHaveBeenCalledTimes(1);
            expect(mockCreate).toHaveBeenCalledWith({
                id: 'new-id',
                start_cycle: 1,
                end_cycle: 20,
                recurrence_type: 'cycles',
                every: 4,
                result: '[1,5,9,13,17]',
                created_at,
            });
        });

        it('should pass created_at as Date when creating', async () => {
            const created_at = new Date('2025-01-01T00:00:00.000Z');
            const maintenance = new Maintenance(
                'id-date',
                1,
                10,
                'cycles',
                2,
                '[]',
                created_at
            );

            mockCreate.mockResolvedValue(undefined);

            await repo.createMaintenance(maintenance);

            expect(mockCreate).toHaveBeenCalledWith(
                expect.objectContaining({
                    id: 'id-date',
                    created_at,
                })
            );
        });
    });
});
