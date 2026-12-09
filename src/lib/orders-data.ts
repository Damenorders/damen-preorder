import "server-only";
import { and, desc, eq, ilike, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  clients,
  orders,
  orderLines,
  products,
  type Department,
  type Order,
  type OrderLine,
  type SubmissionStatus,
  type User,
} from "@/db/schema";
import type { ProductFormConfig } from "@/lib/product-config";

export async function getActiveClients() {
  return db.query.clients.findMany({
    where: eq(clients.active, true),
    orderBy: clients.clientName,
    columns: { id: true, clientName: true, externalId: true },
  });
}

export async function getProductsForDepartment(department: Department) {
  const rows = await db.query.products.findMany({
    where: and(eq(products.department, department), eq(products.active, true)),
    orderBy: products.productName,
    columns: { id: true, productName: true, formConfig: true },
  });
  // Alphabetical (from the query), but "Other" always sits last.
  const ordered = [
    ...rows.filter((p) => p.productName !== "Other"),
    ...rows.filter((p) => p.productName === "Other"),
  ];
  return ordered.map((p) => ({
    id: p.id,
    productName: p.productName,
    formConfig: p.formConfig as ProductFormConfig,
  }));
}

// ---------------------------------------------------------------------------
// Submission views — what the submissions/edit pages render.
// IMPORTANT: buyer_table_status is intentionally ABSENT from this shape, so a
// rep can never receive it in any server payload (SPEC.md §12). The buyer
// table (Phase 3) uses its own buyer/admin-gated query.
// ---------------------------------------------------------------------------

export interface SubmissionLineView {
  id: number;
  product: string;
  specs: string;
  specsJson: Record<string, string>;
  quantity: number | null;
  weight: string | null;
  notes: string | null;
  productId: number | null;
}

export interface SubmissionView {
  id: number;
  externalId: string | null;
  department: Department;
  clientName: string;
  deliveryDate: string;
  repName: string;
  /** Owner of the order — used to decide edit rights on shared views */
  repUserId: string;
  submissionStatus: SubmissionStatus;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
  /** Set when changed via the Edit form; null if never edited */
  editedAt: Date | null;
  /** Short list of what was changed in the last edit (e.g. "weight, specs") */
  editSummary: string | null;
  lines: SubmissionLineView[];
}

function toSubmissionView(
  order: Order,
  lines: OrderLine[],
  productIdsByName: Map<string, number>,
): SubmissionView {
  return {
    id: order.id,
    externalId: order.externalId,
    department: order.department,
    clientName: order.clientName,
    deliveryDate: order.deliveryDate,
    repName: order.repName,
    repUserId: order.repUserId,
    submissionStatus: order.submissionStatus,
    notes: order.notes,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    editedAt: order.editedAt,
    editSummary: order.editSummary,
    lines: lines
      .filter((l) => l.orderId === order.id)
      .map((l) => ({
        id: l.id,
        product: l.product,
        specs: l.specs,
        specsJson: l.specsJson as Record<string, string>,
        quantity: l.quantity,
        weight: l.weight,
        notes: l.notes,
        productId: productIdsByName.get(l.product) ?? null,
      })),
  };
}

async function productIdMap(department: Department) {
  const rows = await db.query.products.findMany({
    where: eq(products.department, department),
    columns: { id: true, productName: true },
  });
  return new Map(rows.map((p) => [p.productName, p.id]));
}

export type SubmissionSort = "delivery" | "submitted";

/**
 * Submissions for one module (SPEC.md §13). Default order: earliest delivery
 * date first, newest submission within the same day; "submitted" orders by
 * order date, newest first. Everyone (reps included) sees all orders in the
 * module; reps can only edit/delete their own (enforced in the page + actions).
 * Shipped orders are always listed by delivery date, earliest first, whichever
 * sort is chosen.
 *
 * `clientSearch` narrows to clients whose name contains the text (any case)
 * and lists their orders as one list across every status, newest date first:
 * newest delivery date for "delivery", newest order date for "submitted".
 */
