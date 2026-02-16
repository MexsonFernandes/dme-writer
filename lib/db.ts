import { PrismaClient } from "@prisma/client";

let dbInstance: PrismaClient | null = null;
let initPromise: Promise<PrismaClient> | null = null;

async function initDB() {
  if (!dbInstance) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("DATABASE_URL environment variable is not set");
    }

    try {
      // Initialize Prisma with default MySQL configuration
      dbInstance = new PrismaClient({
        log: [
          { emit: "stdout", level: "warn" },
          { emit: "stdout", level: "error" },
        ],
      });

      // Test the connection
      await dbInstance.$queryRaw`SELECT 1`;
      console.log("[DB] Database connection established");
    } catch (error) {
      console.error("[DB] Failed to initialize database:", error);
      throw error;
    }
  }

  return dbInstance;
}

// Initialize on module load
initDB().catch(err => {
  console.error("[DB] Failed to initialize on startup:", err);
});

export async function getDB(): Promise<PrismaClient> {
  if (!initPromise) {
    initPromise = initDB();
  }
  return initPromise;
}

// Re-export
export { PrismaClient };
