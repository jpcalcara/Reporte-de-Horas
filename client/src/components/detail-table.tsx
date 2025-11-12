import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import type { TimeEntry } from "@shared/schema";

interface DetailTableProps {
  entries: TimeEntry[];
}

export function DetailTable({ entries }: DetailTableProps) {
  return (
    <div className="max-h-96 overflow-y-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-xs font-medium uppercase tracking-wide">
              Fecha
            </TableHead>
            <TableHead className="text-xs font-medium uppercase tracking-wide">
              Proyecto/Actividad
            </TableHead>
            <TableHead className="text-xs font-medium uppercase tracking-wide">
              Horas
            </TableHead>
            <TableHead className="text-xs font-medium uppercase tracking-wide">
              Notas
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {entries.map((entry) => (
            <TableRow key={entry.id} data-testid={`row-entry-${entry.id}`}>
              <TableCell className="text-sm px-4 py-3">
                {format(new Date(entry.date), "dd/MM/yyyy", { locale: es })}
              </TableCell>
              <TableCell className="text-sm px-4 py-3">
                {entry.project}
              </TableCell>
              <TableCell className="text-sm px-4 py-3" data-testid={`text-entry-hours-${entry.id}`}>
                {entry.hours}
              </TableCell>
              <TableCell className="text-sm text-muted-foreground px-4 py-3">
                {entry.notes || "—"}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
