const DEFAULT_PORT = 3000;
const DEFAULT_MONGODB_URI = "mongodb://localhost:27017";

export interface Env {
    port: number;
    mongodbUri: string;
}

let cached: Env | null = null;

export function getEnv(): Env {
    if (cached !== null) {
        return cached;
    }
    const portRaw = process.env.PORT;
    const port = portRaw !== undefined ? Number(portRaw) : DEFAULT_PORT;
    const mongodbUri = process.env.MONGODB_URI ?? DEFAULT_MONGODB_URI;
    cached = { port: Number.isNaN(port) ? DEFAULT_PORT : port, mongodbUri };
    return cached;
}
