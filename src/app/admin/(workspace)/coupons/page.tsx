import type { Metadata } from "next";
import { Pencil, Plus } from "lucide-react";
import { adminGet, requireSession } from "@/lib/api/admin";
import { can } from "@/lib/admin/permissions";
import { ConfirmAction } from "@/components/admin/actions";
import { FormDialog, type FieldSpec } from "@/components/admin/forms";
import { DataTable, NoAccess, PageHeader, Panel, StatusBadge } from "@/components/admin/ui";
import type { Coupon } from "@/lib/admin/types";
import { naira } from "@/lib/format";

export const metadata: Metadata = { title: "Coupons" };

const FIELDS: FieldSpec[] = [
  {
    name: "code",
    label: "Code",
    type: "text",
    required: true,
    placeholder: "WELCOME10",
    help: "What customers type at checkout. Letters, numbers, dashes.",
  },
  {
    name: "type",
    label: "Discount type",
    type: "select",
    required: true,
    options: [
      { value: "percent", label: "Percentage off materials" },
      { value: "fixed", label: "Fixed amount (₦) off materials" },
    ],
  },
  {
    name: "value",
    label: "Value",
    type: "number",
    required: true,
    min: 0,
    step: "any",
    help: "10 = 10% for a percentage, or ₦10 for a fixed amount.",
  },
  {
    name: "max_discount",
    label: "Maximum discount (₦)",
    type: "number",
    min: 0,
    help: "Optional cap for a percentage code.",
  },
  {
    name: "min_subtotal",
    label: "Minimum spend on materials (₦)",
    type: "number",
    min: 0,
  },
  {
    name: "usage_limit",
    label: "Total uses allowed",
    type: "number",
    min: 1,
    help: "Blank = unlimited.",
  },
  { name: "starts_at", label: "Starts", type: "datetime" },
  { name: "ends_at", label: "Ends", type: "datetime" },
  {
    name: "description",
    label: "Internal note",
    type: "text",
    wide: true,
    placeholder: "Easter promotion, Instagram followers…",
  },
  { name: "first_order_only", label: "New customers only (first order)", type: "switch" },
  { name: "is_active", label: "Active", type: "switch" },
];

function status(coupon: Coupon): { value: string; label: string } {
  const now = Date.now();
  if (!coupon.is_active) return { value: "draft", label: "Paused" };
  if (coupon.ends_at && new Date(coupon.ends_at).getTime() < now)
    return { value: "cancelled", label: "Expired" };
  if (coupon.starts_at && new Date(coupon.starts_at).getTime() > now)
    return { value: "pending", label: "Scheduled" };
  if (coupon.usage_limit !== null && coupon.used_count >= coupon.usage_limit)
    return { value: "cancelled", label: "Used up" };
  return { value: "active", label: "Live" };
}

function conditions(coupon: Coupon): string {
  const parts = [
    coupon.first_order_only ? "First order only" : null,
    coupon.min_subtotal ? `Min ${naira(coupon.min_subtotal)}` : null,
    coupon.max_discount ? `Max ${naira(coupon.max_discount)} off` : null,
    coupon.ends_at ? `Until ${new Date(coupon.ends_at).toLocaleDateString("en-NG")}` : null,
  ].filter(Boolean);
  return parts.length ? parts.join(" · ") : "Anyone, any order";
}

/**
 * Discount codes for checkout. A code takes a percentage or a fixed amount
 * off the materials subtotal; orders keep the code and discount they used.
 */
export default async function CouponsPage() {
  const session = await requireSession();
  if (!can(session, "coupons.view")) return <NoAccess what="coupons" />;

  const coupons = await adminGet<{ data: Coupon[] }>("coupons").then((response) => response.data);

  return (
    <>
      <PageHeader
        title="Coupons"
        description="Discount codes customers enter at checkout. They apply to materials, not delivery or installation."
      />
      <Panel
        title="Codes"
        padded={false}
        actions={
          can(session, "coupons.create") && (
            <FormDialog
              title="New coupon"
              trigger={
                <button type="button" className="btn btn-primary h-8 rounded-md px-3 text-xs">
                  <Plus className="h-3.5 w-3.5" aria-hidden /> New coupon
                </button>
              }
              fields={FIELDS}
              initial={{ type: "percent", is_active: true, first_order_only: false }}
              endpoint="coupons"
              successMessage="Coupon created."
            />
          )
        }
      >
        <DataTable
          caption="Coupons"
          rows={coupons}
          empty={
            <p className="p-5 text-sm text-muted-foreground">
              No coupons yet. Create one, then share the code with customers.
            </p>
          }
          columns={[
            {
              key: "code",
              header: "Code",
              cell: (coupon) => (
                <div>
                  <span className="font-mono font-semibold">{coupon.code}</span>
                  {coupon.description && (
                    <span className="block text-xs text-muted-foreground">
                      {coupon.description}
                    </span>
                  )}
                </div>
              ),
            },
            {
              key: "discount",
              header: "Discount",
              cell: (coupon) => coupon.summary,
            },
            {
              key: "conditions",
              header: "Conditions",
              className: "max-md:hidden text-xs text-muted-foreground",
              cell: (coupon) => conditions(coupon),
            },
            {
              key: "used",
              header: "Used",
              className: "tabular-nums",
              cell: (coupon) =>
                coupon.usage_limit
                  ? `${coupon.used_count} / ${coupon.usage_limit}`
                  : coupon.used_count,
            },
            {
              key: "status",
              header: "Status",
              cell: (coupon) => {
                const current = status(coupon);
                return <StatusBadge value={current.value} label={current.label} />;
              },
            },
            {
              key: "actions",
              header: <span className="sr-only">Actions</span>,
              className: "text-right",
              cell: (coupon) => (
                <div className="inline-flex gap-1">
                  {can(session, "coupons.update") && (
                    <FormDialog
                      title={`Edit ${coupon.code}`}
                      trigger={
                        <button
                          type="button"
                          aria-label={`Edit ${coupon.code}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-muted"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden />
                        </button>
                      }
                      fields={FIELDS}
                      initial={coupon}
                      endpoint={`coupons/${coupon.id}`}
                      method="PATCH"
                    />
                  )}
                  {can(session, "coupons.delete") && (
                    <ConfirmAction
                      endpoint={`coupons/${coupon.id}`}
                      variant="ghost"
                      title={`Delete ${coupon.code}?`}
                      description="Customers can no longer use it. Orders already placed keep their discount."
                      success="Coupon deleted."
                    >
                      Delete
                    </ConfirmAction>
                  )}
                </div>
              ),
            },
          ]}
        />
      </Panel>
    </>
  );
}
