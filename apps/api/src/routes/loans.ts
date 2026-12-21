import { CreateLoanInput, type ListLoansResponse, type Loan, LoanStatus } from "@lent/shared";
import type { FastifyPluginAsync } from "fastify";
import { buildValidationError } from "../errors";
import type { LoanStore } from "../store";

export interface LoansRoutesOptions {
  store: LoanStore;
  now: () => Date;
}

export const loansRoutes: FastifyPluginAsync<LoansRoutesOptions> = async (app, { store, now }) => {
  app.post("/loans", async (request, reply) => {
    const parsed = CreateLoanInput.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send(buildValidationError(parsed.error.issues, "Invalid loan"));
    }
    const loan: Loan = store.create(parsed.data, now());
    return reply.code(201).send(loan);
  });

  app.get<{ Querystring: { status?: string } }>("/loans", async (request, reply) => {
    const parsed = LoanStatus.default("all").safeParse(request.query.status);
    if (!parsed.success) {
      return reply.code(400).send(buildValidationError(parsed.error.issues, "Unknown status"));
    }
    const body: ListLoansResponse = { loans: store.list(parsed.data) };
    return reply.send(body);
  });
};
