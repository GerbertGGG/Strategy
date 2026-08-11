"use client";

import { MILESTONE_STATUS_LABEL } from "@/lib/domain";

const STATUSES = ["PLANNED", "ON_TRACK", "AT_RISK", "DELAYED", "DONE"];

export function MilestoneStatusSelect({
  action,
  currentStatus,
}: {
  action: (formData: FormData) => void;
  currentStatus: string;
}) {
  return (
    <form action={action}>
      <select
        name="status"
        defaultValue={currentStatus}
        onChange={(e) => e.currentTarget.form?.requestSubmit()}
        className="input !w-auto py-1 text-xs"
      >
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {MILESTONE_STATUS_LABEL[s]}
          </option>
        ))}
      </select>
    </form>
  );
}
