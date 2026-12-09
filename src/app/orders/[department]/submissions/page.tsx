import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole, homePathFor } from "@/lib/auth";
import { getSubmissions } from "@/lib/orders-data";
import { departmentLabels, submissionLabels, isDepartment } from "@/lib/labels";
import PageShell from "@/components/PageShell";
import SubmissionCard from "@/components/SubmissionCard";
import LiveRefresh from "@/components/LiveRefresh";
import SortPills from "@/components/SortPills";
import ClientSearch from "@/components/ClientSearch";
import CopyReadyOrdersButton from "@/components/CopyReadyOrdersButton";
import { buildReadyOrdersText } from "@/lib/ready-orders-text";

// Submissions, one module at a time, sorted by submission date — SPEC.md §13.
// Everyone (reps included) sees all orders in the module; reps can only
// edit/delete their own, still-Pending ones.
export default async function SubmissionsPage({
  params,
  searchParams,
}: {
  params: Promise<{ department: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { department } = await params;
  if (!isDepartment(department)) notFound();

  const sp = await searchParams;
  const editMode = sp.mode === "edit";
  const sortBy = sp.sortBy === "submitted" ? ("submitted" as const) : ("delivery" as const);
  const clientSearch = typeof sp.client === "string" ? sp.client.trim() : "";
  const user = await requireRole("rep", "buyer", "scheduling", "butcher", "owner");
  const submissions = await getSubmissions(user, department, sortBy, clientSearch);

  // Meat only: let the butcher (and managers) copy all Ready orders as one
  // WhatsApp-ready message for the dispatch group.
  const readyOrders = submissions.filter((s) => s.submissionStatus === "ready");
  // Hidden during a client search: it would copy only that client's orders.
  const showCopyReady =
    department === "meat" &&
    user.role !== "rep" &&
    !clientSearch &&
    readyOrders.length > 0;
  const readyOrdersText = showCopyReady
    ? buildReadyOrdersText(
        readyOrders.map((s) => ({
          clientName: s.clientName,
          lines: s.lines.map((l) => ({
            product: l.product,
            specs: l.specs,
            specsJson: l.specsJson,
            weight: l.weight,
            quantity: l.quantity,
          })),
        })),
      )
    : "";

  const sortHref = (value: string) => {
    const p = new URLSearchParams();
    if (editMode) p.set("mode", "edit");
    if (value === "submitted") p.set("sortBy", "submitted");
    if (clientSearch) p.set("client", clientSearch);
    const qs = p.toString();
    return `/orders/${department}/submissions${qs ? `?${qs}` : ""}`;
  };

  return (
    <PageShell
      user={user}
      backHref={homePathFor(user.role)}
      backLabel="Dashboard"
      title={editMode ? `${departmentLabels[department]} — Edit Form` : submissionLabels[department]}
      subtitle={
        editMode
          ? "Choose an order to edit."
          : user.role === "rep"
            ? "All submissions — you can edit your own. Tap a row for details."
            : "All submissions. Tap a row for details."
      }
    >
      <LiveRefresh />
      {showCopyReady && (
        <div className="mb-4 flex justify-end">
          <CopyReadyOrdersButton
            text={readyOrdersText}
            count={readyOrders.length}
          />
        </div>
      )}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SortPills
          value={sortBy}
          options={[
            { value: "delivery", label: "By delivery date", href: sortHref("delivery") },
            { value: "submitted", label: "By order date", href: sortHref("submitted") },
          ]}
        />
        <ClientSearch />
      </div>
      {submissions.length === 0 && clientSearch ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 px-4 py-10 text-center">
          <p className="text-neutral-500">No orders for a client matching “{clientSearch}”.</p>
        </div>
      ) : submissions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 px-4 py-10 text-center">
          <p className="text-neutral-500">No submissions yet.</p>
          <Link
            href={`/orders/${department}/new`}
            className="mt-3 inline-block rounded-xl bg-accent-600 px-5 py-3 text-sm font-semibold text-white hover:bg-accent-700"
          >
            Fill a form
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {submissions.map((s) => {
            const isRep = user.role === "rep";
            const isManager =
              user.role === "buyer" ||
              user.role === "admin" ||
              user.role === "butcher";
            // Reps see everyone's orders here, but can only edit/delete their
            // own, still-Pending ones. Scheduling: view all, edit weight +
            // status only (no full edit/delete).
            const own = s.repUserId === user.id;
            return (
              <SubmissionCard
                key={s.id}
                submission={s}
                showRep
                manageStatus={!isRep}
                editButton={editMode}
                canEdit={
                  isRep ? own && s.submissionStatus === "pending" : isManager
                }
                canEditWeight={
                  isRep ? own && s.submissionStatus === "pending" : true
                }
                canDelete={
                  isRep ? own && s.submissionStatus === "pending" : isManager
                }
              />
            );
          })}
        </ul>
      )}
    </PageShell>
  );
}
