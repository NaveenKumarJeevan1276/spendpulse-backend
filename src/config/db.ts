import { Db, MongoClient } from "mongodb";

let client: MongoClient | undefined;
let database: Db | undefined;
let connectionPromise: Promise<Db> | undefined;

export async function connectToDatabase(): Promise<Db> {
  if (database) return database;
  if (connectionPromise) return connectionPromise;

  const uri = process.env.MONGODB_URI;
  const databaseName = process.env.MONGODB_DB_NAME || "spendpulse";
  if (!uri) throw new Error("MONGODB_URI must be configured");

  connectionPromise = (async () => {
    const newClient = new MongoClient(uri, { maxPoolSize: 5 });
    await newClient.connect();
    const db = newClient.db(databaseName);
    await initializeIndexes(db);
    client = newClient;
    database = db;
    return db;
  })();

  try {
    return await connectionPromise;
  } catch (error) {
    connectionPromise = undefined;
    throw error;
  }
}

export async function getDb(): Promise<Db> {
  return connectToDatabase();
}

export async function pingDatabase(): Promise<void> {
  const db = await getDb();
  await db.command({ ping: 1 });
}

export async function closeDatabase(): Promise<void> {
  if (client) {
    await client.close();
    client = undefined;
    database = undefined;
    connectionPromise = undefined;
  }
}

async function initializeIndexes(db: Db): Promise<void> {
  await Promise.all([
    db.collection("workspaces").createIndex({ "members.userId": 1 }),
    db.collection("transactions").createIndex({ workspaceId: 1, date: -1 }),
    db.collection("transactions").createIndex({
      workspaceId: 1,
      category: 1,
      date: -1,
    }),
    db.collection("budgets").createIndex(
      { workspaceId: 1, month: 1, category: 1 },
      { unique: true },
    ),
  ]);
}
