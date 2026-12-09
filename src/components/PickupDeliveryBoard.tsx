"use client";

// Pickups & Deliveries — active work up top, one card per date (closest date
// first) with that day's pickups then deliveries. A day stays up top, done
// rows struck through, until every pickup and delivery on it is done; then the
// whole day moves to the "Picked up / Delivered" box, newest day first.
// Printing is pickups-only.

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { formatDate } from "@/lib/dates";
import {
  deletePickup,
  setPickupStatus,
  setPickupDriver,
  markDayPickupsPickedUp,
} from "@/app/actions/pickups";
import {
  deleteDelivery,
  setDeliveryStatus,
  markDayDeliveriesDelivered,
} from "@/app/actions/deliveries";
import type { PickupStatus, DeliveryStatus } from "@/db/schema";

export interface PickupRow {
  id: number;
  supplierName: string;
  address: string;
  poNumber: string;
  pickupDate: string;
  amountOfStock: string;
  note: string | null;
  driver: string | null;
  status: PickupStatus;
  createdByName: string;
}

export interface DeliveryRow {
  id: number;
  supplierName: string;
  deliveryDate: string;
  status: DeliveryStatus;
  createdByName: string;
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-400">
        {label}
      </dt>
      <dd className="mt-0.5 whitespace-pre-wrap text-sm text-neutral-800">
        {value || "—"}
      </dd>
    </div>
  );
}

// Inline driver edit for the expanded pickup card — saves on blur/Enter so a
// dispatcher can update the driver across many pickups without opening each one.
function DriverQuickEdit({
  pickupId,
  initial,
}: {
  pickupId: number;
  initial: string;
}) {
  const router = useRouter();
  const [value, setValue] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function save() {
    if (saving || value.trim() === initial.trim()) return;
    setSaving(true);
    const res = await setPickupDriver(pickupId, value);
    setSaving(false);
    if (res.ok) {
      setSaved(true);
      router.refresh();
      window.setTimeout(() => setSaved(false), 1500);
    }
  }

  return (
    <span className="flex items-center gap-2">
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            e.currentTarget.blur();
          }
        }}
        placeholder="Edit driver"
        className="w-full max-w-xs rounded-md border border-neutral-200 bg-white px-2 py-1 text-sm text-neutral-700 outline-none focus:border-accent-500"
      />
      {saving && <span className="text-[11px] text-neutral-400">Saving…</span>}
      {saved && !saving && (
        <span className="text-[11px] text-green-600">Saved</span>
      )}
    </span>
  );
}

