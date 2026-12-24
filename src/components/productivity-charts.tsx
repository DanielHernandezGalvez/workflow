"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Point = { label: string; value: number };

export function ProductivityCharts({
  deliveredByMonth,
  avgDaysByMonth,
  avgHoursByMonth,
  hoursByWeek,
  byTechnology,
}: {
  deliveredByMonth: Point[];
  avgDaysByMonth: Point[];
  avgHoursByMonth: Point[];
  hoursByWeek: Point[];
  byTechnology: Point[];
}) {
  return (
    <div className="space-y-4">
      <ChartCard title="Proyectos entregados por mes">
        <BarChart data={deliveredByMonth}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="label" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Bar dataKey="value" fill="#b4532a" radius={8} />
        </BarChart>
      </ChartCard>
      <ChartCard title="Días promedio de inicio a entrega">
        <LineChart data={avgDaysByMonth}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="label" />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="value" stroke="#2f6b4f" strokeWidth={3} />
        </LineChart>
      </ChartCard>
      <ChartCard title="Horas promedio por proyecto">
        <LineChart data={avgHoursByMonth}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="label" />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="value" stroke="#b4532a" strokeWidth={3} />
        </LineChart>
      </ChartCard>
      <ChartCard title="Horas trabajadas por semana">
        <BarChart data={hoursByWeek}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="label" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="value" fill="#2f6b4f" radius={8} />
        </BarChart>
      </ChartCard>
      <ChartCard title="Horas promedio según tecnología">
        <BarChart data={byTechnology}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="label" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="value" fill="#9a3412" radius={8} />
        </BarChart>
      </ChartCard>
    </div>
  );
}

function ChartCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactElement;
}) {
  return (
    <section className="card">
      <h2 className="mb-3 font-semibold">{title}</h2>
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          {children}
        </ResponsiveContainer>
      </div>
    </section>
  );
}
