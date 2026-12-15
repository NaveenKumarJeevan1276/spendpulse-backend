"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectToDatabase = connectToDatabase;
exports.getDb = getDb;
exports.pingDatabase = pingDatabase;
exports.closeDatabase = closeDatabase;
const mongodb_1 = require("mongodb");
let client;
let database;
let connectionPromise;
async function connectToDatabase() {
    if (database)
        return database;
    if (connectionPromise)
        return connectionPromise;
    const uri = process.env.MONGODB_URI;
    const databaseName = process.env.MONGODB_DB_NAME || "spendpulse";
    if (!uri)
        throw new Error("MONGODB_URI must be configured");
    connectionPromise = (async () => {
        const newClient = new mongodb_1.MongoClient(uri, { maxPoolSize: 5 });
        await newClient.connect();
        const db = newClient.db(databaseName);
        await initializeIndexes(db);
        client = newClient;
        database = db;
        return db;
    })();
    try {
        return await connectionPromise;
    }
    catch (error) {
        connectionPromise = undefined;
        throw error;
    }
}
async function getDb() {
    return connectToDatabase();
}
async function pingDatabase() {
    const db = await getDb();
    await db.command({ ping: 1 });
}
async function closeDatabase() {
    if (client) {
        await client.close();
        client = undefined;
        database = undefined;
        connectionPromise = undefined;
    }
}
async function initializeIndexes(db) {
    await Promise.all([
        db.collection("workspaces").createIndex({ "members.userId": 1 }),
        db.collection("transactions").createIndex({ workspaceId: 1, date: -1 }),
        db.collection("transactions").createIndex({
            workspaceId: 1,
            category: 1,
            date: -1,
        }),
        db.collection("budgets").createIndex({ workspaceId: 1, month: 1, category: 1 }, { unique: true }),
    ]);
}
