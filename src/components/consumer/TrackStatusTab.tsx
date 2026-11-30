import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Search } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { RiskIndicator } from "@/components/RiskIndicator";
import { useComplaints } from "@/hooks/useComplaints";
import { formatIssueType } from "@/lib/complaints";

export const TrackStatusTab = () => {
  const [searchId, setSearchId] = useState("");
  const [submittedSearchId, setSubmittedSearchId] = useState("");
  const { complaints, error } = useComplaints();
  const filteredComplaints = submittedSearchId
    ? complaints.filter(
        (complaint) =>
          complaint.id.toLowerCase() === submittedSearchId.trim().toLowerCase(),
      )
    : complaints;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card className="p-6">
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-foreground mb-2">Track Complaint Status</h2>
          <p className="text-muted-foreground">Enter your complaint ID to check the current status</p>
        </div>

        <div className="flex gap-3">
          <div className="flex-1 space-y-2">
            <Label htmlFor="searchId">Complaint ID</Label>
            <Input
              id="searchId"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              placeholder="Enter complaint ID (e.g., FMS-234567)"
            />
          </div>
          <div className="flex items-end">
            <Button onClick={() => setSubmittedSearchId(searchId)}>
              <Search className="w-4 h-4 mr-2" />
              Search
            </Button>
          </div>
        </div>
      </Card>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <div>
        <h3 className="text-lg font-semibold mb-4">Recent Complaints</h3>
        <div className="space-y-4">
          {filteredComplaints.map((complaint) => (
            <Card key={complaint.id} className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="font-bold text-lg">{complaint.id}</h4>
                    <StatusBadge status={complaint.status} />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Submitted on {new Date(complaint.createdAt).toLocaleString()}
                  </p>
                </div>
                <RiskIndicator risk={complaint.urgency} />
              </div>

              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground mb-1">Issue Type</p>
                  <p className="font-medium">{formatIssueType(complaint.issueType)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground mb-1">Location</p>
                  <p className="font-medium">{complaint.location}</p>
                </div>
                <div>
                  <p className="text-muted-foreground mb-1">Description</p>
                  <p className="font-medium">{complaint.description}</p>
                </div>
              </div>
            </Card>
          ))}
          {filteredComplaints.length === 0 && (
            <Card className="p-6 text-center text-muted-foreground">
              {submittedSearchId
                ? `No complaint found with ID ${submittedSearchId}.`
                : "No complaints have been submitted in this browser yet."}
            </Card>
          )}
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        Complaints are stored locally in this Chrome browser.
      </p>
    </div>
  );
};
