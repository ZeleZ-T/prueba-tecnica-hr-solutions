import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import MaintenanceController from '../../src/controllers/maintenance.js';
import type MaintenanceService from '../../src/services/maintenance.js';
import MaintenanceRequestDTO from '../../src/models/dto/maintenance-request.js';
import Maintenance from '../../src/models/maintenance.js';
import crypto from 'crypto';

describe('MaintenanceController', () => {
    let controller: MaintenanceController;
    let mockService: {
        getMaintenanceCycles: ReturnType<typeof jest.fn>;
        createMaintenance: ReturnType<typeof jest.fn>;
    };
    let res: { status: ReturnType<typeof jest.fn>; json: ReturnType<typeof jest.fn> };

    const validBody = {
        ciclo_inicio: 1,
        ciclo_fin: 15,
        cada: 3,
        tipo_recurrencia: 'ciclos' as const,
    };

    beforeEach(() => {
        mockService = {
            getMaintenanceCycles: jest.fn(),
            createMaintenance: jest.fn(),
        };
        controller = new MaintenanceController(mockService as unknown as MaintenanceService);
        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn(),
        };
    });

    describe('getMaintenanceCycles', () => {
        describe('validation (400)', () => {
            it('returns 400 when ciclo_inicio is missing', async () => {
                const req = { body: { ...validBody, ciclo_inicio: undefined } };
                await controller.getMaintenanceCycles(req, res);
                expect(res.status).toHaveBeenCalledWith(400);
                expect(res.json).toHaveBeenCalledWith({ error: 'El ciclo de inicio debe ser un entero mayor a 0' });
                expect(mockService.getMaintenanceCycles).not.toHaveBeenCalled();
            });

            it('returns 400 when ciclo_inicio is not a number', async () => {
                const req = { body: { ...validBody, ciclo_inicio: '1' } };
                await controller.getMaintenanceCycles(req, res);
                expect(res.status).toHaveBeenCalledWith(400);
                expect(res.json).toHaveBeenCalledWith({ error: 'El ciclo de inicio debe ser un entero mayor a 0' });
                expect(mockService.getMaintenanceCycles).not.toHaveBeenCalled();
            });

            it('returns 400 when ciclo_inicio is not an integer', async () => {
                const req = { body: { ...validBody, ciclo_inicio: 1.5 } };
                await controller.getMaintenanceCycles(req, res);
                expect(res.status).toHaveBeenCalledWith(400);
                expect(res.json).toHaveBeenCalledWith({ error: 'El ciclo de inicio debe ser un entero mayor a 0' });
                expect(mockService.getMaintenanceCycles).not.toHaveBeenCalled();
            });

            it('returns 400 when ciclo_inicio is less than 1', async () => {
                const req = { body: { ...validBody, ciclo_inicio: 0 } };
                await controller.getMaintenanceCycles(req, res);
                expect(res.status).toHaveBeenCalledWith(400);
                expect(res.json).toHaveBeenCalledWith({ error: 'El ciclo de inicio debe ser un entero mayor a 0' });
                expect(mockService.getMaintenanceCycles).not.toHaveBeenCalled();
            });

            it('returns 400 when ciclo_fin is missing', async () => {
                const req = { body: { ...validBody, ciclo_fin: undefined } };
                await controller.getMaintenanceCycles(req, res);
                expect(res.status).toHaveBeenCalledWith(400);
                expect(res.json).toHaveBeenCalledWith({ error: 'El ciclo de fin debe ser un entero mayor al ciclo de inicio' });
                expect(mockService.getMaintenanceCycles).not.toHaveBeenCalled();
            });

            it('returns 400 when ciclo_fin is not a number', async () => {
                const req = { body: { ...validBody, ciclo_fin: '15' } };
                await controller.getMaintenanceCycles(req, res);
                expect(res.status).toHaveBeenCalledWith(400);
                expect(res.json).toHaveBeenCalledWith({ error: 'El ciclo de fin debe ser un entero mayor al ciclo de inicio' });
                expect(mockService.getMaintenanceCycles).not.toHaveBeenCalled();
            });

            it('returns 400 when ciclo_fin is less than ciclo_inicio', async () => {
                const req = { body: { ...validBody, ciclo_inicio: 10, ciclo_fin: 5 } };
                await controller.getMaintenanceCycles(req, res);
                expect(res.status).toHaveBeenCalledWith(400);
                expect(res.json).toHaveBeenCalledWith({ error: 'El ciclo de fin debe ser un entero mayor al ciclo de inicio' });
                expect(mockService.getMaintenanceCycles).not.toHaveBeenCalled();
            });

            it('returns 400 when cada is missing', async () => {
                const req = { body: { ...validBody, cada: undefined } };
                await controller.getMaintenanceCycles(req, res);
                expect(res.status).toHaveBeenCalledWith(400);
                expect(res.json).toHaveBeenCalledWith({ error: 'Cada debe ser un entero mayor a 0' });
                expect(mockService.getMaintenanceCycles).not.toHaveBeenCalled();
            });

            it('returns 400 when cada is not a number', async () => {
                const req = { body: { ...validBody, cada: '3' } };
                await controller.getMaintenanceCycles(req, res);
                expect(res.status).toHaveBeenCalledWith(400);
                expect(res.json).toHaveBeenCalledWith({ error: 'Cada debe ser un entero mayor a 0' });
                expect(mockService.getMaintenanceCycles).not.toHaveBeenCalled();
            });

            it('returns 400 when cada is less than 1', async () => {
                const req = { body: { ...validBody, cada: 0 } };
                await controller.getMaintenanceCycles(req, res);
                expect(res.status).toHaveBeenCalledWith(400);
                expect(res.json).toHaveBeenCalledWith({ error: 'Cada debe ser un entero mayor a 0' });
                expect(mockService.getMaintenanceCycles).not.toHaveBeenCalled();
            });

            it('returns 400 when tipo_recurrencia is missing', async () => {
                const req = { body: { ...validBody, tipo_recurrencia: undefined } };
                await controller.getMaintenanceCycles(req, res);
                expect(res.status).toHaveBeenCalledWith(400);
                expect(res.json).toHaveBeenCalledWith({ error: 'Tipo de recurrencia inválido' });
                expect(mockService.getMaintenanceCycles).not.toHaveBeenCalled();
            });

            it('returns 400 when tipo_recurrencia is not "ciclos" or "mantenimiento"', async () => {
                const req = { body: { ...validBody, tipo_recurrencia: 'invalid' } };
                await controller.getMaintenanceCycles(req, res);
                expect(res.status).toHaveBeenCalledWith(400);
                expect(res.json).toHaveBeenCalledWith({ error: 'Tipo de recurrencia inválido' });
                expect(mockService.getMaintenanceCycles).not.toHaveBeenCalled();
            });
        });

        describe('success (200)', () => {
            it('calls service, creates maintenance, and returns 200 with ciclos_mantenimiento when tipo_recurrencia is "ciclos"', async () => {
                const cycles = [1, 4, 7, 10, 13];
                mockService.getMaintenanceCycles.mockResolvedValue(cycles);
                mockService.createMaintenance.mockResolvedValue(undefined);

                const uuid = 'fixed-uuid-123' as `${string}-${string}-${string}-${string}-${string}`;
                jest.spyOn(crypto, 'randomUUID').mockReturnValue(uuid);

                const req = { body: { ...validBody, tipo_recurrencia: 'ciclos' } };
                await controller.getMaintenanceCycles(req, res);

                expect(mockService.getMaintenanceCycles).toHaveBeenCalledTimes(1);
                const dto = mockService.getMaintenanceCycles.mock.calls[0][0];
                expect(dto).toBeInstanceOf(MaintenanceRequestDTO);
                expect(dto.startCycle).toBe(1);
                expect(dto.endCycle).toBe(15);
                expect(dto.recurrenceType).toBe('cycles');
                expect(dto.every).toBe(3);

                expect(mockService.createMaintenance).toHaveBeenCalledTimes(1);
                const maintenance = mockService.createMaintenance.mock.calls[0][0];
                expect(maintenance).toBeInstanceOf(Maintenance);
                expect(maintenance.id).toBe(uuid);
                expect(maintenance.start_cycle).toBe(1);
                expect(maintenance.end_cycle).toBe(15);
                expect(maintenance.recurrence_type).toBe('cycles');
                expect(maintenance.every).toBe(3);
                expect(maintenance.result).toBe(JSON.stringify(cycles));
                expect(maintenance.created_at).toBeInstanceOf(Date);

                expect(res.status).toHaveBeenCalledWith(200);
                expect(res.json).toHaveBeenCalledWith({ ciclos_mantenimiento: cycles });
            });

            it('calls service, creates maintenance, and returns 200 when tipo_recurrencia is "mantenimiento"', async () => {
                const cycles = [5, 11];
                mockService.getMaintenanceCycles.mockResolvedValue(cycles);
                mockService.createMaintenance.mockResolvedValue(undefined);

                const req = { body: { ...validBody, tipo_recurrencia: 'mantenimiento' } };
                await controller.getMaintenanceCycles(req, res);

                expect(mockService.getMaintenanceCycles).toHaveBeenCalledTimes(1);
                const dto = mockService.getMaintenanceCycles.mock.calls[0][0];
                expect(dto.recurrenceType).toBe('maintenance');

                expect(mockService.createMaintenance).toHaveBeenCalledTimes(1);
                const maintenance = mockService.createMaintenance.mock.calls[0][0];
                expect(maintenance.recurrence_type).toBe('maintenance');
                expect(maintenance.result).toBe(JSON.stringify(cycles));

                expect(res.status).toHaveBeenCalledWith(200);
                expect(res.json).toHaveBeenCalledWith({ ciclos_mantenimiento: cycles });
            });
        });
    });
});
