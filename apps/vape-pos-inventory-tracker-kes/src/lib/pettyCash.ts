import { zite } from 'zitejs/db';

// Petty cash is a ledger per outlet: top-ups are stored as positive amounts,
// withdrawals and supplier bill payments as negative amounts. The balance is the sum.

const round = (n: number) => Math.round(n * 100) / 100;

/** Current petty cash balance of every outlet, keyed by branch id. */
export async function pettyCashBalances(): Promise<Record<string, number>> {
  const res = await zite.sql({
    query: `SELECT bp."branchesId" AS branch, COALESCE(SUM(p."amount"), 0) AS total
            FROM "PettyCash" p
            LEFT JOIN "BranchesPettyCash" bp ON bp."pettyCashId" = p.id
            GROUP BY bp."branchesId"`,
  });
  const out: Record<string, number> = {};
  for (const row of res.rows) out[String(row.branch ?? '')] = round(Number(row.total || 0));
  return out;
}

export async function pettyCashBalance(branchId: string) {
  return (await pettyCashBalances())[branchId] || 0;
}

export const fmtKes = (n: number) => `KES ${n.toLocaleString()}`;

/** billId tag linking a petty cash entry to the expense or purchase it paid for. */
export const pettyLinkId = (kind: 'expense' | 'purchase', id: string) => `${kind}:${id}`;

/** Pays an expense/purchase from the outlet's petty cash (checks the balance first). */
export async function payFromPettyCash(opts: {
  kind: 'expense' | 'purchase'; id: string; branchId?: string; amount: number; description: string;
  date: string; supplierId?: string | null; userId: string;
}) {
  if (!opts.branchId) throw new Error('Pick an outlet to pay from its petty cash');
  const bal = await pettyCashBalance(opts.branchId);
  if (bal < opts.amount) throw new Error(`Not enough petty cash. Available: ${fmtKes(bal)}`);
  await zite.pettyCash.create({
    record: {
      entryDate: opts.date, type: opts.kind === 'expense' ? 'Expense Payment' : 'Purchase Payment',
      amount: -round(opts.amount), description: opts.description, branch: opts.branchId,
      supplier: opts.supplierId || null, billId: pettyLinkId(opts.kind, opts.id), notes: null, createdBy: opts.userId,
    },
  });
}

/** Checks the balance before anything is saved. */
export async function assertPettyCash(branchId: string | undefined, amount: number) {
  if (!branchId) throw new Error('Pick an outlet to pay from its petty cash');
  const bal = await pettyCashBalance(branchId);
  if (bal < amount) throw new Error(`Not enough petty cash. Available: ${fmtKes(bal)}`);
}

/** Removes the petty cash entry of an expense/purchase (returns the money to petty cash). */
export async function removePettyLink(kind: 'expense' | 'purchase', id: string) {
  const { records } = await zite.pettyCash.findAll({ filters: { billId: pettyLinkId(kind, id) }, limit: 10 });
  for (const r of records) await zite.pettyCash.delete({ id: r.id });
}
