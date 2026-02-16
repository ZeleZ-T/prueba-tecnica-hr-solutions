import express from "express";
import mongoose from "mongoose";
import MaintenanceController from "./controllers/maintenance.js";
import maintenanceRoutes from "./routes/maintenance.js";
import MaintenanceService from "./services/maintenance.js";
import { getEnv } from "./config/environment.js";
import MongooseMaintenanceRepository from "./infrastructure/repositories/mongoose-maintenance-repo.js";

const env = getEnv();
const app = express();

app.use(express.json());

app.get("/", (req, res) => {
    res.send("El servidor está funcionando correctamente");
});

async function start() {
    try {
        await mongoose.connect(env.mongodbUri);
        console.log("Conectado a MongoDB");
    } catch (err) {
        console.error("Error conectando a MongoDB:", err);
        process.exit(1);
    }

    const maintenanceRepository = new MongooseMaintenanceRepository();
    maintenanceRoutes(
        app,
        new MaintenanceController(
            new MaintenanceService(maintenanceRepository)
        )
    );

    app.listen(env.port, () => {
        console.log(`El servidor está corriendo en el puerto ${env.port}`);
    });
}

start();

export default app;
