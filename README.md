## 📋 Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

- [Node.js](https://nodejs.org/) (versión 18 o superior recomendada)
- npm (incluido con Node.js)
- [Docker](https://www.docker.com/get-started) y Docker Compose (recomendado) o [MongoDB](https://www.mongodb.com/try/download/community) local (versión 6.0 o superior)

## 🚀 Instalación

1. **Clona el repositorio** (si aún no lo has hecho):
   ```bash
   git clone https://github.com/ZeleZ-T/prueba-tecnica-hr-solutions.git
   cd prueba-tecnica-hr-solutions
   ```

2. **Instala las dependencias**:
   ```bash
   npm install
   ```

3. **Configura las variables de entorno**:
   
   Crea un archivo `.env` en la raíz del proyecto con el siguiente contenido:
   ```env
   PORT=8080
   MONGODB_URI=mongodb://localhost:27017
   ```

4. **Inicia MongoDB**:

   **Opción A - Usando Docker (Recomendado)**:
   ```bash
   # Inicia MongoDB con Docker Compose
   docker-compose up -d
   ```
   
   **Opción B - MongoDB Local**:
   
   En Windows:
   ```bash
   # Si instalaste MongoDB como servicio, debería estar corriendo automáticamente
   # Para verificar, ejecuta:
   mongod --version
   ```
   
   En macOS/Linux:
   ```bash
   # Inicia MongoDB si no está corriendo
   sudo systemctl start mongod
   # O si usas brew (macOS):
   brew services start mongodb-community
   ```

## 🏃 Ejecutar la API

Para iniciar el servidor en modo desarrollo:

```bash
npm run dev
```

El servidor se iniciará y verás mensajes como:
```
Conectado a MongoDB
El servidor está corriendo en el puerto 8080
```

## 📚 Acceder a la Documentación Swagger

Una vez que el servidor esté corriendo, puedes acceder a la documentación interactiva de la API:

- **Swagger UI**: [http://localhost:8080/api-docs](http://localhost:8080/api-docs)
- **Especificación OpenAPI (JSON)**: [http://localhost:8080/api-docs.json](http://localhost:8080/api-docs.json)

En Swagger UI podrás:
- Ver todos los endpoints disponibles
- Probar las peticiones directamente desde el navegador
- Ver los esquemas de request/response
- Consultar ejemplos de uso

## 🧪 Ejecutar Tests

Para ejecutar la suite de tests:

```bash
npm test
```

## 🛠️ Scripts Disponibles

- `npm run dev` - Compila el proyecto y ejecuta el servidor en modo desarrollo
- `npm run build` - Compila el código TypeScript a JavaScript
- `npm test` - Ejecuta todos los tests unitarios

## 📡 Endpoints Principales

### Health Check
- `GET /` - Verifica que el servidor esté funcionando

### Mantenimiento
- `POST /api/mantenimiento` - Calcula los ciclos de mantenimiento y los persiste en la base de datos
- `GET /api/mantenimientos` - Obtiene el historial completo de mantenimientos
- `GET /api/mantenimientos/{page}/{limit}` - Obtiene mantenimientos paginados

### Documentación
- `GET /api-docs` - Documentación Swagger interactiva
- `GET /api-docs.json` - Especificación OpenAPI en formato JSON

### Docker no inicia
Si Docker Compose falla al iniciar:
- Asegúrate de que Docker Desktop esté corriendo
- Verifica que el puerto 27017 esté libre: `docker ps` y `netstat -an | grep 27017`
- Prueba recrear los contenedores: `docker-compose down -v && docker-compose up -d`

## 📝 Tecnologías Utilizadas

- **Node.js** con **TypeScript** - Runtime y lenguaje
- **Express** - Framework web
- **MongoDB** con **Mongoose** - Base de datos y ODM
- **Swagger UI Express** - Documentación de API
- **Jest** - Testing framework
