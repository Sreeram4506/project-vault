import { MongoClient, type Db } from "mongodb";

// Reuse the client across hot-reloads in dev and across invocations in
// serverless environments so we don't open a new connection per request.
// Everything is created lazily inside getDb() (not at module load) so that
// `next build` can statically analyze this file without a live MONGODB_URI.
declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

function createClientPromise(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "Missing MONGODB_URI environment variable. Set it in .env.local (see .env.example)."
    );
  }
  const client = new MongoClient(uri);
  return client.connect();
}

export async function getDb(): Promise<Db> {
  const dbName = process.env.MONGODB_DB || "project_vault";

  if (process.env.NODE_ENV === "development") {
    if (!global._mongoClientPromise) {
      global._mongoClientPromise = createClientPromise();
    }
    const client = await global._mongoClientPromise;
    return client.db(dbName);
  }

  if (!global._mongoClientPromise) {
    global._mongoClientPromise = createClientPromise();
  }
  const client = await global._mongoClientPromise;
  return client.db(dbName);
}
