import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  AlertTriangle,
  Award,
  CalendarClock,
  CheckCircle2,
  Clock,
  Download,
  FileSpreadsheet,
  GraduationCap,
  MapPin,
  TrendingUp,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

import { useStudentStore } from '@/stores/studentStore';
import { formatDate } from '@/lib/utils';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { CircularProgress, ProgressBar } from '@/components/ui/ProgressBar';
import { Table, type Column } from '@/components/ui/Table';
import { Tabs, type TabItem } from '@/components/ui/Tabs';
import type { Examination } from '@/types';

interface InternalResultRow {
  id: string;
  subjectCode: string;
  subjectName: string;
  assessmentName: string;
  marksObtained: number;
  totalMarks: number;
  percentage: number;
  grade: string;
  status: 'pass' | 'fail' | 'absent' | 'withheld';
}

interface SemesterSubjectResult {
  code: string;
  name: string;
  credits: number;
  grade: string;
  gradePoints: number;
  status: 'Pass' | 'Ongoing';
}

const INTERNAL_EXAM_META: Record<string, { subjectId: string; assessmentName: string; totalMarks: number }> = {
  'mid-cs501': {
    subjectId: 'sub-cs501',
    assessmentName: 'Mid-Semester Exam (Theory)',
    totalMarks: 50,
  },
  'mid-cs502': {
    subjectId: 'sub-cs502',
    assessmentName: 'Mid-Semester Exam (Theory)',
    totalMarks: 50,
  },
  'mid-cs503': {
    subjectId: 'sub-cs503',
    assessmentName: 'Mid-Semester Exam (Theory)',
    totalMarks: 50,
  },
};

const SEMESTER_SUBJECT_BREAKDOWN: Record<number, SemesterSubjectResult[]> = {
  4: [
    { code: 'CS401', name: 'Computer Organization & Architecture', credits: 4, grade: 'A+', gradePoints: 9, status: 'Pass' },
    { code: 'CS402', name: 'Theory of Computation', credits: 4, grade: 'O', gradePoints: 10, status: 'Pass' },
    { code: 'CS403', name: 'Software Engineering', credits: 4, grade: 'A+', gradePoints: 9, status: 'Pass' },
    { code: 'CS404', name: 'Probability & Statistics', credits: 4, grade: 'A+', gradePoints: 9, status: 'Pass' },
    { code: 'CS405', name: 'Microprocessors & Interfacing', credits: 4, grade: 'A', gradePoints: 8, status: 'Pass' },
    { code: 'CS406L', name: 'Software & Microprocessor Lab', credits: 6, grade: 'O', gradePoints: 10, status: 'Pass' },
  ],
  3: [
    { code: 'CS301', name: 'Data Structures & Algorithms', credits: 4, grade: 'O', gradePoints: 10, status: 'Pass' },
    { code: 'CS302', name: 'Discrete Mathematics', credits: 4, grade: 'A+', gradePoints: 9, status: 'Pass' },
    { code: 'CS303', name: 'Digital Logic Design', credits: 4, grade: 'A', gradePoints: 8, status: 'Pass' },
    { code: 'CS304', name: 'Object-Oriented Programming', credits: 4, grade: 'A+', gradePoints: 9, status: 'Pass' },
    { code: 'CS305', name: 'Environmental Studies', credits: 4, grade: 'A+', gradePoints: 9, status: 'Pass' },
    { code: 'CS306L', name: 'DSA & OOP Integrated Lab', credits: 6, grade: 'A+', gradePoints: 9, status: 'Pass' },
  ],
  2: [
    { code: 'MA201', name: 'Linear Algebra & Differential Equations', credits: 4, grade: 'A+', gradePoints: 9, status: 'Pass' },
    { code: 'CS201', name: 'Programming in C & Python', credits: 4, grade: 'A+', gradePoints: 9, status: 'Pass' },
    { code: 'EC201', name: 'Basic Electronics Engineering', credits: 4, grade: 'A', gradePoints: 8, status: 'Pass' },
    { code: 'PH201', name: 'Engineering Physics II', credits: 4, grade: 'A', gradePoints: 8, status: 'Pass' },
    { code: 'HS201', name: 'Technical Communication', credits: 4, grade: 'A+', gradePoints: 9, status: 'Pass' },
    { code: 'CS202L', name: 'Programming Lab', credits: 4, grade: 'O', gradePoints: 10, status: 'Pass' },
  ],
  1: [
    { code: 'MA101', name: 'Calculus & Matrices', credits: 4, grade: 'A', gradePoints: 8, status: 'Pass' },
    { code: 'PH101', name: 'Applied Physics', credits: 4, grade: 'A', gradePoints: 8, status: 'Pass' },
    { code: 'CH101', name: 'Engineering Chemistry', credits: 4, grade: 'A+', gradePoints: 9, status: 'Pass' },
    { code: 'ME101', name: 'Engineering Graphics & CAD', credits: 4, grade: 'A', gradePoints: 8, status: 'Pass' },
    { code: 'CS101', name: 'Problem Solving Fundamentals', credits: 4, grade: 'A+', gradePoints: 9, status: 'Pass' },
    { code: 'WS101L', name: 'Workshop & Computing Lab', credits: 4, grade: 'A+', gradePoints: 9, status: 'Pass' },
  ],
};

