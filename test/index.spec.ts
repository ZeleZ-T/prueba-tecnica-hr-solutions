import { describe, it, expect, jest, beforeAll } from '@jest/globals';
import http from 'http';
import { clearEnvCache } from '../src/config/environment';

const mockExec = jest.fn<() => Promise<unknown[]>>().mockResolvedValue([]);
const mockCreate = jest.fn<() => Promise<void>>().mockResolvedValue(undefined);
jest.unstable_mockModule('mongoose', () => ({
    default: {
        connect: jest.fn<() => Promise<void>>().mockResolvedValue(undefined),
        Schema: class Schema {},
        model: jest.fn(() => ({
            find: () => ({
                sort: () => ({
                    skip: () => ({
                        limit: () => ({
                            lean: () => ({ exec: mockExec }),
                        }),
                    }),
                }),
            }),
            create: mockCreate,
        })),
    },
}));

jest.unstable_mockModule('express', () => {
    const actual = jest.requireActual<{ default: typeof import('express'); json: unknown }>('express');
    const expressFn = actual.default ?? (actual as unknown as typeof import('express'));
    const createApp = (...args: Parameters<typeof expressFn>) => {
        const app = expressFn(...args);
        app.listen = jest.fn((port: number, callback?: () => void) => {
            if (typeof callback === 'function') setImmediate(callback);
            return { close: jest.fn(), on: jest.fn() };
        }) as unknown as typeof app.listen;
        return app;
    };
    (createApp as typeof expressFn).json = expressFn.json;
    return { __esModule: true, default: createApp };
});

async function getApp() {
    clearEnvCache();
    process.env.PORT = '3099';
    process.env.MONGODB_URI = 'mongodb://test';
    const { default: app } = await import('../src/index.js');
    return app;
}

describe('index (app)', () => {
    let app: Awaited<ReturnType<typeof getApp>>;

    beforeAll(async () => {
        app = await getApp();
    });

    it('exports an Express application', () => {
        expect(app).toBeDefined();
        expect(typeof app).toBe('function');
        expect(app.use).toBeDefined();
        expect(app.get).toBeDefined();
        expect(app.listen).toBeDefined();
    });

    it('GET / returns 200 and "El servidor está funcionando correctamente"', () =>
        new Promise<void>((resolve, reject) => {
            const server = http.createServer(app);
            server.listen(0, () => {
                const address = server.address();
                if (!address || typeof address === 'string') {
                    server.close();
                    reject(new Error('Could not get server address'));
                    return;
                }
                const port = address.port;
                const req = http.get(`http://127.0.0.1:${port}/`, (res) => {
                    let body = '';
                    res.on('data', (chunk) => (body += chunk));
                    res.on('end', () => {
                        server.close();
                        try {
                            expect(res.statusCode).toBe(200);
                            expect(body).toBe('El servidor está funcionando correctamente');
                            resolve();
                        } catch (e) {
                            reject(e);
                        }
                    });
                });
                req.on('error', (err) => {
                    server.close();
                    reject(err);
                });
            });
            server.on('error', reject);
        }));
});