export async function getSubmissions(
  user: User,
  department: Department,
  sortBy: SubmissionSort = "delivery",
  clientSearch?: string,
): Promise<SubmissionView[]> {
  const search = clientSearch?.trim() ?? "";
  if (search !== "") {
    const pattern = `%${search.replace(/[\\%_]/g, "\\$&")}%`;
    const searchRows = await db.query.orders.findMany({
      where: and(
        eq(orders.department, department),
        ilike(orders.clientName, pattern),
      ),
      orderBy:
        sortBy === "submitted"
          ? [desc(orders.createdAt)]
          : [desc(orders.deliveryDate), desc(orders.createdAt)],
    });
    return withLines(searchRows, department);
  }

  const where = eq(orders.department, department);

  // Finished orders always sink to the bottom, regardless of the chosen sort:
  // Invoiced for fish (a Shipped fish order stays in place), Shipped for the
  // rest.
  const shippedLast = sql`case when ${orders.department} = 'fish' then (case when ${orders.submissionStatus}::text = 'invoiced' then 1 else 0 end) when ${orders.submissionStatus} = 'shipped' then 1 else 0 end`;
  // Within a delivery day, Ordered (Other only) then Ready orders sink below
  // Pending ones (but the day grouping itself is preserved — days are never
  // split apart).
  const readyAfterPending = sql`case ${orders.submissionStatus}::text when 'ordered' then 1 when 'ready' then 2 else 0 end`;
  // Fish follows the fish team's workflow: status leads, across all days —
  // Ready, then Shipped, then Pending, and Invoiced (done) at the bottom.
  // Delivery date (or newest order, for "submitted") breaks ties.
  const fishStatusRank = sql`case ${orders.submissionStatus}::text when 'ready' then 0 when 'shipped' then 1 when 'pending' then 2 else 3 end`;
  // Other also leads with status, across all days — Ready, then Ordered, then
  // Pending, with Shipped (done) at the bottom.
  const otherStatusRank = sql`case ${orders.submissionStatus}::text when 'ready' then 0 when 'ordered' then 1 when 'pending' then 2 else 3 end`;
  const statusRank =
    department === "fish"
      ? fishStatusRank
      : department === "other"
        ? otherStatusRank
        : null;
  // Shipped orders read earliest delivery date first even under "By order
  // date". Null for every other status, so it never reorders them; each
  // status group is all-Shipped or has no Shipped orders at all.
  const shippedByDelivery = sql`case when ${orders.submissionStatus}::text = 'shipped' then ${orders.deliveryDate} end`;
  const orderRows = await db.query.orders.findMany({
    where,
    orderBy:
      statusRank
        ? sortBy === "submitted"
          ? [statusRank, shippedByDelivery, desc(orders.createdAt)]
          : [statusRank, orders.deliveryDate, desc(orders.createdAt)]
        : sortBy === "submitted"
        ? [shippedLast, shippedByDelivery, desc(orders.createdAt)]
        : [
            shippedLast,
            orders.deliveryDate,
            readyAfterPending,
            desc(orders.createdAt),
          ],
  });
  return withLines(orderRows, department);
}

// Attach each order's lines, keeping the orders in the order given.
async function withLines(
  orderRows: Order[],
  department: Department,
): Promise<SubmissionView[]> {
  if (orderRows.length === 0) return [];

  const lineRows = await db.query.orderLines.findMany({
    where: inArray(
      orderLines.orderId,
      orderRows.map((o) => o.id),
    ),
    orderBy: orderLines.id,
  });
  const idMap = await productIdMap(department);

  return orderRows.map((o) => toSubmissionView(o, lineRows, idMap));
}

/**
 * One order for the edit page, with permission verdict.
 * Rep edit rule (SPEC.md §16): own orders, Pending only.
 */
export async function getOrderForEdit(
  user: User,
  orderId: number,
): Promise<
  | { allowed: true; order: SubmissionView; clientId: number | null }
  | { allowed: false; reason: string }
> {
  const order = await db.query.orders.findFirst({
    where: eq(orders.id, orderId),
  });
  if (!order) return { allowed: false, reason: "Order not found." };

  if (user.role === "rep") {
    if (order.repUserId !== user.id) {
      return { allowed: false, reason: "You can only edit your own submissions." };
    }
    if (order.submissionStatus !== "pending") {
      return {
        allowed: false,
        reason: "This order is no longer Pending, so it can't be edited. Contact the buyer if something must change.",
      };
    }
  }

  const lineRows = await db.query.orderLines.findMany({
    where: eq(orderLines.orderId, order.id),
    orderBy: orderLines.id,
  });
  const idMap = await productIdMap(order.department);
  const client = await db.query.clients.findFirst({
    where: eq(clients.clientName, order.clientName),
    columns: { id: true },
  });

  return {
    allowed: true,
    order: toSubmissionView(order, lineRows, idMap),
    clientId: client?.id ?? null,
  };
}
