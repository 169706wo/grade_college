"use client";

import { Award, BookOpen, GraduationCap, Layers } from "lucide-react";
import type { GpaStats } from "@/lib/gpa";

interface StatsCardsProps {
  stats: GpaStats;
}

export function StatsCards({ stats }: StatsCardsProps) {
  const overallPercent = Math.min(Math.max(((stats.overallGpa - 2.0) / 2.5) * 100, 0), 100);
  const majorPercent = Math.min(Math.max(((stats.majorGpa - 2.0) / 2.5) * 100, 0), 100);

  return (
    <section
      aria-label="누적 성적 통계"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
    >
      {/* 전체 평점 - Honey Garlic (#85431E) */}
      <div className="bg-white rounded-2xl border border-[#EACEAA]/70 p-5 shadow-xs hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-[#34150F]/70">전체 평점</span>
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#EACEAA]/45 text-[#85431E]">
            <GraduationCap className="w-5 h-5" />
          </span>
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-scale-h2 font-bold text-[#85431E] tabular-nums">
            {stats.overallGpa.toFixed(2)}
          </span>
          <span className="text-sm text-[#34150F]/45 font-medium">/ 4.50</span>
        </div>
        <div className="mt-3 h-2 w-full rounded-full bg-[#EACEAA]/35 overflow-hidden">
          <div
            className="h-full rounded-full bg-[#85431E] transition-all duration-500"
            style={{ width: `${overallPercent}%` }}
          />
        </div>
      </div>

      {/* 전공 평점 - Whiskey Sour (#D39858) */}
      <div className="bg-white rounded-2xl border border-[#EACEAA]/70 p-5 shadow-xs hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-[#34150F]/70">전공 평점</span>
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#D39858]/20 text-[#B87A38]">
            <Award className="w-5 h-5" />
          </span>
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-scale-h2 font-bold text-[#B87A38] tabular-nums">
            {stats.majorGpa.toFixed(2)}
          </span>
          <span className="text-sm text-[#34150F]/45 font-medium">/ 4.50</span>
        </div>
        <div className="mt-3 h-2 w-full rounded-full bg-[#EACEAA]/35 overflow-hidden">
          <div
            className="h-full rounded-full bg-[#D39858] transition-all duration-500"
            style={{ width: `${majorPercent}%` }}
          />
        </div>
      </div>

      {/* 전체 취득 학점 */}
      <div className="bg-white rounded-2xl border border-[#EACEAA]/70 p-5 shadow-xs hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-[#34150F]/70">
            전체 취득 학점
          </span>
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#EACEAA]/45 text-[#34150F]">
            <BookOpen className="w-5 h-5" />
          </span>
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-scale-h2 font-bold text-slate-900 tabular-nums">
            {stats.overallEarnedCredits}
          </span>
          <span className="text-sm text-slate-500 font-medium">학점</span>
        </div>
        <p className="mt-3 text-scale-caption text-slate-400">
          평점 반영 {stats.overallGradedCredits}학점 (F 포함, P/NP 제외)
        </p>
      </div>

      {/* 전공 취득 학점 */}
      <div className="bg-white rounded-2xl border border-[#EACEAA]/70 p-5 shadow-xs hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-[#34150F]/70">
            전공 취득 학점
          </span>
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#D39858]/20 text-[#85431E]">
            <Layers className="w-5 h-5" />
          </span>
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-scale-h2 font-bold text-slate-900 tabular-nums">
            {stats.majorEarnedCredits}
          </span>
          <span className="text-sm text-slate-500 font-medium">학점</span>
        </div>
        <p className="mt-3 text-scale-caption text-slate-400">
          전체 취득 학점 중{" "}
          {stats.overallEarnedCredits > 0
            ? Math.round(
                (stats.majorEarnedCredits / stats.overallEarnedCredits) * 100
              )
            : 0}
          %
        </p>
      </div>
    </section>
  );
}
