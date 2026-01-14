import { useState, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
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
import { Target, TrendingUp, Users, Crosshair } from 'lucide-react';
import { TakaIcon } from '@/components/ui/taka-icon';
import {
  initialKAMs,
  formatCurrency,
  divisions,
  initialLeads,
} from '@/data/mockData';
import { toast } from '@/hooks/use-toast';

/* ---------------- Mock Data ---------------- */

const mockTargets = [
  { kamId: 'kam-1', month: 'November 2024', revenueTarget: 500000, revenueAchieved: 420000, clientTarget: 5, clientAchieved: 4 },
  { kamId: 'kam-1', month: 'December 2024', revenueTarget: 600000, revenueAchieved: 180000, clientTarget: 6, clientAchieved: 2 },
  { kamId: 'kam-2', month: 'November 2024', revenueTarget: 400000, revenueAchieved: 380000, clientTarget: 4, clientAchieved: 4 },
  { kamId: 'kam-2', month: 'December 2024', revenueTarget: 450000, revenueAchieved: 120000, clientTarget: 5, clientAchieved: 1 },
  { kamId: 'kam-3', month: 'November 2024', revenueTarget: 350000, revenueAchieved: 400000, clientTarget: 3, clientAchieved: 5 },
  { kamId: 'kam-3', month: 'December 2024', revenueTarget: 400000, revenueAchieved: 90000, clientTarget: 4, clientAchieved: 1 },
];

export default function TargetsPage() {
  const { currentUser } = useAuth();

  const [kams] = useState(initialKAMs);
  const [leads] = useState(initialLeads);
  const [targets, setTargets] = useState(mockTargets);

  const [isTargetModalOpen, setIsTargetModalOpen] = useState(false);
  const [selectedDivision, setSelectedDivision] = useState('');
  const [selectedKam, setSelectedKam] = useState('');
  const [targetType, setTargetType] = useState<'revenue' | 'clients'>('revenue');
  const [targetAmount, setTargetAmount] = useState('');

  const currentMonth = 'December 2024';
  const lastMonth = 'November 2024';

  /* ---------------- Filters ---------------- */

  const teamKams = useMemo(() => {
    if (currentUser?.role === 'super_admin' || currentUser?.role === 'boss') {
      return kams;
    }
    return kams.filter(k => k.reportingTo === currentUser?.name);
  }, [kams, currentUser]);

  /* ---------------- Summary ---------------- */

  const summaryStats = useMemo(() => {
    const currentMonthTargets = targets.filter(t => t.month === currentMonth);

    const totalRevenueTarget = currentMonthTargets.reduce((s, t) => s + t.revenueTarget, 0);
    const totalRevenueAchieved = currentMonthTargets.reduce((s, t) => s + t.revenueAchieved, 0);
    const totalClientTarget = currentMonthTargets.reduce((s, t) => s + t.clientTarget, 0);
    const totalClientAchieved = currentMonthTargets.reduce((s, t) => s + t.clientAchieved, 0);

    return {
      totalRevenueTarget,
      totalRevenueAchieved,
      revenueProgress: totalRevenueTarget ? Math.round((totalRevenueAchieved / totalRevenueTarget) * 100) : 0,
      totalClientTarget,
      totalClientAchieved,
      clientProgress: totalClientTarget ? Math.round((totalClientAchieved / totalClientTarget) * 100) : 0,
    };
  }, [targets]);

  /* ---------------- KAM Details ---------------- */

  const kamTargetDetails = useMemo(() => {
    return teamKams.map(kam => {
      const lastMonthTarget = targets.find(t => t.kamId === kam.id && t.month === lastMonth);
      const currentMonthTarget = targets.find(t => t.kamId === kam.id && t.month === currentMonth);

      return {
        ...kam,
        lastMonth: lastMonthTarget || null,
        currentMonth: currentMonthTarget || null,
      };
    });
  }, [teamKams, targets]);

  /* ---------------- Actions ---------------- */

  const handleSetTarget = () => {
    const existingIndex = targets.findIndex(
      t => t.kamId === selectedKam && t.month === currentMonth
    );

    const updated = [...targets];

    if (existingIndex >= 0) {
      if (targetType === 'revenue') {
        updated[existingIndex].revenueTarget = Number(targetAmount);
      } else {
        updated[existingIndex].clientTarget = Number(targetAmount);
      }
    } else {
      updated.push({
        kamId: selectedKam,
        month: currentMonth,
        revenueTarget: targetType === 'revenue' ? Number(targetAmount) : 0,
        revenueAchieved: 0,
        clientTarget: targetType === 'clients' ? Number(targetAmount) : 0,
        clientAchieved: 0,
      });
    }

    setTargets(updated);

    toast({
      title: 'Target Set',
      description: 'Target successfully updated',
    });

    resetForm();
    setIsTargetModalOpen(false);
  };

  const resetForm = () => {
    setTargetAmount('');
    setSelectedKam('');
    setSelectedDivision('');
    setTargetType('revenue');
  };

  /* ---------------- Render ---------------- */

  return (
    <div className="page-container space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Targets</h1>
          <p className="text-muted-foreground">Manage KAM targets</p>
        </div>
        <Button onClick={() => setIsTargetModalOpen(true)} className="gap-2">
          <Crosshair className="h-4 w-4" />
          Set Target
        </Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <p className="text-sm text-muted-foreground">Revenue Target</p>
            <p className="text-xl font-bold">{formatCurrency(summaryStats.totalRevenueTarget)}</p>
            <Progress value={summaryStats.revenueProgress} className="h-2 mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <p className="text-sm text-muted-foreground">Revenue Achieved</p>
            <p className="text-xl font-bold">{formatCurrency(summaryStats.totalRevenueAchieved)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <p className="text-sm text-muted-foreground">Client Target</p>
            <p className="text-xl font-bold">{summaryStats.totalClientTarget}</p>
            <Progress value={summaryStats.clientProgress} className="h-2 mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <p className="text-sm text-muted-foreground">Clients Achieved</p>
            <p className="text-xl font-bold">{summaryStats.totalClientAchieved}</p>
          </CardContent>
        </Card>
      </div>

      {/* KAM List View */}
      <Card>
        <CardHeader>
          <CardTitle>KAM Target Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="hidden lg:grid grid-cols-12 gap-4 pb-2 text-sm font-medium text-muted-foreground border-b">
            <div className="col-span-3">KAM</div>
            <div className="col-span-4">Last Month</div>
            <div className="col-span-4">This Month</div>
            <div className="col-span-1 text-right">Action</div>
          </div>

          <div className="divide-y">
            {kamTargetDetails.map(kam => (
              <div key={kam.id} className="grid grid-cols-1 lg:grid-cols-12 gap-4 py-4">
                <div className="lg:col-span-3">
                  <p className="font-medium">{kam.name}</p>
                  <p className="text-sm text-muted-foreground">{kam.division}</p>
                </div>

                <div className="lg:col-span-4 text-sm">
                  {kam.lastMonth ? (
                    <>
                      <p>{formatCurrency(kam.lastMonth.revenueAchieved)} / {formatCurrency(kam.lastMonth.revenueTarget)}</p>
                      <Progress value={(kam.lastMonth.revenueAchieved / kam.lastMonth.revenueTarget) * 100} className="h-1.5" />
                    </>
                  ) : <span className="text-muted-foreground">No target</span>}
                </div>

                <div className="lg:col-span-4 text-sm">
                  {kam.currentMonth ? (
                    <>
                      <p>{formatCurrency(kam.currentMonth.revenueAchieved)} / {formatCurrency(kam.currentMonth.revenueTarget)}</p>
                      <Progress value={(kam.currentMonth.revenueAchieved / kam.currentMonth.revenueTarget) * 100} className="h-1.5" />
                    </>
                  ) : <span className="text-muted-foreground">No target</span>}
                </div>

                <div className="lg:col-span-1 lg:text-right">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedKam(kam.id);
                      setSelectedDivision(kam.division || '');
                      setIsTargetModalOpen(true);
                    }}
                  >
                    Set
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Modal */}
      <Dialog open={isTargetModalOpen} onOpenChange={setIsTargetModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Set Target</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <Label>Division</Label>
            <Select value={selectedDivision} onValueChange={setSelectedDivision}>
              <SelectTrigger><SelectValue placeholder="Select Division" /></SelectTrigger>
              <SelectContent>
                {divisions.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
              </SelectContent>
            </Select>

            <Label>KAM</Label>
            <Select value={selectedKam} onValueChange={setSelectedKam} disabled={!selectedDivision}>
              <SelectTrigger><SelectValue placeholder="Select KAM" /></SelectTrigger>
              <SelectContent>
                {kams.filter(k => k.division === selectedDivision).map(k => (
                  <SelectItem key={k.id} value={k.id}>{k.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Label>Target Type</Label>
            <Select
  value={targetType}
  onValueChange={(v: 'revenue' | 'clients') => setTargetType(v)}
>
s
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="revenue">Revenue</SelectItem>
                <SelectItem value="clients">Clients</SelectItem>
              </SelectContent>
            </Select>

            <Input
              type="number"
              placeholder="Enter target"
              value={targetAmount}
              onChange={e => setTargetAmount(e.target.value)}
            />
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsTargetModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSetTarget} disabled={!selectedKam || !targetAmount}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
