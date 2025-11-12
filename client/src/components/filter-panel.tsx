import { Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import { es } from "date-fns/locale";

interface FilterPanelProps {
  dateFrom: Date | undefined;
  dateTo: Date | undefined;
  onDateFromChange: (date: Date | undefined) => void;
  onDateToChange: (date: Date | undefined) => void;
  onApply: () => void;
  onClear: () => void;
}

export function FilterPanel({
  dateFrom,
  dateTo,
  onDateFromChange,
  onDateToChange,
  onApply,
  onClear,
}: FilterPanelProps) {
  return (
    <Card className="p-6">
      <div className="flex flex-col md:flex-row md:items-end gap-4">
        <div className="flex-1 space-y-2">
          <label className="text-sm font-medium text-foreground">
            Fecha Desde
          </label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="w-full justify-start text-left font-normal h-10"
                data-testid="button-date-from"
              >
                <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                <span className={dateFrom ? "text-foreground" : "text-muted-foreground"}>
                  {dateFrom ? format(dateFrom, "dd/MM/yyyy", { locale: es }) : "Seleccionar fecha"}
                </span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <CalendarComponent
                mode="single"
                selected={dateFrom}
                onSelect={onDateFromChange}
                disabled={(date) =>
                  dateTo ? date > dateTo : false
                }
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className="flex-1 space-y-2">
          <label className="text-sm font-medium text-foreground">
            Fecha Hasta
          </label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="w-full justify-start text-left font-normal h-10"
                data-testid="button-date-to"
              >
                <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                <span className={dateTo ? "text-foreground" : "text-muted-foreground"}>
                  {dateTo ? format(dateTo, "dd/MM/yyyy", { locale: es }) : "Seleccionar fecha"}
                </span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <CalendarComponent
                mode="single"
                selected={dateTo}
                onSelect={onDateToChange}
                disabled={(date) =>
                  dateFrom ? date < dateFrom : false
                }
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className="flex gap-2 md:flex-shrink-0">
          <Button
            onClick={onApply}
            className="flex-1 md:flex-none"
            data-testid="button-apply-filters"
          >
            Aplicar Filtros
          </Button>
          <Button
            onClick={onClear}
            variant="ghost"
            className="flex-1 md:flex-none"
            data-testid="button-clear-filters"
          >
            Limpiar
          </Button>
        </div>
      </div>
    </Card>
  );
}
