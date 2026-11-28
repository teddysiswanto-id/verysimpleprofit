import { ORDER_STATUS_LABEL, type OrderStatus } from "@/lib/domain/types";

const COLOR: Record<OrderStatus, string> = {
  VERIFYING_IB: "bg-amber-100 text-amber-800",
  UNPAID: "bg-amber-100 text-amber-800",
  VERIFYING: "bg-sky-100 text-sky-800",
  AWAITING_FILE: "bg-sky-100 text-sky-800",
  ACTIVE: "bg-brand-100 text-brand-700",
  EXPIRING: "bg-orange-100 text-orange-800",
  ENDED: "bg-slate-200 text-slate-700",
  EXPIRED: "bg-slate-200 text-slate-700",
  REJECTED: "bg-red-100 text-red-700",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${COLOR[status]}`}>
      {ORDER_STATUS_LABEL[status]}
    </span>
  );
}
