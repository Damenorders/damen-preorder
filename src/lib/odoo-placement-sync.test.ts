import { test } from "node:test";
import assert from "node:assert/strict";
import {
  desiredFromOdooFloorBlob,
  desiredFromOdooRackBlob,
  itemKeyFor,
  pairMoves,
  planOdooSync,
  weight,
  type OdooDesired,
  type OdooExistingPlacement,
  type ResolveSku,
} from "./odoo-placement-sync";

const CATALOG: Record<string, { sku: string; description: string }> = {
  "A100": { sku: "A100", description: "TS - SQUARE RICE PAPER 22CM" },
  "B200": { sku: "B200", description: "OLIVE OIL 6 X 2.84L" },
};
const resolve: ResolveSku = (sku) => CATALOG[sku.trim().toUpperCase()] ?? null;

let idSeq = 0;
function row(
  location: string,
  sku: string | null,
  opts: Partial<OdooExistingPlacement> = {},
): OdooExistingPlacement {
  const description = opts.description ?? (sku ? CATALOG[sku].description : "");
  return {
    id: `id-${++idSeq}`,
    location,
    itemKey: itemKeyFor(sku, description),
    sku,
    description,
    quantity: 1,
    quantityUnit: 0,
    weightLbs: null,
    weightKg: null,
    consignment: false,
    floorId: location.startsWith("floor:") ? location.slice(6) : null,
    ...opts,
  };
}

function rack(blob: Parameters<typeof desiredFromOdooRackBlob>[0]) {
  const r = desiredFromOdooRackBlob(blob, resolve);
  assert.ok(r.ok, r.ok ? "" : r.error);
  return r as { ok: true; desired: OdooDesired[]; locations: Set<string> };
}

test("a SKU is replaced by the Odoo list's own spelling and description", () => {
  const r = rack({ "15": { "B-3": [{ sku: " a100 ", description: "whatever typed", quantity: 4 }] } });
  assert.equal(r.desired.length, 1);
  assert.equal(r.desired[0].sku, "A100");
  assert.equal(r.desired[0].description, "TS - SQUARE RICE PAPER 22CM");
  assert.equal(r.desired[0].location, "15-B-3");
  assert.equal(r.desired[0].quantity, 4);
});

test("a SKU that is not in the Odoo list is refused, never registered", () => {
  const r = desiredFromOdooRackBlob({ "15": { "B-3": [{ sku: "ZZZ9", description: "x", quantity: 1 }] } }, resolve);
  assert.equal(r.ok, false);
  assert.match((r as { error: string }).error, /ZZZ9 is not in the Odoo list/);
});

test("a product typed without a SKU is stored with no SKU", () => {
  const r = rack({ "15": { "B-3": [{ sku: "", description: "  Mystery sauce  ", quantity: 2 }] } });
  assert.equal(r.desired[0].sku, null);
  assert.equal(r.desired[0].description, "Mystery sauce");
  assert.equal(r.desired[0].itemKey, "~MYSTERY SAUCE");
});

test("the same product twice at one location is refused", () => {
  const bySku = desiredFromOdooRackBlob(
    { "15": { "B-3": [{ sku: "A100", quantity: 1 }, { sku: "a100", quantity: 3 }] } },
    resolve,
  );
  assert.equal(bySku.ok, false);
  const byText = desiredFromOdooFloorBlob(
    { "2": [{ description: "Mystery sauce", quantity: 1 }, { description: "mystery  SAUCE", quantity: 1 }] },
    resolve,
  );
  assert.equal(byText.ok, false);
});

test("consignment is carried, and defaults to false", () => {
  const r = rack({ "15": { "B-3": [{ sku: "A100", quantity: 1, consignment: true }, { sku: "B200", quantity: 1 }] } });
  assert.deepEqual(r.desired.map((d) => d.consignment), [true, false]);
});

test("toggling consignment updates the row and writes a consignment audit", () => {
  const existing = [row("15-B-3", "A100", { quantity: 5 })];
  const r = rack({ "15": { "B-3": [{ sku: "A100", quantity: 5, consignment: true }] } });
  const plan = planOdooSync(existing, "rack", r.desired, r.locations);
  assert.equal(plan.inserts.length, 0);
  assert.equal(plan.deleteIds.length, 0);
  assert.equal(plan.updates.length, 1);
  assert.equal(plan.updates[0].consignment, true);
  // Not a recount: the counted date must stay.
  assert.equal(plan.updates[0].countChanged, false);
  assert.deepEqual(plan.audits.map((a) => a.action), ["consignment"]);
});

