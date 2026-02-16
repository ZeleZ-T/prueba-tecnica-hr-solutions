export function getOpenapiSpec(port: number) {
    return {
        openapi: "3.0.0",
        info: {
            title: "API de Ciclos de Mantenimiento",
            description: "Esta es una solución robusta y escalable para el cálculo y gestión de ciclos de mantenimiento de maquinaria industrial. La API permite determinar los ciclos óptimos de servicio basados en dos tipos de recurrencia: cronológica (por ciclos) y por uso activo (ciclos impares).",
            version: "1.0.0"
        },
        servers: [
            {
                url: `http://localhost:${port}`,
                description: "Servidor de desarrollo"
            }
        ],
        paths: {
            "/": {
                get: {
                    summary: "Health check",
                    description: "Comprueba que el servidor está en funcionamiento",
                    tags: ["Health"],
                    responses: {
                        "200": {
                            description: "El servidor está funcionando correctamente",
                            content: {
                                "text/plain": {
                                    schema: {
                                        type: "string"
                                    },
                                    example: "El servidor está funcionando correctamente"
                                }
                            }
                        }
                    }
                }
            },
            "/api/mantenimiento": {
                post: {
                    summary: "Calcular ciclos de mantenimiento",
                    description: "Calcula los ciclos óptimos de mantenimiento según el tipo de recurrencia especificado (cronológica por ciclos o por uso activo en ciclos impares) y persiste el resultado en la base de datos.",
                    tags: ["Mantenimiento"],
                    requestBody: {
                        required: true,
                        content: {
                            "application/json": {
                                schema: {
                                    $ref: "#/components/schemas/SolicitudMantenimiento"
                                }
                            }
                        }
                    },
                    responses: {
                        "200": {
                            description: "Ciclos de mantenimiento calculados exitosamente",
                            content: {
                                "application/json": {
                                    schema: {
                                        $ref: "#/components/schemas/RespuestaMantenimiento"
                                    }
                                }
                            }
                        },
                        "400": {
                            description: "Error de validación en los parámetros de entrada",
                            content: {
                                "application/json": {
                                    schema: {
                                        $ref: "#/components/schemas/Error"
                                    },
                                    examples: {
                                        ciclo_inicio_invalido: {
                                            summary: "Ciclo de inicio inválido",
                                            value: {
                                                error: "El ciclo de inicio debe ser un entero mayor a 0"
                                            }
                                        },
                                        ciclo_fin_invalido: {
                                            summary: "Ciclo de fin inválido",
                                            value: {
                                                error: "El ciclo de fin debe ser un entero mayor al ciclo de inicio"
                                            }
                                        },
                                        cada_invalido: {
                                            summary: "Parámetro 'cada' inválido",
                                            value: {
                                                error: "Cada debe ser un entero mayor a 0"
                                            }
                                        },
                                        tipo_recurrencia_invalido: {
                                            summary: "Tipo de recurrencia inválido",
                                            value: {
                                                error: "Tipo de recurrencia inválido"
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            },
            "/api/mantenimientos": {
                get: {
                    summary: "Obtener historial completo de mantenimientos",
                    description: "Devuelve todos los registros de mantenimientos calculados y persistidos en la base de datos.",
                    tags: ["Mantenimiento"],
                    responses: {
                        "200": {
                            description: "Historial completo de mantenimientos",
                            content: {
                                "application/json": {
                                    schema: {
                                        type: "array",
                                        items: {
                                            $ref: "#/components/schemas/Mantenimiento"
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            },
            "/api/mantenimientos/{page}/{limit}": {
                get: {
                    summary: "Obtener mantenimientos paginados",
                    description: "Devuelve una página de registros de mantenimientos según los parámetros de paginación especificados.",
                    tags: ["Mantenimiento"],
                    parameters: [
                        {
                            name: "page",
                            in: "path",
                            required: true,
                            description: "Número de página (comienza en 1)",
                            schema: {
                                type: "integer",
                                minimum: 1
                            },
                            example: 1
                        },
                        {
                            name: "limit",
                            in: "path",
                            required: true,
                            description: "Cantidad de registros por página",
                            schema: {
                                type: "integer",
                                minimum: 1
                            },
                            example: 10
                        }
                    ],
                    responses: {
                        "200": {
                            description: "Página de mantenimientos",
                            content: {
                                "application/json": {
                                    schema: {
                                        type: "array",
                                        items: {
                                            $ref: "#/components/schemas/Mantenimiento"
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        },
        components: {
            schemas: {
                SolicitudMantenimiento: {
                    type: "object",
                    required: ["ciclo_inicio", "ciclo_fin", "cada", "tipo_recurrencia"],
                    properties: {
                        ciclo_inicio: {
                            type: "integer",
                            minimum: 1,
                            description: "Ciclo inicial del rango de cálculo",
                            example: 1
                        },
                        ciclo_fin: {
                            type: "integer",
                            minimum: 1,
                            description: "Ciclo final del rango de cálculo (debe ser mayor que ciclo_inicio)",
                            example: 100
                        },
                        cada: {
                            type: "integer",
                            minimum: 1,
                            description: "Frecuencia de mantenimiento (cada cuántos ciclos o mantenimientos)",
                            example: 5
                        },
                        tipo_recurrencia: {
                            type: "string",
                            enum: ["ciclos", "mantenimiento"],
                            description: "Tipo de recurrencia: 'ciclos' para recurrencia cronológica cada N ciclos, 'mantenimiento' para recurrencia cada N ciclos impares",
                            example: "ciclos"
                        }
                    }
                },
                RespuestaMantenimiento: {
                    type: "object",
                    properties: {
                        ciclos_mantenimiento: {
                            type: "array",
                            items: {
                                type: "integer"
                            },
                            description: "Lista de ciclos en los que debe realizarse mantenimiento",
                            example: [1, 6, 11, 16, 21, 26, 31, 36, 41, 46, 51, 56, 61, 66, 71, 76, 81, 86, 91, 96]
                        }
                    }
                },
                Mantenimiento: {
                    type: "object",
                    properties: {
                        id: {
                            type: "string",
                            format: "uuid",
                            description: "Identificador único del registro de mantenimiento",
                            example: "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
                        },
                        start_cycle: {
                            type: "integer",
                            description: "Ciclo inicial utilizado en el cálculo",
                            example: 1
                        },
                        end_cycle: {
                            type: "integer",
                            description: "Ciclo final utilizado en el cálculo",
                            example: 100
                        },
                        recurrence_type: {
                            type: "string",
                            enum: ["cycles", "maintenance"],
                            description: "Tipo de recurrencia utilizado: 'cycles' para cronológica, 'maintenance' para ciclos impares",
                            example: "cycles"
                        },
                        every: {
                            type: "integer",
                            description: "Frecuencia de mantenimiento utilizada",
                            example: 5
                        },
                        result: {
                            type: "string",
                            description: "Resultado del cálculo en formato JSON serializado",
                            example: "[1,6,11,16,21,26,31,36,41,46,51,56,61,66,71,76,81,86,91,96]"
                        },
                        created_at: {
                            type: "string",
                            format: "date-time",
                            description: "Fecha y hora de creación del registro",
                            example: "2026-02-16T10:30:00.000Z"
                        }
                    }
                },
                Error: {
                    type: "object",
                    properties: {
                        error: {
                            type: "string",
                            description: "Mensaje de error descriptivo"
                        }
                    }
                }
            }
        },
        tags: [
            {
                name: "Health",
                description: "Endpoints de estado del servidor"
            },
            {
                name: "Mantenimiento",
                description: "Operaciones relacionadas con el cálculo y gestión de ciclos de mantenimiento"
            }
        ]
    };
}
