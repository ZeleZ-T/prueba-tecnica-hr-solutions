import express from "express";
import MaintenanceController from "../controllers/maintenance.js";

export default function maintenanceRoutes(app: express.Application, maintenanceController: MaintenanceController) {
    app.post("/api/mantenimiento", (req, res) => maintenanceController.getMaintenanceCycles(req, res));
    app.get("/api/mantenimientos", (req, res) => maintenanceController.getMaintenancesHistory(req, res));
    app.get("/api/mantenimientos/:page/:limit", (req, res) => maintenanceController.getMaintenancesPage(req, res));
}