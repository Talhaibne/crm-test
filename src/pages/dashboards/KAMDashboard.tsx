import { useState, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LeadKanbanView } from '@/components/leads/LeadKanbanView';
import { LeadListView } from '@/components/leads/LeadListView';
import { LeadModal } from '@/components/leads/LeadModal';
import { LeadDetailSheet } from '@/components/leads/LeadDetailSheet';
import { ActivityModal } from '@/components/activities/ActivityModal';
import { ActivityDetailModal } from '@/components/activities/ActivityDetailModal';
import { ActivityList } from '@/components/activities/ActivityList';
import { StageChangeModal } from '@/components/leads/StageChangeModal';
import { ForwardLeadModal } from '@/components/leads/ForwardLeadModal';
import { MonthCalendar, CalendarEvent } from '@/components/ui/month-calendar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import {
  Target,
  TrendingUp,
  TrendingDown,
  Trophy,
  XCircle,
  Plus,
  Calendar as CalendarIcon,
  ClipboardList,
  ArrowUp,
  ArrowDown,
  Minus,
  List,
  Columns,
  Filter,
  X,
} from 'lucide-react';
import {
  initialLeads,
  initialActivities,
  initialKAMs,
  formatCurrency,
  formatDateTime,
  businessEntities,
  leadSources,
  type Lead,
  type Activity,
  type LeadStage,
  type LeadStatus,
  type LeadSource,
} from '@/data/mockData';
import { toast } from '@/hooks/use-toast';
import { format } from 'date-fns';

