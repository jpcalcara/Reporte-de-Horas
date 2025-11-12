import { Clock, Users, AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { ReportSummary } from "@shared/schema";

interface SummaryCardsProps {
  summary: ReportSummary;
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  const cards = [
    {
      title: "Total de Horas",
      value: summary.totalHours,
      icon: Clock,
      testId: "text-total-hours",
    },
    {
      title: "PMs Activos",
      value: summary.activePMs,
      icon: Users,
      testId: "text-active-pms",
    },
    {
      title: "Registros Faltantes",
      value: summary.missingEntries,
      icon: AlertTriangle,
      testId: "text-missing-entries",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {cards.map((card) => (
        <Card key={card.title} className="p-6">
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">
                {card.title}
              </p>
              <p
                className="text-4xl font-semibold text-foreground"
                data-testid={card.testId}
              >
                {card.value}
              </p>
            </div>
            <card.icon className="h-5 w-5 text-muted-foreground" />
          </div>
        </Card>
      ))}
    </div>
  );
}
