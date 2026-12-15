-- Odoo Inventory: when each product line was counted. Set when the product is
-- entered at a location and again whenever its boxes, units or weight change;
-- kept as it is when the product is moved or its consignment flag changes.
-- Shown as "Counted on" (date only) in the Excel export. Additive only: one
-- new column, existing rows get the time of the migration.

alter table public.odoo_placements
  add column if not exists counted_at timestamptz not null default now();
