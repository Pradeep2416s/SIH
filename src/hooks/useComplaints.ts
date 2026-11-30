import { useCallback, useEffect, useState } from "react";
import {
  Complaint,
  getComplaints,
  subscribeToComplaints,
} from "@/lib/complaints";

export function useComplaints() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(() => {
    try {
      setComplaints(getComplaints());
      setError(null);
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Unable to read saved complaints from this browser.",
      );
    }
  }, []);

  useEffect(() => {
    refresh();
    return subscribeToComplaints(refresh);
  }, [refresh]);

  return { complaints, error };
}
