import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  BarChart3,
  TrendingUp,
  Trophy,
  Target,
  Users,
  Calendar,
  Download,
  PieChart,
} from 'lucide-react';
import { TakaIcon } from '@/components/ui/taka-icon';
import {
  initialLeads,
  initialKAMs,
  initialActivities,
  pipelineStages,
  formatCurrency,
} from '@/data/mockData';

export default function ReportsPage() {
  const [leads] = useState(initialLeads);
  const [kams] = useState(initialKAMs);
  const [activities] = useState(initialActivities);
  const [timeRange, setTimeRange] = useState('month');
  const [perfKamFilter, setPerfKamFilter] = useState<string>('all');
  const [perfMonthFilter, setPerfMonthFilter] = useState<string>('current');

  // Overall Metrics
  const totalRevenue = leads.filter(l => l.status === 'won').reduce((sum, l) => sum + l.expectedValue, 0);
  const totalPipeline = leads.filter(l => l.status !== 'won' && l.status !== 'lost').reduce((sum, l) => sum + l.expectedValue, 0);
  const totalLeads = leads.length;
  const wonLeads = leads.filter(l => l.status === 'won').length;
  const lostLeads = leads.filter(l => l.status === 'lost').length;
  const conversionRate = totalLeads > 0 ? Math.round((wonLeads / totalLeads) * 100) : 0;

  // Pipeline Analytics
  const pipelineData = useMemo(() => {
    return pipelineStages.map(stage => ({
      ...stage,
      count: leads.filter(l => l.stage === stage.id).length,
      value: leads.filter(l => l.stage === stage.id).reduce((sum, l) => sum + l.expectedValue, 0),
      percentage: totalLeads > 0 ? Math.round((leads.filter(l => l.stage === stage.id).length / totalLeads) * 100) : 0,
    }));
  }, [leads, totalLeads]);

  // KAM Performance with month filtering
  const kamPerformance = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    const getMonthFilter = () => {
      if (perfMonthFilter === 'current') {
        return { month: currentMonth, year: currentYear };
      } else if (perfMonthFilter === 'last') {
        const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
        const lastYear = currentMonth === 0 ? currentYear - 1 : currentYear;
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
        const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - monthFilter.months, 1);
        return date >= threeMonthsAgo;
      }
      return date.getMonth() === monthFilter.month && date.getFullYear() === monthFilter.year;
    };

    return kams.map(kam => {
      const kamLeads = leads.filter(l => l.assignedKamId === kam.id);
      const filteredKamLeads = kamLeads.filter(l => isInFilterPeriod(l.updatedAt));
      const won = filteredKamLeads.filter(l => l.status === 'won').length;
      const lost = filteredKamLeads.filter(l => l.status === 'lost').length;
      const revenue = filteredKamLeads.filter(l => l.status === 'won').reduce((sum, l) => sum + l.expectedValue, 0);
      const kamActivities = activities.filter(a => kamLeads.some(l => l.id === a.leadId));
      const completedActivities = kamActivities.filter(a => a.completedAt && isInFilterPeriod(a.completedAt)).length;

      return {
        ...kam,
        totalLeads: filteredKamLeads.length,
        won,
        lost,
        active: kamLeads.filter(l => l.status === 'in_progress').length,
        revenue,
        totalActivities: kamActivities.filter(a => isInFilterPeriod(a.scheduledAt)).length,
        completedActivities,
        conversionRate: filteredKamLeads.length > 0 ? Math.round((won / filteredKamLeads.length) * 100) : 0,
      };
    }).sort((a, b) => b.revenue - a.revenue);
  }, [kams, leads, activities, perfMonthFilter]);

  // Filtered KAM performance based on KAM selection
  const filteredKamPerformance = useMemo(() => {
    if (perfKamFilter === 'all') return kamPerformance;
    return kamPerformance.filter(kam => kam.id === perfKamFilter);
  }, [kamPerformance, perfKamFilter]);

  // Lead Sources
  const leadSources = useMemo(() => {
    const sources: Record<string, number> = {};
    leads.forEach(lead => {
      const source = lead.source || 'direct';
      sources[source] = (sources[source] || 0) + 1;
    });
    return Object.entries(sources)
      .map(([source, count]) => ({
        source,
        count,
        percentage: Math.round((count / totalLeads) * 100),
      }))
      .sort((a, b) => b.count - a.count);
  }, [leads, totalLeads]);

  // Activity Stats
  const activityStats = useMemo(() => {
    const completed = activities.filter(a => a.completedAt).length;
    const pending = activities.filter(a => !a.completedAt).length;
    const meetings = activities.filter(a => a.type === 'physical_meeting' || a.type === 'virtual_meeting').length;
    const calls = activities.filter(a => a.type === 'call').length;

    return { completed, pending, meetings, calls, total: activities.length };
  }, [activities]);

  return (
    <div className="page-container space-y-4 md:space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <BarChart3 className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold">Reports & Analytics</h1>
            <p className="text-sm text-muted-foreground hidden sm:block">Performance insights and metrics</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="quarter">This Quarter</SelectItem>
              <SelectItem value="year">This Year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" className="gap-2">
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Export</span>
          </Button>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <Card>
          <CardContent className="pt-4 p-3 md:p-6 md:pt-4">
            <div className="flex items-center gap-2 md:gap-3">
              <div className="p-1.5 md:p-2 rounded-lg bg-success/10">
                <TakaIcon className="text-sm md:text-lg text-success" />
              </div>
              <div>
                <p className="text-lg md:text-2xl font-bold">{formatCurrency(totalRevenue)}</p>
                <p className="text-xs md:text-sm text-muted-foreground">Total Revenue</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 p-3 md:p-6 md:pt-4">
            <div className="flex items-center gap-2 md:gap-3">
              <div className="p-1.5 md:p-2 rounded-lg bg-primary/10">
                <TrendingUp className="h-4 w-4 md:h-5 md:w-5 text-primary" />
              </div>
              <div>
                <p className="text-lg md:text-2xl font-bold">{formatCurrency(totalPipeline)}</p>
                <p className="text-xs md:text-sm text-muted-foreground">Pipeline</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 p-3 md:p-6 md:pt-4">
            <div className="flex items-center gap-2 md:gap-3">
              <div className="p-1.5 md:p-2 rounded-lg bg-warning/10">
                <Trophy className="h-4 w-4 md:h-5 md:w-5 text-warning" />
              </div>
              <div>
                <p className="text-lg md:text-2xl font-bold">{conversionRate}%</p>
                <p className="text-xs md:text-sm text-muted-foreground">Conversion</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 p-3 md:p-6 md:pt-4">
            <div className="flex items-center gap-2 md:gap-3">
              <div className="p-1.5 md:p-2 rounded-lg bg-primary/10">
                <Target className="h-4 w-4 md:h-5 md:w-5 text-primary" />
              </div>
              <div>
                <p className="text-lg md:text-2xl font-bold">{totalLeads}</p>
                <p className="text-xs md:text-sm text-muted-foreground">Total Leads</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Tabs */}
      <Tabs defaultValue="pipeline" className="space-y-4">
        <TabsList className="w-full justify-start overflow-x-auto">
          <TabsTrigger value="pipeline" className="gap-2">
            <PieChart className="h-4 w-4" />
            <span className="hidden sm:inline">Pipeline</span>
          </TabsTrigger>
          <TabsTrigger value="performance" className="gap-2">
            <Users className="h-4 w-4" />
            <span className="hidden sm:inline">Performance</span>
          </TabsTrigger>
          <TabsTrigger value="sources" className="gap-2">
            <TrendingUp className="h-4 w-4" />
            <span className="hidden sm:inline">Sources</span>
          </TabsTrigger>
          <TabsTrigger value="activities" className="gap-2">
            <Calendar className="h-4 w-4" />
            <span className="hidden sm:inline">Activities</span>
          </TabsTrigger>
        </TabsList>

        {/* Pipeline Tab */}
        <TabsContent value="pipeline" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Pipeline by Stage</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {pipelineData.map(stage => (
                    <div key={stage.id} className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: stage.color }} />
                          <span className="font-medium">{stage.name}</span>
                        </div>
                        <span className="text-muted-foreground">{stage.count} leads</span>
                      </div>
                      <Progress value={stage.percentage} className="h-2" />
                      <p className="text-sm text-muted-foreground">{formatCurrency(stage.value)}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Lead Status Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <span>Won</span>
                    <div className="flex items-center gap-2">
                      <Badge className="bg-success/10 text-success">{wonLeads}</Badge>
                      <span className="text-sm text-muted-foreground">
                        {formatCurrency(totalRevenue)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <span>Active</span>
                    <div className="flex items-center gap-2">
                      <Badge className="bg-primary/10 text-primary">
                        {leads.filter(l => l.status === 'in_progress').length}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {formatCurrency(totalPipeline)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <span>Lost</span>
                    <div className="flex items-center gap-2">
                      <Badge className="bg-destructive/10 text-destructive">{lostLeads}</Badge>
                      <span className="text-sm text-muted-foreground">
                        {formatCurrency(leads.filter(l => l.status === 'lost').reduce((s, l) => s + l.expectedValue, 0))}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <span>Pending Review</span>
                    <Badge className="bg-warning/10 text-warning">
                      {leads.filter(l => l.status === 'pending_review').length}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0">
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5" />
                KAM Performance Rankings
              </CardTitle>
              <div className="flex items-center gap-2">
                <Select value={perfKamFilter} onValueChange={setPerfKamFilter}>
                  <SelectTrigger className="w-[140px] h-8 text-sm">
                    <SelectValue placeholder="Filter by KAM" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All KAMs</SelectItem>
                    {kams.map(kam => (
                      <SelectItem key={kam.id} value={kam.id}>{kam.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={perfMonthFilter} onValueChange={setPerfMonthFilter}>
                  <SelectTrigger className="w-[130px] h-8 text-sm">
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
                  filteredKamPerformance.map((kam, index) => (
                    <div key={kam.id} className="p-4 rounded-lg border bg-card">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <Badge variant={index === 0 ? 'default' : 'secondary'}>
                            #{index + 1}
                          </Badge>
                          <div>
                            <p className="font-medium">{kam.name}</p>
                            <p className="text-sm text-muted-foreground">{kam.division}</p>
                          </div>
                        </div>
                        <p className="text-lg font-bold text-success">{formatCurrency(kam.revenue)}</p>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-sm">
                        <div>
                          <p className="text-muted-foreground">Total Leads</p>
                          <p className="font-semibold">{kam.totalLeads}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Won</p>
                          <p className="font-semibold text-success">{kam.won}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Lost</p>
                          <p className="font-semibold text-destructive">{kam.lost}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Activities</p>
                          <p className="font-semibold">{kam.completedActivities}/{kam.totalActivities}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Conversion</p>
                          <div className="flex items-center gap-2">
                            <Progress value={kam.conversionRate} className="flex-1 h-2" />
                            <span className="font-semibold">{kam.conversionRate}%</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Sources Tab */}
        <TabsContent value="sources" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Lead Sources</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {leadSources.map(source => (
                  <div key={source.source} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium capitalize">{source.source}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">{source.count} leads</span>
                        <Badge variant="secondary">{source.percentage}%</Badge>
                      </div>
                    </div>
                    <Progress value={source.percentage} className="h-2" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Activities Tab */}
        <TabsContent value="activities" className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
            <Card>
              <CardContent className="pt-4 p-3 md:p-6 md:pt-4">
                <p className="text-xl md:text-2xl font-bold">{activityStats.total}</p>
                <p className="text-xs md:text-sm text-muted-foreground">Total Activities</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 p-3 md:p-6 md:pt-4">
                <p className="text-xl md:text-2xl font-bold text-success">{activityStats.completed}</p>
                <p className="text-xs md:text-sm text-muted-foreground">Completed</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 p-3 md:p-6 md:pt-4">
                <p className="text-xl md:text-2xl font-bold">{activityStats.meetings}</p>
                <p className="text-xs md:text-sm text-muted-foreground">Meetings</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 p-3 md:p-6 md:pt-4">
                <p className="text-xl md:text-2xl font-bold">{activityStats.calls}</p>
                <p className="text-xs md:text-sm text-muted-foreground">Calls</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Activity Completion Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span>Completion Rate</span>
                  <span className="font-bold">
                    {activityStats.total > 0 
                      ? Math.round((activityStats.completed / activityStats.total) * 100) 
                      : 0}%
                  </span>
                </div>
                <Progress 
                  value={activityStats.total > 0 
                    ? (activityStats.completed / activityStats.total) * 100 
                    : 0} 
                />
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="p-3 rounded-lg bg-success/10">
                    <p className="text-success font-medium">Completed</p>
                    <p className="text-2xl font-bold">{activityStats.completed}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-warning/10">
                    <p className="text-warning font-medium">Pending</p>
                    <p className="text-2xl font-bold">{activityStats.pending}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
