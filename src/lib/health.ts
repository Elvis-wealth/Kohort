export interface HealthDatabaseClient {
  $queryRaw: (query: TemplateStringsArray) => Promise<unknown>;
}

export interface HealthResult {
  body: { database: "ok" | "error" };
  status: 200 | 503;
}

export async function checkDatabaseHealth(
  client: HealthDatabaseClient
): Promise<HealthResult> {
  try {
    await client.$queryRaw`SELECT 1`;
    return { body: { database: "ok" }, status: 200 };
  } catch {
    return { body: { database: "error" }, status: 503 };
  }
}
