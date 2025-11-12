import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { PMSummary, ReportSummary } from '@shared/schema';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface ExportFilters {
  from?: string;
  to?: string;
  pmName?: string;
  status?: string;
}

export function exportToExcel(
  summary: ReportSummary,
  pmSummaries: PMSummary[],
  filters?: ExportFilters
) {
  const summaryData = [
    ['Reporte de Horas'],
    [],
    ['Total de Horas', summary.totalHours],
    ['PMs Activos', summary.activePMs],
    ['PMs con Horas Faltantes', summary.missingEntries],
    [],
  ];

  if (filters?.from || filters?.to) {
    summaryData.push(['Filtros']);
    if (filters.from) {
      summaryData.push(['Fecha Desde', format(new Date(filters.from), 'dd/MM/yyyy', { locale: es })]);
    }
    if (filters.to) {
      summaryData.push(['Fecha Hasta', format(new Date(filters.to), 'dd/MM/yyyy', { locale: es })]);
    }
    summaryData.push([]);
  }

  summaryData.push(['Resumen por PM']);
  summaryData.push(['PM', 'Total Horas', 'Última Entrada', 'Estado']);

  pmSummaries.forEach(pm => {
    summaryData.push([
      pm.pmName,
      pm.totalHours.toString(),
      pm.lastEntryDate ? format(new Date(pm.lastEntryDate), 'dd/MM/yyyy', { locale: es }) : 'N/A',
      pm.status === 'complete' ? 'Completo' : 'Faltante'
    ]);
  });

  summaryData.push([]);
  summaryData.push(['Detalle de Entradas']);
  summaryData.push(['PM', 'Fecha', 'Proyecto', 'Horas', 'Notas']);

  pmSummaries.forEach(pm => {
    pm.entries.forEach(entry => {
      summaryData.push([
        entry.pmName,
        format(new Date(entry.date), 'dd/MM/yyyy', { locale: es }),
        entry.project,
        entry.hours.toString(),
        entry.notes || ''
      ]);
    });
  });

  const ws = XLSX.utils.aoa_to_sheet(summaryData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Reporte de Horas');

  const fileName = `reporte-horas-${format(new Date(), 'yyyy-MM-dd-HHmm')}.xlsx`;
  XLSX.writeFile(wb, fileName);
}

export function exportToPDF(
  summary: ReportSummary,
  pmSummaries: PMSummary[],
  filters?: ExportFilters
) {
  const doc = new jsPDF();

  doc.setFontSize(20);
  doc.text('Reporte de Horas', 14, 22);

  doc.setFontSize(12);
  doc.text(`Fecha de generación: ${format(new Date(), "dd/MM/yyyy HH:mm", { locale: es })}`, 14, 32);

  if (filters?.from || filters?.to) {
    let filterText = 'Período: ';
    if (filters.from && filters.to) {
      filterText += `${format(new Date(filters.from), 'dd/MM/yyyy', { locale: es })} - ${format(new Date(filters.to), 'dd/MM/yyyy', { locale: es })}`;
    } else if (filters.from) {
      filterText += `Desde ${format(new Date(filters.from), 'dd/MM/yyyy', { locale: es })}`;
    } else if (filters.to) {
      filterText += `Hasta ${format(new Date(filters.to), 'dd/MM/yyyy', { locale: es })}`;
    }
    doc.text(filterText, 14, 40);
  }

  const summaryStartY = filters?.from || filters?.to ? 50 : 42;

  doc.setFontSize(14);
  doc.text('Resumen General', 14, summaryStartY);

  autoTable(doc, {
    startY: summaryStartY + 5,
    head: [['Métrica', 'Valor']],
    body: [
      ['Total de Horas', summary.totalHours.toString()],
      ['PMs Activos', summary.activePMs.toString()],
      ['PMs con Horas Faltantes', summary.missingEntries.toString()],
    ],
    theme: 'grid',
    headStyles: { fillColor: [59, 130, 246] },
  });

  const pmTableStartY = (doc as any).lastAutoTable.finalY + 10;
  doc.setFontSize(14);
  doc.text('Resumen por PM', 14, pmTableStartY);

  autoTable(doc, {
    startY: pmTableStartY + 5,
    head: [['PM', 'Total Horas', 'Última Entrada', 'Estado']],
    body: pmSummaries.map(pm => [
      pm.pmName,
      pm.totalHours.toString(),
      pm.lastEntryDate ? format(new Date(pm.lastEntryDate), 'dd/MM/yyyy', { locale: es }) : 'N/A',
      pm.status === 'complete' ? 'Completo' : 'Faltante'
    ]),
    theme: 'grid',
    headStyles: { fillColor: [59, 130, 246] },
  });

  const detailStartY = (doc as any).lastAutoTable.finalY + 10;
  
  if (detailStartY > 250) {
    doc.addPage();
    doc.setFontSize(14);
    doc.text('Detalle de Entradas', 14, 20);
    
    autoTable(doc, {
      startY: 25,
      head: [['PM', 'Fecha', 'Proyecto', 'Horas', 'Notas']],
      body: pmSummaries.flatMap(pm => 
        pm.entries.map(entry => [
          entry.pmName,
          format(new Date(entry.date), 'dd/MM/yyyy', { locale: es }),
          entry.project,
          entry.hours.toString(),
          entry.notes || ''
        ])
      ),
      theme: 'grid',
      headStyles: { fillColor: [59, 130, 246] },
    });
  } else {
    doc.setFontSize(14);
    doc.text('Detalle de Entradas', 14, detailStartY);

    autoTable(doc, {
      startY: detailStartY + 5,
      head: [['PM', 'Fecha', 'Proyecto', 'Horas', 'Notas']],
      body: pmSummaries.flatMap(pm => 
        pm.entries.map(entry => [
          entry.pmName,
          format(new Date(entry.date), 'dd/MM/yyyy', { locale: es }),
          entry.project,
          entry.hours.toString(),
          entry.notes || ''
        ])
      ),
      theme: 'grid',
      headStyles: { fillColor: [59, 130, 246] },
    });
  }

  const fileName = `reporte-horas-${format(new Date(), 'yyyy-MM-dd-HHmm')}.pdf`;
  doc.save(fileName);
}
