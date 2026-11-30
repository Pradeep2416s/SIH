export type ComplaintStatus = "resolved" | "in-progress" | "pending";
export type ComplaintUrgency = "critical" | "high" | "medium" | "low";

export function isComplaintUrgency(value: string): value is ComplaintUrgency {
  return ["critical", "high", "medium", "low"].includes(value);
}

export function isComplaintStatus(value: string): value is ComplaintStatus {
  return ["resolved", "in-progress", "pending"].includes(value);
}

export interface Complaint {
  id: string;
  name: string;
  phone: string;
  issueType: string;
  location: string;
  description: string;
  urgency: ComplaintUrgency;
  status: ComplaintStatus;
  createdAt: string;
}

const STORAGE_KEY = "consumer-complaints";
const UPDATED_EVENT = "consumer-complaints-updated";

export function getComplaints(): Complaint[] {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (!stored) return [];

  const complaints: unknown = JSON.parse(stored);
  if (
    !Array.isArray(complaints) ||
    !complaints.every(
      (complaint) =>
        complaint &&
        typeof complaint.id === "string" &&
        typeof complaint.name === "string" &&
        typeof complaint.phone === "string" &&
        typeof complaint.issueType === "string" &&
        typeof complaint.location === "string" &&
        typeof complaint.description === "string" &&
        typeof complaint.urgency === "string" &&
        isComplaintUrgency(complaint.urgency) &&
        typeof complaint.status === "string" &&
        isComplaintStatus(complaint.status) &&
        typeof complaint.createdAt === "string",
    )
  ) {
    throw new Error("Saved complaint data is invalid.");
  }

  return complaints as Complaint[];
}

export function saveComplaint(
  details: Omit<Complaint, "id" | "status" | "createdAt">,
): Complaint {
  const complaints = getComplaints();
  let id = "";
  do {
    id = `FMS-${Date.now().toString().slice(-6)}`;
  } while (complaints.some((complaint) => complaint.id === id));

  const complaint: Complaint = {
    ...details,
    id,
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify([complaint, ...complaints]),
  );
  window.dispatchEvent(new Event(UPDATED_EVENT));
  return complaint;
}

export function updateComplaintStatus(
  complaintId: string,
  status: ComplaintStatus,
): Complaint {
  const complaints = getComplaints();
  const complaintIndex = complaints.findIndex(
    (complaint) => complaint.id === complaintId,
  );
  if (complaintIndex === -1) {
    throw new Error(`Complaint ${complaintId} was not found.`);
  }

  const updatedComplaint = { ...complaints[complaintIndex], status };
  complaints[complaintIndex] = updatedComplaint;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(complaints));
  window.dispatchEvent(new Event(UPDATED_EVENT));
  return updatedComplaint;
}

export function subscribeToComplaints(onUpdate: () => void): () => void {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) onUpdate();
  };

  window.addEventListener(UPDATED_EVENT, onUpdate);
  window.addEventListener("storage", handleStorage);
  return () => {
    window.removeEventListener(UPDATED_EVENT, onUpdate);
    window.removeEventListener("storage", handleStorage);
  };
}

export function formatIssueType(issueType: string): string {
  const labels: Record<string, string> = {
    "power-outage": "Power Outage",
    "voltage-fluctuation": "Voltage Fluctuation",
    "damaged-equipment": "Damaged Equipment",
    "fallen-wire": "Fallen Wire",
    "meter-issue": "Meter Issue",
    other: "Other",
  };

  return labels[issueType] ?? issueType;
}
