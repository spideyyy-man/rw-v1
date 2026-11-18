"use client";

import { useEffect, useState } from "react";

const STATIC_YEAR = 2026;

/**
 * Renders the copyright year. Starts from a static constant so the
 * page prerenders deterministically under Next.js Cache Components,
 * then syncs to the real client clock after mount.
 */
export function CurrentYear() {
  const [year, setYear] = useState(STATIC_YEAR);
  useEffect(() => {
    const now = new Date().getFullYear();
    if (now !== STATIC_YEAR) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync with the client clock on mount
      setYear(now);
    }
  }, []);
  return <>{year}</>;
}
