"use client";

import { useState } from "react";
import { Calculator, CheckCircle2, AlertCircle } from "lucide-react";
import { calculateTargetGpa, calculateGradeBreakdown, type GpaStats } from "@/lib/gpa";

interface TargetGpaCalculatorProps {
  stats: GpaStats;
}

export function TargetGpaCalculator({ stats }: TargetGpaCalculatorProps) {
  const [scope, setScope] = useState<"overall" | "major">("overall");
  const [targetGpa, setTargetGpa] = useState<string>("4.00");
  const [remainingMajorCredits, setRemainingMajorCredits] = useState<string>("12");
  const [remainingMajorCount, setRemainingMajorCount] = useState<string>("4");
  const [remainingGeneralCredits, setRemainingGeneralCredits] = useState<string>("6");

  const parsedTarget = Math.min(4.5, Math.max(0, Number(targetGpa) || 0));
  const parsedRemainingMajor = Math.max(0, Number(remainingMajorCredits) || 0);
  const parsedMajorCount = Math.max(0, Math.floor(Number(remainingMajorCount) || 0));
  const parsedRemainingGeneral = Math.max(0, Number(remainingGeneralCredits) || 0);

  const remainingCredits =
    scope === "overall"
      ? parsedRemainingMajor + parsedRemainingGeneral
      : parsedRemainingMajor;

  const result = calculateTargetGpa(
    stats,
    scope,
    parsedTarget,
    remainingCredits
  );

  const gradeBreakdown =
    result.achievable && !result.alreadyAchieved
      ? calculateGradeBreakdown(result.requiredAvgGpa, parsedMajorCount)
      : [];

  return (
    <section className="bg-white rounded-2xl border border-[#EACEAA]/70 p-5 sm:p-6 shadow-xs flex flex-col justify-between">
      <div>
        <div className="mb-4">
          <h2 className="text-scale-h3 font-bold text-[#150C0C] flex items-center gap-2">
            <Calculator className="w-5 h-5 text-[#85431E]" />
            목표 학점 역산 계산기
          </h2>
          <p className="text-sm text-[#34150F]/65 mt-0.5">
            졸업 학점 대비 남은 학점으로 필요 평점을 계산합니다.
          </p>
        </div>

        {/* 전체 / 전공 선택 */}
        <div
          role="group"
          aria-label="목표 평점 기준 선택"
          className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 mb-4"
        >
          <button
            type="button"
            onClick={() => setScope("overall")}
            className={`py-2.5 text-sm font-medium rounded-lg transition-all min-h-[42px] ${
              scope === "overall"
                ? "bg-white text-[#85431E] shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            전체 평점 기준
          </button>
          <button
            type="button"
            onClick={() => setScope("major")}
            className={`py-2.5 text-sm font-medium rounded-lg transition-all min-h-[42px] ${
              scope === "major"
                ? "bg-white text-[#B87A38] shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            전공 평점 기준
          </button>
        </div>

        {/* 앞으로 들을 전공 학점, 전공 수업 개수, 교양 학점 입력 */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
          <div>
            <label
              htmlFor="remaining-major-input"
              className="block text-xs font-medium text-slate-600 mb-1.5"
            >
              앞으로 들을 전공 학점
            </label>
            <input
              id="remaining-major-input"
              type="number"
              step="1"
              min="0"
              max="200"
              value={remainingMajorCredits}
              onChange={(e) => setRemainingMajorCredits(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-[#EACEAA]/80 bg-[#FBF7F2]/50 text-[#150C0C] font-medium focus:outline-none focus:ring-2 focus:ring-[#85431E]/20 focus:border-[#85431E]"
            />
          </div>
          <div>
            <label
              htmlFor="remaining-major-count-input"
              className="block text-xs font-medium text-slate-600 mb-1.5"
            >
              전공 수업 개수
            </label>
            <input
              id="remaining-major-count-input"
              type="number"
              step="1"
              min="0"
              max="100"
              value={remainingMajorCount}
              onChange={(e) => setRemainingMajorCount(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-[#EACEAA]/80 bg-[#FBF7F2]/50 text-[#150C0C] font-medium focus:outline-none focus:ring-2 focus:ring-[#85431E]/20 focus:border-[#85431E]"
            />
          </div>
          <div>
            <label
              htmlFor="remaining-general-input"
              className="block text-xs font-medium text-slate-600 mb-1.5"
            >
              앞으로 들을 교양 학점
            </label>
            <input
              id="remaining-general-input"
              type="number"
              step="1"
              min="0"
              max="200"
              value={remainingGeneralCredits}
              onChange={(e) => setRemainingGeneralCredits(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-[#EACEAA]/80 bg-[#FBF7F2]/50 text-[#150C0C] font-medium focus:outline-none focus:ring-2 focus:ring-[#85431E]/20 focus:border-[#85431E]"
            />
          </div>
        </div>

        {/* 목표 평점 & 자동 계산된 남은 학점 */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div>
            <label
              htmlFor="target-gpa-input"
              className="block text-xs font-medium text-slate-600 mb-1.5"
            >
              목표 평점 (최대 4.5)
            </label>
            <input
              id="target-gpa-input"
              type="number"
              step="0.01"
              min="0"
              max="4.5"
              value={targetGpa}
              onChange={(e) => setTargetGpa(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-[#EACEAA]/80 bg-[#FBF7F2]/50 text-[#150C0C] font-medium focus:outline-none focus:ring-2 focus:ring-[#85431E]/20 focus:border-[#85431E]"
            />
          </div>
          <div>
            <span className="block text-xs font-medium text-slate-600 mb-1.5">
              남은 이수 학점 (자동)
            </span>
            <div className="w-full h-11 px-3 rounded-xl border border-[#EACEAA]/60 bg-[#EACEAA]/25 text-[#34150F] font-bold flex items-center justify-between tabular-nums">
              <span>{remainingCredits}학점</span>
              <span className="text-[11px] font-normal text-[#34150F]/65">
                {scope === "overall"
                  ? `전공 ${parsedRemainingMajor} + 교양 ${parsedRemainingGeneral}`
                  : `전공 ${parsedRemainingMajor}`}
              </span>
            </div>
          </div>
        </div>
      </div>

      {remainingCredits === 0 ? (
        <div className="rounded-xl p-4 border bg-emerald-50/70 border-emerald-200 text-emerald-900">
          <div className="flex items-center gap-1.5 text-xs font-semibold mb-1">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            졸업 학점 충족
          </div>
          <p className="text-xs leading-relaxed opacity-90">
            설정한 {scope === "overall" ? "전체" : "전공"} 졸업 학점을 모두
            이수했습니다!
          </p>
        </div>
      ) : (
        <div
          className={`rounded-xl p-4 border ${
            result.achievable
              ? "bg-emerald-50/70 border-emerald-200 text-emerald-900"
              : "bg-rose-50/70 border-rose-200 text-rose-900"
          }`}
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold uppercase tracking-wide flex items-center gap-1.5">
              {result.achievable ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  달성 가능
                </>
              ) : (
                <>
                  <AlertCircle className="w-4 h-4 text-rose-600" />
                  달성 불가
                </>
              )}
            </span>
            <span className="text-lg font-bold tabular-nums">
              필요 평점 {Math.max(0, result.requiredAvgGpa).toFixed(2)}
            </span>
          </div>
          <p className="text-xs leading-relaxed opacity-90">{result.message}</p>
          {gradeBreakdown.length > 0 && (
            <p className="text-xs leading-relaxed font-medium mt-1.5 pt-1.5 border-t border-emerald-200/80">
              필요 평점은 {result.requiredAvgGpa.toFixed(2)}입니다. 남은 전공{" "}
              {parsedMajorCount}개에서{" "}
              <span className="font-bold">
                {gradeBreakdown
                  .map((item) => `${item.grade} ${item.count}개`)
                  .join(" ")}
              </span>
              를 받으면 달성 가능합니다.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
