import { useState } from "react";
import React from "react";
import { ChevronDown, ChevronUp, CheckCircle, AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DetailTable } from "@/components/detail-table";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import type { PMSummary } from "@shared/schema";

interface PMSummaryTableProps {
  pmSummaries: PMSummary[];
}

export function PMSummaryTable({ pmSummaries }: PMSummaryTableProps) {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  const toggleRow = (pmName: string, hasHours: boolean) => {
    if (!hasHours) return;
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(pmName)) {
      newExpanded.delete(pmName);
    } else {
      newExpanded.add(pmName);
    }
    setExpandedRows(newExpanded);
  };

  return (
    <Card className="p-6">
      <h2 className="text-lg font-medium text-foreground mb-4">
        Resumen por Project Manager
      </h2>
      <div className="relative border rounded-md">
        <div className="overflow-auto max-h-[500px]">
          <Table>
            <TableHeader className="sticky top-0 bg-card z-10 border-b">
              <TableRow>
                <TableHead className="text-sm font-medium uppercase tracking-wide bg-card">
                  PM
                </TableHead>
                <TableHead className="text-sm font-medium uppercase tracking-wide bg-card">
                  Total Horas
                </TableHead>
                <TableHead className="text-sm font-medium uppercase tracking-wide bg-card">
                  Última Entrada
                </TableHead>
                <TableHead className="text-sm font-medium uppercase tracking-wide bg-card">
                  Estado
                </TableHead>
                <TableHead className="w-12 bg-card"></TableHead>
              </TableRow>
            </TableHeader>
          <TableBody>
            {pmSummaries.map((pm, index) => {
              const isExpanded = expandedRows.has(pm.pmName);
              const isEven = index % 2 === 0;
              const hasHours = pm.totalHours > 0;
              return (
                <React.Fragment key={pm.pmName}>
                  <TableRow
                    className={`${hasHours ? 'hover-elevate cursor-pointer' : ''} ${isEven ? '' : 'bg-muted/20'}`}
                    onClick={() => toggleRow(pm.pmName, hasHours)}
                    data-testid={`row-pm-${pm.pmName}`}
                  >
                    <TableCell className="font-medium text-foreground px-4 py-3">
                      {pm.pmName}
                    </TableCell>
                    <TableCell
                      className="text-foreground px-4 py-3"
                      data-testid={`text-hours-${pm.pmName}`}
                    >
                      {pm.totalHours}
                    </TableCell>
                    <TableCell className="text-foreground px-4 py-3">
                      {pm.lastEntryDate
                        ? format(new Date(pm.lastEntryDate), "dd/MM/yyyy", { locale: es })
                        : "N/A"}
                    </TableCell>
                    <TableCell className="px-4 py-3">
                      <Badge
                        variant={pm.status === "complete" ? "default" : "destructive"}
                        className="flex items-center gap-1 w-fit"
                        data-testid={`badge-status-${pm.pmName}`}
                      >
                        {pm.status === "complete" ? (
                          <>
                            <CheckCircle className="h-3 w-3" />
                            <span>Completo</span>
                          </>
                        ) : (
                          <>
                            <AlertTriangle className="h-3 w-3" />
                            <span>Faltante</span>
                          </>
                        )}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-4 py-3">
                      {hasHours && (
                        isExpanded ? (
                          <ChevronUp className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-muted-foreground" />
                        )
                      )}
                    </TableCell>
                  </TableRow>
                  {isExpanded && (
                    <TableRow>
                      <TableCell colSpan={5} className="bg-muted/30 p-0">
                        <div className="px-8 py-4">
                          <DetailTable entries={pm.entries} />
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              );
            })}
          </TableBody>
        </Table>
      </div>
      </div>
    </Card>
  );
}
