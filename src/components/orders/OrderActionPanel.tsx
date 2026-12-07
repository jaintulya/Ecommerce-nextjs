"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { transitionOrderStatusAction } from "@/actions/order.actions";
import { orderTransitionSchema } from "@/lib/validations/order";
import {
  getAllowedTransitions,
  StatusTransitionRule,
} from "@/lib/order-status";
import type { ActorRole, OrderStatus } from "@/types/order";

interface OrderActionPanelProps {
  orderId: string;
  currentStatus: OrderStatus;
  actorRole: ActorRole;
  deliveredAt?: string;
}

const TONE_CLASSES: Record<StatusTransitionRule["tone"], string> = {
  primary: "bg-zinc-950 hover:bg-zinc-800 text-white",
  success: "bg-emerald-600 hover:bg-emerald-700 text-white",
  warning: "bg-amber-600 hover:bg-amber-700 text-white",
  danger: "bg-rose-600 hover:bg-rose-700 text-white",
};

export default function OrderActionPanel({
  orderId,
  currentStatus,
  actorRole,
  deliveredAt,
}: OrderActionPanelProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [selectedRule, setSelectedRule] = useState<StatusTransitionRule | null>(
    null
  );
  const [reason, setReason] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const allowedRules = getAllowedTransitions(
    currentStatus,
    actorRole,
    deliveredAt
  );

  if (allowedRules.length === 0 && !feedback) {
    return null;
  }

  const handleConfirm = () => {
    if (!selectedRule) return;
    const parsed = orderTransitionSchema.safeParse({
      orderId,
      targetStatus: selectedRule.to,
      reason: reason.trim() || undefined,
    });
    if (!parsed.success) {
      setFeedback({
        type: "error",
        text: parsed.error.issues[0]?.message || "Invalid status update payload.",
      });
      return;
    }

    if (selectedRule.requiresReason && reason.trim().length < 3) {
      setFeedback({
        type: "error",
        text: "Please enter a brief reason (at least 3 characters).",
      });
      return;
    }

    setFeedback(null);
    startTransition(async () => {
      const res = await transitionOrderStatusAction(
        orderId,
        selectedRule.to,
        reason.trim() || undefined
      );
      if (!res.success) {
        setFeedback({
          type: "error",
          text: res.message || "Status update failed.",
        });
        return;
      }
      setSelectedRule(null);
      setReason("");
      setFeedback({
        type: "success",
        text: res.message || "Order updated.",
      });
      router.refresh();
    });
  };

  return (
    <div className="space-y-4">
      {feedback && (
        <div
          role="alert"
          className={`p-3.5 rounded-xl text-xs font-medium border ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {allowedRules.length > 0 && !selectedRule && (
        <div className="flex flex-wrap gap-2.5">
          {allowedRules.map((rule) => (
            <button
              key={rule.to}
              type="button"
              onClick={() => {
                setFeedback(null);
                setSelectedRule(rule);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer shadow-xs ${TONE_CLASSES[rule.tone]}`}
            >
              {rule.label}
            </button>
          ))}
        </div>
      )}

      {selectedRule && (
        <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-3">
          <p className="text-xs font-bold text-zinc-900">
            {selectedRule.confirmText}
          </p>

          {selectedRule.requiresReason ? (
            <div className="space-y-1.5">
              <label
                htmlFor="transition-reason"
                className="block text-[11px] font-bold uppercase tracking-wider text-zinc-700"
              >
                Reason <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="transition-reason"
                rows={2}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Briefly state the reason..."
                className="w-full px-3 py-2 rounded-xl border border-zinc-300 bg-white text-xs focus:outline-none focus:border-zinc-950 resize-none"
              />
            </div>
          ) : (
            <div className="space-y-1.5">
              <label
                htmlFor="transition-note"
                className="block text-[11px] font-bold uppercase tracking-wider text-zinc-600"
              >
                Optional Note
              </label>
              <input
                id="transition-note"
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Optional note for order history..."
                className="w-full px-3 py-2 rounded-xl border border-zinc-300 bg-white text-xs focus:outline-none focus:border-zinc-950"
              />
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleConfirm}
              disabled={isPending}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-50 ${TONE_CLASSES[selectedRule.tone]}`}
            >
              {isPending ? "Processing..." : `Confirm: ${selectedRule.label}`}
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={() => {
                setSelectedRule(null);
                setReason("");
              }}
              className="px-4 py-2 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-700 text-xs font-semibold transition cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
