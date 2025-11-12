import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend, LineChart, Line, CartesianGrid } from 'recharts';
import type { PMSummary } from "@shared/schema";

interface ChartsProps {
  pmSummaries: PMSummary[];
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658', '#FF6B9D'];

export function Charts({ pmSummaries }: ChartsProps) {
  const pmHoursData = pmSummaries.map((pm) => ({
    name: pm.pmName,
    hours: pm.totalHours,
  }));

  const projectHoursMap = new Map<string, number>();
  pmSummaries.forEach((pm) => {
    pm.entries.forEach((entry) => {
      const currentHours = projectHoursMap.get(entry.project) || 0;
      projectHoursMap.set(entry.project, currentHours + entry.hours);
    });
  });

  const projectHoursData = Array.from(projectHoursMap.entries()).map(([project, hours]) => ({
    name: project,
    value: hours,
  }));

  const entriesByDate = new Map<string, { timestamp: number; hours: number }>();
  pmSummaries.forEach((pm) => {
    pm.entries.forEach((entry) => {
      const entryDate = new Date(entry.date);
      const dateKey = entryDate.toISOString().split('T')[0];
      const existing = entriesByDate.get(dateKey);
      if (existing) {
        existing.hours += entry.hours;
      } else {
        entriesByDate.set(dateKey, { timestamp: entryDate.getTime(), hours: entry.hours });
      }
    });
  });

  const timelineData = Array.from(entriesByDate.entries())
    .map(([dateKey, data]) => {
      const dateObj = new Date(dateKey);
      return {
        date: dateObj.toLocaleDateString('es-ES', { 
          year: 'numeric', 
          month: 'short', 
          day: 'numeric' 
        }),
        hours: data.hours,
        timestamp: data.timestamp,
      };
    })
    .sort((a, b) => a.timestamp - b.timestamp);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card data-testid="card-chart-pm-hours">
        <CardHeader>
          <CardTitle>Horas por PM</CardTitle>
          <CardDescription>Distribución de horas totales por Project Manager</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={pmHoursData}>
              <XAxis 
                dataKey="name" 
                tick={{ fontSize: 12 }} 
                angle={-45} 
                textAnchor="end" 
                height={80}
              />
              <YAxis />
              <Tooltip />
              <Bar dataKey="hours" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card data-testid="card-chart-project-distribution">
        <CardHeader>
          <CardTitle>Distribución por Proyecto</CardTitle>
          <CardDescription>Porcentaje de horas dedicadas a cada proyecto</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={projectHoursData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {projectHoursData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {timelineData.length > 1 && (
        <Card className="lg:col-span-2" data-testid="card-chart-timeline">
          <CardHeader>
            <CardTitle>Tendencia de Horas</CardTitle>
            <CardDescription>Evolución temporal de las horas registradas</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={timelineData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 12 }} 
                  angle={-45} 
                  textAnchor="end" 
                  height={80}
                />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="hours" stroke="#3b82f6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
