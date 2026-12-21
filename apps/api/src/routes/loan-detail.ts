import { type Loan, ReturnLoanInput } from "@lent/shared";
import type { FastifyPluginAsync } from "fastify";
import { buildAlreadyReturnedError, buildNotFoundError, buildValidationError } from "../errors";
import type { LoanStore } from "../store";

export interface LoanDetailRoutesOptions {
  store: LoanStore;
  now: () => Date;
}

type LoanParams = { Params: { id: string } };

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export const loanDetailRoutes: FastifyPluginAsync<LoanDetailRoutesOptions> = async (app, { store, now }) => {
  app.get<LoanParams>("/loans/:id", async (request, reply) => {
    const loan: Loan | undefined = store.get(request.params.id);
    if (!loan) return reply.code(404).send(buildNotFoundError("Loan not found"));
    return reply.send(loan);
  });

  app.post<LoanParams>("/loans/:id/return", async (request, reply) => {
    const parsed = ReturnLoanInput.safeParse(request.body ?? {});
    if (!parsed.success) {
      return reply.code(400).send(buildValidationError(parsed.error.issues, "Invalid return"));
    }
    const loan = store.get(request.params.id);
    if (!loan) return reply.code(404).send(buildNotFoundError("Loan not found"));
    if (loan.returnedOn !== null) return reply.code(409).send(buildAlreadyReturnedError());
    const returnedOn = parsed.data.returnedOn ?? toIsoDate(now());
    if (returnedOn < loan.lentOn) {
      const issue = { path: ["returnedOn"], message: "Returned on must not be before lent on" };
      return reply.code(400).send(buildValidationError([issue], "Invalid return"));
    }
    return reply.send(store.markReturned(loan.id, returnedOn));
  });
};