test("a count change and a consignment change both get audited", () => {
  const existing = [row("15-B-3", "A100", { quantity: 5 })];
  const r = rack({ "15": { "B-3": [{ sku: "A100", quantity: 7, consignment: true }] } });
  const plan = planOdooSync(existing, "rack", r.desired, r.locations);
  assert.deepEqual(plan.audits.map((a) => a.action).sort(), ["consignment", "qty"]);
  assert.equal(plan.audits.find((a) => a.action === "qty")!.prevQuantity, 5);
});

test("a save only removes rows at the locations it sent", () => {
  const existing = [row("15-B-3", "A100"), row("15-B-4", "B200"), row("floor:2", null, { description: "Pallet X" })];
  const r = rack({ "15": { "B-3": [] } });
  const plan = planOdooSync(existing, "rack", r.desired, r.locations);
  assert.equal(plan.deleteIds.length, 1);
  assert.equal(plan.deleteIds[0], existing[0].id);
  assert.equal(plan.audits[0].action, "removed");
});

test("rack saves never touch floor rows and vice versa", () => {
  const existing = [row("floor:2", "A100")];
  const r = rack({ "15": { "B-3": [{ sku: "A100", quantity: 1 }] } });
  const plan = planOdooSync(existing, "rack", r.desired, r.locations);
  assert.equal(plan.inserts.length, 1);
  assert.equal(plan.deleteIds.length, 0);
});

test("re-saving an unchanged location changes nothing", () => {
  const existing = [row("15-B-3", "A100", { quantity: 2, quantityUnit: 3, consignment: true })];
  const r = rack({ "15": { "B-3": [{ sku: "A100", quantity: 2, quantityUnit: 3, consignment: true }] } });
  const plan = planOdooSync(existing, "rack", r.desired, r.locations);
  assert.deepEqual(plan, { inserts: [], updates: [], deleteIds: [], audits: [] });
});

test("a move is logged as one 'moved' row, not removed + added", () => {
  const base = { sku: "A100", description: "TS - SQUARE RICE PAPER 22CM", quantity: 3, quantityUnit: 0, consignment: true, weightLbs: null, weightKg: null };
  const rows = pairMoves(
    [
      { action: "added", unit: "dry", location: "15-B-6", ...base },
      { action: "removed", unit: "dry", location: "15-B-4", ...base },
    ],
    (unit, loc) => `${unit}:${loc}`,
  );
  assert.deepEqual(rows, [
    { action: "moved", unit: "dry", sku: "A100", description: base.description, fromLocation: "dry:15-B-4", toLocation: "dry:15-B-6", quantity: 3, quantityUnit: 0, weightLbs: null, weightKg: null, consignment: true },
  ]);
});

test("moving part of a line is one 'moved' row with the amount moved", () => {
  const base = { sku: "A100", description: "TS - SQUARE RICE PAPER 22CM", consignment: false, weightLbs: null, weightKg: null };
  const rows = pairMoves(
    [
      { action: "added", unit: "dry", location: "15-B-6", ...base, quantity: 6, quantityUnit: 0 },
      { action: "qty", unit: "dry", location: "15-B-4", ...base, quantity: 4, quantityUnit: 2, prevQuantity: 10, prevQuantityUnit: 2 },
    ],
    (unit, loc) => `${unit}:${loc}`,
  );
  assert.deepEqual(rows, [
    { action: "moved", unit: "dry", sku: "A100", description: base.description, fromLocation: "dry:15-B-4", toLocation: "dry:15-B-6", quantity: 6, quantityUnit: 0, weightLbs: null, weightKg: null, consignment: false },
  ]);
});

