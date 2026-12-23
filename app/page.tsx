"use client";

import { useEffect, useRef, useState } from "react";
import {
  Download,
  GraduationCap,
  Plus,
  RotateCcw,
  Upload,
} from "lucide-react";
import {
  calculateGpaStats,
  calculateSemesterSummaries,
  STORAGE_KEY,
  type Course,
} from "@/lib/gpa";
import { StatsCards } from "@/components/StatsCards";
import { GpaChart } from "@/components/GpaChart";
import { TargetGpaCalculator } from "@/components/TargetGpaCalculator";
import { CourseListAndSummary } from "@/components/CourseListAndSummary";
import { CourseFormModal } from "@/components/CourseFormModal";
import { SkeletonDashboard } from "@/components/SkeletonDashboard";

export default function Home() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load from localStorage on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setCourses(parsed);
          }
        }
      } catch {
        // Ignore malformed storage data
      } finally {
        setIsLoaded(true);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  // Auto-save to localStorage
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(courses));
    } catch {
      // Ignore storage quota errors
    }
  }, [courses, isLoaded]);

  const showToast = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(""), 3000);
  };

  const handleSaveCourse = (
    courseData: Omit<Course, "id">,
    existingId?: string
  ) => {
    if (existingId) {
      setCourses((prev) =>
        prev.map((c) => (c.id === existingId ? { ...courseData, id: existingId } : c))
      );
      showToast("과목 정보가 수정되었습니다.");
      setIsFormOpen(false);
      setEditingCourse(null);
    } else {
      const newCourse: Course = {
        ...courseData,
        id:
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      };
      setCourses((prev) => [newCourse, ...prev]);
      showToast("새 과목이 추가되었습니다.");
    }
  };

  const handleDeleteCourse = (id: string) => {
    setCourses((prev) => prev.filter((c) => c.id !== id));
    showToast("과목이 삭제되었습니다.");
  };

  const handleResetAll = () => {
    setCourses([]);
    localStorage.removeItem(STORAGE_KEY);
    setIsResetModalOpen(false);
    showToast("모든 성적 데이터가 초기화되었습니다.");
  };

  const handleExportJson = () => {
    const dataStr = JSON.stringify(courses, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gpa-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("백업 파일(JSON)이 저장되었습니다.");
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed)) {
          showToast("올바른 백업 파일 형식이 아닙니다.");
          return;
        }
        setCourses(parsed);
        showToast(`${parsed.length}개 과목을 성공적으로 불러왔습니다.`);
      } catch {
        showToast("JSON 파일을 읽는 중 오류가 발생했습니다.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const stats = calculateGpaStats(courses);
  const summaries = calculateSemesterSummaries(courses);

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF7F2] text-[#150C0C]">
      {/* 상단 헤더 */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-[#EACEAA]/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#34150F] text-[#EACEAA] flex items-center justify-center shadow-xs">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-[#150C0C] tracking-tight">
                GPA Calculator
              </h1>
              <p className="text-xs text-[#34150F]/65">
                4.5 만점 기준 대학생 성적 계산기
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="h-10 px-3.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs sm:text-sm font-medium hover:bg-slate-50 transition-colors inline-flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              백업 저장
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="h-10 px-3.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs sm:text-sm font-medium hover:bg-slate-50 transition-colors inline-flex items-center gap-1.5"
            >
              <Upload className="w-4 h-4" />
              불러오기
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportJson}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => setIsResetModalOpen(true)}
              disabled={courses.length === 0}
              className="h-10 px-3.5 rounded-xl border border-[#D39858]/60 bg-[#EACEAA]/35 text-[#34150F] text-xs sm:text-sm font-medium hover:bg-[#EACEAA]/65 disabled:opacity-40 disabled:pointer-events-none transition-colors inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              전체 초기화
            </button>

            <button
              type="button"
              onClick={() => {
                setEditingCourse(null);
                setIsFormOpen(true);
              }}
              className="h-10 px-4 rounded-xl bg-[#85431E] text-white text-xs sm:text-sm font-semibold hover:bg-[#6E3617] transition-colors inline-flex items-center gap-1.5 shadow-xs"
            >
              <Plus className="w-4 h-4" />
              과목 추가
            </button>
          </div>
        </div>
      </header>

      {/* 상태 알림 토스트 */}
      {statusMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white text-sm font-medium px-4 py-3 rounded-xl shadow-lg">
          {statusMessage}
        </div>
      )}

      {/* 메인 콘텐츠 */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {!isLoaded ? (
          <SkeletonDashboard />
        ) : (
          <>
            <StatsCards stats={stats} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <GpaChart summaries={summaries} />
              </div>
              <div>
                <TargetGpaCalculator stats={stats} />
              </div>
            </div>

            <CourseListAndSummary
              courses={courses}
              summaries={summaries}
              onAddClick={() => {
                setEditingCourse(null);
                setIsFormOpen(true);
              }}
              onEditClick={(course) => {
                setEditingCourse(course);
                setIsFormOpen(true);
              }}
              onDeleteClick={handleDeleteCourse}
            />
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 bg-white mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-slate-500">
          <p className="font-medium text-slate-700">
            Copyright © GPA Calculator by 본인이름
          </p>
          <p className="text-xs text-slate-400">
            모든 성적 데이터는 브라우저(localStorage)에 자동 저장됩니다.
          </p>
        </div>
      </footer>

      {/* 과목 추가/수정 모달 */}
      {isFormOpen && (
        <CourseFormModal
          initialCourse={editingCourse}
          onClose={() => {
            setIsFormOpen(false);
            setEditingCourse(null);
          }}
          onSave={handleSaveCourse}
        />
      )}

      {/* 전체 초기화 확인 모달 */}
      {isResetModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-modal-title"
        >
          <div className="bg-white w-full max-w-sm rounded-2xl shadow-xl border border-slate-200 p-6 space-y-4">
            <h2
              id="reset-modal-title"
              className="text-lg font-bold text-slate-900"
            >
              전체 초기화 확인
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              저장된 모든 과목과 성적 데이터가 영구적으로 삭제됩니다. 계속하시겠습니까?
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsResetModalOpen(false)}
                className="h-11 px-4 rounded-xl border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors"
              >
                취소
              </button>
              <button
                type="button"
                onClick={handleResetAll}
                className="h-11 px-5 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 transition-colors"
              >
                초기화하기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
