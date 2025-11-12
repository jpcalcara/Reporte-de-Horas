import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle } from "lucide-react";
import type { PMSummary } from "@shared/schema";
import { differenceInDays } from "date-fns";

interface AlertsBannerProps {
  pmSummaries: PMSummary[];
  daysThreshold?: number;
}

export function AlertsBanner({ pmSummaries, daysThreshold = 3 }: AlertsBannerProps) {
  const today = new Date();
  
  const pmsWithMissingHours = pmSummaries
    .filter((pm) => {
      if (!pm.lastEntryDate) return true;
      
      const daysSinceLastEntry = differenceInDays(today, new Date(pm.lastEntryDate));
      return daysSinceLastEntry >= daysThreshold;
    })
    .map((pm) => {
      const daysSinceLastEntry = pm.lastEntryDate 
        ? differenceInDays(today, new Date(pm.lastEntryDate))
        : null;
      
      return {
        name: pm.pmName,
        daysSinceLastEntry,
      };
    });

  if (pmsWithMissingHours.length === 0) {
    return null;
  }

  return (
    <Alert variant="destructive" className="border-l-4" data-testid="alert-missing-hours">
      <AlertTriangle className="h-4 w-4" />
      <AlertTitle>Alertas de Horas Faltantes</AlertTitle>
      <AlertDescription>
        <p className="mb-2">
          Los siguientes PMs no han registrado horas en los últimos {daysThreshold} días:
        </p>
        <ul className="list-disc list-inside space-y-1">
          {pmsWithMissingHours.map((pm) => (
            <li key={pm.name} data-testid={`alert-item-${pm.name}`}>
              <strong>{pm.name}</strong>
              {pm.daysSinceLastEntry !== null ? (
                <> - {pm.daysSinceLastEntry} {pm.daysSinceLastEntry === 1 ? 'día' : 'días'} sin registros</>
              ) : (
                <> - Sin registros</>
              )}
            </li>
          ))}
        </ul>
      </AlertDescription>
    </Alert>
  );
}
