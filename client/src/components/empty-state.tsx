import { FileSearch } from "lucide-react";
import { Card } from "@/components/ui/card";

export function EmptyState() {
  return (
    <Card className="p-12">
      <div className="flex flex-col items-center justify-center text-center space-y-4">
        <FileSearch className="h-16 w-16 text-muted-foreground" />
        <div className="space-y-2">
          <h3 className="text-lg font-medium text-foreground">
            No se encontraron registros
          </h3>
          <p className="text-sm text-muted-foreground max-w-md">
            No hay registros de horas para el rango de fechas seleccionado.
            Intenta ajustar los filtros para ver más resultados.
          </p>
        </div>
      </div>
    </Card>
  );
}
