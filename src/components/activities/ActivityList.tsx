import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ActivityTypeBadge, getActivityIcon } from "./ActivityTypeBadge";
import { GPSCheckIn } from "./GPSCheckIn";
import { formatDateTime } from "@/data/mockData";
import type { Activity, Lead } from "@/data/mockData";
import {
  MoreHorizontal,
  Edit,
  Trash2,
  CheckCircle,
  Clock,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ActivityListProps {
  activities: Activity[];
  leads: Lead[];
  onEdit: (activity: Activity) => void;
  onDelete: (activityId: string) => void;
  onComplete: (activityId: string, outcome: string, gpsCoordinates?: Activity["gpsCoordinates"], gpsJustification?: string) => void;
  onAddActivity?: () => void;
  showLeadInfo?: boolean;
}

export function ActivityList({
  activities,
  leads,
  onEdit,
  onDelete,
  onComplete,
  onAddActivity,
  showLeadInfo = false,
}: ActivityListProps) {
  const [outcome] = useState("");

  const getLeadName = (leadId: string) => {
    const lead = leads.find((l) => l.id === leadId);
    return lead ? `${lead.name} (${lead.company})` : "Unknown Lead";
  };

  const sortedActivities = [...activities].sort((a, b) => {
    // Incomplete activities first, then by date
    if (!a.completedAt && b.completedAt) return -1;
    if (a.completedAt && !b.completedAt) return 1;
    return new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime();
  });

  const handleGPSCheckIn = (
    activityId: string,
    coordinates: Activity["gpsCoordinates"],
    justification?: string
  ) => {
    onComplete(activityId, outcome || "Completed via GPS check-in", coordinates, justification);
  };

  const handleQuickComplete = (activityId: string) => {
    onComplete(activityId, "Completed");
  };

  if (activities.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <Clock className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="font-medium mb-1">No Activities</h3>
          <p className="text-sm text-muted-foreground mb-4">
            No activities scheduled yet.
          </p>
          {onAddActivity && (
            <Button onClick={onAddActivity} size="sm" className="gap-2">
              <Plus className="h-4 w-4" />
              Add Activity
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50 hover:bg-muted/50">
            <TableHead className="font-semibold">Activity</TableHead>
            <TableHead className="font-semibold">Type</TableHead>
            {showLeadInfo && <TableHead className="font-semibold">Lead</TableHead>}
            <TableHead className="font-semibold">Scheduled</TableHead>
            <TableHead className="font-semibold">Status</TableHead>
            <TableHead className="font-semibold text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedActivities.map((activity) => {
            const Icon = getActivityIcon(activity.type);
            const isCompleted = !!activity.completedAt;
            const isPastDue = !isCompleted && new Date(activity.scheduledAt) < new Date();
            const requiresGPS = (activity.type === "physical_meeting" || activity.type === "follow_up") && !isCompleted;

            return (
              <TableRow
                key={activity.id}
                className={cn(
                  "hover:bg-muted/50",
                  isCompleted && "opacity-70",
                  isPastDue && "bg-warning/5"
                )}
              >
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "p-2 rounded-lg",
                        isCompleted ? "bg-success/20" : "bg-muted"
                      )}
                    >
                      <Icon
                        className={cn(
                          "h-4 w-4",
                          isCompleted ? "text-success" : "text-muted-foreground"
                        )}
                      />
                    </div>
                    <div>
                      <p className="font-medium text-foreground flex items-center gap-2">
                        {activity.title}
                        {isCompleted && (
                          <CheckCircle className="h-4 w-4 text-success" />
                        )}
                      </p>
                      {activity.description && (
                        <p className="text-sm text-muted-foreground line-clamp-1">
                          {activity.description}
                        </p>
                      )}
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <ActivityTypeBadge type={activity.type} />
                </TableCell>
                {showLeadInfo && (
                  <TableCell className="text-muted-foreground">
                    {getLeadName(activity.leadId)}
                  </TableCell>
                )}
                <TableCell>
                  <span
                    className={cn(
                      "text-sm",
                      isPastDue ? "text-warning font-medium" : "text-muted-foreground"
                    )}
                  >
                    {formatDateTime(activity.scheduledAt)}
                  </span>
                </TableCell>
                <TableCell>
                  {isCompleted ? (
                    <span className="inline-flex items-center gap-1 text-sm text-success">
                      <CheckCircle className="h-3 w-3" />
                      Completed
                    </span>
                  ) : isPastDue ? (
                    <span className="inline-flex items-center gap-1 text-sm text-warning">
                      <Clock className="h-3 w-3" />
                      Overdue
                    </span>
                  ) : (
                    <span className="text-sm text-muted-foreground">Pending</span>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-2">
                    {/* GPS Check-in Button for Physical Meetings */}
                    {requiresGPS && (
                      <GPSCheckIn
                        onCheckIn={(coords, justification) =>
                          handleGPSCheckIn(activity.id, coords, justification)
                        }
                        isCompleted={isCompleted}
                        completedAt={activity.completedAt || undefined}
                        existingCoordinates={activity.gpsCoordinates}
                        compact
                      />
                    )}
                    
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onEdit(activity)}>
                          <Edit className="h-4 w-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        {!isCompleted && !requiresGPS && (
                          <DropdownMenuItem onClick={() => handleQuickComplete(activity.id)}>
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Mark Complete
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem
                          onClick={() => onDelete(activity.id)}
                          className="text-destructive focus:text-destructive"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
