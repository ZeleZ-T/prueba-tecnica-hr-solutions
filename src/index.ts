import express from "express";

const app = express();
const port = process.env.PORT || 3000;

app.listen(port, () => {
    console.log(`El servidor está corriendo en el puerto ${port}`);
});

app.get("/", (req, res) => {
    res.send("El servidor está funcionando correctamente");
});

export default app;