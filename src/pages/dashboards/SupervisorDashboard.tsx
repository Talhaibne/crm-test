import { useState, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LeadKanbanView } from '@/components/leads/LeadKanbanView';
import { LeadListView } from '@/components/leads/LeadListView';
import { LeadDetailSheet } from '@/components/leads/LeadDetailSheet';
import { MonthCalendar, CalendarEvent } from '@/components/ui/month-calendar';
import { ActivityModal } from '@/components/activities/ActivityModal';
import { ActivityDetailModal } from '@/components/activities/ActivityDetailModal';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Users,
  Target,
  TrendingUp,
  Trophy,
  XCircle,
  Calendar as CalendarIcon,
  BarChart3,
  RefreshCw,
  Plus,
  ClipboardList,
  List,
  Columns,
  Filter,
  X,
  ArrowUp,
  ArrowDown,
  Minus,
} from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import {
  initialLeads,
  initialActivities,
  initialKAMs,
  formatCurrency,
  formatDateTime,
  type Lead,
  type LeadStage,
  type LeadStatus,
  type LeadSource,
  type Activity,
  businessEntities,
  divisions,
} from '@/data/mockData';
import { toast } from '@/hooks/use-toast';

export default function SupervisorDashboard() {
  const { currentUser } = useAuth();
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [activities, setActivities] = useState<Activity[]>(initialActivities);
  const [kams] = useState(initialKAMs);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [isReassignModalOpen, setIsReassignModalOpen] = useState(false);
  const [reassignLead, setReassignLead] = useState<Lead | null>(null);
  const [newKamId, setNewKamId] = useState<string>('');
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [isActivityDetailOpen, setIsActivityDetailOpen] = useState(false);
  const [isCreateActivityOpen, setIsCreateActivityOpen] = useState(false);
  const [viewingLead, setViewingLead] = useState<Lead | null>(null);
  const [viewingActivity, setViewingActivity] = useState<Activity | null>(null);
  const [preselectedLeadId, setPreselectedLeadId] = useState<string | null>(null);

  // Filter state
  const [filterKamIds, setFilterKamIds] = useState<string[]>([]);
  const [filterStages, setFilterStages] = useState<LeadStage[]>([]);
  const [filterStatuses, setFilterStatuses] = useState<LeadStatus[]>([]);
  const [filterEntities, setFilterEntities] = useState<string[]>([]);
  const [filterSources, setFilterSources] = useState<LeadSource[]>([]);
  const [filterDateRange, setFilterDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({ from: undefined, to: undefined });

  // Performance Scorecard filters
  const [perfKamFilter, setPerfKamFilter] = useState<string>('all');
  const [perfMonthFilter, setPerfMonthFilter] = useState<string>('current');

  // Filter KAMs under this supervisor
  const teamKams = useMemo(() => {
    return kams.filter(k => k.reportingTo === currentUser?.name);
  }, [kams, currentUser]);

  // All team leads
  const teamLeads = useMemo(() => {
    const teamKamIds = teamKams.map(k => k.id);
    return leads.filter(l => l.assignedKamId && teamKamIds.includes(l.assignedKamId));
  }, [leads, teamKams]);

  // Filtered team leads
  const filteredTeamLeads = useMemo(() => {
    return teamLeads.filter(lead => {
      // KAM filter
      if (filterKamIds.length > 0 && lead.assignedKamId && !filterKamIds.includes(lead.assignedKamId)) {
        return false;
      }
      // Stage filter
      if (filterStages.length > 0 && !filterStages.includes(lead.stage)) {
        return false;
      }
      // Status filter
      if (filterStatuses.length > 0 && !filterStatuses.includes(lead.status)) {
        return false;
      }
      // Business entity filter
      if (filterEntities.length > 0 && lead.businessEntity && !filterEntities.includes(lead.businessEntity)) {
        return false;
      }
      // Source filter
      if (filterSources.length > 0 && lead.source && !filterSources.includes(lead.source)) {
        return false;
      }
      // Date range filter
      if (filterDateRange.from || filterDateRange.to) {
        const leadDate = new Date(lead.createdAt);
        if (filterDateRange.from && leadDate < filterDateRange.from) return false;
        if (filterDateRange.to && leadDate > filterDateRange.to) return false;
      }
      return true;
    });
  }, [teamLeads, filterKamIds, filterStages, filterStatuses, filterEntities, filterSources, filterDateRange]);

  const hasActiveFilters = filterKamIds.length > 0 || filterStages.length > 0 || filterStatuses.length > 0 || filterEntities.length > 0 || filterSources.length > 0 || filterDateRange.from || filterDateRange.to;

  const clearAllFilters = () => {
    setFilterKamIds([]);
    setFilterStages([]);
    setFilterStatuses([]);
    setFilterEntities([]);
    setFilterSources([]);
    setFilterDateRange({ from: undefined, to: undefined });
  };

  // Team activities
  const teamActivities = useMemo(() => {
    const teamLeadIds = teamLeads.map(l => l.id);
    return activities.filter(a => teamLeadIds.includes(a.leadId));
  }, [activities, teamLeads]);

  // Stats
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

  const totalPipeline = teamLeads.reduce((sum, l) => sum + l.expectedValue, 0);
  const currentMonthPipeline = teamLeads.filter(l => isCurrentMonth(l.createdAt)).reduce((sum, l) => sum + l.expectedValue, 0);
  const lastMonthPipeline = teamLeads.filter(l => isLastMonth(l.createdAt)).reduce((sum, l) => sum + l.expectedValue, 0);
  
  const activeLeads = teamLeads.filter(l => l.status === 'in_progress').length;
  
  const wonLeadsCurrentMonth = teamLeads.filter(l => l.status === 'won' && isCurrentMonth(l.updatedAt)).length;
  const wonLeadsLastMonth = teamLeads.filter(l => l.status === 'won' && isLastMonth(l.updatedAt)).length;
  const wonValueCurrentMonth = teamLeads.filter(l => l.status === 'won' && isCurrentMonth(l.updatedAt)).reduce((sum, l) => sum + l.expectedValue, 0);
  const wonValueLastMonth = teamLeads.filter(l => l.status === 'won' && isLastMonth(l.updatedAt)).reduce((sum, l) => sum + l.expectedValue, 0);
  
  const lostLeadsCurrentMonth = teamLeads.filter(l => l.status === 'lost' && isCurrentMonth(l.updatedAt)).length;
  const lostLeadsLastMonth = teamLeads.filter(l => l.status === 'lost' && isLastMonth(l.updatedAt)).length;
  const lostValueCurrentMonth = teamLeads.filter(l => l.status === 'lost' && isCurrentMonth(l.updatedAt)).reduce((sum, l) => sum + l.expectedValue, 0);
  const lostValueLastMonth = teamLeads.filter(l => l.status === 'lost' && isLastMonth(l.updatedAt)).reduce((sum, l) => sum + l.expectedValue, 0);

  // KAM Performance with month filtering
  const kamPerformance = useMemo(() => {
    const getMonthFilter = () => {
      const now = new Date();
      if (perfMonthFilter === 'current') {
        return { month: now.getMonth(), year: now.getFullYear() };
      } else if (perfMonthFilter === 'last') {
        const lastMonth = now.getMonth() === 0 ? 11 : now.getMonth() - 1;
        const lastYear = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
        return { month: lastMonth, year: lastYear };
      } else if (perfMonthFilter === 'last3') {
        return { months: 3 };
      }
      return null; // all time
    };

    const monthFilter = getMonthFilter();
    
    const isInFilterPeriod = (dateStr: string) => {
      if (!monthFilter) return true;
      const date = new Date(dateStr);
      if ('months' in monthFilter) {
        const now = new Date();
        const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - monthFilter.months, 1);
        return date >= threeMonthsAgo;
      }
      return date.getMonth() === monthFilter.month && date.getFullYear() === monthFilter.year;
    };

    return teamKams.map(kam => {
      const kamLeads = teamLeads.filter(l => l.assignedKamId === kam.id);
      const filteredKamLeads = kamLeads.filter(l => isInFilterPeriod(l.updatedAt));
      const won = filteredKamLeads.filter(l => l.status === 'won').length;
      const lost = filteredKamLeads.filter(l => l.status === 'lost').length;
      const active = kamLeads.filter(l => l.status === 'in_progress').length;
      const revenue = filteredKamLeads.filter(l => l.status === 'won').reduce((sum, l) => sum + l.expectedValue, 0);
      const kamActivities = teamActivities.filter(a => 
        kamLeads.some(l => l.id === a.leadId)
      );
      const meetingsInPeriod = kamActivities.filter(a => isInFilterPeriod(a.scheduledAt)).length;

      return {
        ...kam,
        totalLeads: filteredKamLeads.length,
        won,
        lost,
        active,
        revenue,
        meetingsThisMonth: meetingsInPeriod,
        conversionRate: filteredKamLeads.length > 0 ? Math.round((won / filteredKamLeads.length) * 100) : 0,
      };
    });
  }, [teamKams, teamLeads, teamActivities, perfMonthFilter]);

  // Filtered KAM performance based on KAM selection
  const filteredKamPerformance = useMemo(() => {
    if (perfKamFilter === 'all') return kamPerformance;
    return kamPerformance.filter(kam => kam.id === perfKamFilter);
  }, [kamPerformance, perfKamFilter]);

  const handleStageChange = (leadId: string, newStage: LeadStage) => {
    setLeads(prev =>
      prev.map(lead =>
        lead.id === leadId
          ? { ...lead, stage: newStage, updatedAt: new Date().toISOString() }
          : lead
      )
    );
    toast({ title: 'Stage Updated', description: 'Lead has been moved to a new stage.' });
  };

  const handleReassign = () => {
    if (!reassignLead || !newKamId) return;
    const kam = kams.find(k => k.id === newKamId);
    setLeads(prev =>
      prev.map(lead =>
        lead.id === reassignLead.id
          ? { ...lead, assignedKamId: newKamId, assignedKamName: kam?.name || null, updatedAt: new Date().toISOString() }
          : lead
      )
    );
    toast({
      title: 'Lead Reassigned',
      description: `Lead has been reassigned to ${kam?.name}.`,
    });
    setIsReassignModalOpen(false);
    setReassignLead(null);
    setNewKamId('');
  };
// Calendar toggle and filter state
const [calendarViewMode, setCalendarViewMode] = useState<'my' | 'kam'>('my');
const [calendarFilterEntities, setCalendarFilterEntities] = useState<string[]>([]);
const [calendarFilterDivisions, setCalendarFilterDivisions] = useState<string[]>([]);
const [calendarFilterKams, setCalendarFilterKams] = useState<string[]>([]);

const hasCalendarFilters = calendarFilterEntities.length > 0 || calendarFilterDivisions.length > 0 || calendarFilterKams.length > 0;

const clearCalendarFilters = () => {
  setCalendarFilterEntities([]);
  setCalendarFilterDivisions([]);
  setCalendarFilterKams([]);
};

const supervisorActivities = useMemo(() => {
  if (calendarViewMode === 'my') {
    // My Activities - activities created by the supervisor
    return activities.filter(a => a.createdBy === currentUser?.id);
  }

  // KAM Activities - activities created by KAMs under this supervisor
  let kamActivities = activities.filter(a => 
    teamKams.some(k => k.id === a.createdBy)
  );

  // Apply Business Entity filter
  if (calendarFilterEntities.length > 0) {
    const kamsWithEntity = teamKams.filter(k => 
      k.businessEntities.some(e => calendarFilterEntities.includes(e))
    ).map(k => k.id);
    kamActivities = kamActivities.filter(a => kamsWithEntity.includes(a.createdBy));
  }

  // Apply Division filter
  if (calendarFilterDivisions.length > 0) {
    const kamsInDivision = teamKams.filter(k => 
      calendarFilterDivisions.includes(k.division)
    ).map(k => k.id);
    kamActivities = kamActivities.filter(a => kamsInDivision.includes(a.createdBy));
  }

  // Apply KAM filter
  if (calendarFilterKams.length > 0) {
    kamActivities = kamActivities.filter(a => calendarFilterKams.includes(a.createdBy));
  }

  return kamActivities;
}, [activities, currentUser, calendarViewMode, teamKams, calendarFilterEntities, calendarFilterDivisions, calendarFilterKams]);



  // Convert activities to calendar events
  
  const calendarEvents: CalendarEvent[] = useMemo(() => {
    return supervisorActivities.map(activity => ({
      id: activity.id,
      title: activity.title,
      date: new Date(activity.scheduledAt),
      type: activity.type,
    }));
  }, [supervisorActivities]);

  // Get activities for selected date
  const selectedDateActivities = useMemo(() => {
    if (!selectedDate) return [];
    return supervisorActivities.filter(a => {
      const actDate = new Date(a.scheduledAt);
      return actDate.toDateString() === selectedDate.toDateString();
    }).sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
  }, [supervisorActivities, selectedDate]);

  const handleCreateActivity = (activityData: Omit<Activity, 'id'>) => {
    const newActivity: Activity = {
      ...activityData,
      id: `activity-${Date.now()}`,
    };
    setActivities(prev => [...prev, newActivity]);
    toast({ title: 'Activity Created', description: 'New activity has been scheduled.' });
  };

  const handleAddActivityFromLead = (leadId: string) => {
    setPreselectedLeadId(leadId);
    setIsCreateActivityOpen(true);
  };

  const handleActivityModalClose = () => {
    setIsCreateActivityOpen(false);
    setPreselectedLeadId(null);
  };

  const upcomingMeetings = teamActivities
    .filter(a => !a.completedAt && new Date(a.scheduledAt) >= new Date())
    .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime())
    .slice(0, 5);

  return (
    <div className="page-container space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Supervisor Dashboard</h1>
        <p className="text-muted-foreground">Team performance overview</p>
      </div>

      {/* Team KPIs */}
      {(() => {
        const pipelineChange = lastMonthPipeline > 0 
          ? ((currentMonthPipeline - lastMonthPipeline) / lastMonthPipeline * 100).toFixed(0)
          : currentMonthPipeline > 0 ? 100 : 0;
        const wonValueChange = wonValueLastMonth > 0 
          ? ((wonValueCurrentMonth - wonValueLastMonth) / wonValueLastMonth * 100).toFixed(0)
          : wonValueCurrentMonth > 0 ? 100 : 0;
        const lostValueChange = lostValueLastMonth > 0 
          ? ((lostValueCurrentMonth - lostValueLastMonth) / lostValueLastMonth * 100).toFixed(0)
          : lostValueCurrentMonth > 0 ? 100 : 0;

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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Team Members Card */}
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <div className="p-4 pb-3">
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2.5 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5">
                      <Users className="h-5 w-5 text-primary" />
                    </div>
                    <span className="h-4"></span>
                  </div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Team Members</p>
                  <p className="text-2xl font-bold mt-1">{teamKams.length}</p>
                </div>
                <div className="px-4 py-2.5 bg-muted/30 border-t mt-auto">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground">KAMs under you</span>
                    <span className="font-medium">{teamKams.length} active</span>
                  </div>
                </div>
              </CardContent>
            </Card>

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
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Pipeline Value <span className="normal-case">(Current Month)</span></p>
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

            {/* Active Leads Card */}
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <div className="p-4 pb-3">
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2.5 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-500/5">
                      <Target className="h-5 w-5 text-amber-600" />
                    </div>
                    <span className="h-4"></span>
                  </div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Active Leads</p>
                  <p className="text-2xl font-bold mt-1">{activeLeads}</p>
                </div>
                <div className="px-4 py-2.5 bg-muted/30 border-t mt-auto">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground">In progress</span>
                    <span className="font-medium">{activeLeads} leads</span>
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
                    <span className="text-2xl font-bold">{wonLeadsCurrentMonth}</span>
                    <span className="text-sm text-muted-foreground ml-2">({formatCurrency(wonValueCurrentMonth)})</span>
                  </div>
                </div>
                <div className="px-4 py-2.5 bg-muted/30 border-t">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground">Last month</span>
                    <span className="font-medium">{wonLeadsLastMonth} ({formatCurrency(wonValueLastMonth)})</span>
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
                    <span className="text-2xl font-bold">{lostLeadsCurrentMonth}</span>
                    <span className="text-sm text-muted-foreground ml-2">({formatCurrency(lostValueCurrentMonth)})</span>
                  </div>
                </div>
                <div className="px-4 py-2.5 bg-muted/30 border-t">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground">Last month</span>
                    <span className="font-medium">{lostLeadsLastMonth} ({formatCurrency(lostValueLastMonth)})</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );
      })()}

      {/* Team Pipeline Section */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Team Pipeline
          </CardTitle>
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-8 gap-1">
                  <Filter className="h-3.5 w-3.5" />
                  Filters
                  {hasActiveFilters && (
                    <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs">
                      {filterKamIds.length + filterStages.length + filterStatuses.length + filterEntities.length + filterSources.length + (filterDateRange.from || filterDateRange.to ? 1 : 0)}
                    </Badge>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {/* KAM Sub-menu */}
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    <span>KAM</span>
                    {filterKamIds.length > 0 && (
                      <Badge variant="secondary" className="ml-auto h-5 px-1.5 text-xs">{filterKamIds.length}</Badge>
                    )}
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent className="p-2 w-48">
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {teamKams.map(kam => (
                        <div key={kam.id} className="flex items-center gap-2">
                          <Checkbox
                            id={`kam-${kam.id}`}
                            checked={filterKamIds.includes(kam.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setFilterKamIds([...filterKamIds, kam.id]);
                              } else {
                                setFilterKamIds(filterKamIds.filter(id => id !== kam.id));
                              }
                            }}
                          />
                          <label htmlFor={`kam-${kam.id}`} className="text-xs truncate cursor-pointer">{kam.name}</label>
                        </div>
                      ))}
                    </div>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>

                {/* Stage Sub-menu */}
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    <span>Stage</span>
                    {filterStages.length > 0 && (
                      <Badge variant="secondary" className="ml-auto h-5 px-1.5 text-xs">{filterStages.length}</Badge>
                    )}
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent className="p-2 w-40">
                    <div className="space-y-2">
                      {(['new', 'contacted', 'qualified', 'proposal', 'negotiation', 'closed'] as LeadStage[]).map(stage => (
                        <div key={stage} className="flex items-center gap-2">
                          <Checkbox
                            id={`stage-${stage}`}
                            checked={filterStages.includes(stage)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setFilterStages([...filterStages, stage]);
                              } else {
                                setFilterStages(filterStages.filter(s => s !== stage));
                              }
                            }}
                          />
                          <label htmlFor={`stage-${stage}`} className="text-xs capitalize cursor-pointer">{stage}</label>
                        </div>
                      ))}
                    </div>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>

                {/* Status Sub-menu */}
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    <span>Status</span>
                    {filterStatuses.length > 0 && (
                      <Badge variant="secondary" className="ml-auto h-5 px-1.5 text-xs">{filterStatuses.length}</Badge>
                    )}
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent className="p-2 w-40">
                    <div className="space-y-2">
                      {(['pending_review', 'in_progress', 'on_hold', 'backlog', 'won', 'lost'] as LeadStatus[]).map(status => (
                        <div key={status} className="flex items-center gap-2">
                          <Checkbox
                            id={`status-${status}`}
                            checked={filterStatuses.includes(status)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setFilterStatuses([...filterStatuses, status]);
                              } else {
                                setFilterStatuses(filterStatuses.filter(s => s !== status));
                              }
                            }}
                          />
                          <label htmlFor={`status-${status}`} className="text-xs capitalize cursor-pointer">{status.replace('_', ' ')}</label>
                        </div>
                      ))}
                    </div>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>

                {/* Business Entity Sub-menu */}
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    <span>Business Entity</span>
                    {filterEntities.length > 0 && (
                      <Badge variant="secondary" className="ml-auto h-5 px-1.5 text-xs">{filterEntities.length}</Badge>
                    )}
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent className="p-2 w-52">
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {businessEntities.map(entity => (
                        <div key={entity} className="flex items-center gap-2">
                          <Checkbox
                            id={`entity-${entity}`}
                            checked={filterEntities.includes(entity)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setFilterEntities([...filterEntities, entity]);
                              } else {
                                setFilterEntities(filterEntities.filter(e => e !== entity));
                              }
                            }}
                          />
                          <label htmlFor={`entity-${entity}`} className="text-xs truncate cursor-pointer">{entity}</label>
                        </div>
                      ))}
                    </div>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>

                {/* Source Sub-menu */}
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    <span>Source</span>
                    {filterSources.length > 0 && (
                      <Badge variant="secondary" className="ml-auto h-5 px-1.5 text-xs">{filterSources.length}</Badge>
                    )}
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent className="p-2 w-40">
                    <div className="space-y-2">
                      {(['direct', 'facebook', 'whatsapp', 'linkedin', 'instagram', 'website', 'phone'] as LeadSource[]).map(source => (
                        <div key={source} className="flex items-center gap-2">
                          <Checkbox
                            id={`source-${source}`}
                            checked={filterSources.includes(source)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setFilterSources([...filterSources, source]);
                              } else {
                                setFilterSources(filterSources.filter(s => s !== source));
                              }
                            }}
                          />
                          <label htmlFor={`source-${source}`} className="text-xs capitalize cursor-pointer">{source}</label>
                        </div>
                      ))}
                    </div>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>

                {/* Date Range Sub-menu */}
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    <span>Date Range</span>
                    {(filterDateRange.from || filterDateRange.to) && (
                      <Badge variant="secondary" className="ml-auto h-5 px-1.5 text-xs">1</Badge>
                    )}
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent className="p-2 w-auto">
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button variant="outline" size="sm" className="h-8 text-xs justify-start w-24">
                              {filterDateRange.from ? format(filterDateRange.from, 'MMM d') : 'From'}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={filterDateRange.from}
                              onSelect={(date) => setFilterDateRange({ ...filterDateRange, from: date })}
                              className="pointer-events-auto"
                            />
                          </PopoverContent>
                        </Popover>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button variant="outline" size="sm" className="h-8 text-xs justify-start w-24">
                              {filterDateRange.to ? format(filterDateRange.to, 'MMM d') : 'To'}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={filterDateRange.to}
                              onSelect={(date) => setFilterDateRange({ ...filterDateRange, to: date })}
                              className="pointer-events-auto"
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                    </div>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>

                {hasActiveFilters && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={clearAllFilters} className="text-destructive">
                      <X className="h-3.5 w-3.5 mr-2" />
                      Clear all filters
                    </DropdownMenuItem>
                  </>
                )}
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
                leads={filteredTeamLeads}
                onView={(lead) => setViewingLead(lead)}
                onEdit={(lead) => {
                  setReassignLead(lead);
                  setIsReassignModalOpen(true);
                }}
                onDelete={() => {}}
                onUpdateLead={(updatedLead) => setLeads(leads.map(l => l.id === updatedLead.id ? { ...updatedLead, updatedAt: new Date().toISOString() } : l))}
                onAddActivity={handleAddActivityFromLead}
                onStageChange={handleStageChange}
                pageSize={5}
                showFilters={false}
              />
            </TabsContent>

            <TabsContent value="kanban" className="overflow-hidden">
              <LeadKanbanView
                leads={filteredTeamLeads}
                activities={teamActivities}
                onView={(lead) => setViewingLead(lead)}
                onEdit={(lead) => {
                  setReassignLead(lead);
                  setIsReassignModalOpen(true);
                }}
                onStageChange={handleStageChange}
                onAddActivity={handleAddActivityFromLead}
                onViewActivity={(activity) => setViewingActivity(activity)}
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
            Calendar
          </CardTitle>

          {/* RIGHT SIDE CONTROLS */}
          <div className="flex items-center gap-2">
            {/* Toggle between My Activities and KAM Activities */}
            <Tabs value={calendarViewMode} onValueChange={(v) => setCalendarViewMode(v as 'my' | 'kam')} className="h-8">
              <TabsList className="h-8">
                <TabsTrigger value="my" className="h-7 text-xs px-3">My Activities</TabsTrigger>
                <TabsTrigger value="kam" className="h-7 text-xs px-3">KAM Activities</TabsTrigger>
              </TabsList>
            </Tabs>

            {/* Filter button - only visible in KAM Activities mode */}
            {calendarViewMode === 'kam' && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-8 gap-1.5">
                    <Filter className="h-3.5 w-3.5" />
                    {hasCalendarFilters && (
                      <Badge variant="secondary" className="h-5 px-1.5 text-xs">
                        {calendarFilterEntities.length + calendarFilterDivisions.length + calendarFilterKams.length}
                      </Badge>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  {/* Business Entity Sub-menu */}
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger>
                      <span>Business Entity</span>
                      {calendarFilterEntities.length > 0 && (
                        <Badge variant="secondary" className="ml-auto h-5 px-1.5 text-xs">{calendarFilterEntities.length}</Badge>
                      )}
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent className="p-2 w-52">
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {businessEntities.map(entity => (
                          <div key={entity} className="flex items-center gap-2">
                            <Checkbox
                              id={`cal-entity-${entity}`}
                              checked={calendarFilterEntities.includes(entity)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setCalendarFilterEntities([...calendarFilterEntities, entity]);
                                } else {
                                  setCalendarFilterEntities(calendarFilterEntities.filter(e => e !== entity));
                                }
                              }}
                            />
                            <label htmlFor={`cal-entity-${entity}`} className="text-xs truncate cursor-pointer">{entity}</label>
                          </div>
                        ))}
                      </div>
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>

                  {/* Division Sub-menu */}
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger>
                      <span>Division</span>
                      {calendarFilterDivisions.length > 0 && (
                        <Badge variant="secondary" className="ml-auto h-5 px-1.5 text-xs">{calendarFilterDivisions.length}</Badge>
                      )}
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent className="p-2 w-40">
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {divisions.map(division => (
                          <div key={division} className="flex items-center gap-2">
                            <Checkbox
                              id={`cal-division-${division}`}
                              checked={calendarFilterDivisions.includes(division)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setCalendarFilterDivisions([...calendarFilterDivisions, division]);
                                } else {
                                  setCalendarFilterDivisions(calendarFilterDivisions.filter(d => d !== division));
                                }
                              }}
                            />
                            <label htmlFor={`cal-division-${division}`} className="text-xs cursor-pointer">{division}</label>
                          </div>
                        ))}
                      </div>
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>

                  {/* KAM Sub-menu */}
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger>
                      <span>KAM</span>
                      {calendarFilterKams.length > 0 && (
                        <Badge variant="secondary" className="ml-auto h-5 px-1.5 text-xs">{calendarFilterKams.length}</Badge>
                      )}
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent className="p-2 w-48">
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {teamKams.map(kam => (
                          <div key={kam.id} className="flex items-center gap-2">
                            <Checkbox
                              id={`cal-kam-${kam.id}`}
                              checked={calendarFilterKams.includes(kam.id)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setCalendarFilterKams([...calendarFilterKams, kam.id]);
                                } else {
                                  setCalendarFilterKams(calendarFilterKams.filter(k => k !== kam.id));
                                }
                              }}
                            />
                            <label htmlFor={`cal-kam-${kam.id}`} className="text-xs truncate cursor-pointer">{kam.name}</label>
                          </div>
                        ))}
                      </div>
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>

                  {hasCalendarFilters && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={clearCalendarFilters} className="text-destructive">
                        <X className="h-3.5 w-3.5 mr-2" />
                        Clear all filters
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {/* Add Activity button */}
            <Button size="sm" onClick={() => setIsCreateActivityOpen(true)}>
              <Plus className="h-4 w-4 mr-1" />
              Add Activity
            </Button>
          </div>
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
                  const activity = supervisorActivities.find(a => a.id === event.id);
                  if (activity) {
                    setSelectedActivity(activity);
                    setIsActivityDetailOpen(true);
                  }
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
                
                {supervisorActivities.filter(a => !a.completedAt && new Date(a.scheduledAt) >= new Date()).length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8 bg-muted/30 rounded-lg">
                    No upcoming activities
                  </p>
                ) : (
                  <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                    {supervisorActivities
                      .filter(a => !a.completedAt && new Date(a.scheduledAt) >= new Date())
                      .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime())
                      .slice(0, 10)
                      .map(activity => {
                        const lead = teamLeads.find(l => l.id === activity.leadId);
                        return (
                          <div 
                            key={activity.id} 
                            className="p-3 rounded-lg border bg-card hover:bg-muted/50 cursor-pointer transition-colors"
                            onClick={() => {
                              setSelectedActivity(activity);
                              setIsActivityDetailOpen(true);
                            }}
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
                          onClick={() => {
                            setSelectedActivity(activity);
                            setIsActivityDetailOpen(true);
                          }}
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

      {/* Performance Scorecard */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Performance Scorecard
          </CardTitle>
          <div className="flex items-center gap-2">
            <Select value={perfKamFilter} onValueChange={setPerfKamFilter}>
              <SelectTrigger className="w-[160px] h-8 text-sm">
                <SelectValue placeholder="Filter by KAM" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All KAMs</SelectItem>
                {teamKams.map(kam => (
                  <SelectItem key={kam.id} value={kam.id}>{kam.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={perfMonthFilter} onValueChange={setPerfMonthFilter}>
              <SelectTrigger className="w-[140px] h-8 text-sm">
                <SelectValue placeholder="Filter by Month" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="current">Current Month</SelectItem>
                <SelectItem value="last">Last Month</SelectItem>
                <SelectItem value="last3">Last 3 Months</SelectItem>
                <SelectItem value="all">All Time</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredKamPerformance.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No data available for the selected filters</p>
            ) : (
              filteredKamPerformance.map(kam => (
                <div key={kam.id} className="p-4 rounded-lg border bg-card">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-sm font-medium text-primary">
                          {kam.name.split(' ').map(n => n[0]).join('')}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium">{kam.name}</p>
                        <p className="text-sm text-muted-foreground">{kam.division}</p>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Leads</p>
                      <p className="text-lg font-semibold">{kam.totalLeads}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Won</p>
                      <p className="text-lg font-semibold text-success">{kam.won}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Lost</p>
                      <p className="text-lg font-semibold text-destructive">{kam.lost}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Meetings</p>
                      <p className="text-lg font-semibold">{kam.meetingsThisMonth}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Conversion</p>
                      <div className="flex items-center gap-2">
                        <Progress value={kam.conversionRate} className="flex-1" />
                        <span className="text-sm font-medium">{kam.conversionRate}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Reassign Modal */}
      <Dialog open={isReassignModalOpen} onOpenChange={setIsReassignModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <RefreshCw className="h-5 w-5" />
              Reassign Lead
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Lead</p>
              <p className="font-medium">{reassignLead?.name}</p>
              <p className="text-sm">{reassignLead?.company}</p>
            </div>
            <div className="space-y-2">
              <Label>Assign to KAM</Label>
              <Select value={newKamId} onValueChange={setNewKamId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select KAM" />
                </SelectTrigger>
                <SelectContent>
                  {teamKams.map(kam => (
                    <SelectItem key={kam.id} value={kam.id}>
                      {kam.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsReassignModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleReassign} disabled={!newKamId}>
              Reassign
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Activity Detail Modal */}
      <Dialog open={isActivityDetailOpen} onOpenChange={setIsActivityDetailOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Activity Details</DialogTitle>
          </DialogHeader>
          {selectedActivity && (
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Title</p>
                <p className="font-medium text-lg">{selectedActivity.title}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Type</p>
                  <Badge variant="secondary" className="capitalize mt-1">
                    {selectedActivity.type.replace('_', ' ')}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <Badge 
                    variant={selectedActivity.completedAt ? "default" : "outline"} 
                    className={selectedActivity.completedAt ? "bg-success text-success-foreground" : ""}
                  >
                    {selectedActivity.completedAt ? "Completed" : "Scheduled"}
                  </Badge>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Scheduled At</p>
                <p className="font-medium">{formatDateTime(selectedActivity.scheduledAt)}</p>
              </div>
              {selectedActivity.description && (
                <div>
                  <p className="text-sm text-muted-foreground">Description</p>
                  <p className="text-sm mt-1">{selectedActivity.description}</p>
                </div>
              )}
              {selectedActivity.completedAt && (
                <div>
                  <p className="text-sm text-muted-foreground">Completed At</p>
                  <p className="font-medium">{formatDateTime(selectedActivity.completedAt)}</p>
                </div>
              )}
              {selectedActivity.outcome && (
                <div>
                  <p className="text-sm text-muted-foreground">Outcome</p>
                  <p className="text-sm mt-1 p-2 bg-muted rounded-lg">{selectedActivity.outcome}</p>
                </div>
              )}
              {(() => {
                const lead = leads.find(l => l.id === selectedActivity.leadId);
                return lead ? (
                  <div className="pt-2 border-t">
                    <p className="text-sm text-muted-foreground">Related Lead</p>
                    <p className="font-medium">{lead.name}</p>
                    <p className="text-sm text-muted-foreground">{lead.company}</p>
                  </div>
                ) : null;
              })()}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsActivityDetailOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Activity Modal */}
      <ActivityModal
        open={isCreateActivityOpen}
        onClose={handleActivityModalClose}
        onSave={handleCreateActivity}
        leads={teamLeads}
        preselectedDate={selectedDate}
        preselectedLeadId={preselectedLeadId}
      />

      {/* Lead Detail Sheet */}
      <LeadDetailSheet
        open={!!viewingLead}
        onOpenChange={(open) => !open && setViewingLead(null)}
        lead={viewingLead}
        activities={activities}
        onEdit={(lead) => {
          setViewingLead(null);
          setReassignLead(lead);
          setIsReassignModalOpen(true);
        }}
        onClose={() => {}}
        onAddActivity={handleAddActivityFromLead}
      />

      {/* Activity Detail Modal */}
      <ActivityDetailModal
        open={!!viewingActivity}
        onClose={() => setViewingActivity(null)}
        activity={viewingActivity}
        lead={viewingActivity ? teamLeads.find(l => l.id === viewingActivity.leadId) : null}
      />
    </div>
  );
}