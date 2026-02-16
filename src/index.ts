import express from "express";
import MaintenanceController from "./controllers/maintenance.js";
import maintenanceRoutes from "./routes/maintenance.js";
import MaintenanceService from "./services/maintenance.js";
import type MaintenanceRepository from "./models/maintenance-repo-interface.js";
import type Maintenance from "./models/maintenance.js";

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.listen(port, () => {
    console.log(`El servidor está corriendo en el puerto ${port}`);
});

app.get("/", (req, res) => {
    res.send("El servidor está funcionando correctamente");
});

// Temporal implementation of MaintenanceRepository
const maintenanceRepository: MaintenanceRepository = {
    getMaintenances: async (page: number, limit: number): Promise<Maintenance[]> => {
        return [];
    },
    createMaintenance: async (maintenance: Maintenance): Promise<void> => {
        return;
    }
};
maintenanceRoutes(
    app,
    new MaintenanceController(
        new MaintenanceService(
            maintenanceRepository
        )));

export default app;