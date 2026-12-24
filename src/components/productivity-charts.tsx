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
          <CartesianGrid stroke="#3d4651" strokeDasharray="3 3" />
          <XAxis dataKey="label" stroke="#9aa3ad" />
          <YAxis allowDecimals={false} stroke="#9aa3ad" />
          <Tooltip
            contentStyle={{
              background: "#272d35",
              border: "1px solid #3d4651",
              borderRadius: 12,
            }}
          />
          <Bar dataKey="value" fill="#2fd0ea" radius={8} />
        </BarChart>
      </ChartCard>
      <ChartCard title="Días promedio de inicio a entrega">
        <LineChart data={avgDaysByMonth}>
          <CartesianGrid stroke="#3d4651" strokeDasharray="3 3" />
          <XAxis dataKey="label" stroke="#9aa3ad" />
          <YAxis stroke="#9aa3ad" />
          <Tooltip
            contentStyle={{
              background: "#272d35",
              border: "1px solid #3d4651",
              borderRadius: 12,
            }}
          />
          <Line type="monotone" dataKey="value" stroke="#2fd0ea" strokeWidth={3} />
        </LineChart>
      </ChartCard>
      <ChartCard title="Horas promedio por proyecto">
        <LineChart data={avgHoursByMonth}>
          <CartesianGrid stroke="#3d4651" strokeDasharray="3 3" />
          <XAxis dataKey="label" stroke="#9aa3ad" />
          <YAxis stroke="#9aa3ad" />
          <Tooltip
            contentStyle={{
              background: "#272d35",
              border: "1px solid #3d4651",
              borderRadius: 12,
            }}
          />
          <Line type="monotone" dataKey="value" stroke="#7ad7ea" strokeWidth={3} />
        </LineChart>
      </ChartCard>
      <ChartCard title="Horas trabajadas por semana">
        <BarChart data={hoursByWeek}>
          <CartesianGrid stroke="#3d4651" strokeDasharray="3 3" />
          <XAxis dataKey="label" stroke="#9aa3ad" />
          <YAxis stroke="#9aa3ad" />
          <Tooltip
            contentStyle={{
              background: "#272d35",
              border: "1px solid #3d4651",
              borderRadius: 12,
            }}
          />
          <Bar dataKey="value" fill="#2fd0ea" radius={8} />
        </BarChart>
      </ChartCard>
      <ChartCard title="Horas promedio según tecnología">
        <BarChart data={byTechnology}>
          <CartesianGrid stroke="#3d4651" strokeDasharray="3 3" />
          <XAxis dataKey="label" stroke="#9aa3ad" />
          <YAxis stroke="#9aa3ad" />
          <Tooltip
            contentStyle={{
              background: "#272d35",
              border: "1px solid #3d4651",
              borderRadius: 12,
            }}
          />
          <Bar dataKey="value" fill="#7ad7ea" radius={8} />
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
