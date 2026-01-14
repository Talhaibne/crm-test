import { useState, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { MonthCalendar, CalendarEvent } from '@/components/ui/month-calendar';
import { ActivityDetailModal } from '@/components/activities/ActivityDetailModal';
import { ActivityModal } from '@/components/activities/ActivityModal';
import {
  BarChart3,
  Users,
  Target,
  TrendingUp,
  Trophy,
  Settings,
  Plus,
  Building,
  Layers,
  FileText,
  Calendar as CalendarIcon,
  XCircle,
  ArrowUp,
  ArrowDown,
  Minus,
  Filter,
  X,
} from 'lucide-react';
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
import { Checkbox } from '@/components/ui/checkbox';
import { TakaIcon } from '@/components/ui/taka-icon';
import {
  initialLeads,
  initialKAMs,
  initialActivities,
  systemUsers,
  pipelineStages,
  formatCurrency,
  formatDateTime,
  businessEntities,
  divisions,
  type Activity,
} from '@/data/mockData';
import { toast } from '@/hooks/use-toast';

export default function AdminDashboard() {
  const { currentUser } = useAuth();
  const [leads] = useState(initialLeads);
  const [kams] = useState(initialKAMs);
  const [activities, setActivities] = useState<Activity[]>(initialActivities);
  const [isPipelineModalOpen, setIsPipelineModalOpen] = useState(false);
  const [isDepartmentModalOpen, setIsDepartmentModalOpen] = useState(false);
  const [newPipelineName, setNewPipelineName] = useState('');
  const [newDepartmentName, setNewDepartmentName] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [isCreateActivityOpen, setIsCreateActivityOpen] = useState(false);

  // Date calculations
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

  // Overall Stats
  const totalLeads = leads.length;
  const activeLeads = leads.filter(l => l.status === 'in_progress').length;
  
  // Pipeline values
  const currentMonthPipeline = leads.filter(l => isCurrentMonth(l.createdAt)).reduce((sum, l) => sum + l.expectedValue, 0);
  const lastMonthPipeline = leads.filter(l => isLastMonth(l.createdAt)).reduce((sum, l) => sum + l.expectedValue, 0);
  
  // Won leads
  const wonLeadsCurrentMonth = leads.filter(l => l.status === 'won' && isCurrentMonth(l.updatedAt)).length;
  const wonLeadsLastMonth = leads.filter(l => l.status === 'won' && isLastMonth(l.updatedAt)).length;
  const wonValueCurrentMonth = leads.filter(l => l.status === 'won' && isCurrentMonth(l.updatedAt)).reduce((sum, l) => sum + l.expectedValue, 0);
  const wonValueLastMonth = leads.filter(l => l.status === 'won' && isLastMonth(l.updatedAt)).reduce((sum, l) => sum + l.expectedValue, 0);
  
  // Lost leads
  const lostLeadsCurrentMonth = leads.filter(l => l.status === 'lost' && isCurrentMonth(l.updatedAt)).length;
  const lostLeadsLastMonth = leads.filter(l => l.status === 'lost' && isLastMonth(l.updatedAt)).length;
  const lostValueCurrentMonth = leads.filter(l => l.status === 'lost' && isCurrentMonth(l.updatedAt)).reduce((sum, l) => sum + l.expectedValue, 0);
  const lostValueLastMonth = leads.filter(l => l.status === 'lost' && isLastMonth(l.updatedAt)).reduce((sum, l) => sum + l.expectedValue, 0);

  // Lead by Stage
  const leadsByStage = useMemo(() => {
    return pipelineStages.map(stage => ({
      ...stage,
      count: leads.filter(l => l.stage === stage.id).length,
      value: leads.filter(l => l.stage === stage.id).reduce((sum, l) => sum + l.expectedValue, 0),
    }));
  }, [leads]);

  // KAM Performance Rankings
  const kamRankings = useMemo(() => {
    return kams.map(kam => {
      const kamLeads = leads.filter(l => l.assignedKamId === kam.id);
      const won = kamLeads.filter(l => l.status === 'won').length;
      const revenue = kamLeads.filter(l => l.status === 'won').reduce((sum, l) => sum + l.expectedValue, 0);
      return {
        ...kam,
        totalLeads: kamLeads.length,
        wonLeads: won,
        revenue,
        conversionRate: kamLeads.length > 0 ? Math.round((won / kamLeads.length) * 100) : 0,
      };
    }).sort((a, b) => b.revenue - a.revenue);
  }, [kams, leads]);

  // Departments
  const departments = useMemo(() => {
    const roleCount: Record<string, number> = {};
    systemUsers.forEach(user => {
      roleCount[user.role] = (roleCount[user.role] || 0) + 1;
    });
    return Object.entries(roleCount).map(([role, count]) => ({ role, count }));
  }, []);

  // Calendar toggle and filter state
  const [calendarViewMode, setCalendarViewMode] = useState<'my' | 'all'>('my');
  const [calendarFilterEntities, setCalendarFilterEntities] = useState<string[]>([]);
  const [calendarFilterDivisions, setCalendarFilterDivisions] = useState<string[]>([]);
  const [calendarFilterRoles, setCalendarFilterRoles] = useState<string[]>([]);

  const hasCalendarFilters = calendarFilterEntities.length > 0 || calendarFilterDivisions.length > 0 || calendarFilterRoles.length > 0;

  const clearCalendarFilters = () => {
    setCalendarFilterEntities([]);
    setCalendarFilterDivisions([]);
    setCalendarFilterRoles([]);
  };

  // Role options for filter
  const roleOptions = [
    { value: 'kam', label: 'KAM' },
    { value: 'supervisor', label: 'Supervisor' },
    { value: 'back_office', label: 'Back Office' },
  ];

  // All activities for admin view
  const allActivities = useMemo(() => {
    if (calendarViewMode === 'my') {
      // My Activities - activities created by the admin
      return activities.filter(a => a.createdBy === currentUser?.id || a.createdBy === 'user-7');
    }

    // All Activities - activities from all KAMs, supervisors, back office
    let filteredActivities = activities.filter(a => {
      const creator = systemUsers.find(u => u.id === a.createdBy);
      return creator && ['kam', 'supervisor', 'back_office'].includes(creator.role);
    });

    // Apply Business Entity filter
    if (calendarFilterEntities.length > 0) {
      const usersWithEntity = kams.filter(k => 
        k.businessEntities.some(e => calendarFilterEntities.includes(e))
      ).map(k => k.id);
      filteredActivities = filteredActivities.filter(a => usersWithEntity.includes(a.createdBy));
    }

    // Apply Division filter
    if (calendarFilterDivisions.length > 0) {
      const usersInDivision = systemUsers.filter(u => 
        calendarFilterDivisions.includes(u.division)
      ).map(u => u.id);
      filteredActivities = filteredActivities.filter(a => usersInDivision.includes(a.createdBy));
    }

    // Apply Role filter
    if (calendarFilterRoles.length > 0) {
      const usersWithRole = systemUsers.filter(u => 
        calendarFilterRoles.includes(u.role)
      ).map(u => u.id);
      filteredActivities = filteredActivities.filter(a => usersWithRole.includes(a.createdBy));
    }

    return filteredActivities;
  }, [activities, currentUser, calendarViewMode, calendarFilterEntities, calendarFilterDivisions, calendarFilterRoles, kams]);

  // Calendar events
  const calendarEvents: CalendarEvent[] = useMemo(() => {
    return allActivities.map(activity => ({
      id: activity.id,
      title: activity.title,
      date: new Date(activity.scheduledAt),
      type: activity.type,
    }));
  }, [allActivities]);

  // Get activities for selected date
  const selectedDateActivities = useMemo(() => {
    if (!selectedDate) return [];
    return allActivities.filter(a => {
      const actDate = new Date(a.scheduledAt);
      return actDate.toDateString() === selectedDate.toDateString();
    }).sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
  }, [allActivities, selectedDate]);

  const handleCreateActivity = (activityData: Omit<Activity, 'id'>) => {
    const newActivity: Activity = {
      ...activityData,
      id: `activity-${Date.now()}`,
    };
    setActivities(prev => [...prev, newActivity]);
    toast({ title: 'Activity Created', description: 'New activity has been scheduled.' });
  };

  const handleCreatePipeline = () => {
    if (!newPipelineName.trim()) return;
    toast({
      title: 'Pipeline Created',
      description: `${newPipelineName} pipeline has been created.`,
    });
    setIsPipelineModalOpen(false);
    setNewPipelineName('');
  };

  const handleCreateDepartment = () => {
    if (!newDepartmentName.trim()) return;
    toast({
      title: 'Department Created',
      description: `${newDepartmentName} department has been created.`,
    });
    setIsDepartmentModalOpen(false);
    setNewDepartmentName('');
  };

  return (
    <div className="page-container space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">System overview and analytics</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setIsPipelineModalOpen(true)} className="gap-2">
            <Layers className="h-4 w-4" />
            Manage Pipelines
          </Button>
          <Button variant="outline" onClick={() => setIsDepartmentModalOpen(true)} className="gap-2">
            <Building className="h-4 w-4" />
            Manage Departments
          </Button>
        </div>
      </div>

      {/* Overview Stats */}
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
            {/* Total KAMs Card */}
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <div className="p-4 pb-3">
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2.5 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5">
                      <Users className="h-5 w-5 text-primary" />
                    </div>
                    <span className="h-4"></span>
                  </div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Total KAMs</p>
                  <p className="text-2xl font-bold mt-1">{kams.length}</p>
                </div>
                <div className="px-4 py-2.5 bg-muted/30 border-t mt-auto">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground">Active accounts</span>
                    <span className="font-medium">{kams.length} active</span>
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

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pipeline Analytics */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Pipeline Analytics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {leadsByStage.map(stage => (
                  <div key={stage.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: stage.color }}
                        />
                        <span className="font-medium">{stage.name}</span>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {stage.count} leads • {formatCurrency(stage.value)}
                      </div>
                    </div>
                    <Progress
                      value={(stage.count / Math.max(totalLeads, 1)) * 100}
                      className="h-2"
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* System Settings Quick Links */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Quick Settings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Button variant="outline" className="w-full justify-start gap-2">
                <Layers className="h-4 w-4" />
                Pipeline Stages
              </Button>
              <Button variant="outline" className="w-full justify-start gap-2">
                <Building className="h-4 w-4" />
                Departments
              </Button>
              <Button variant="outline" className="w-full justify-start gap-2">
                <Users className="h-4 w-4" />
                User Management
              </Button>
              <Button variant="outline" className="w-full justify-start gap-2">
                <FileText className="h-4 w-4" />
                Custom Fields
              </Button>
              <Button variant="outline" className="w-full justify-start gap-2">
                <FileText className="h-4 w-4" />
                Audit Logs
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* KAM Performance & Departments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* KAM Scorecards */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5" />
              KAM Performance Rankings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Rank</TableHead>
                  <TableHead>KAM</TableHead>
                  <TableHead>Leads</TableHead>
                  <TableHead>Won</TableHead>
                  <TableHead>Revenue</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {kamRankings.map((kam, index) => (
                  <TableRow key={kam.id}>
                    <TableCell>
                      <Badge variant={index === 0 ? 'default' : 'secondary'}>
                        #{index + 1}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{kam.name}</p>
                        <p className="text-xs text-muted-foreground">{kam.division}</p>
                      </div>
                    </TableCell>
                    <TableCell>{kam.totalLeads}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="bg-success/10 text-success">
                        {kam.wonLeads}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium">
                      {formatCurrency(kam.revenue)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Departments */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Building className="h-5 w-5" />
                Departments
              </span>
              <Button size="sm" variant="outline" onClick={() => setIsDepartmentModalOpen(true)}>
                <Plus className="h-4 w-4" />
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {departments.map(dept => (
                <div key={dept.role} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Users className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium capitalize">{dept.role.replace('_', ' ')}</p>
                      <p className="text-sm text-muted-foreground">{dept.count} members</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm">
                    <Settings className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Calendar Section */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5" />
            Calendar
          </CardTitle>

          {/* RIGHT SIDE CONTROLS */}
          <div className="flex items-center gap-2">
            {/* Toggle between My Activities and All Activities */}
            <Tabs value={calendarViewMode} onValueChange={(v) => setCalendarViewMode(v as 'my' | 'all')} className="h-8">
              <TabsList className="h-8">
                <TabsTrigger value="my" className="h-7 text-xs px-3">My Activities</TabsTrigger>
                <TabsTrigger value="all" className="h-7 text-xs px-3">All Activities</TabsTrigger>
              </TabsList>
            </Tabs>

            {/* Filter button - only visible in All Activities mode */}
            {calendarViewMode === 'all' && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-8 gap-1.5">
                    <Filter className="h-3.5 w-3.5" />
                    {hasCalendarFilters && (
                      <Badge variant="secondary" className="h-5 px-1.5 text-xs">
                        {calendarFilterEntities.length + calendarFilterDivisions.length + calendarFilterRoles.length}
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
                              id={`admin-cal-entity-${entity}`}
                              checked={calendarFilterEntities.includes(entity)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setCalendarFilterEntities([...calendarFilterEntities, entity]);
                                } else {
                                  setCalendarFilterEntities(calendarFilterEntities.filter(e => e !== entity));
                                }
                              }}
                            />
                            <label htmlFor={`admin-cal-entity-${entity}`} className="text-xs truncate cursor-pointer">{entity}</label>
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
                              id={`admin-cal-division-${division}`}
                              checked={calendarFilterDivisions.includes(division)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setCalendarFilterDivisions([...calendarFilterDivisions, division]);
                                } else {
                                  setCalendarFilterDivisions(calendarFilterDivisions.filter(d => d !== division));
                                }
                              }}
                            />
                            <label htmlFor={`admin-cal-division-${division}`} className="text-xs cursor-pointer">{division}</label>
                          </div>
                        ))}
                      </div>
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>

                  {/* Role Sub-menu */}
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger>
                      <span>Role</span>
                      {calendarFilterRoles.length > 0 && (
                        <Badge variant="secondary" className="ml-auto h-5 px-1.5 text-xs">{calendarFilterRoles.length}</Badge>
                      )}
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent className="p-2 w-40">
                      <div className="space-y-2">
                        {roleOptions.map(role => (
                          <div key={role.value} className="flex items-center gap-2">
                            <Checkbox
                              id={`admin-cal-role-${role.value}`}
                              checked={calendarFilterRoles.includes(role.value)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setCalendarFilterRoles([...calendarFilterRoles, role.value]);
                                } else {
                                  setCalendarFilterRoles(calendarFilterRoles.filter(r => r !== role.value));
                                }
                              }}
                            />
                            <label htmlFor={`admin-cal-role-${role.value}`} className="text-xs cursor-pointer">{role.label}</label>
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
            <div className="xl:col-span-3">
              <MonthCalendar
                selected={selectedDate}
                onSelect={(date) => setSelectedDate(date || new Date())}
                events={calendarEvents}
                onEventClick={(event) => {
                  const activity = activities.find(a => a.id === event.id);
                  if (activity) setSelectedActivity(activity);
                }}
                maxEventsPerDay={3}
              />
            </div>
            <div className="xl:col-span-1">
              <div className="sticky top-0">
                <h3 className="font-semibold mb-4">Selected Date</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  {selectedDate?.toLocaleDateString("en-US", { weekday: 'long', month: 'long', day: 'numeric' })}
                </p>
                {selectedDateActivities.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4 text-center bg-muted/30 rounded-lg">No activities scheduled</p>
                ) : (
                  <div className="space-y-2">
                    {selectedDateActivities.map(activity => (
                      <div 
                        key={activity.id} 
                        className="p-3 rounded-lg border bg-card hover:bg-muted/50 cursor-pointer transition-colors"
                        onClick={() => setSelectedActivity(activity)}
                      >
                        <p className="font-medium text-sm">{activity.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDateTime(activity.scheduledAt)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isPipelineModalOpen} onOpenChange={setIsPipelineModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Manage Pipelines</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              {pipelineStages.map(stage => (
                <div key={stage.id} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: stage.color }}
                    />
                    <span>{stage.name}</span>
                  </div>
                  <Badge variant="outline">Order: {stage.order}</Badge>
                </div>
              ))}
            </div>
            <div className="pt-4 border-t">
              <Label>Add New Pipeline</Label>
              <div className="flex gap-2 mt-2">
                <Input
                  placeholder="Pipeline name"
                  value={newPipelineName}
                  onChange={(e) => setNewPipelineName(e.target.value)}
                />
                <Button onClick={handleCreatePipeline}>Add</Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Department Management Modal */}
      <Dialog open={isDepartmentModalOpen} onOpenChange={setIsDepartmentModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Manage Departments</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              {departments.map(dept => (
                <div key={dept.role} className="flex items-center justify-between p-3 rounded-lg border">
                  <span className="capitalize">{dept.role.replace('_', ' ')}</span>
                  <Badge variant="secondary">{dept.count} members</Badge>
                </div>
              ))}
            </div>
            <div className="pt-4 border-t">
              <Label>Add New Department</Label>
              <div className="flex gap-2 mt-2">
                <Input
                  placeholder="Department name"
                  value={newDepartmentName}
                  onChange={(e) => setNewDepartmentName(e.target.value)}
                />
                <Button onClick={handleCreateDepartment}>Add</Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Activity Detail Modal */}
      <ActivityDetailModal
        open={!!selectedActivity}
        onClose={() => setSelectedActivity(null)}
        activity={selectedActivity}
        lead={selectedActivity ? leads.find(l => l.id === selectedActivity.leadId) : null}
        onComplete={() => setSelectedActivity(null)}
      />

      {/* Create Activity Modal */}
      <ActivityModal
        open={isCreateActivityOpen}
        onClose={() => setIsCreateActivityOpen(false)}
        onSave={handleCreateActivity}
        leads={leads}
        preselectedDate={selectedDate}
      />
    </div>
  );
}