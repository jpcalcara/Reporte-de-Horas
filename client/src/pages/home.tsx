import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Clock } from "lucide-react";
import { FilterPanel } from "@/components/filter-panel";
import { SummaryCards } from "@/components/summary-cards";
import { PMSummaryTable } from "@/components/pm-summary-table";
import { EmptyState } from "@/components/empty-state";
import { LoadingState } from "@/components/loading-state";
import type { PMSummary, ReportSummary } from "@shared/schema";

export default function Home() {
  const [dateFrom, setDateFrom] = useState<Date | undefined>();
  const [dateTo, setDateTo] = useState<Date | undefined>();
  const [appliedFilters, setAppliedFilters] = useState<{
    from?: string;
    to?: string;
  }>({});

  const apiUrl = appliedFilters.from || appliedFilters.to 
    ? `/api/report?${new URLSearchParams(
        Object.entries(appliedFilters).filter(([_, v]) => v)
      ).toString()}`
    : "/api/report";

  const { data: reportData, isLoading } = useQuery<{
    summary: ReportSummary;
    pmSummaries: PMSummary[];
  }>({
    queryKey: [apiUrl],
  });

  const handleApplyFilters = () => {
    setAppliedFilters({ 
      from: dateFrom?.toISOString(), 
      to: dateTo?.toISOString() 
    });
  };

  const handleClearFilters = () => {
    setDateFrom(undefined);
    setDateTo(undefined);
    setAppliedFilters({});
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="h-16 border-b border-border bg-card flex items-center px-6">
        <div className="flex items-center gap-3">
          <Clock className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-semibold text-foreground">
            Reporte de Horas
          </h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="space-y-6">
          <FilterPanel
            dateFrom={dateFrom}
            dateTo={dateTo}
            onDateFromChange={setDateFrom}
            onDateToChange={setDateTo}
            onApply={handleApplyFilters}
            onClear={handleClearFilters}
          />

          {isLoading ? (
            <LoadingState />
          ) : !reportData || reportData.pmSummaries.length === 0 ? (
            <EmptyState />
          ) : (
            <>
              <SummaryCards summary={reportData.summary} />
              <PMSummaryTable pmSummaries={reportData.pmSummaries} />
            </>
          )}
        </div>
      </main>
    </div>
  );
}