test("a count drop that doesn't match what arrived is not a move", () => {
  const base = { sku: "A100", description: "TS - SQUARE RICE PAPER 22CM", consignment: false, weightLbs: null, weightKg: null };
  const rows = pairMoves(
    [
      { action: "added", unit: "dry", location: "15-B-6", ...base, quantity: 5, quantityUnit: 0 },
      { action: "qty", unit: "dry", location: "15-B-4", ...base, quantity: 4, quantityUnit: 0, prevQuantity: 10, prevQuantityUnit: 0 },
    ],
    (unit, loc) => `${unit}:${loc}`,
  );
  assert.deepEqual(rows.map((r) => r.action), ["added", "qty"]);
});

test("a swap logs two moves; unrelated changes stay as they are", () => {
  const a = { sku: "A100", description: "TS - SQUARE RICE PAPER 22CM", quantity: 1, quantityUnit: 0, consignment: false, weightLbs: null, weightKg: null };
  const b = { sku: null, description: "Mystery sauce", quantity: 2, quantityUnit: 0, consignment: false, weightLbs: null, weightKg: null };
  const rows = pairMoves(
    [
      { action: "added", unit: "freezer", location: "30-A-1b", ...a },
      { action: "removed", unit: "freezer", location: "30-A-1b", ...b },
      { action: "added", unit: "dry", location: "15-B-4", ...b },
      { action: "removed", unit: "dry", location: "15-B-4", ...a },
      { action: "removed", unit: "dry", location: "15-B-4", sku: "B200", description: "OLIVE OIL 6 X 2.84L", quantity: 1, quantityUnit: 0, weightLbs: null, weightKg: null, consignment: false },
      { action: "qty", unit: "dry", location: "15-B-9", ...a, prevQuantity: 4 },
    ],
    (unit, loc) => `${unit}:${loc}`,
  );
  assert.deepEqual(rows.map((r) => [r.action, r.fromLocation ?? r.location, r.toLocation ?? ""]), [
    ["moved", "freezer:30-A-1b", "dry:15-B-4"],
    ["moved", "dry:15-B-4", "freezer:30-A-1b"],
    ["removed", "15-B-4", ""],
    ["qty", "15-B-9", ""],
  ]);
});

test("weights: two decimals, blank stays blank, never made up", () => {
  assert.equal(weight("18.456"), 18.46);
  assert.equal(weight("12,5"), 12.5);
  assert.equal(weight(""), null);
  assert.equal(weight(null), null);
  assert.equal(weight("-3"), null);
  assert.equal(weight("abc"), null);
  const r = rack({ "15": { "B-3": [{ sku: "A100", quantity: 0, weightLbs: 18.5 }, { sku: "B200", quantity: 1 }] } });
  assert.deepEqual(r.desired.map((d) => [d.weightLbs, d.weightKg]), [[18.5, null], [null, null]]);
});

test("a weight change is saved and logged like a count change", () => {
  const existing = [row("floor:main", "A100", { quantity: 0, weightKg: 10 })];
  const r = desiredFromOdooFloorBlob({ main: [{ sku: "A100", quantity: 0, weightKg: 12.25 }] }, resolve);
  assert.ok(r.ok);
  const plan = planOdooSync(existing, "floor", (r as { desired: OdooDesired[] }).desired, (r as { locations: Set<string> }).locations);
  assert.equal(plan.updates[0].weightKg, 12.25);
  assert.equal(plan.updates[0].countChanged, true);
  assert.equal(plan.audits[0].action, "qty");
  assert.equal(plan.audits[0].prevWeightKg, 10);
});

test("part of a weighed line moved pairs into one 'moved' row with its weight", () => {
  const base = { sku: "A100", description: "TS - SQUARE RICE PAPER 22CM", consignment: false, weightKg: null };
  const rows = pairMoves(
    [
      { action: "added", unit: "dry", location: "15-B-6", ...base, quantity: 1, quantityUnit: 0, weightLbs: 4.5 },
      { action: "qty", unit: "fishfridge", location: "floor:main", ...base, quantity: 2, quantityUnit: 0, weightLbs: 6, prevQuantity: 3, prevQuantityUnit: 0, prevWeightLbs: 10.5 },
    ],
    (unit, loc) => `${unit}:${loc}`,
  );
  assert.equal(rows.length, 1);
  assert.equal(rows[0].action, "moved");
  assert.equal(rows[0].weightLbs, 4.5);
});
