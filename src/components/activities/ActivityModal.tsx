import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { MapLocationPicker } from "@/components/maps/MapLocationPicker";
import { FloatingLabelInput, FloatingLabelTextarea } from "@/components/ui/floating-label-input";
import { FloatingLabelSelect, FloatingSelectItem } from "@/components/ui/floating-label-select";
import type { Activity, ActivityType, Lead } from "@/data/mockData";

interface ActivityModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (activity: Omit<Activity, "id">) => void;
  editingActivity?: Activity | null;
  leads: Lead[];
  preselectedLeadId?: string;
  preselectedDate?: Date;
}

const activityTypes: { value: ActivityType; label: string }[] = [
  { value: "physical_meeting", label: "Physical Meeting" },
  { value: "virtual_meeting", label: "Virtual Meeting" },
  { value: "call", label: "Call" },
  { value: "email", label: "Email" },
  { value: "task", label: "Task" },
  { value: "follow_up", label: "Follow-up" },
];

export function ActivityModal({
  open,
  onClose,
  onSave,
  editingActivity,
  leads,
  preselectedLeadId,
  preselectedDate,
}: ActivityModalProps) {
  const [formData, setFormData] = useState({
    leadId: preselectedLeadId || "",
    type: "call" as ActivityType,
    title: "",
    description: "",
    scheduledAt: "",
    outcome: "",
  });
  
  const [location, setLocation] = useState<{ lat: number; lng: number; address?: string } | undefined>();

  const getDefaultScheduledAt = (date?: Date) => {
    if (date) {
      // Set to 9:00 AM on the selected date
      const d = new Date(date);
      d.setHours(9, 0, 0, 0);
      return d.toISOString().slice(0, 16);
    }
    return new Date().toISOString().slice(0, 16);
  };

  useEffect(() => {
    if (editingActivity) {
      setFormData({
        leadId: editingActivity.leadId,
        type: editingActivity.type,
        title: editingActivity.title,
        description: editingActivity.description,
        scheduledAt: editingActivity.scheduledAt.slice(0, 16),
        outcome: editingActivity.outcome || "",
      });
      if (editingActivity.gpsCoordinates) {
        setLocation({
          lat: editingActivity.gpsCoordinates.latitude,
          lng: editingActivity.gpsCoordinates.longitude,
        });
      }
    } else {
      setFormData({
        leadId: preselectedLeadId || "",
        type: "call",
        title: "",
        description: "",
        scheduledAt: getDefaultScheduledAt(preselectedDate),
        outcome: "",
      });
      setLocation(undefined);
    }
  }, [editingActivity, preselectedLeadId, preselectedDate, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      leadId: formData.leadId,
      type: formData.type,
      title: formData.title,
      description: formData.description,
      scheduledAt: new Date(formData.scheduledAt).toISOString(),
      completedAt: editingActivity?.completedAt || null,
      outcome: formData.outcome || null,
      createdBy: editingActivity?.createdBy || "user-1",
      gpsCoordinates: location ? {
        latitude: location.lat,
        longitude: location.lng,
        accuracy: 10,
        timestamp: new Date().toISOString(),
      } : undefined,
      gpsJustification: editingActivity?.gpsJustification,
    });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editingActivity ? "Edit Activity" : "Create New Activity"}
          </DialogTitle>
          <DialogDescription>
            Fill in the activity details below.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4">
            {/* Lead Selection */}
            <FloatingLabelSelect
              label="Lead *"
              value={formData.leadId}
              onValueChange={(value) => setFormData({ ...formData, leadId: value })}
            >
              {leads.map((lead) => (
                <FloatingSelectItem key={lead.id} value={lead.id}>
                  {lead.company}
                </FloatingSelectItem>
              ))}
            </FloatingLabelSelect>

            {/* Activity Type */}
            <FloatingLabelSelect
              label="Activity Type *"
              value={formData.type}
              onValueChange={(value) => setFormData({ ...formData, type: value as ActivityType })}
            >
              {activityTypes.map((type) => (
                <FloatingSelectItem key={type.value} value={type.value}>
                  {type.label}
                </FloatingSelectItem>
              ))}
            </FloatingLabelSelect>

            {/* Title */}
            <FloatingLabelInput
              label="Title *"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />

            {/* Description */}
            <FloatingLabelTextarea
              label="Description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
            />

            {/* Scheduled At */}
            <FloatingLabelInput
              label="Scheduled Date & Time *"
              type="datetime-local"
              value={formData.scheduledAt}
              onChange={(e) => setFormData({ ...formData, scheduledAt: e.target.value })}
              required
            />

            {/* Map Location Picker - Only for physical_meeting and follow_up */}
            {(formData.type === "physical_meeting" || formData.type === "follow_up") && (
              <div className="space-y-2">
                <Label className="text-xs text-primary font-medium">Meeting Location</Label>
                <MapLocationPicker
                  value={location}
                  onChange={setLocation}
                />
              </div>
            )}

            {/* Outcome (only for editing) */}
            {editingActivity && (
              <FloatingLabelTextarea
                label="Outcome"
                value={formData.outcome}
                onChange={(e) => setFormData({ ...formData, outcome: e.target.value })}
                rows={3}
              />
            )}

            {/* GPS Note for Physical Meeting */}
            {formData.type === "physical_meeting" && !editingActivity && (
              <div className="p-3 bg-primary/10 rounded-lg text-sm">
                <p className="font-medium text-primary">GPS Check-in Required</p>
                <p className="text-muted-foreground mt-1">
                  Physical meetings require GPS check-in at the meeting location.
                </p>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={!formData.leadId || !formData.title}>
              {editingActivity ? "Save Changes" : "Create Activity"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