function Badge({ tone, label }: { tone: "amber" | "sky" | "green"; label: string }) {
  const cls = {
    amber: "bg-amber-100 text-amber-700",
    sky: "bg-sky-100 text-sky-700",
    green: "bg-green-100 text-green-700",
  }[tone];
  return (
    <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${cls}`}>
      {label}
    </span>
  );
}

const actionBtn =
  "rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:border-accent-600";

function uniqueSortedDates(...lists: string[][]): string[] {
  const set = new Set<string>();
  lists.forEach((l) => l.forEach((d) => set.add(d)));
  return Array.from(set).sort(); // YYYY-MM-DD sorts chronologically
}

export default function PickupDeliveryBoard({
  pickups,
  deliveries,
  canEditDriver = false,
  readOnly = false,
}: {
  pickups: PickupRow[];
  deliveries: DeliveryRow[];
  /** Show the inline driver quick-edit in expanded pickup cards (dispatch). */
  canEditDriver?: boolean;
  /**
   * View-only board (warehouse): every control that writes — new, edit,
   * delete, status, mark-the-whole-day — is hidden. Printing stays, it reads.
   */
  readOnly?: boolean;
}) {
  const router = useRouter();
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [menuDate, setMenuDate] = useState<string | null>(null);
  // Filter the board by whoever entered the pickup/delivery ("all" = no filter).
  // Persisted per-browser so the chosen person stays selected on return.
  const [enteredBy, setEnteredBy] = useState<string>("all");

  // Restore the saved filter after mount (localStorage is client-only, so we
  // can't seed initial state without risking a hydration mismatch).
  // Storage access throws where it is blocked (site data off, some private
  // modes, sandboxed frames); the board then starts on "Everyone" and simply
  // doesn't remember the choice.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("pdBoardEnteredBy");
      if (saved) setEnteredBy(saved);
    } catch {
      // storage unavailable — keep the default
    }
  }, []);

  function chooseEnteredBy(value: string) {
    setEnteredBy(value);
    try {
      window.localStorage.setItem("pdBoardEnteredBy", value);
    } catch {
      // storage unavailable — the choice lasts for this visit only
    }
  }

  // Every distinct person who has entered a pickup or delivery, for the filter.
  const people = useMemo(() => {
    const set = new Set<string>();
    pickups.forEach((p) => p.createdByName && set.add(p.createdByName));
    deliveries.forEach((d) => d.createdByName && set.add(d.createdByName));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [pickups, deliveries]);

  const filteredPickups = useMemo(
    () =>
      enteredBy === "all"
        ? pickups
        : pickups.filter((p) => p.createdByName === enteredBy),
    [pickups, enteredBy],
  );
  const filteredDeliveries = useMemo(
    () =>
      enteredBy === "all"
        ? deliveries
        : deliveries.filter((d) => d.createdByName === enteredBy),
    [deliveries, enteredBy],
  );

  // Live sync: the pickup/delivery status is a single shared value, so any
  // buyer's change should surface on every open session. Poll the server every
  // 15s (router.refresh re-runs the page query without a full reload and keeps
  // client state like the expanded card). Skip while the tab is hidden or an
  // action is mid-save so we never clobber an in-flight change.
  const busyRef = useRef(busyKey);
  busyRef.current = busyKey;
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (document.visibilityState !== "visible" || busyRef.current) return;
      router.refresh();
    }, 15000);
    return () => window.clearInterval(interval);
  }, [router]);

  // A day moves down as a whole: it stays in the active list (done rows shown
  // struck through on its card) until none of its pickups or deliveries is
  // still pending. Active days run closest date first; finished days run
  // newest first, so yesterday sits right under the divider.
  const { activeDates, doneDates } = useMemo(() => {
    const pendingDates = new Set<string>();
    filteredPickups.forEach(
      (p) => p.status === "pending" && pendingDates.add(p.pickupDate),
    );
    filteredDeliveries.forEach(
      (d) => d.status === "pending" && pendingDates.add(d.deliveryDate),
    );
    const all = uniqueSortedDates(
      filteredPickups.map((p) => p.pickupDate),
      filteredDeliveries.map((d) => d.deliveryDate),
    );
    return {
      activeDates: all.filter((d) => pendingDates.has(d)),
      doneDates: all.filter((d) => !pendingDates.has(d)).reverse(),
    };
  }, [filteredPickups, filteredDeliveries]);

  async function run(key: string, fn: () => Promise<unknown>) {
    setBusyKey(key);
    setOpenKey(null);
    setMenuDate(null);
    await fn();
    router.refresh();
    setBusyKey(null);
  }

  function renderPickupRow(p: PickupRow) {
    const key = `p-${p.id}`;
    const open = openKey === key;
    const done = p.status === "picked_up";
    const busy = busyKey === key;
    return (
      <li key={key} className={done ? "bg-neutral-50/40" : ""}>
        <button
          type="button"
          onClick={() => setOpenKey(open ? null : key)}
          className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-neutral-50"
        >
          <span className="flex items-center gap-2">
            <span
              className={`font-medium ${done ? "text-neutral-400 line-through" : "text-neutral-900"}`}
            >
              {p.supplierName}
            </span>
            <Badge
              tone={done ? "green" : "amber"}
              label={done ? "Picked up" : "Pending Pickup"}
            />
          </span>
          <span aria-hidden className="text-sm text-neutral-400">
            {open ? "▲" : "▼"}
          </span>
        </button>

        {open && (
          <div className="border-t border-neutral-100 bg-neutral-50/60 px-4 py-4">
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Detail label="PO #" value={p.poNumber} />
              <Detail label="Date" value={formatDate(p.pickupDate)} />
              <Detail label="Address" value={p.address} />
              <Detail label="Amount of stock" value={p.amountOfStock} />
              <Detail label="Note" value={p.note ?? ""} />
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-400">
                  Driver
                </dt>
                <dd className="mt-0.5 flex items-center gap-2 text-sm text-neutral-800">
                  <span className="whitespace-pre-wrap">{p.driver || "—"}</span>
                  {canEditDriver && !readOnly && (
                    <DriverQuickEdit pickupId={p.id} initial={p.driver ?? ""} />
                  )}
                </dd>
              </div>
            </dl>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-neutral-400">
                Entered by {p.createdByName}
              </span>
              <div className="flex items-center gap-2">
                {!readOnly && (
                  <button
                    type="button"
                    onClick={() =>
                      run(key, () =>
                        setPickupStatus(p.id, done ? "pending" : "picked_up"),
                      )
                    }
                    disabled={busy}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
                      done ? actionBtn : "bg-accent-600 text-white hover:bg-accent-700"
                    }`}
                  >
                    {busy ? "Saving…" : done ? "↩ Mark as Pending" : "✓ Mark as Picked up"}
                  </button>
                )}
                <a
                  href={`/buyer/pickups/print?id=${p.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={actionBtn}
                >
                  🖨 Print
                </a>
                {!readOnly && (
                  <>
                    <a href={`/buyer/pickups/${p.id}/edit`} className={actionBtn}>
                      Edit
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        if (!confirm("Delete this pickup? This can't be undone.")) return;
                        run(key, () => deletePickup(p.id));
                      }}
                      disabled={busy}
                      className="rounded-lg px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </li>
    );
  }

  function renderDeliveryRow(d: DeliveryRow) {
    const key = `d-${d.id}`;
    const open = openKey === key;
    const done = d.status === "delivered";
    const busy = busyKey === key;
    return (
      <li key={key} className={done ? "bg-neutral-50/40" : ""}>
        <button
          type="button"
          onClick={() => setOpenKey(open ? null : key)}
          className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-neutral-50"
        >
          <span className="flex items-center gap-2">
            <span
              className={`font-medium ${done ? "text-neutral-400 line-through" : "text-neutral-900"}`}
            >
              {d.supplierName}
            </span>
            <Badge
              tone={done ? "green" : "sky"}
              label={done ? "Delivered" : "Pending Delivery"}
            />
          </span>
          <span aria-hidden className="text-sm text-neutral-400">
            {open ? "▲" : "▼"}
          </span>
        </button>

        {open && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 bg-neutral-50/60 px-4 py-4">
            <span className="text-xs text-neutral-400">
              Entered by {d.createdByName}
            </span>
            {!readOnly && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    run(key, () =>
                      setDeliveryStatus(d.id, done ? "pending" : "delivered"),
                    )
                  }
                  disabled={busy}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
                    done ? actionBtn : "bg-accent-600 text-white hover:bg-accent-700"
                  }`}
                >
                  {busy ? "Saving…" : done ? "↩ Mark as Pending" : "✓ Mark as Delivered"}
                </button>
                <a href={`/buyer/deliveries/${d.id}/edit`} className={actionBtn}>
                  Edit
                </a>
                <button
                  type="button"
                  onClick={() => {
                    if (!confirm("Delete this delivery? This can't be undone.")) return;
                    run(key, () => deleteDelivery(d.id));
                  }}
                  disabled={busy}
                  className="rounded-lg px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        )}
      </li>
    );
  }

  function renderDayCard(
    date: string,
    dayPickups: PickupRow[],
    dayDeliveries: DeliveryRow[],
    completed: boolean,
  ) {
    const hasPendingPickups = dayPickups.some((p) => p.status === "pending");
    const hasPendingDeliveries = dayDeliveries.some((d) => d.status === "pending");
    const dayKey = `day-${date}`;
    const menuOpen = menuDate === date;
    return (
      <section
        key={`${completed ? "done-" : ""}${date}`}
        className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm"
      >
        <div className="flex items-center justify-between gap-3 border-b border-neutral-100 bg-neutral-50 px-4 py-3">
          <h3 className="text-sm font-semibold text-neutral-800">
            {formatDate(date)}
            <span className="ml-2 font-normal text-neutral-400">
              {dayPickups.length > 0 &&
                `${dayPickups.length} pickup${dayPickups.length === 1 ? "" : "s"}`}
              {dayPickups.length > 0 && dayDeliveries.length > 0 && " · "}
              {dayDeliveries.length > 0 &&
                `${dayDeliveries.length} deliver${dayDeliveries.length === 1 ? "y" : "ies"}`}
            </span>
          </h3>
          <div className="flex shrink-0 items-center gap-2">
            {dayPickups.length > 0 && (
              <a
                href={`/buyer/pickups/print?date=${date}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:border-accent-600"
              >
                🖨 Print this day
              </a>
            )}
            {!readOnly && !completed && (hasPendingPickups || hasPendingDeliveries) && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuDate(menuOpen ? null : date)}
                  disabled={busyKey === dayKey}
                  aria-label="More actions"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-300 bg-white text-lg leading-none text-neutral-600 transition hover:border-accent-600 disabled:opacity-50"
                >
                  ⋮
                </button>
                {menuOpen && (
                  <>
                    <button
                      type="button"
                      aria-hidden
                      tabIndex={-1}
                      onClick={() => setMenuDate(null)}
                      className="fixed inset-0 z-10 cursor-default"
                    />
                    <div className="absolute right-0 z-20 mt-1 w-52 overflow-hidden rounded-xl border border-neutral-200 bg-white py-1 shadow-lg">
                      <button
                        type="button"
                        disabled={!hasPendingPickups}
                        onClick={() =>
                          run(dayKey, () =>
                            markDayPickupsPickedUp(
                              date,
                              enteredBy === "all" ? undefined : enteredBy,
                            ),
                          )
                        }
                        className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-neutral-800 transition hover:bg-accent-50 disabled:cursor-not-allowed disabled:text-neutral-300 disabled:hover:bg-white"
                      >
                        ✓ All picked up
                      </button>
                      <button
                        type="button"
                        disabled={!hasPendingDeliveries}
                        onClick={() =>
                          run(dayKey, () =>
                            markDayDeliveriesDelivered(
                              date,
                              enteredBy === "all" ? undefined : enteredBy,
                            ),
                          )
                        }
                        className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-neutral-800 transition hover:bg-accent-50 disabled:cursor-not-allowed disabled:text-neutral-300 disabled:hover:bg-white"
                      >
                        ✓ All delivered
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {dayPickups.length > 0 && (
          <ul className="divide-y divide-neutral-100">
            {dayPickups.map(renderPickupRow)}
          </ul>
        )}

        {dayDeliveries.length > 0 && (
          <>
            <div className="flex items-center gap-2 border-t border-neutral-100 bg-neutral-50/70 px-4 py-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-neutral-400">
                Deliveries
              </span>
            </div>
            <ul className="divide-y divide-neutral-100">
              {dayDeliveries.map(renderDeliveryRow)}
            </ul>
          </>
        )}
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-2">
        {!readOnly && (
          <>
            <a
              href="/buyer/pickups/new"
              className="rounded-xl bg-accent-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-700"
            >
              + New Pickup
            </a>
            <a
              href="/buyer/deliveries/new"
              className="rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 transition hover:border-accent-600"
            >
              + New Delivery
            </a>
          </>
        )}
        <a
          href="/buyer/pickups/print"
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 transition hover:border-accent-600"
        >
          🖨 Print all pickups
        </a>
        {people.length > 1 && (
          <label className="ml-auto flex items-center gap-2 text-sm text-neutral-600">
            <span className="whitespace-nowrap">Entered by</span>
            <select
              value={enteredBy}
              onChange={(e) => chooseEnteredBy(e.target.value)}
              className="rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-sm font-medium text-neutral-700 outline-none transition hover:border-accent-600 focus:border-accent-500"
            >
              <option value="all">Everyone</option>
              {people.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {activeDates.length === 0 && doneDates.length === 0 && (
        <p className="rounded-xl bg-neutral-50 px-4 py-3 text-sm text-neutral-500">
          {enteredBy === "all"
            ? "No pickups or deliveries yet."
            : `Nothing entered by ${enteredBy}.`}
        </p>
      )}

      {activeDates.length === 0 && doneDates.length > 0 && (
        <p className="rounded-xl bg-neutral-50 px-4 py-3 text-sm text-neutral-500">
          Nothing outstanding — everything is picked up / delivered.
        </p>
      )}

      {activeDates.map((date) =>
        renderDayCard(
          date,
          filteredPickups.filter((p) => p.pickupDate === date),
          filteredDeliveries.filter((d) => d.deliveryDate === date),
          false,
        ),
      )}

      {doneDates.length > 0 && (
        <div className="mt-4 flex flex-col gap-5">
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-green-700">
              Picked up / Delivered
            </span>
            <span className="h-px flex-1 bg-neutral-200" />
          </div>
          {doneDates.map((date) =>
            renderDayCard(
              date,
              filteredPickups.filter((p) => p.pickupDate === date),
              filteredDeliveries.filter((d) => d.deliveryDate === date),
              true,
            ),
          )}
        </div>
      )}
    </div>
  );
}
