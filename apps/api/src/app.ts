import type { HealthResponse } from "@lent/shared";
import Fastify, { type FastifyInstance } from "fastify";
import { borrowersRoutes } from "./routes/borrowers";
import { loanDetailRoutes } from "./routes/loan-detail";
import { loansRoutes } from "./routes/loans";
import { createMemoryStore, type LoanStore } from "./store";

export interface BuildAppOptions {
  store?: LoanStore;
  now?: () => Date;
}

export function buildApp(options: BuildAppOptions = {}): FastifyInstance {
  const store = options.store ?? createMemoryStore();
  const now = options.now ?? (() => new Date());
  const app = Fastify();

  app.get("/health", async (): Promise<HealthResponse> => ({ status: "ok" }));
  app.register(loansRoutes, { store, now });
  app.register(borrowersRoutes, { store });
  app.register(loanDetailRoutes, { store, now });

  return app;
}