const examTypeBadge: Record<Examination['type'], { label: string; variant: BadgeVariant }> = {
  semester: { label: 'End-Semester', variant: 'error' },
  practical: { label: 'Practical / Viva', variant: 'info' },
  internal: { label: 'Internal', variant: 'warning' },
  viva: { label: 'Viva', variant: 'primary' },
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export default function ExaminationPage() {
  const { profile, academics, exams, examResults } = useStudentStore();
  const [resultsTab, setResultsTab] = useState<'internal' | 'semester'>('internal');
  const [selectedSemester, setSelectedSemester] = useState<number>(4);

  const handleDownloadHallTicket = () => {
    toast.success(
      `Hall Ticket downloaded for ${profile.enrollmentNo} (Semester ${profile.semester} End-Sem)`
    );
  };

  const internalRows = useMemo<InternalResultRow[]>(() => {
    return examResults.map((res) => {
      const meta = INTERNAL_EXAM_META[res.examId];
      const subject = academics.subjects.find((s) => s.id === meta?.subjectId);
      const total = meta?.totalMarks ?? 50;
      return {
        id: res.id,
        subjectCode: subject?.code ?? 'CS5XX',
        subjectName: subject?.name ?? 'Core Subject',
        assessmentName: meta?.assessmentName ?? 'Internal Assessment',
        marksObtained: res.marksObtained,
        totalMarks: total,
        percentage: Math.round((res.marksObtained / total) * 100),
        grade: res.grade ?? 'A',
        status: res.status,
      };
    });
  }, [examResults, academics.subjects]);

  const upcomingExamColumns: Column<Examination>[] = [
    {
      key: 'name',
      header: 'Examination',
      render: (row) => {
        const sub = academics.subjects.find((s) => s.id === row.subjectId);
        return (
          <div>
            <p className="font-semibold text-[var(--color-text-primary)]">{row.name}</p>
            <p className="text-xs text-[var(--color-text-secondary)]">
              {sub ? `${sub.code} • ${sub.name}` : row.subjectId}
            </p>
          </div>
        );
      },
    },
    {
      key: 'type',
      header: 'Type',
      render: (row) => {
        const cfg = examTypeBadge[row.type];
        return (
          <Badge variant={cfg.variant} size="sm">
            {cfg.label}
          </Badge>
        );
      },
    },
    {
      key: 'date',
      header: 'Date',
      render: (row) => (
        <span className="font-medium text-[var(--color-text-primary)]">
          {formatDate(row.date)}
        </span>
      ),
    },
    {
      key: 'time',
      header: 'Time',
      render: (row) => (
        <span className="text-xs text-[var(--color-text-secondary)] flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5" />
          {row.startTime} – {row.endTime}
        </span>
      ),
    },
    {
      key: 'venue',
      header: 'Venue',
      render: (row) => (
        <span className="text-xs font-medium text-[var(--color-text-primary)] flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5 text-[var(--color-primary)]" />
          {row.venue ?? 'TBA'}
        </span>
      ),
    },
    {
      key: 'totalMarks',
      header: 'Max Marks',
      render: (row) => (
        <span className="font-semibold text-[var(--color-text-primary)]">{row.totalMarks}</span>
      ),
    },
  ];

  const internalColumns: Column<InternalResultRow>[] = [
    {
      key: 'subjectCode',
      header: 'Code',
      render: (row) => (
        <span className="font-mono text-xs font-semibold px-2 py-1 rounded-md bg-[var(--color-surface-secondary)] text-[var(--color-primary)] border border-[var(--color-border)]">
          {row.subjectCode}
        </span>
      ),
    },
    {
      key: 'subjectName',
      header: 'Subject & Assessment',
      render: (row) => (
        <div>
          <p className="font-medium text-[var(--color-text-primary)]">{row.subjectName}</p>
          <p className="text-xs text-[var(--color-text-secondary)]">{row.assessmentName}</p>
        </div>
      ),
    },
    {
      key: 'marksObtained',
      header: 'Marks',
      render: (row) => (
        <span className="font-bold text-[var(--color-text-primary)]">
          {row.marksObtained} / {row.totalMarks}
        </span>
      ),
    },
    {
      key: 'percentage',
      header: 'Score %',
      className: 'min-w-[140px]',
      render: (row) => (
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <ProgressBar
              value={row.percentage}
              size="sm"
              color={row.percentage >= 80 ? 'success' : 'primary'}
            />
          </div>
          <span className="text-xs font-semibold text-[var(--color-text-secondary)]">
            {row.percentage}%
          </span>
        </div>
      ),
    },
    {
      key: 'grade',
      header: 'Grade',
      render: (row) => (
        <Badge variant="primary" size="sm">
          {row.grade}
        </Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'pass' ? 'success' : 'error'} size="sm" dot>
          {row.status === 'pass' ? 'Pass' : row.status}
        </Badge>
      ),
    },
  ];

  const sgpaChartData = useMemo(
    () =>
      academics.semesters.map((s) => ({
        name: `Sem ${s.semester}`,
        sgpa: s.sgpa,
        credits: s.creditsEarned,
      })),
    [academics.semesters]
  );

  const tabItems: TabItem[] = [
    {
      key: 'internal',
      label: 'Internal Results',
      icon: <FileSpreadsheet className="h-4 w-4" />,
      badge: internalRows.length,
    },
    {
      key: 'semester',
      label: 'Semester Results',
      icon: <GraduationCap className="h-4 w-4" />,
      badge: academics.semesters.filter((s) => s.status === 'completed').length,
    },
  ];

  const completedSemesters = academics.semesters.filter((s) => s.status === 'completed');
  const activeSemSubjects = SEMESTER_SUBJECT_BREAKDOWN[selectedSemester] ?? [];
  const activeSemRecord = academics.semesters.find((s) => s.semester === selectedSemester);

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6 pb-8"
    >
      {/* Demo Data Disclaimer */}
      <motion.div
        variants={itemVariants}
        className="rounded-xl bg-[var(--color-warning)]/10 border border-[var(--color-warning)]/30 px-4 py-3 flex items-start sm:items-center gap-3"
      >
        <AlertTriangle className="h-4 w-4 text-[var(--color-warning)] shrink-0 mt-0.5 sm:mt-0" />
        <p className="text-xs text-[var(--color-text-primary)]">
          <span className="font-semibold">Demo Data Disclaimer:</span> Examination schedules, admit card details, SGPA/CGPA figures, and internal/semester marks shown on this page are sample demonstration records.
        </p>
      </motion.div>

      {/* Page Header */}
      <motion.div
        variants={itemVariants}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--color-text-primary)] tracking-tight">
            Examinations & Results
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">
            View upcoming exam timetables, download your hall ticket, and track SGPA/CGPA performance.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={handleDownloadHallTicket}
          className="shrink-0"
        >
          <Download className="h-4 w-4 mr-2" />
          Download Hall Ticket
        </Button>
      </motion.div>

      {/* SGPA / CGPA Display & Trend Chart */}
      <motion.div
        variants={itemVariants}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
      >
        {/* CGPA & SGPA Summary Card */}
        <div className="rounded-2xl bg-[var(--color-card)] border border-[var(--color-border)] p-6 flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wider">
                Academic Standing
              </p>
              <h2 className="font-heading text-lg font-bold text-[var(--color-text-primary)] mt-0.5">
                CGPA & SGPA Overview
              </h2>
            </div>
            <Badge variant="success" size="sm" dot>
              Eligible
            </Badge>
          </div>

          <div className="flex items-center gap-6">
            <CircularProgress
              value={(academics.cgpa / 10) * 100}
              size={104}
              strokeWidth={9}
              color="primary"
              showPercentage={false}
            />
            <div className="space-y-2">
              <div>
                <p className="text-xs text-[var(--color-text-secondary)]">Cumulative CGPA</p>
                <p className="text-3xl font-extrabold text-[var(--color-text-primary)]">
                  {academics.cgpa.toFixed(2)}
                  <span className="text-sm font-normal text-[var(--color-text-secondary)]"> / 10</span>
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="px-2.5 py-1 rounded-lg bg-[var(--color-surface-secondary)] font-semibold text-[var(--color-primary)]">
                  Last SGPA: 9.01 (Sem 4)
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[var(--color-border)]">
            <div>
              <p className="text-xs text-[var(--color-text-secondary)]">Credits Earned</p>
              <p className="text-sm font-bold text-[var(--color-text-primary)]">
                {academics.totalCredits} / {academics.requiredCredits}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--color-text-secondary)]">Backlogs / Arrears</p>
              <p className="text-sm font-bold text-[var(--color-success)]">0 Active</p>
            </div>
          </div>
        </div>

        {/* SGPA Progression Chart */}
        <div className="lg:col-span-2 rounded-2xl bg-[var(--color-card)] border border-[var(--color-border)] p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-heading text-lg font-bold text-[var(--color-text-primary)] flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-[var(--color-primary)]" />
                Semester SGPA Progression
              </h2>
              <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
                Term-wise grade point average across Semesters 1–5
              </p>
            </div>
            <Badge variant="primary" size="sm">
              Peak: 9.01
            </Badge>
          </div>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sgpaChartData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="sgpaGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[7, 10]}
                  tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--color-card)',
                    borderColor: 'var(--color-border)',
                    borderRadius: '12px',
                    color: 'var(--color-text-primary)',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="sgpa"
                  stroke="var(--color-primary)"
                  strokeWidth={2.5}
                  fill="url(#sgpaGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </motion.div>

      {/* Upcoming Exams Table */}
      <motion.div
        variants={itemVariants}
        className="rounded-2xl bg-[var(--color-card)] border border-[var(--color-border)] p-6 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-heading text-lg font-bold text-[var(--color-text-primary)] flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-[var(--color-primary)]" />
              Upcoming Examinations — Semester {profile.semester}
            </h2>
            <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
              Carry your printed hall ticket and student ID card 20 minutes prior to exam start
            </p>
          </div>
          <Badge variant="error" size="sm" dot>
            {exams.length} Scheduled
          </Badge>
        </div>

        <Table
          columns={upcomingExamColumns}
          data={exams}
          rowKey={(row) => row.id}
          emptyTitle="No upcoming examinations"
          emptyDescription="Your examination schedule will appear here once published."
        />
      </motion.div>

      {/* Internal Results & Semester Results Tabs */}
      <motion.div
        variants={itemVariants}
        className="rounded-2xl bg-[var(--color-card)] border border-[var(--color-border)] p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-lg font-bold text-[var(--color-text-primary)] flex items-center gap-2">
              <Award className="h-4 w-4 text-[var(--color-primary)]" />
              Examination Results
            </h2>
            <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
              Switch between current semester internals and past semester grade cards
            </p>
          </div>

          <Tabs
            items={tabItems}
            variant="pills"
            value={resultsTab}
            onChange={(key) => setResultsTab(key as 'internal' | 'semester')}
          />
        </div>

        {resultsTab === 'internal' ? (
          <Table
            columns={internalColumns}
            data={internalRows}
            rowKey={(row) => row.id}
            emptyTitle="No internal results published"
            emptyDescription="Mid-semester and internal assessment marks will appear here."
          />
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {completedSemesters.map((sem) => (
                <button
                  key={sem.semester}
                  type="button"
                  onClick={() => setSelectedSemester(sem.semester)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    selectedSemester === sem.semester
                      ? 'bg-[var(--color-primary)] text-[var(--color-primary-foreground)] border-[var(--color-primary)]'
                      : 'bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] border-[var(--color-border)] hover:text-[var(--color-text-primary)]'
                  }`}
                >
                  Semester {sem.semester} • SGPA {sem.sgpa.toFixed(2)}
                </button>
              ))}
            </div>

            {activeSemRecord && (
              <div className="rounded-xl bg-[var(--color-surface-secondary)]/60 border border-[var(--color-border)] p-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-[var(--color-text-primary)]">
                    Semester {activeSemRecord.semester} Grade Card
                  </p>
                  <p className="text-xs text-[var(--color-text-secondary)]">
                    Credits Earned: {activeSemRecord.creditsEarned} / {activeSemRecord.totalCredits}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="primary" size="md">
                    SGPA: {activeSemRecord.sgpa.toFixed(2)}
                  </Badge>
                  <Badge variant="success" size="md" dot>
                    Passed
                  </Badge>
                </div>
              </div>
            )}

            <div className="overflow-x-auto rounded-xl border border-[var(--color-border)]">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-secondary)] text-left text-xs font-semibold text-[var(--color-text-secondary)]">
                    <th className="px-4 py-3">Code</th>
                    <th className="px-4 py-3">Subject</th>
                    <th className="px-4 py-3">Credits</th>
                    <th className="px-4 py-3">Grade</th>
                    <th className="px-4 py-3">Grade Points</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {activeSemSubjects.map((sub) => (
                    <tr key={sub.code} className="hover:bg-[var(--color-hover)]/40 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-[var(--color-primary)]">
                        {sub.code}
                      </td>
                      <td className="px-4 py-3 font-medium text-[var(--color-text-primary)]">
                        {sub.name}
                      </td>
                      <td className="px-4 py-3 text-[var(--color-text-secondary)]">{sub.credits}</td>
                      <td className="px-4 py-3">
                        <Badge variant="primary" size="sm">
                          {sub.grade}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 font-semibold text-[var(--color-text-primary)]">
                        {sub.gradePoints}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="success" size="sm" dot>
                          {sub.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </motion.div>

      {/* Result History */}
      <motion.div
        variants={itemVariants}
        className="rounded-2xl bg-[var(--color-card)] border border-[var(--color-border)] p-6 space-y-4"
      >
        <div>
          <h2 className="font-heading text-lg font-bold text-[var(--color-text-primary)]">
            Complete Result History
          </h2>
          <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
            Cumulative semester-by-semester transcript summary
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[var(--color-border)]">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-secondary)] text-left text-xs font-semibold text-[var(--color-text-secondary)]">
                <th className="px-4 py-3">Semester</th>
                <th className="px-4 py-3">Academic Status</th>
                <th className="px-4 py-3">Credits Earned</th>
                <th className="px-4 py-3">SGPA</th>
                <th className="px-4 py-3">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {academics.semesters.map((sem) => (
                <tr key={sem.semester} className="hover:bg-[var(--color-hover)]/40 transition-colors">
                  <td className="px-4 py-3 font-semibold text-[var(--color-text-primary)]">
                    Semester {sem.semester}
                  </td>
                  <td className="px-4 py-3 capitalize text-[var(--color-text-secondary)]">
                    {sem.status}
                  </td>
                  <td className="px-4 py-3 text-[var(--color-text-primary)]">
                    {sem.creditsEarned} / {sem.totalCredits}
                  </td>
                  <td className="px-4 py-3 font-bold text-[var(--color-primary)]">
                    {sem.sgpa.toFixed(2)}
                  </td>
                  <td className="px-4 py-3">
                    {sem.status === 'completed' ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-success)]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Promoted
                      </span>
                    ) : (
                      <Badge variant="info" size="sm">
                        In Progress
                      </Badge>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </motion.div>
  );
}
