import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { getEnv, clearEnvCache } from '../../src/config/environment.js';

describe('getEnv', () => {
    const originalEnv = process.env;

    beforeEach(() => {
        clearEnvCache();
        process.env = { ...originalEnv };
    });

    afterEach(() => {
        process.env = originalEnv;
    });

    it('returns default port and mongodbUri when env vars are not set', () => {
        delete process.env.PORT;
        delete process.env.MONGODB_URI;

        const env = getEnv();

        expect(env.port).toBe(3000);
        expect(env.mongodbUri).toBe('mongodb://localhost:27017');
    });

    it('returns custom port when PORT is set', () => {
        process.env.PORT = '4000';
        delete process.env.MONGODB_URI;

        const env = getEnv();

        expect(env.port).toBe(4000);
        expect(env.mongodbUri).toBe('mongodb://localhost:27017');
    });

    it('returns custom mongodbUri when MONGODB_URI is set', () => {
        delete process.env.PORT;
        process.env.MONGODB_URI = 'mongodb://custom:27017/mydb';

        const env = getEnv();

        expect(env.port).toBe(3000);
        expect(env.mongodbUri).toBe('mongodb://custom:27017/mydb');
    });

    it('returns both custom port and mongodbUri when both are set', () => {
        process.env.PORT = '8080';
        process.env.MONGODB_URI = 'mongodb://host:27017/app';

        const env = getEnv();

        expect(env.port).toBe(8080);
        expect(env.mongodbUri).toBe('mongodb://host:27017/app');
    });

    it('falls back to default port when PORT is not a number', () => {
        process.env.PORT = 'not-a-number';
        delete process.env.MONGODB_URI;

        const env = getEnv();

        expect(env.port).toBe(3000);
    });

    it('uses 0 when PORT is empty string (Number("") is 0, not NaN)', () => {
        process.env.PORT = '';
        delete process.env.MONGODB_URI;

        const env = getEnv();

        expect(env.port).toBe(0);
    });

    it('returns the same cached object on subsequent calls', () => {
        process.env.PORT = '5000';
        process.env.MONGODB_URI = 'mongodb://cached';

        const first = getEnv();
        const second = getEnv();

        expect(first).toBe(second);
        expect(first.port).toBe(5000);
        expect(second.mongodbUri).toBe('mongodb://cached');
    });

    it('returns fresh env after clearEnvCache when env vars change', () => {
        process.env.PORT = '6000';
        process.env.MONGODB_URI = 'mongodb://first';
        const first = getEnv();

        clearEnvCache();
        process.env.PORT = '7000';
        process.env.MONGODB_URI = 'mongodb://second';
        const second = getEnv();

        expect(first.port).toBe(6000);
        expect(first.mongodbUri).toBe('mongodb://first');
        expect(second.port).toBe(7000);
        expect(second.mongodbUri).toBe('mongodb://second');
        expect(first).not.toBe(second);
    });
});
