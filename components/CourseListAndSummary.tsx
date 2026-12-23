"use client";

import { useState } from "react";
import { Calendar, Edit2, Filter, Plus, Trash2 } from "lucide-react";
import type { Course, SemesterSummary } from "@/lib/gpa";

interface CourseListAndSummaryProps {
  courses: Course[];
  summaries: SemesterSummary[];
  onAddClick: () => void;
  onEditClick: (course: Course) => void;
  onDeleteClick: (id: string) => void;
}

export function CourseListAndSummary({
  courses,
  summaries,
  onAddClick,
  onEditClick,
  onDeleteClick,
}: CourseListAndSummaryProps) {
  const [selectedSemester, setSelectedSemester] = useState<string>("all");

  const filteredCourses =
    selectedSemester === "all"
      ? courses
      : courses.filter((c) => `${c.year}-${c.semester}` === selectedSemester);

  return (
    <div className="space-y-6">
      {/* 학기별 성적 요약 */}
      {summaries.length > 0 && (
        <section className="bg-white rounded-2xl border border-[#EACEAA]/70 p-5 sm:p-6 shadow-xs">
          <div className="mb-4">
            <h2 className="text-scale-h3 font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-600" />
              학기별 성적 요약
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              학기를 클릭하면 아래 과목 목록이 해당 학기로 필터링됩니다.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {summaries.map((s) => {
              const isSelected = selectedSemester === s.key;
              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={() =>
                    setSelectedSemester(isSelected ? "all" : s.key)
                  }
                  className={`text-left rounded-xl p-4 border transition-all ${
                    isSelected
                      ? "border-indigo-500 bg-indigo-50/40 ring-2 ring-indigo-500/15"
                      : "border-slate-200 bg-slate-50/40 hover:border-slate-300 hover:bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-slate-900 text-sm">
                      {s.label}
                    </span>
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-slate-200/70 text-slate-700">
                      {s.earnedCredits}학점
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs">
                    <div>
                      <span className="text-slate-500 block">전체</span>
                      <span className="font-bold text-blue-600 text-sm tabular-nums">
                        {s.overallGpa.toFixed(2)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">전공</span>
                      <span className="font-bold text-teal-600 text-sm tabular-nums">
                        {s.majorGpa.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* 과목 목록 + 학기별 필터 */}
      <section className="bg-white rounded-2xl border border-[#EACEAA]/70 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-scale-h3 font-bold text-slate-900">
              수강 과목 목록
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              총 {filteredCourses.length}개 과목
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex items-center">
              <Filter className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
              <select
                aria-label="학기별 필터"
                value={selectedSemester}
                onChange={(e) => setSelectedSemester(e.target.value)}
                className="h-11 pl-9 pr-8 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                <option value="all">전체 학기 보기</option>
                {summaries.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={onAddClick}
              className="h-11 px-4 rounded-xl bg-[#85431E] text-white text-sm font-semibold hover:bg-[#6E3617] transition-colors inline-flex items-center gap-1.5 shadow-xs"
            >
              <Plus className="w-4 h-4" />
              과목 추가
            </button>
          </div>
        </div>

        {filteredCourses.length === 0 ? (
          <div className="py-12 px-4 text-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50">
            <p className="text-sm font-medium text-slate-600">
              표시할 과목이 없습니다.
            </p>
            <p className="text-xs text-slate-400 mt-1 mb-4">
              우측 상단 또는 아래 버튼을 눌러 첫 번째 과목을 추가해 보세요.
            </p>
            <button
              type="button"
              onClick={onAddClick}
              className="h-11 px-5 rounded-xl bg-[#85431E] text-white text-sm font-semibold hover:bg-[#6E3617] transition-colors inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              과목 추가하기
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredCourses.map((course) => (
              <div
                key={course.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 px-2 rounded-xl transition-colors"
              >
                <div className="flex items-start sm:items-center gap-3 min-w-0">
                  <span
                    className={`shrink-0 px-2.5 py-1 rounded-lg text-xs font-semibold ${
                      course.isMajor
                        ? "bg-[#D39858]/20 text-[#85431E] border border-[#D39858]/40"
                        : "bg-[#EACEAA]/40 text-[#34150F] border border-[#EACEAA]/70"
                    }`}
                  >
                    {course.isMajor ? "전공" : "교양"}
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 truncate">
                      {course.name}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {course.year}학년 {course.semester} · {course.credits}학점
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3">
                  <span
                    className={`inline-flex items-center justify-center min-w-[44px] h-9 px-3 rounded-xl text-sm font-bold ${
                      course.grade === "F" || course.grade === "NP"
                        ? "bg-rose-50 text-rose-600"
                        : course.grade === "P"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-blue-50 text-blue-700"
                    }`}
                  >
                    {course.grade}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEditClick(course)}
                      aria-label={`${course.name} 수정`}
                      className="p-2.5 rounded-xl text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteClick(course.id)}
                      aria-label={`${course.name} 삭제`}
                      className="p-2.5 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
