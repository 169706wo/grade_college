"use client";

import { useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { TrendingUp } from "lucide-react";
import type { SemesterSummary } from "@/lib/gpa";

interface GpaChartProps {
  summaries: SemesterSummary[];
}

export function GpaChart({ summaries }: GpaChartProps) {
  const [mode, setMode] = useState<"semester" | "cumulative">("semester");

  const data = summaries.map((s) => ({
    name: `${s.year}학년 ${s.semester.replace("학기", "")}`,
    fullLabel: s.label,
    전체평점: mode === "semester" ? s.overallGpa : s.cumulativeOverallGpa,
    전공평점: mode === "semester" ? s.majorGpa : s.cumulativeMajorGpa,
  }));

  return (
    <section className="bg-white rounded-2xl border border-[#EACEAA]/70 p-5 sm:p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-scale-h3 font-bold text-[#150C0C] flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#85431E]" />
            학기별 평점 변화
          </h2>
          <p className="text-sm text-[#34150F]/65 mt-0.5">
            전체 평점과 전공 평점 추이를 비교해 보세요.
          </p>
        </div>

        <div
          role="group"
          aria-label="평점 그래프 보기 전환"
          className="inline-flex rounded-xl bg-slate-100 p-1 self-start sm:self-auto"
        >
          <button
            type="button"
            onClick={() => setMode("semester")}
            className={`px-3.5 py-2 text-sm font-medium rounded-lg transition-all min-h-[40px] ${
              mode === "semester"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            학기별 평점
          </button>
          <button
            type="button"
            onClick={() => setMode("cumulative")}
            className={`px-3.5 py-2 text-sm font-medium rounded-lg transition-all min-h-[40px] ${
              mode === "cumulative"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            누적 평점
          </button>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="h-[260px] flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 text-center px-4">
          <TrendingUp className="w-8 h-8 text-slate-300 mb-2" />
          <p className="text-sm font-medium text-slate-600">
            아직 등록된 성적이 없습니다
          </p>
          <p className="text-xs text-slate-400 mt-1">
            과목을 추가하면 학기별 평점 변화 그래프가 자동으로 그려집니다.
          </p>
        </div>
      ) : (
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 10, right: 16, left: -12, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis
                dataKey="name"
                tick={{ fill: "#64748B", fontSize: 12 }}
                axisLine={{ stroke: "#CBD5E1" }}
                tickLine={false}
              />
              <YAxis
                domain={[2.0, 4.5]}
                ticks={[2.0, 2.5, 3.0, 3.5, 4.0, 4.5]}
                tick={{ fill: "#64748B", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#FFFFFF",
                  borderColor: "#E2E8F0",
                  borderRadius: "12px",
                  boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
                  fontSize: "13px",
                }}
                labelFormatter={(_, payload) =>
                  payload?.[0]?.payload?.fullLabel ?? ""
                }
                formatter={(value) => [
                  typeof value === "number" ? value.toFixed(2) : String(value ?? ""),
                ]}
              />
              <Legend
                wrapperStyle={{ fontSize: "13px", paddingTop: "8px" }}
              />
              <Line
                type="monotone"
                dataKey="전체평점"
                name="전체 평점"
                stroke="#85431E"
                strokeWidth={2.5}
                dot={{ r: 4, fill: "#85431E", strokeWidth: 2, stroke: "#fff" }}
                activeDot={{ r: 6 }}
              />
              <Line
                type="monotone"
                dataKey="전공평점"
                name="전공 평점"
                stroke="#D39858"
                strokeWidth={2.5}
                dot={{ r: 4, fill: "#D39858", strokeWidth: 2, stroke: "#fff" }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
