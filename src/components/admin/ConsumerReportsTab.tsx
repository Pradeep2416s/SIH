import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusBadge } from "@/components/StatusBadge";
import { RiskIndicator } from "@/components/RiskIndicator";
import { ConsumerReports } from "@/components/ConsumerReports";
import { useComplaints } from "@/hooks/useComplaints";
import { useToast } from "@/hooks/use-toast";
import {
  ComplaintStatus,
  formatIssueType,
  isComplaintStatus,
  updateComplaintStatus,
} from "@/lib/complaints";

export const ConsumerReportsTab = () => {
  const { toast } = useToast();
  const { complaints, error } = useComplaints();
  const [statusSelections, setStatusSelections] = useState<
    Record<string, ComplaintStatus>
  >({});

  const handleStatusUpdate = (complaintId: string, currentStatus: ComplaintStatus) => {
    const status = statusSelections[complaintId] ?? currentStatus;
    try {
      updateComplaintStatus(complaintId, status);
      setStatusSelections((selections) => {
        const remainingSelections = { ...selections };
        delete remainingSelections[complaintId];
        return remainingSelections;
      });
      toast({
        title: "Complaint Status Updated",
        description: `Complaint ${complaintId} is now ${status.replace("-", " ")}.`,
      });
    } catch (reason) {
      toast({
        title: "Unable to Update Complaint Status",
        description:
          reason instanceof Error
            ? reason.message
            : "Please try updating the complaint status again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="mb-5">
          <h2 className="text-xl font-bold">Consumer Complaints</h2>
          <p className="text-sm text-muted-foreground">
            Complaints submitted from this browser, with their contact and issue details.
          </p>
        </div>
        {error && (
          <p role="alert" className="mb-4 text-sm text-destructive">
            {error}
          </p>
        )}
        {complaints.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No consumer complaints have been submitted in this browser yet.
          </p>
        ) : (
          <div className="space-y-4">
            {complaints.map((complaint) => (
              <Card key={complaint.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <h3 className="font-bold">{complaint.id}</h3>
                      <StatusBadge status={complaint.status} />
                      <RiskIndicator risk={complaint.urgency} />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Submitted {new Date(complaint.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap items-end gap-3">
                  <div className="w-full space-y-2 sm:w-56">
                    <Label htmlFor={`status-${complaint.id}`}>Update status</Label>
                    <Select
                      value={statusSelections[complaint.id] ?? complaint.status}
                      onValueChange={(value) => {
                        if (isComplaintStatus(value)) {
                          setStatusSelections((selections) => ({
                            ...selections,
                            [complaint.id]: value,
                          }));
                        }
                      }}
                    >
                      <SelectTrigger id={`status-${complaint.id}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="in-progress">In Progress</SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    type="button"
                    disabled={
                      (statusSelections[complaint.id] ?? complaint.status) ===
                      complaint.status
                    }
                    onClick={() =>
                      handleStatusUpdate(complaint.id, complaint.status)
                    }
                  >
                    Update Status
                  </Button>
                </div>
                <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-muted-foreground">Consumer</dt>
                    <dd className="font-medium">{complaint.name}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Phone</dt>
                    <dd className="font-medium">{complaint.phone}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Issue type</dt>
                    <dd className="font-medium">{formatIssueType(complaint.issueType)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Location</dt>
                    <dd className="font-medium">{complaint.location}</dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-muted-foreground">Description</dt>
                    <dd className="font-medium">{complaint.description}</dd>
                  </div>
                </dl>
              </Card>
            ))}
          </div>
        )}
        <p className="mt-4 text-xs text-muted-foreground">
          Browser-local data is visible only in this Chrome profile on this device.
        </p>
      </Card>
      <ConsumerReports />
    </div>
  );
};
