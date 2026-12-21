import type { ListBorrowersResponse } from "@lent/shared";
import type { FastifyPluginAsync } from "fastify";
import { summarizeBorrowers } from "../borrowers";
import type { LoanStore } from "../store";

export interface BorrowersRoutesOptions {
  store: LoanStore;
}

export const borrowersRoutes: FastifyPluginAsync<BorrowersRoutesOptions> = async (app, { store }) => {
  app.get("/borrowers", async (): Promise<ListBorrowersResponse> => ({
    borrowers: summarizeBorrowers(store.list("all")),
  }));
};
