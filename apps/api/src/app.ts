import type { HealthResponse } from "@lent/shared";
import Fastify, { type FastifyInstance } from "fastify";

export function buildApp(): FastifyInstance {
  const app = Fastify();

  app.get("/health", async (): Promise<HealthResponse> => ({ status: "ok" }));

  return app;
}
