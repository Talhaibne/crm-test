import { Lead } from '@/data/mockData';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

/* ----------------------- CSV ----------------------- */
export const exportLeadsCSV = (leads: Lead[]) => {
  const headers = ['Title', 'Business Entity', 'Division', 'Status', 'Expected Value', 'Updated At'];
  const rows = leads.map(l => [l.title, l.businessEntity, l.division, l.status, l.expectedValue, l.updatedAt]);
  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.setAttribute('download', `leads_report_${Date.now()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

/* ----------------------- PDF ----------------------- */
export const exportLeadsPDF = (leads: Lead[]) => {
  const doc = new jsPDF();
  doc.text('Leads Report', 14, 20);
  autoTable(doc, {
    startY: 30,
    head: [['Title', 'Entity', 'Division', 'Status', 'Expected Value', 'Updated At']],
    body: leads.map(l => [l.title, l.businessEntity, l.division, l.status, l.expectedValue, l.updatedAt]),
  });
  doc.save(`leads_report_${Date.now()}.pdf`);
};
