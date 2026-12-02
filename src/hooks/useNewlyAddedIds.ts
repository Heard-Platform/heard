import { useEffect, useMemo, useState } from "react";

export function useNewlyAddedIds(currentIds: string[]): Set<string> {
  const [seenIds, setSeenIds] = useState(() => new Set(currentIds));
  const newIdsKey = currentIds
    .filter((id) => !seenIds.has(id))
    .join(",");

  useEffect(() => {
    if (newIdsKey) {
      setSeenIds(
        (previousSeenIds) =>
          new Set([...previousSeenIds, ...newIdsKey.split(",")]),
      );
    }
  }, [newIdsKey]);

  return useMemo(
    () => new Set(newIdsKey ? newIdsKey.split(",") : []),
    [newIdsKey],
  );
}
