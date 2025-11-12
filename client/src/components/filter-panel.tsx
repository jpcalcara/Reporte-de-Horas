import { Calendar, User, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format } from "date-fns";
import { es } from "date-fns/locale";

interface FilterPanelProps {
  dateFrom: Date | undefined;
  dateTo: Date | undefined;
  selectedPM: string | undefined;
  selectedStatus: string | undefined;
  selectedQuarter: string | undefined;
  availablePMs: string[];
  onDateFromChange: (date: Date | undefined) => void;
  onDateToChange: (date: Date | undefined) => void;
  onPMChange: (pm: string | undefined) => void;
  onStatusChange: (status: string | undefined) => void;
  onQuarterChange: (quarter: string | undefined) => void;
  onApply: () => void;
  onClear: () => void;
}

export function FilterPanel({
  dateFrom,
  dateTo,
  selectedPM,
  selectedStatus,
  selectedQuarter,
  availablePMs,
  onDateFromChange,
  onDateToChange,
  onPMChange,
  onStatusChange,
  onQuarterChange,
  onApply,
  onClear,
}: FilterPanelProps) {
  return (
    <Card className="p-6">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:items-end gap-4">
          <div className="flex-1 space-y-2">
            <label className="text-sm font-medium text-foreground">
              Trimestre
            </label>
            <Select value={selectedQuarter} onValueChange={onQuarterChange}>
              <SelectTrigger className="h-10" data-testid="select-quarter">
                <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder="Seleccionar trimestre" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Personalizado</SelectItem>
                <SelectItem value="Q1">Q1 (Ene-Mar)</SelectItem>
                <SelectItem value="Q2">Q2 (Abr-Jun)</SelectItem>
                <SelectItem value="Q3">Q3 (Jul-Sep)</SelectItem>
                <SelectItem value="Q4">Q4 (Oct-Dic)</SelectItem>
              </SelectContent>
            </Select>
          </div>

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
        </div>

        <div className="flex flex-col md:flex-row md:items-end gap-4">
          <div className="flex-1 space-y-2">
            <label className="text-sm font-medium text-foreground">
              Project Manager
            </label>
            <Select value={selectedPM} onValueChange={onPMChange}>
              <SelectTrigger className="h-10" data-testid="select-pm">
                <User className="h-4 w-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder="Todos los PMs" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los PMs</SelectItem>
                {availablePMs.map((pm) => (
                  <SelectItem key={pm} value={pm}>
                    {pm}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex-1 space-y-2">
            <label className="text-sm font-medium text-foreground">
              Estado de Registro
            </label>
            <Select value={selectedStatus} onValueChange={onStatusChange}>
              <SelectTrigger className="h-10" data-testid="select-status">
                <AlertCircle className="h-4 w-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder="Todos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="complete">Completaron Horas</SelectItem>
                <SelectItem value="missing">No Completaron Horas</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-2 md:flex-shrink-0">
            <Button
              onClick={onApply}
              className="flex-1 md:flex-none"
              data-testid="button-apply-filters"
            >
              Buscar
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
      </div>
    </Card>
  );
}
