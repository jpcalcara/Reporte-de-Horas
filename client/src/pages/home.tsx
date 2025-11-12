import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Clock, FileDown, FileSpreadsheet } from "lucide-react";
import { FilterPanel } from "@/components/filter-panel";
import { SummaryCards } from "@/components/summary-cards";
import { PMSummaryTable } from "@/components/pm-summary-table";
import { Charts } from "@/components/charts";
import { AlertsBanner } from "@/components/alerts-banner";
import { EmptyState } from "@/components/empty-state";
import { LoadingState } from "@/components/loading-state";
import { Button } from "@/components/ui/button";
import { exportToExcel, exportToPDF } from "@/lib/export";
import type { PMSummary, ReportSummary } from "@shared/schema";

export default function Home() {
  const [dateFrom, setDateFrom] = useState<Date | undefined>();
  const [dateTo, setDateTo] = useState<Date | undefined>();
  const [selectedPM, setSelectedPM] = useState<string | undefined>("all");
  const [selectedStatus, setSelectedStatus] = useState<string | undefined>("all");
  const [appliedFilters, setAppliedFilters] = useState<{
    from?: string;
    to?: string;
    pmName?: string;
    status?: string;
  }>({});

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

  const handleApplyFilters = () => {
    setAppliedFilters({ 
      from: dateFrom?.toISOString(), 
      to: dateTo?.toISOString(),
      pmName: selectedPM === "all" ? undefined : selectedPM,
      status: selectedStatus === "all" ? undefined : selectedStatus,
    });
  };

  const handleClearFilters = () => {
    setDateFrom(undefined);
    setDateTo(undefined);
    setSelectedPM("all");
    setSelectedStatus("all");
    setAppliedFilters({});
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="h-16 border-b border-border bg-card flex items-center justify-between px-6">
        <div className="flex items-center gap-3">
          <Clock className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-semibold text-foreground">
            Reporte de Horas
          </h1>
        </div>
        {reportData && reportData.pmSummaries.length > 0 && (
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => exportToExcel(reportData.summary, reportData.pmSummaries, appliedFilters)}
              data-testid="button-export-excel"
            >
              <FileSpreadsheet className="h-4 w-4 mr-2" />
              Exportar Excel
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => exportToPDF(reportData.summary, reportData.pmSummaries, appliedFilters)}
              data-testid="button-export-pdf"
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
            availablePMs={availablePMs}
            onDateFromChange={setDateFrom}
            onDateToChange={setDateTo}
            onPMChange={setSelectedPM}
            onStatusChange={setSelectedStatus}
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
              <Charts pmSummaries={reportData.pmSummaries} />
            </>
          )}
        </div>
      </main>
    </div>
  );
}
