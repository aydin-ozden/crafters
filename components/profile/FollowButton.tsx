"use client";

import { useState, useTransition } from "react";
import { toggleFollowAction } from "@/lib/actions/social";

export function FollowButton({
  targetUserId,
  initialFollowing,
}: {
  targetUserId: string;
  initialFollowing: boolean;
}) {
  const [following, setFollowing] = useState(initialFollowing);
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    startTransition(async () => {
      const result = await toggleFollowAction(targetUserId);
      setFollowing(result.following);
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      className={`shrink-0 rounded-sm px-4 py-1.5 text-sm font-medium transition-colors disabled:opacity-50 ${
        following
          ? "border border-flux text-silkscreen/70 hover:border-esd hover:text-esd"
          : "bg-copper text-pcb hover:bg-copper/90"
      }`}
    >
      {following ? "Takibi Bırak" : "Takip Et"}
    </button>
  );
}
