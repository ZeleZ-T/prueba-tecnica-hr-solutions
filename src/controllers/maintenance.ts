import type MaintenanceService from "../services/maintenance.js";
import MaintenanceRequestDTO from "../models/dto/maintenance-request.js";
import MaintenanceResponseDTO from "../models/dto/maintenance-response.js";
import Maintenance from "../models/maintenance.js";
import crypto from "crypto";

export default class MaintenanceController {
    constructor(private readonly service: MaintenanceService) { }

    async getMaintenanceCycles(req: any, res: any) {
        if (
            !req.body.ciclo_inicio ||
            typeof req.body.ciclo_inicio !== "number" ||
            !Number.isInteger(req.body.ciclo_inicio) ||
            req.body.ciclo_inicio < 1
        ) { return res.status(400).json({ error: "El ciclo de inicio debe ser un entero mayor a 0" }) }
        
        if (
            !req.body.ciclo_fin ||
            typeof req.body.ciclo_fin !== "number" ||
            !Number.isInteger(req.body.ciclo_fin) ||
            req.body.ciclo_fin < req.body.ciclo_inicio
        ) { return res.status(400).json({ error: "El ciclo de fin debe ser un entero mayor al ciclo de inicio" }) }
        
        if (
            !req.body.cada ||
            typeof req.body.cada !== "number" ||
            !Number.isInteger(req.body.cada) ||
            req.body.cada < 1
        ) { return res.status(400).json({ error: "Cada debe ser un entero mayor a 0" }) }
        
        if (
            !req.body.tipo_recurrencia ||
            (req.body.tipo_recurrencia !== "ciclos" && req.body.tipo_recurrencia !== "mantenimiento")
        ) { return res.status(400).json({ error: "Tipo de recurrencia inválido" }) }

        let [startCycle, endCycle, every] = [req.body.ciclo_inicio, req.body.ciclo_fin, req.body.cada];
        let recurrenceType: "maintenance" | "cycles" = req.body.tipo_recurrencia === "ciclos" 
            ? "cycles" 
            : "maintenance";
        
        const maintenanceRequest = new MaintenanceRequestDTO(
            startCycle,
            endCycle,
            recurrenceType,
            every
        );
        const maintenanceCycles = await this.service.getMaintenanceCycles(maintenanceRequest);

        await this.service.createMaintenance(new Maintenance(
            crypto.randomUUID(),
            startCycle,
            endCycle,
            recurrenceType,
            every,
            JSON.stringify(maintenanceCycles),
            new Date()
        ));
        
        res.status(200).json(new MaintenanceResponseDTO(maintenanceCycles));
    }

    async getMaintenancesHistory(req: any, res: any) {
        const maintenances = await this.service.getMaintenancesHistory();
        res.status(200).json(maintenances);
    }

    async getMaintenancesPage(req: any, res: any) {
        const page = parseInt(req.params.page);
        const limit = parseInt(req.params.limit);
        const maintenances = await this.service.getMaintenancesPage(page, limit);
        res.status(200).json(maintenances);
    }
}