/**
 * Updates the Product List from an Odoo export with columns
 * Name, Internal Reference, Sales Price. Additive: nothing comes off the list.
 *
 *   npx tsx scripts/update-product-list.ts "<file.xlsx>" --dry
 *   npx tsx scripts/update-product-list.ts "<file.xlsx>"
 *
 * - A SKU the catalogue has takes the file's wording (pushed to pallet cards,
 *   Product List lines and open PO lines) and goes on the product list.
 * - A SKU the catalogue doesn't have is added and put on the product list.
 * - Every row's Sales Price is written to item_prices.
 * - Rows without a SKU or without a readable price are left out and listed.
 * - Stops if a SKU appears twice with different wording or price.
 * - New SKUs whose name matches an existing item under another SKU are listed
 *   in the dry run, because they may be the same product.
 */

import { config } from "dotenv";
config({ path: ".env.local" });

import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { inArray, sql } from "drizzle-orm";
import { db } from "../src/db";
import { inventoryItems, itemPrices } from "../src/db/schema";
import { readXlsx } from "../src/lib/xlsx-read";
import { parsePrice, type PriceRow } from "../src/lib/price-file";
import { applyPriceRows } from "../src/lib/price-import";

const norm = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().split(" ").sort().join(" ");

async function main() {
  const args = process.argv.slice(2);
  const dry = args.includes("--dry");
  const path = args.find((a) => !a.startsWith("--"));
  if (!path) {
    console.error('Usage: npx tsx scripts/update-product-list.ts "<file.xlsx>" [--dry]');
    process.exit(1);
  }

  const grid = readXlsx(readFileSync(path));
  const header = (grid[0] ?? []).map((h) => (h ?? "").trim().toLowerCase());
  const nameCol = header.indexOf("name");
  const codeCol = header.indexOf("internal reference");
  const priceCol = header.indexOf("sales price");
  if (nameCol < 0 || codeCol < 0 || priceCol < 0) {
    console.error('Row 1 must have "Name", "Internal Reference" and "Sales Price" columns.');
    process.exit(1);
  }

  const rows = new Map<string, PriceRow>();
  const noSku: string[] = [];
  const badPrice: string[] = [];
  const dupes: string[] = [];
  for (const r of grid.slice(1)) {
    const name = (r[nameCol] ?? "").trim();
    const code = (r[codeCol] ?? "").trim();
    const rawPrice = (r[priceCol] ?? "").trim();
    if (!name && !code && !rawPrice) continue;
    if (!code) {
      noSku.push(name);
      continue;
    }
    const p = parsePrice(rawPrice);
    if (p === null || p < 0) {
      badPrice.push(`${code} ${name} [${rawPrice}]`);
      continue;
    }
    const price = Math.round(p * 10000) / 10000;
    const prev = rows.get(code);
    if (prev && (prev.description !== name || prev.price !== price)) dupes.push(code);
    rows.set(code, { code, description: name, price });
  }
  if (dupes.length) {
    console.error(`Stopped: SKUs listed twice with different wording or price: ${dupes.join(", ")}`);
    process.exit(1);
  }

  const codes = [...rows.keys()];
  const all = await db
    .select({
      code: inventoryItems.code,
      description: inventoryItems.description,
      onList: inventoryItems.inProductList,
    })
    .from(inventoryItems);
  const byCode = new Map(all.map((r) => [r.code, r]));
  const byName = new Map<string, string[]>();
  for (const r of all) {
    const k = norm(r.description);
    byName.set(k, [...(byName.get(k) ?? []), r.code]);
  }
  const prices = new Map(
    (await db.select({ code: itemPrices.itemCode, price: itemPrices.price }).from(itemPrices)).map(
      (r) => [r.code, Number(r.price)],
    ),
  );

  const added = codes.filter((c) => !byCode.has(c));
  const reworded = codes.filter((c) => byCode.has(c) && byCode.get(c)!.description !== rows.get(c)!.description);
  const joinList = codes.filter((c) => byCode.has(c) && !byCode.get(c)!.onList);
  const priceNew = codes.filter((c) => !prices.has(c));
  const priceChanged = codes.filter((c) => prices.has(c) && prices.get(c) !== rows.get(c)!.price);
  const lookalikes = added
    .map((c) => ({ c, others: (byName.get(norm(rows.get(c)!.description)) ?? []).filter((o) => o !== c) }))
    .filter((x) => x.others.length);
  const onListNotInFile = all.filter((r) => r.onList && !rows.has(r.code));

  console.log(`File: ${codes.length} products with a SKU and a price`);
  console.log(`  SKU matches, wording changes:   ${reworded.length}`);
  console.log(`  SKU matches, wording same:      ${codes.length - added.length - reworded.length}`);
  console.log(`  existing SKU joining the list:  ${joinList.length}`);
  console.log(`  new SKU, product added:         ${added.length}`);
  console.log(`  price first recorded:           ${priceNew.length}`);
  console.log(`  price changed:                  ${priceChanged.length}`);
  console.log(`  left out (no SKU):              ${noSku.length}`);
  for (const n of noSku) console.log(`    - ${n}`);
  console.log(`  left out (no/bad price):        ${badPrice.length}`);
  for (const n of badPrice) console.log(`    - ${n}`);
  console.log(`New SKUs whose name matches an existing item under another SKU: ${lookalikes.length}`);
  for (const x of lookalikes)
    console.log(`    - ${x.c} "${rows.get(x.c)!.description}"  ~  ${x.others.map((o) => `${o} "${byCode.get(o)!.description}"`).join(", ")}`);
  console.log(`On the list now but not in this file (left as they are): ${onListNotInFile.length}`);

  if (args.includes("--samples")) {
    console.log("\nSample wording changes:");
    for (const c of reworded.slice(0, 15)) console.log(`  ${c}\n    was: ${byCode.get(c)!.description}\n    now: ${rows.get(c)!.description}`);
    console.log("\nSample price changes:");
    for (const c of priceChanged.slice(0, 15)) console.log(`  ${c}  ${prices.get(c)} -> ${rows.get(c)!.price}`);
    console.log("\nSample new products:");
    for (const c of added.slice(0, 15)) console.log(`  ${c}  ${rows.get(c)!.description}  ${rows.get(c)!.price}`);
  }

  if (dry) {
    console.log("Dry run: nothing written.");
    process.exit(0);
  }

  const result = await applyPriceRows([...rows.values()], {
    userName: "Product List upload",
    sourceFile: basename(path),
  });
  const CHUNK = 800;
  for (let i = 0; i < codes.length; i += CHUNK) {
    await db
      .update(inventoryItems)
      .set({ inProductList: true })
      .where(inArray(inventoryItems.code, codes.slice(i, i + CHUNK)));
  }
  const [{ onAfter }] = await db
    .select({ onAfter: sql<number>`count(*)::int` })
    .from(inventoryItems)
    .where(sql`${inventoryItems.inProductList}`);

  console.log(
    `Done. Prices set: ${result.pricesSet}, items added: ${result.itemsCreated}, descriptions changed: ${result.descriptionsUpdated}`,
  );
  console.log(`Wording pushed to ${result.placementsSynced} pallet cards, ${result.listLinesSynced} list lines`);
  console.log(`On the product list now: ${onAfter}`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