export default function KAMDashboard() {
  const { currentUser } = useAuth();
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [activities, setActivities] = useState<Activity[]>(initialActivities);
  const [kams] = useState(initialKAMs);
  const [isLeadModalOpen, setIsLeadModalOpen] = useState(false);
  const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [viewingLead, setViewingLead] = useState<Lead | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [viewingActivity, setViewingActivity] = useState<Activity | null>(null);
  const [stageChangeData, setStageChangeData] = useState<{
    leadId: string;
    leadName: string;
    fromStage: LeadStage;
    toStage: LeadStage;
  } | null>(null);
  const [forwardingLead, setForwardingLead] = useState<Lead | null>(null);
  const [preselectedLeadId, setPreselectedLeadId] = useState<string | undefined>(undefined);

  // Filter states
  const [statusFilter, setStatusFilter] = useState<LeadStatus | 'all'>('all');
  const [entityFilter, setEntityFilter] = useState<string | 'all'>('all');
  const [sourceFilter, setSourceFilter] = useState<LeadSource | 'all'>('all');
  const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({ from: undefined, to: undefined });

  // Filter leads for current KAM
  const myKam = kams.find(k => k.userId === currentUser?.id);
  const myLeads = useMemo(() => {
    let filtered = leads;
    if (!myKam) {
      filtered = leads.filter(l => l.createdBy === currentUser?.id);
    } else {
      filtered = leads.filter(l => l.assignedKamId === myKam.id || l.createdBy === currentUser?.id);
    }

    // Apply filters
    if (statusFilter !== 'all') {
      filtered = filtered.filter(l => l.status === statusFilter);
    }
    if (entityFilter !== 'all') {
      filtered = filtered.filter(l => l.businessEntity === entityFilter);
    }
    if (sourceFilter !== 'all') {
      filtered = filtered.filter(l => l.source === sourceFilter);
    }
    if (dateRange.from) {
      filtered = filtered.filter(l => new Date(l.createdAt) >= dateRange.from!);
    }
    if (dateRange.to) {
      filtered = filtered.filter(l => new Date(l.createdAt) <= dateRange.to!);
    }

    return filtered;
  }, [leads, myKam, currentUser, statusFilter, entityFilter, sourceFilter, dateRange]);

  const myActivities = useMemo(() => {
    const myLeadIds = myLeads.map(l => l.id);
    return activities.filter(a => myLeadIds.includes(a.leadId) || a.createdBy === currentUser?.id);
  }, [activities, myLeads, currentUser]);

  // Stats - Monthly calculations (using unfiltered leads for stats)
  const allMyLeads = useMemo(() => {
    if (!myKam) return leads.filter(l => l.createdBy === currentUser?.id);
    return leads.filter(l => l.assignedKamId === myKam.id || l.createdBy === currentUser?.id);
  }, [leads, myKam, currentUser]);

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
  const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;

  const isCurrentMonth = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
  };

  const isLastMonth = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.getMonth() === lastMonth && date.getFullYear() === lastMonthYear;
  };

  // Pipeline values
  const currentMonthPipeline = allMyLeads
    .filter(l => l.status === 'in_progress' && isCurrentMonth(l.createdAt))
    .reduce((sum, l) => sum + l.expectedValue, 0);
  const lastMonthPipeline = allMyLeads
    .filter(l => l.status === 'in_progress' && isLastMonth(l.createdAt))
    .reduce((sum, l) => sum + l.expectedValue, 0);

  // Won leads
  const currentMonthWonLeads = allMyLeads.filter(l => l.status === 'won' && isCurrentMonth(l.updatedAt));
  const lastMonthWonLeads = allMyLeads.filter(l => l.status === 'won' && isLastMonth(l.updatedAt));
  const currentMonthWonValue = currentMonthWonLeads.reduce((sum, l) => sum + l.expectedValue, 0);
  const lastMonthWonValue = lastMonthWonLeads.reduce((sum, l) => sum + l.expectedValue, 0);

  // Lost leads
  const currentMonthLostLeads = allMyLeads.filter(l => l.status === 'lost' && isCurrentMonth(l.updatedAt));
  const lastMonthLostLeads = allMyLeads.filter(l => l.status === 'lost' && isLastMonth(l.updatedAt));
  const currentMonthLostValue = currentMonthLostLeads.reduce((sum, l) => sum + l.expectedValue, 0);
  const lastMonthLostValue = lastMonthLostLeads.reduce((sum, l) => sum + l.expectedValue, 0);

  // Active leads
  const activeLeads = allMyLeads.filter(l => l.status === 'in_progress').length;

  const pendingActivities = myActivities.filter(a => !a.completedAt);
  const upcomingActivities = pendingActivities
    .filter(a => new Date(a.scheduledAt) >= new Date())
    .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime())
    .slice(0, 5);

  // Calendar events
  const calendarEvents: CalendarEvent[] = useMemo(() => {
    return myActivities.map(activity => ({
      id: activity.id,
      title: activity.title,
      date: new Date(activity.scheduledAt),
      type: activity.type,
    }));
  }, [myActivities]);

  // Get activities for selected date
  const selectedDateActivities = useMemo(() => {
    if (!selectedDate) return [];
    return myActivities.filter(a => {
      const actDate = new Date(a.scheduledAt);
      return actDate.toDateString() === selectedDate.toDateString();
    }).sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
  }, [myActivities, selectedDate]);

  // Check if any filters are active
  const hasActiveFilters = statusFilter !== 'all' || entityFilter !== 'all' || sourceFilter !== 'all' || dateRange.from || dateRange.to;

  const clearFilters = () => {
    setStatusFilter('all');
    setEntityFilter('all');
    setSourceFilter('all');
    setDateRange({ from: undefined, to: undefined });
  };

  const handleCreateLead = (leadData: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>) => {
    const newLead: Lead = {
      ...leadData,
      id: `lead-${Date.now()}`,
      createdBy: currentUser?.id || 'user-1',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setLeads(prev => [...prev, newLead]);
    toast({ title: 'Lead Created', description: `${leadData.name} has been added.` });
  };

  const handleBulkCreateLeads = (leadsData: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>[]) => {
    const newLeads: Lead[] = leadsData.map((leadData, index) => ({
      ...leadData,
      id: `lead-${Date.now()}-${index}`,
      createdBy: currentUser?.id || 'user-1',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }));
    setLeads(prev => [...prev, ...newLeads]);
    toast({ title: 'Bulk Import Complete', description: `${newLeads.length} leads have been added.` });
  };

  const handleStageChangeRequest = (leadId: string, newStage: LeadStage) => {
    const lead = leads.find(l => l.id === leadId);
    if (!lead || lead.stage === newStage) return;
    
    setStageChangeData({
      leadId,
      leadName: lead.name,
      fromStage: lead.stage,
      toStage: newStage,
    });
  };

  const handleStageChangeConfirm = (note: string) => {
    if (!stageChangeData) return;
    
    setLeads(prev =>
      prev.map(lead =>
        lead.id === stageChangeData.leadId
          ? { 
              ...lead, 
              stage: stageChangeData.toStage, 
              updatedAt: new Date().toISOString(),
              notes: lead.notes 
                ? `${lead.notes}\n\n[Stage Change: ${stageChangeData.fromStage} → ${stageChangeData.toStage}]\n${note}`
                : `[Stage Change: ${stageChangeData.fromStage} → ${stageChangeData.toStage}]\n${note}`
            }
          : lead
      )
    );
    toast({ title: 'Stage Updated', description: 'Lead has been moved to a new stage with note.' });
    setStageChangeData(null);
  };

  const handleCreateActivity = (activityData: Omit<Activity, 'id'>) => {
    const newActivity: Activity = {
      ...activityData,
      id: `activity-${Date.now()}`,
    };
    setActivities(prev => [...prev, newActivity]);
    toast({ title: 'Activity Created', description: 'New activity has been scheduled.' });
  };

  const handleCompleteActivity = (
    activityId: string,
    outcome: string,
    gpsCoordinates?: Activity['gpsCoordinates'],
    gpsJustification?: string
  ) => {
    setActivities(prev =>
      prev.map(a =>
        a.id === activityId
          ? { ...a, completedAt: new Date().toISOString(), outcome, gpsCoordinates, gpsJustification }
          : a
      )
    );
    toast({ title: 'Activity Completed', description: 'The activity has been marked as complete.' });
  };

  const handleForwardLead = (kamId: string, reason: string) => {
    if (!forwardingLead) return;
    
    const newKam = kams.find(k => k.id === kamId);
    if (!newKam) return;

    setLeads(prev =>
      prev.map(lead =>
        lead.id === forwardingLead.id
          ? {
              ...lead,
              assignedKamId: kamId,
              assignedKamName: newKam.name,
              updatedAt: new Date().toISOString(),
              notes: lead.notes
                ? `${lead.notes}\n\n[Forwarded to ${newKam.name}]\nReason: ${reason}`
                : `[Forwarded to ${newKam.name}]\nReason: ${reason}`,
            }
          : lead
      )
    );
    toast({ title: 'Lead Forwarded', description: `Lead has been forwarded to ${newKam.name}.` });
    setForwardingLead(null);
  };

  const handleAddActivityFromLead = (leadId: string) => {
    setPreselectedLeadId(leadId);
    setIsActivityModalOpen(true);
  };

  const handleActivityModalClose = () => {
    setIsActivityModalOpen(false);
    setPreselectedLeadId(undefined);
  };

  const handleDeleteLead = (leadId: string) => {
    setLeads(prev => prev.filter(l => l.id !== leadId));
    toast({ title: 'Lead Deleted', description: 'Lead has been removed.' });
  };

  return (
    <div className="page-container space-y-6 overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Welcome, {currentUser?.name}</h1>
          <p className="text-muted-foreground">Your sales dashboard overview</p>
        </div>
        <Button onClick={() => setIsLeadModalOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Lead
        </Button>
      </div>

      {/* Stats Cards */}
      {(() => {
        const pipelineChange = lastMonthPipeline > 0 
          ? ((currentMonthPipeline - lastMonthPipeline) / lastMonthPipeline * 100).toFixed(0)
          : currentMonthPipeline > 0 ? 100 : 0;
        const wonValueChange = lastMonthWonValue > 0 
          ? ((currentMonthWonValue - lastMonthWonValue) / lastMonthWonValue * 100).toFixed(0)
          : currentMonthWonValue > 0 ? 100 : 0;
        const lostValueChange = lastMonthLostValue > 0 
          ? ((currentMonthLostValue - lastMonthLostValue) / lastMonthLostValue * 100).toFixed(0)
          : currentMonthLostValue > 0 ? 100 : 0;

        const ChangeIndicator = ({ value, inverted = false }: { value: string | number; inverted?: boolean }) => {
          const numValue = Number(value);
          const isPositive = inverted ? numValue < 0 : numValue > 0;
          const isNegative = inverted ? numValue > 0 : numValue < 0;
          
          if (numValue === 0) {
            return (
              <span className="inline-flex items-center gap-0.5 text-xs text-muted-foreground">
                <Minus className="h-3 w-3" />
                0%
              </span>
            );
          }
          
          return (
            <span className={`inline-flex items-center gap-0.5 text-xs font-medium ${isPositive ? 'text-emerald-600' : 'text-rose-600'}`}>
              {isPositive ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
              {Math.abs(numValue)}%
            </span>
          );
        };

        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Pipeline Card */}
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <div className="p-4 pb-3">
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2.5 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5">
                      <TrendingUp className="h-5 w-5 text-primary" />
                    </div>
                    <ChangeIndicator value={pipelineChange} />
                  </div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Total Pipeline <span className="normal-case">(Current Month)</span></p>
                  <p className="text-2xl font-bold mt-1">{formatCurrency(currentMonthPipeline)}</p>
                </div>
                <div className="px-4 py-2.5 bg-muted/30 border-t">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground">Last month</span>
                    <span className="font-medium">{formatCurrency(lastMonthPipeline)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Won Leads Card */}
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <div className="p-4 pb-3">
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-500/20 to-emerald-500/5">
                      <Trophy className="h-5 w-5 text-emerald-600" />
                    </div>
                    <ChangeIndicator value={wonValueChange} />
                  </div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Won Leads <span className="normal-case">(Current Month)</span></p>
                  <div className="mt-1">
                    <span className="text-2xl font-bold">{currentMonthWonLeads.length}</span>
                    <span className="text-sm text-muted-foreground ml-2">({formatCurrency(currentMonthWonValue)})</span>
                  </div>
                </div>
                <div className="px-4 py-2.5 bg-muted/30 border-t">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground">Last month</span>
                    <span className="font-medium">{lastMonthWonLeads.length} ({formatCurrency(lastMonthWonValue)})</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Lost Leads Card */}
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <div className="p-4 pb-3">
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2.5 rounded-xl bg-gradient-to-br from-rose-500/20 to-rose-500/5">
                      <XCircle className="h-5 w-5 text-rose-600" />
                    </div>
                    <ChangeIndicator value={lostValueChange} inverted />
                  </div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Lost Leads <span className="normal-case">(Current Month)</span></p>
                  <div className="mt-1">
                    <span className="text-2xl font-bold">{currentMonthLostLeads.length}</span>
                    <span className="text-sm text-muted-foreground ml-2">({formatCurrency(currentMonthLostValue)})</span>
                  </div>
                </div>
                <div className="px-4 py-2.5 bg-muted/30 border-t">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground">Last month</span>
                    <span className="font-medium">{lastMonthLostLeads.length} ({formatCurrency(lastMonthLostValue)})</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Active Leads Card */}
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <div className="p-4 pb-3">
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2.5 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5">
                      <Target className="h-5 w-5 text-primary" />
                    </div>
                    <span className="h-4"></span>
                  </div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Active Leads</p>
                  <p className="text-2xl font-bold mt-1">{activeLeads}</p>
                </div>
                <div className="px-4 py-2.5 bg-muted/30 border-t mt-auto">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground">In progress</span>
                    <span className="font-medium">{allMyLeads.filter(l => l.status === 'in_progress').length} leads</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );
      })()}

      {/* Leads Section with List/Kanban View */}
      <Card className="overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Sales Pipeline
          </CardTitle>
          <div className="flex items-center gap-2">
            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters} className="h-8 px-2 text-xs">
                <X className="h-3 w-3 mr-1" />
                Clear
              </Button>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className={hasActiveFilters ? 'border-primary text-primary' : ''}>
                  <Filter className="h-4 w-4 mr-2" />
                  Filter
                  {hasActiveFilters && <Badge variant="secondary" className="ml-2 h-5 px-1.5">{[statusFilter !== 'all', entityFilter !== 'all', sourceFilter !== 'all', dateRange.from || dateRange.to].filter(Boolean).length}</Badge>}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>Filter Leads</DropdownMenuLabel>
                <DropdownMenuSeparator />
                
                {/* Status Filter */}
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    Status {statusFilter !== 'all' && <Badge variant="secondary" className="ml-auto text-[10px]">{statusFilter}</Badge>}
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>
                    <DropdownMenuItem onClick={() => setStatusFilter('all')}>All Status</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setStatusFilter('pending_review')}>Pending Review</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setStatusFilter('in_progress')}>In Progress</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setStatusFilter('on_hold')}>On Hold</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setStatusFilter('backlog')}>Backlog</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setStatusFilter('won')}>Won</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setStatusFilter('lost')}>Lost</DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>

                {/* Business Entity Filter */}
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    Business Entity {entityFilter !== 'all' && <Badge variant="secondary" className="ml-auto text-[10px]">1</Badge>}
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>
                    <DropdownMenuItem onClick={() => setEntityFilter('all')}>All Entities</DropdownMenuItem>
                    {businessEntities.map(entity => (
                      <DropdownMenuItem key={entity} onClick={() => setEntityFilter(entity)}>
                        {entity}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuSubContent>
                </DropdownMenuSub>

                {/* Source Filter */}
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    Source {sourceFilter !== 'all' && <Badge variant="secondary" className="ml-auto text-[10px]">{sourceFilter}</Badge>}
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>
                    <DropdownMenuItem onClick={() => setSourceFilter('all')}>All Sources</DropdownMenuItem>
                    {leadSources.map(source => (
                      <DropdownMenuItem key={source.value} onClick={() => setSourceFilter(source.value)}>
                        {source.label}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuSubContent>
                </DropdownMenuSub>

                <DropdownMenuSeparator />

                {/* Date Range */}
                <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">Date Range</DropdownMenuLabel>
                <div className="px-2 py-1.5">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" size="sm" className="w-full justify-start text-left font-normal text-xs">
                        <CalendarIcon className="mr-2 h-3 w-3" />
                        {dateRange.from ? (
                          dateRange.to ? (
                            <>
                              {format(dateRange.from, "LLL dd")} - {format(dateRange.to, "LLL dd")}
                            </>
                          ) : (
                            format(dateRange.from, "LLL dd, y")
                          )
                        ) : (
                          "Pick date range"
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        initialFocus
                        mode="range"
                        defaultMonth={dateRange.from}
                        selected={{ from: dateRange.from, to: dateRange.to }}
                        onSelect={(range) => setDateRange({ from: range?.from, to: range?.to })}
                        numberOfMonths={2}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <CardContent className="overflow-hidden">
          <Tabs defaultValue="kanban" className="w-full overflow-hidden">
            <TabsList className="mb-4">
              <TabsTrigger value="list" className="gap-2">
                <List className="h-4 w-4" />
                List
              </TabsTrigger>
              <TabsTrigger value="kanban" className="gap-2">
                <Columns className="h-4 w-4" />
                Kanban
              </TabsTrigger>
            </TabsList>

            <TabsContent value="list">
              <LeadListView
                leads={myLeads}
                onView={(lead) => setViewingLead(lead)}
                onEdit={(lead) => {
                  setEditingLead(lead);
                  setIsLeadModalOpen(true);
                }}
                onDelete={handleDeleteLead}
                onUpdateLead={(updatedLead) => setLeads(leads.map(l => l.id === updatedLead.id ? { ...updatedLead, updatedAt: new Date().toISOString() } : l))}
                onAddActivity={handleAddActivityFromLead}
                onForwardLead={(lead) => setForwardingLead(lead)}
                onStageChange={handleStageChangeRequest}
                pageSize={5}
                showFilters={false}
              />
            </TabsContent>

            <TabsContent value="kanban" className="overflow-hidden">
              <LeadKanbanView
                leads={myLeads}
                activities={myActivities}
                onView={(lead) => setViewingLead(lead)}
                onEdit={(lead) => {
                  setEditingLead(lead);
                  setIsLeadModalOpen(true);
                }}
                onStageChange={handleStageChangeRequest}
                onAddActivity={handleAddActivityFromLead}
                onViewActivity={(activity) => setViewingActivity(activity)}
                onForwardLead={(lead) => setForwardingLead(lead)}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Calendar & Upcoming Activities Section */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5" />
            My Calendar
          </CardTitle>
          <Button 
            size="sm" 
            onClick={() => setIsActivityModalOpen(true)}
          >
            <Plus className="h-4 w-4 mr-1" />
            Add Activity
          </Button>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
            {/* Month Calendar */}
            <div className="xl:col-span-3">
              <MonthCalendar
                selected={selectedDate}
                onSelect={(date) => setSelectedDate(date || new Date())}
                events={calendarEvents}
                onEventClick={(event) => {
                  const activity = myActivities.find(a => a.id === event.id);
                  if (activity) setViewingActivity(activity);
                }}
                maxEventsPerDay={3}
              />
            </div>

            {/* Upcoming Activities Sidebar */}
            <div className="xl:col-span-1">
              <div className="sticky top-0">
                <div className="flex items-center gap-2 mb-4">
                  <ClipboardList className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">Upcoming Activities</h3>
                </div>
                
                {upcomingActivities.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8 bg-muted/30 rounded-lg">
                    No upcoming activities
                  </p>
                ) : (
                  <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                    {myActivities
                      .filter(a => !a.completedAt && new Date(a.scheduledAt) >= new Date())
                      .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime())
                      .slice(0, 10)
                      .map(activity => {
                        const lead = allMyLeads.find(l => l.id === activity.leadId);
                        return (
                          <div 
                            key={activity.id} 
                            className="p-3 rounded-lg border bg-card hover:bg-muted/50 cursor-pointer transition-colors"
                            onClick={() => setViewingActivity(activity)}
                          >
                            <p className="font-medium text-sm truncate">{activity.title}</p>
                            <p className="text-xs text-muted-foreground truncate mt-0.5">
                              {lead?.company}
                            </p>
                            <div className="flex items-center gap-2 mt-2">
                              <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                                {format(new Date(activity.scheduledAt), "MMM d")}
                              </Badge>
                              <span className="text-[10px] text-muted-foreground">
                                {format(new Date(activity.scheduledAt), "h:mm a")}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}

                {/* Selected Date Activities */}
                {selectedDate && selectedDateActivities.length > 0 && (
                  <div className="mt-6 pt-4 border-t">
                    <p className="text-sm font-medium text-muted-foreground mb-3">
                      {selectedDate.toLocaleDateString("en-US", { weekday: 'long', month: 'short', day: 'numeric' })}
                    </p>
                    <div className="space-y-2">
                      {selectedDateActivities.map(activity => (
                        <div 
                          key={activity.id} 
                          className="p-2 rounded-lg bg-primary/10 text-sm cursor-pointer hover:bg-primary/20 transition-colors"
                          onClick={() => setViewingActivity(activity)}
                        >
                          <p className="font-medium text-xs">{activity.title}</p>
                          <p className="text-[10px] text-muted-foreground">
                            {format(new Date(activity.scheduledAt), "h:mm a")}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Modals */}
      <LeadModal
        open={isLeadModalOpen}
        onOpenChange={(open) => {
          setIsLeadModalOpen(open);
          if (!open) setEditingLead(null);
        }}
        onSave={handleCreateLead}
        onBulkSave={handleBulkCreateLeads}
        editingLead={editingLead}
        kams={kams}
      />

      <LeadDetailSheet
        open={!!viewingLead}
        onOpenChange={(open) => !open && setViewingLead(null)}
        lead={viewingLead}
        activities={activities}
        onEdit={(lead) => {
          setViewingLead(null);
          setEditingLead(lead);
          setIsLeadModalOpen(true);
        }}
        onClose={() => {}}
        onAddActivity={handleAddActivityFromLead}
      />

      <ActivityModal
        open={isActivityModalOpen}
        onClose={handleActivityModalClose}
        onSave={handleCreateActivity}
        leads={allMyLeads}
        preselectedDate={selectedDate}
        preselectedLeadId={preselectedLeadId}
      />

      <ActivityDetailModal
        open={!!viewingActivity}
        onClose={() => setViewingActivity(null)}
        activity={viewingActivity}
        lead={viewingActivity ? allMyLeads.find(l => l.id === viewingActivity.leadId) : null}
        onComplete={(activityId) => {
          handleCompleteActivity(activityId, 'Completed');
          setViewingActivity(null);
        }}
      />

      <StageChangeModal
        open={!!stageChangeData}
        onClose={() => setStageChangeData(null)}
        onConfirm={handleStageChangeConfirm}
        leadName={stageChangeData?.leadName || ''}
        fromStage={stageChangeData?.fromStage || 'new'}
        toStage={stageChangeData?.toStage || 'new'}
      />

      <ForwardLeadModal
        open={!!forwardingLead}
        onClose={() => setForwardingLead(null)}
        onConfirm={handleForwardLead}
        kams={kams}
        currentKamId={forwardingLead?.assignedKamId}
        leadName={forwardingLead?.company || forwardingLead?.name || ''}
      />
    </div>
  );
}
