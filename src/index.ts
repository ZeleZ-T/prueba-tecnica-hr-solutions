import express from "express";
import mongoose from "mongoose";
import swaggerUi from "swagger-ui-express";
import MaintenanceController from "./controllers/maintenance.js";
import maintenanceRoutes from "./routes/maintenance.js";
import MaintenanceService from "./services/maintenance.js";
import { getEnv } from "./config/environment.js";
import MongooseMaintenanceRepository from "./infrastructure/repositories/mongoose-maintenance-repo.js";
import { getOpenapiSpec } from "./openapi.js";

const env = getEnv();
const app = express();

app.use(express.json());

const openapiSpec = getOpenapiSpec(env.port);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(openapiSpec, {
    customSiteTitle: "API de Ciclos de Mantenimiento - Documentación",
    customCss: '.swagger-ui .topbar { display: none }'
}));

app.get("/api-docs.json", (req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.send(openapiSpec);
});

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
