import { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { BarChart3, Filter, Download } from 'lucide-react';
import { initialLeads, initialKAMs, formatCurrency } from '@/data/mockData';
import { DayPicker, DateRange } from 'react-day-picker';
import 'react-day-picker/dist/style.css';
import { exportLeadsCSV, exportLeadsPDF } from '@/lib/export';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid, Legend } from 'recharts';

const currentUser = { id: 'sup_1', role: 'supervisor' };

// Mock data for client and products
const mockClients = ['Shornolota', 'Quality Cable', 'Netzone', 'Night Netvision', 'Khan Technology', 'Friends Cable Net', 'Usha Online'];
const mockProducts = ['Cloud Storage','Bandwidth','SMS Services','Orbitrack','IPLC','IP Telephony'];

export default function SupervisorReportsPage() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [entityFilter, setEntityFilter] = useState('all');
  const [clientFilter, setClientFilter] = useState('all');
  const [productFilter, setProductFilter] = useState('all');
  const [divisionFilter, setDivisionFilter] = useState('all');
  const [kamFilter, setKamFilter] = useState('all');
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);

  // Filtered leads based on all filters
  const visibleLeads = useMemo(() => {
    let data = [...initialLeads];

    if (kamFilter !== 'all') data = data.filter(l => l.assignedKamId === kamFilter);
    if (statusFilter !== 'all') data = data.filter(l => l.status === statusFilter);
    if (entityFilter !== 'all') data = data.filter(l => l.businessEntity === entityFilter);
    if (clientFilter !== 'all') data = data.filter(l => l.clientId === clientFilter);
    if (productFilter !== 'all') data = data.filter(l => l.products?.includes(productFilter));
    if (divisionFilter !== 'all') data = data.filter(l => l.division === divisionFilter);
    if (dateRange?.from && dateRange?.to) {
      data = data.filter(l => {
        const updated = new Date(l.updatedAt);
        return updated >= dateRange.from! && updated <= dateRange.to!;
      });
    }
    return data;
  }, [statusFilter, entityFilter, clientFilter, divisionFilter, kamFilter, dateRange, productFilter]);

  const metrics = {
    total: visibleLeads.length,
    won: visibleLeads.filter(l => l.status === 'won').length,
    lost: visibleLeads.filter(l => l.status === 'lost').length,
    revenue: visibleLeads.filter(l => l.status === 'won').reduce((s, l) => s + (l.expectedValue || 0), 0),
  };

  // Chart data
  const chartData = useMemo(() => {
    const counts: Record<string, { date: string; won: number; lost: number; revenue: number }> = {};
    visibleLeads.forEach(l => {
      const date = new Date(l.updatedAt).toLocaleDateString();
      if (!counts[date]) counts[date] = { date, won: 0, lost: 0, revenue: 0 };
      if (l.status === 'won') { counts[date].won += 1; counts[date].revenue += l.expectedValue || 0; }
      else if (l.status === 'lost') counts[date].lost += 1;
    });
    return Object.values(counts).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [visibleLeads]);

  return (
    <div className="page-container space-y-6">

      {/* HEADER */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold flex items-center gap-2"><BarChart3 className="h-6 w-6" /> Supervisor Reports</h1>
        <div className="flex items-center gap-2">

          {/* FILTER DROPDOWN */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2">
                <Filter className="h-4 w-4" /> Filters
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-80 p-4">
              <div className="space-y-4">
                {[
                  { label: 'Status', value: statusFilter, setter: setStatusFilter, options: ['all','won','lost'] },
                  { label: 'Entity', value: entityFilter, setter: setEntityFilter, options: ['all','Earth Telecommunication','Race Online Ltd.','Orbit Internet','Creative Bangladesh','Dhaka COLO','Ocloud'] },
                  { label: 'Client', value: clientFilter, setter: setClientFilter, options: ['all', ...mockClients] },
                  { label: 'Product', value: productFilter, setter: setProductFilter, options: ['all', ...mockProducts] },
                  { label: 'Division', value: divisionFilter, setter: setDivisionFilter, options: ['all','Dhaka','Chattogram','Khulna','Rajshahi','Sylhet','Barishal','Rangpur','Mymensingh'] },
                  ...(currentUser.role === 'supervisor' ? [{ label: 'KAM', value: kamFilter, setter: setKamFilter, options: ['all', ...initialKAMs.map(k=>k.id)] }] : [])
                ].map(f => (
                  <div key={f.label} onClick={e=>e.stopPropagation()}>
                    <label>{f.label}:</label>
                    <select value={f.value} onChange={e=>f.setter(e.target.value)} className="w-full">
                      {f.options.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </div>
                ))}

                {/* Date Range */}
<div onClick={(e) => e.stopPropagation()}>
  <label className="text-sm font-medium mb-1 block">
    Date Range
  </label>

  <div className="border rounded-md p-2">
    <DayPicker
      mode="range"
      selected={dateRange}
      onSelect={setDateRange}
      numberOfMonths={2}
      showOutsideDays
      fixedWeeks
      components={{
        IconLeft: () => <ChevronLeft className="h-4 w-4" />,
        IconRight: () => <ChevronRight className="h-4 w-4" />,
      }}
      className="rdp"
    />
  </div>

  <Button
    size="sm"
    variant="outline"
    className="mt-2 w-full"
    onClick={(e) => {
      e.stopPropagation();
      setDateRange(undefined);
    }}
  >
    Clear Date
  </Button>
</div>

              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button variant="outline" onClick={() => exportLeadsCSV(visibleLeads)}><Download className="h-4 w-4 mr-1" /> CSV</Button>
          <Button variant="outline" onClick={() => exportLeadsPDF(visibleLeads)}><Download className="h-4 w-4 mr-1" /> PDF</Button>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[['Total Leads', metrics.total], ['Won Leads', metrics.won], ['Lost Leads', metrics.lost], ['Revenue', metrics.revenue, true]].map(([title, data, isMoney]: any) => (
          <Card key={title}><CardContent className="pt-4"><p className="text-sm text-muted-foreground">{title}</p><p className="text-2xl font-bold">{isMoney ? formatCurrency(data) : data}</p></CardContent></Card>
        ))}
      </div>

      {/* CHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle>Lead Status Over Time</CardTitle></CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="won" fill="#4ade80" name="Won" />
                <Bar dataKey="lost" fill="#f87171" name="Lost" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Revenue Over Time</CardTitle></CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <CartesianGrid stroke="#eee" strokeDasharray="5 5" />
                <Legend />
                <Line type="monotone" dataKey="revenue" stroke="#22c55e" name="Revenue" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* LIST VIEW TABLE */}
      <Card>
        <CardHeader><CardTitle>Lead Reports</CardTitle></CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full table-auto border-collapse">
            <thead>
              <tr className="bg-gray-100">
                <th className="p-2 border">Business Entity</th>
                <th className="p-2 border">Business Type</th>
                <th className="p-2 border">Client</th>
                <th className="p-2 border">Product</th>
                <th className="p-2 border">KAM</th>                           
                <th className="p-2 border">Lead Status</th>
                <th className="p-2 border">Revenue</th>   
                <th className="p-2 border">Created At</th>
                <th className="p-2 border">Closed At</th>
              </tr>
            </thead>
            <tbody>
              {visibleLeads.map(l => {
                const kam = initialKAMs.find(k => k.id === l.assignedKamId);
                return (
                  <tr key={l.id} className="hover:bg-gray-50">
                    <td className="p-2 border">{l.businessEntity || '-'}</td>
                    <td className="p-2 border">"-"</td>
                    <td className="p-2 border">{l.clientId || '-'}</td>                    
                    <td className="p-2 border">{l.products?.join(', ') || '-'}</td>
                     <td className="p-2 border">{kam?.name || 'N/A'}</td>
                     <td className="p-2 border">{l.status || '-'}</td>
                    <td className="p-2 border">{formatCurrency(l.expectedValue || 0)}</td>                  
                    <td className="p-2 border">{l.createdAt ? new Date(l.createdAt).toLocaleDateString() : '-'}</td>
                    <td className="p-2 border">{l.closedAt ? new Date(l.closedAt).toLocaleDateString() : '-'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
