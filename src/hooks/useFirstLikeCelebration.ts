import { useEffect, useState } from "react";

const CELEBRATION_DURATION_MS = 1800;

export function useFirstLikeCelebration() {
  const [isCelebrating, setIsCelebrating] = useState(false);

  useEffect(() => {
    if (!isCelebrating) return;
    const timeout = setTimeout(
      () => setIsCelebrating(false),
      CELEBRATION_DURATION_MS,
    );
    return () => clearTimeout(timeout);
  }, [isCelebrating]);

  const celebrate = () => setIsCelebrating(true);

  return { isCelebrating, celebrate };
}
