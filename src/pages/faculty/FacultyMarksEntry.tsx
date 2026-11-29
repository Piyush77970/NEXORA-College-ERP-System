import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  AlertCircle,
  Award,
  Calendar,
  CheckCircle2,
  MapPin,
  Save,
  TrendingUp,
} from 'lucide-react';

import { Avatar } from '@/components/ui/Avatar';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { SearchBar } from '@/components/ui/SearchBar';
import { Select } from '@/components/ui/Select';
import { cn, formatDate } from '@/lib/utils';
import { calculateGrade, useFacultyStore } from '@/stores/facultyStore';

interface MarksDraft {
  marks: string;
  absent: boolean;
}

const gradeVariantMap: Record<string, BadgeVariant> = {
  'A+': 'success',
  A: 'success',
  'B+': 'primary',
  B: 'primary',
  C: 'info',
  D: 'warning',
  F: 'error',
  AB: 'neutral',
};

export function FacultyMarksEntry() {
  const { classes, exams, students, examResults, saveMarks } = useFacultyStore();

  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(
    classes[0]?.subjectId ?? ''
  );

  const subjectExams = useMemo(
    () => exams.filter((e) => e.subjectId === selectedSubjectId),
    [exams, selectedSubjectId]
  );

  const [selectedExamId, setSelectedExamId] = useState<string>(
    subjectExams[0]?.id ?? exams[0]?.id ?? ''
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [drafts, setDrafts] = useState<Record<string, MarksDraft>>({});
  const [isSaving, setIsSaving] = useState(false);

  // Sync exam when subject changes
  useEffect(() => {
    const first = subjectExams[0];
    if (first && !subjectExams.some((e) => e.id === selectedExamId)) {
      setSelectedExamId(first.id);
    }
  }, [subjectExams, selectedExamId]);

  const activeExam = useMemo(
    () => exams.find((e) => e.id === selectedExamId),
    [exams, selectedExamId]
  );

  const activeClass = useMemo(
    () => classes.find((c) => c.subjectId === selectedSubjectId),
    [classes, selectedSubjectId]
  );

  const enrolledStudents = useMemo(() => {
    if (!activeClass) return [];
    return students.filter((s) => s.classIds.includes(activeClass.id));
  }, [students, activeClass]);

  // Populate draft marks from store whenever exam changes
  useEffect(() => {
    if (!activeExam) return;
    const next: Record<string, MarksDraft> = {};
    for (const stu of enrolledStudents) {
      const existing = examResults.find(
        (r) => r.examId === activeExam.id && r.studentId === stu.id
      );
      if (existing) {
        next[stu.id] = {
          marks: existing.status === 'absent' ? '' : String(existing.marksObtained),
          absent: existing.status === 'absent',
        };
      } else {
        next[stu.id] = { marks: '', absent: false };
      }
    }
    setDrafts(next);
  }, [activeExam, enrolledStudents, examResults]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return enrolledStudents;
    return enrolledStudents.filter(
      (s) =>
        s.fullName.toLowerCase().includes(q) ||
        s.enrollmentNo.toLowerCase().includes(q)
    );
  }, [enrolledStudents, searchQuery]);

  const getValidationError = (draft: MarksDraft | undefined): string | null => {
    if (!draft || draft.absent || !activeExam) return null;
    if (draft.marks.trim() === '') return null;
    const val = Number(draft.marks);
    if (Number.isNaN(val)) return 'Invalid number';
    if (val < 0) return 'Min 0';
    if (val > activeExam.totalMarks) return `Max ${activeExam.totalMarks}`;
    return null;
  };

  const hasAnyError = useMemo(
    () =>
      enrolledStudents.some(
        (stu) => getValidationError(drafts[stu.id]) !== null
      ),
    [enrolledStudents, drafts, activeExam]
  );

  const stats = useMemo(() => {
    if (!activeExam) return { avg: 0, highest: 0, passed: 0, evaluated: 0 };
    let total = 0;
    let highest = 0;
    let passed = 0;
    let evaluated = 0;

    for (const stu of enrolledStudents) {
      const d = drafts[stu.id];
      if (!d || d.absent || d.marks.trim() === '') continue;
      const val = Number(d.marks);
      if (Number.isNaN(val) || val < 0 || val > activeExam.totalMarks) continue;
      evaluated += 1;
      total += val;
      if (val > highest) highest = val;
      if ((val / activeExam.totalMarks) * 100 >= 40) passed += 1;
    }

    return {
      avg: evaluated > 0 ? Math.round((total / evaluated) * 10) / 10 : 0,
      highest,
      passed,
      evaluated,
    };
  }, [drafts, enrolledStudents, activeExam]);

  const handleMarksChange = (studentId: string, value: string) => {
    setDrafts((prev) => ({
      ...prev,
      [studentId]: {
        marks: value,
        absent: false,
      },
    }));
  };

  const handleToggleAbsent = (studentId: string) => {
    setDrafts((prev) => {
      const cur = prev[studentId] ?? { marks: '', absent: false };
      return {
        ...prev,
        [studentId]: {
          marks: !cur.absent ? '' : cur.marks,
          absent: !cur.absent,
        },
      };
    });
  };

  const handleSaveMarks = async () => {
    if (!activeExam) return;
    if (hasAnyError) {
      toast.error(
        `Please fix invalid marks (must be between 0 and ${activeExam.totalMarks})`
      );
      return;
    }

    const missing = enrolledStudents.filter((stu) => {
      const d = drafts[stu.id];
      return !d || (!d.absent && d.marks.trim() === '');
    });

    if (missing.length > 0) {
      toast.error(
        `Enter marks or mark absent for ${missing.length} remaining student(s)`
      );
      return;
    }

    setIsSaving(true);
    await new Promise((r) => setTimeout(r, 350));

    saveMarks(
      activeExam.id,
      enrolledStudents.map((stu) => {
        const d = drafts[stu.id];
        return {
          studentId: stu.id,
          marksObtained: d.absent ? 0 : Number(d.marks),
          absent: d.absent,
        };
      })
    );

    setIsSaving(false);
    toast.success(`Marks saved for ${activeExam.name}`);
  };

  const subjectOptions = classes.map((c) => ({
    value: c.subjectId,
    label: `${c.subjectCode} — ${c.subjectName}`,
  }));

  const examOptions = subjectExams.map((e) => ({
    value: e.id,
    label: `${e.name} (Max: ${e.totalMarks})`,
  }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6 pb-8"
    >
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--color-text-primary)]">
            Examination Marks Entry
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Record assessment scores with automatic max-marks validation and
            real-time grade calculation.
          </p>
        </div>
        <Button
          variant="primary"
          size="md"
          isLoading={isSaving}
          disabled={hasAnyError || !activeExam}
          leftIcon={<Save className="h-4 w-4" />}
          onClick={handleSaveMarks}
        >
          Save Marks
        </Button>
      </div>

      {/* Subject & Exam Selectors */}
      <Card>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
          <div className="md:col-span-4">
            <Select
              label="Subject"
              options={subjectOptions}
              value={selectedSubjectId}
              onChange={(val) => setSelectedSubjectId(val as string)}
            />
          </div>
          <div className="md:col-span-4">
            <Select
              label="Examination / Assessment"
              options={examOptions}
              value={selectedExamId}
              onChange={(val) => setSelectedExamId(val as string)}
            />
          </div>
          <div className="md:col-span-4">
            <SearchBar
              placeholder="Search student or roll no..."
              value={searchQuery}
              onChange={setSearchQuery}
              debounce={150}
            />
          </div>
        </div>

        {activeExam && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--color-border)] pt-4">
            <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--color-text-secondary)]">
              <Badge variant="primary" size="md">
                Max Marks: {activeExam.totalMarks}
              </Badge>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                {formatDate(activeExam.date)}
              </span>
              {activeExam.venue && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[var(--color-cyan)]" />
                  {activeExam.venue}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Badge variant="info" size="md">
                <TrendingUp className="h-3.5 w-3.5" />
                Avg: {stats.avg} / {activeExam.totalMarks}
              </Badge>
              <Badge variant="success" size="md">
                <Award className="h-3.5 w-3.5" />
                Highest: {stats.highest}
              </Badge>
              <Badge variant="neutral" size="md">
                Passed: {stats.passed} / {stats.evaluated}
              </Badge>
            </div>
          </div>
        )}
      </Card>

      {/* Marks Entry Table */}
      <Card>
        <CardHeader
          title={activeExam ? activeExam.name : 'Student Marks Sheet'}
          subtitle={
            activeClass
              ? `${activeClass.name} • Pass criteria: 40% (${Math.ceil((activeExam?.totalMarks ?? 0) * 0.4)} marks)`
              : undefined
          }
        />

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse">
            <thead>
              <tr className="border-b border-[var(--color-border)] text-left text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
                <th className="py-3 pr-4">Student</th>
                <th className="py-3 px-4">Enrollment No.</th>
                <th className="py-3 px-4 w-44">
                  Marks (0–{activeExam?.totalMarks ?? 100})
                </th>
                <th className="py-3 px-4">Absent</th>
                <th className="py-3 px-4">Auto Grade</th>
                <th className="py-3 pl-4 text-right">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]/60">
              {filteredStudents.map((stu) => {
                const draft = drafts[stu.id] ?? { marks: '', absent: false };
                const errorMsg = getValidationError(draft);
                const numeric = Number(draft.marks);
                const hasScore =
                  !draft.absent &&
                  draft.marks.trim() !== '' &&
                  !errorMsg &&
                  activeExam;

                const grade = draft.absent
                  ? 'AB'
                  : hasScore && activeExam
                    ? calculateGrade(numeric, activeExam.totalMarks)
                    : '—';

                const passed =
                  hasScore && activeExam
                    ? (numeric / activeExam.totalMarks) * 100 >= 40
                    : null;

                return (
                  <tr
                    key={stu.id}
                    className="transition-colors hover:bg-[var(--color-hover)]/40"
                  >
                    <td className="py-3.5 pr-4">
                      <div className="flex items-center gap-3">
                        <Avatar name={stu.fullName} size="sm" />
                        <span className="font-semibold text-sm text-[var(--color-text-primary)]">
                          {stu.fullName}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-sm text-[var(--color-text-secondary)]">
                      {stu.enrollmentNo}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="space-y-1">
                        <input
                          type="number"
                          min={0}
                          max={activeExam?.totalMarks ?? 100}
                          disabled={draft.absent}
                          value={draft.marks}
                          onChange={(e) =>
                            handleMarksChange(stu.id, e.target.value)
                          }
                          placeholder={draft.absent ? 'Absent' : 'Enter marks'}
                          className={cn(
                            'h-10 w-32 rounded-xl border bg-[var(--color-input-bg)] px-3 text-sm font-semibold text-[var(--color-text-primary)] outline-none transition-colors',
                            draft.absent && 'opacity-50 cursor-not-allowed',
                            errorMsg
                              ? 'border-[var(--color-error)] focus:border-[var(--color-error)]'
                              : 'border-[var(--color-border)] focus:border-[var(--color-primary)]'
                          )}
                        />
                        {errorMsg && (
                          <p className="flex items-center gap-1 text-[11px] font-medium text-[var(--color-error)]">
                            <AlertCircle className="h-3 w-3" />
                            {errorMsg}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => handleToggleAbsent(stu.id)}
                        className={cn(
                          'rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors',
                          draft.absent
                            ? 'border-[var(--color-warning)] bg-[var(--color-warning)]/15 text-[var(--color-warning)]'
                            : 'border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-hover)]'
                        )}
                      >
                        {draft.absent ? 'Marked AB' : 'Mark AB'}
                      </button>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge
                        variant={gradeVariantMap[grade] ?? 'neutral'}
                        size="md"
                      >
                        {grade}
                      </Badge>
                    </td>
                    <td className="py-3.5 pl-4 text-right">
                      {draft.absent ? (
                        <Badge variant="neutral" size="sm">
                          Absent
                        </Badge>
                      ) : passed === null ? (
                        <span className="text-xs text-[var(--color-text-secondary)]">
                          Pending
                        </span>
                      ) : passed ? (
                        <Badge variant="success" size="sm" dot>
                          Pass
                        </Badge>
                      ) : (
                        <Badge variant="error" size="sm" dot>
                          Fail
                        </Badge>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-[var(--color-border)] pt-4">
          <p className="text-xs text-[var(--color-text-secondary)]">
            {hasAnyError ? (
              <span className="font-semibold text-[var(--color-error)]">
                Fix validation errors before saving.
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[var(--color-success)]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                All entered marks are within valid range (0–
                {activeExam?.totalMarks ?? 100}).
              </span>
            )}
          </p>
          <Button
            variant="primary"
            size="md"
            isLoading={isSaving}
            disabled={hasAnyError || !activeExam}
            leftIcon={<Save className="h-4 w-4" />}
            onClick={handleSaveMarks}
          >
            Save Marks
          </Button>
        </div>
      </Card>
    </motion.div>
  );
}

export default FacultyMarksEntry;
