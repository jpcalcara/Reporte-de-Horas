import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Clock, FileDown, FileSpreadsheet, RefreshCw } from "lucide-react";
import { FilterPanel } from "@/components/filter-panel";
import { SummaryCards } from "@/components/summary-cards";
import { PMSummaryTable } from "@/components/pm-summary-table";
import { AlertsBanner } from "@/components/alerts-banner";
import { EmptyState } from "@/components/empty-state";
import { LoadingState } from "@/components/loading-state";
import { Button } from "@/components/ui/button";
import { exportToExcel, exportToPDF } from "@/lib/export";
import { queryClient } from "@/lib/queryClient";
import type { PMSummary, ReportSummary } from "@shared/schema";
import wiseCxLogo from "@assets/wisecx-logo.svg";

const getYesterday = () => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  yesterday.setHours(0, 0, 0, 0);
  return yesterday;
};

export default function Home() {
  const yesterday = getYesterday();
  const [dateFrom, setDateFrom] = useState<Date | undefined>(yesterday);
  const [dateTo, setDateTo] = useState<Date | undefined>(yesterday);
  const [selectedPM, setSelectedPM] = useState<string | undefined>("all");
  const [selectedStatus, setSelectedStatus] = useState<string | undefined>("all");
  const [selectedQuarter, setSelectedQuarter] = useState<string | undefined>("all");
  const [appliedFilters, setAppliedFilters] = useState<{
    from?: string;
    to?: string;
    pmName?: string;
    status?: string;
  }>({
    from: yesterday.toISOString(),
    to: yesterday.toISOString(),
  });

  const apiUrl = Object.values(appliedFilters).some(v => v)
    ? `/api/report?${new URLSearchParams(
        Object.entries(appliedFilters).filter(([_, v]) => v)
      ).toString()}`
    : "/api/report";

  const { data: reportData, isLoading } = useQuery<{
    summary: ReportSummary;
    pmSummaries: PMSummary[];
    availablePMs: string[];
  }>({
    queryKey: [apiUrl],
  });

  const availablePMs = reportData?.availablePMs || [];

  const handleQuarterChange = (quarter: string | undefined) => {
    setSelectedQuarter(quarter);
    
    if (!quarter || quarter === "all") {
      return;
    }
    
    const currentYear = new Date().getFullYear();
    let from: Date;
    let to: Date;
    
    switch (quarter) {
      case "Q1":
        from = new Date(currentYear, 0, 1);
        to = new Date(currentYear, 2, 31);
        break;
      case "Q2":
        from = new Date(currentYear, 3, 1);
        to = new Date(currentYear, 5, 30);
        break;
      case "Q3":
        from = new Date(currentYear, 6, 1);
        to = new Date(currentYear, 8, 30);
        break;
      case "Q4":
        from = new Date(currentYear, 9, 1);
        to = new Date(currentYear, 11, 31);
        break;
      default:
        return;
    }
    
    setDateFrom(from);
    setDateTo(to);
  };

  const handleApplyFilters = () => {
    setAppliedFilters({ 
      from: dateFrom?.toISOString(), 
      to: dateTo?.toISOString(),
      pmName: selectedPM === "all" ? undefined : selectedPM,
      status: selectedStatus === "all" ? undefined : selectedStatus,
    });
  };

  const handleClearFilters = () => {
    const newYesterday = getYesterday();
    setDateFrom(newYesterday);
    setDateTo(newYesterday);
    setSelectedPM("all");
    setSelectedStatus("all");
    setSelectedQuarter("all");
    setAppliedFilters({
      from: newYesterday.toISOString(),
      to: newYesterday.toISOString(),
    });
  };

  const handleSync = async () => {
    try {
      const response = await fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const result = await response.json();
      console.log('Sync result:', result);
      queryClient.invalidateQueries({ queryKey: [apiUrl] });
    } catch (error) {
      console.error('Sync failed:', error);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="h-16 border-b border-border bg-card flex items-center px-6">
        <div className="flex items-center gap-4">
          <img src={wiseCxLogo} alt="WiseCX Logo" className="h-10 [&_path]:fill-primary" data-testid="img-wisecx-logo" style={{ filter: 'brightness(0) saturate(100%) invert(8%) sepia(96%) saturate(5495%) hue-rotate(265deg) brightness(88%) contrast(117%)' }} />
        </div>
        <div className="flex-1 flex items-center justify-center gap-3">
          <Clock className="h-5 w-5 text-primary" />
          <h1 className="text-2xl font-semibold text-foreground">
            Reporte de Horas
          </h1>
          <Button
            size="icon"
            variant="ghost"
            onClick={handleSync}
            disabled={isLoading}
            data-testid="button-sync"
            className="h-8 w-8"
            title="Sincronizar datos desde Pipefy"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
        {reportData && reportData.pmSummaries.length > 0 && (
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => exportToExcel(reportData.summary, reportData.pmSummaries, appliedFilters)}
              data-testid="button-export-excel"
              className="border-2 border-green-600 hover:bg-green-50 dark:hover:bg-green-950"
            >
              <FileSpreadsheet className="h-4 w-4 mr-2" />
              Exportar Excel
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => exportToPDF(reportData.summary, reportData.pmSummaries, appliedFilters)}
              data-testid="button-export-pdf"
              className="border-2 border-red-600 hover:bg-red-50 dark:hover:bg-red-950"
            >
              <FileDown className="h-4 w-4 mr-2" />
              Exportar PDF
            </Button>
          </div>
        )}
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="space-y-6">
          <FilterPanel
            dateFrom={dateFrom}
            dateTo={dateTo}
            selectedPM={selectedPM}
            selectedStatus={selectedStatus}
            selectedQuarter={selectedQuarter}
            availablePMs={availablePMs}
            onDateFromChange={setDateFrom}
            onDateToChange={setDateTo}
            onPMChange={setSelectedPM}
            onStatusChange={setSelectedStatus}
            onQuarterChange={handleQuarterChange}
            onApply={handleApplyFilters}
            onClear={handleClearFilters}
          />

          {isLoading ? (
            <LoadingState />
          ) : !reportData || reportData.pmSummaries.length === 0 ? (
            <EmptyState />
          ) : (
            <>
              <AlertsBanner pmSummaries={reportData.pmSummaries} daysThreshold={3} />
              <SummaryCards summary={reportData.summary} />
              <PMSummaryTable pmSummaries={reportData.pmSummaries} />
            </>
          )}
        </div>
      </main>
    </div>
  );
}
