"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import {
  GRADE_OPTIONS,
  SEMESTER_OPTIONS,
  type Course,
  type GradeLetter,
} from "@/lib/gpa";

interface CourseFormModalProps {
  initialCourse: Course | null;
  onClose: () => void;
  onSave: (courseData: Omit<Course, "id">, existingId?: string) => void;
}

export function CourseFormModal({
  initialCourse,
  onClose,
  onSave,
}: CourseFormModalProps) {
  const [year, setYear] = useState<number>(
    initialCourse?.year && initialCourse.year >= 1 && initialCourse.year <= 6
      ? initialCourse.year
      : 1
  );
  const [semester, setSemester] = useState<string>(
    initialCourse?.semester ?? "1학기"
  );
  const [name, setName] = useState<string>(initialCourse?.name ?? "");
  const [credits, setCredits] = useState<number>(initialCourse?.credits ?? 3);
  const [isMajor, setIsMajor] = useState<boolean>(
    initialCourse?.isMajor ?? true
  );
  const [grade, setGrade] = useState<GradeLetter>(
    initialCourse?.grade ?? "A+"
  );
  const [error, setError] = useState<string>("");
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    nameInputRef.current?.focus();
  }, []);

  const submitCourse = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("과목명을 입력해 주세요.");
      return;
    }
    if (credits <= 0 || credits > 15) {
      setError("학점 수는 1~15 사이로 입력해 주세요.");
      return;
    }
    onSave(
      {
        year,
        semester,
        name: trimmed,
        credits,
        isMajor,
        grade,
      },
      initialCourse?.id
    );
    if (!initialCourse) {
      setName("");
      setError("");
      nameInputRef.current?.focus();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitCourse();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submitCourse();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="course-modal-title"
      onKeyDown={handleKeyDown}
    >
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2
            id="course-modal-title"
            className="text-lg font-bold text-slate-900"
          >
            {initialCourse ? "과목 수정" : "새 과목 추가"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
          {/* 학년 & 학기 */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="course-year"
                className="block text-xs font-semibold text-slate-600 mb-1.5"
              >
                학년
              </label>
              <select
                id="course-year"
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="w-full h-11 px-3 rounded-xl border border-[#EACEAA]/80 bg-[#FBF7F2]/60 text-[#150C0C] font-medium focus:outline-none focus:ring-2 focus:ring-[#85431E]/20 focus:border-[#85431E]"
              >
                {[1, 2, 3, 4, 5, 6].map((gradeYear) => (
                  <option key={gradeYear} value={gradeYear}>
                    {gradeYear}학년
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="course-semester"
                className="block text-xs font-semibold text-slate-600 mb-1.5"
              >
                학기
              </label>
              <select
                id="course-semester"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                {SEMESTER_OPTIONS.map((sem) => (
                  <option key={sem} value={sem}>
                    {sem}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 과목명 */}
          <div>
            <label
              htmlFor="course-name"
              className="block text-xs font-semibold text-slate-600 mb-1.5"
            >
              과목명
            </label>
            <input
              ref={nameInputRef}
              id="course-name"
              type="text"
              placeholder="예: 자료구조 및 알고리즘"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError("");
              }}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          {/* 학점 수 & 전공 여부 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="block text-xs font-semibold text-slate-600 mb-1.5">
                학점 수
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {[1, 2, 3, 4].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCredits(c)}
                    className={`h-11 rounded-xl text-sm font-semibold border transition-all ${
                      credits === c
                        ? "bg-[#85431E] text-white border-[#85431E] shadow-xs"
                        : "bg-white text-[#34150F] border-[#EACEAA]/80 hover:bg-[#FBF7F2]"
                    }`}
                  >
                    {c}학점
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-600 mb-1.5">
                과목 구분
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setIsMajor(true)}
                  className={`h-11 rounded-xl text-sm font-semibold border transition-all ${
                    isMajor
                      ? "bg-[#D39858] text-white border-[#D39858] shadow-xs"
                      : "bg-white text-[#34150F] border-[#EACEAA]/80 hover:bg-[#FBF7F2]"
                  }`}
                >
                  전공
                </button>
                <button
                  type="button"
                  onClick={() => setIsMajor(false)}
                  className={`h-11 rounded-xl text-sm font-semibold border transition-all ${
                    !isMajor
                      ? "bg-[#34150F] text-[#EACEAA] border-[#34150F] shadow-xs"
                      : "bg-white text-[#34150F] border-[#EACEAA]/80 hover:bg-[#FBF7F2]"
                  }`}
                >
                  교양
                </button>
              </div>
            </div>
          </div>

          {/* 최종 등급 버튼 선택 */}
          <div>
            <span className="block text-xs font-semibold text-slate-600 mb-2">
              최종 등급 선택
            </span>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
              {GRADE_OPTIONS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGrade(g)}
                  className={`min-h-[44px] rounded-xl text-sm font-semibold border transition-all ${
                    grade === g
                      ? "bg-[#85431E] text-white border-[#85431E] shadow-xs"
                      : "bg-white text-[#34150F] border-[#EACEAA]/80 hover:bg-[#FBF7F2]"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-sm text-rose-600 font-medium">{error}</p>
          )}

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-11 px-5 rounded-xl border border-slate-200 text-slate-700 font-medium hover:bg-slate-50 transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              className="h-11 px-6 rounded-xl bg-[#85431E] text-white font-semibold hover:bg-[#6E3617] transition-colors shadow-xs"
            >
              {initialCourse ? "수정 완료" : "과목 추가"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
