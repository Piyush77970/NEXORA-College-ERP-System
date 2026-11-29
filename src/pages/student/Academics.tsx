import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';

import { useStudentStore } from '@/stores/studentStore';
import { cn, formatDate } from '@/lib/utils';
import { Avatar } from '@/components/ui/Avatar';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { SearchBar } from '@/components/ui/SearchBar';
import { Table, type Column, type SortDirection } from '@/components/ui/Table';
import type { Subject } from '@/types';

interface FacultyDirectoryItem {
  id: string;
  name: string;
  designation: string;
  qualification: string;
  specialization: string;
  email: string;
  office: string;
  officeHours: string;
}

interface AcademicCalendarEvent {
  id: string;
  title: string;
  date: string;
  endDate?: string;
  category: 'exam' | 'academic' | 'holiday' | 'registration';
  status: 'completed' | 'ongoing' | 'upcoming';
  description: string;
}

interface StudyProgressItem {
  subjectId: string;
  completedUnits: number;
  totalUnits: number;
  progress: number;
  currentTopic: string;
  nextMilestone: string;
}

const FACULTY_DIRECTORY: Record<string, FacultyDirectoryItem> = {
  'fac-1': {
    id: 'fac-1',
    name: 'Dr. Anjali Verma',
    designation: 'Professor & Course Coordinator',
    qualification: 'Ph.D. (IIT Delhi)',
    specialization: 'Algorithms & Graph Theory',
    email: 'anjali.verma@nexora.edu',
    office: 'Academic Block A • Room 402',
    officeHours: 'Mon & Wed, 3:00 PM – 4:30 PM',
  },
  'fac-2': {
    id: 'fac-2',
    name: 'Prof. Vikram Rao',
    designation: 'Associate Professor',
    qualification: 'M.Tech, Ph.D. (IISc)',
    specialization: 'Database Internals & Distributed Storage',
    email: 'vikram.rao@nexora.edu',
    office: 'Academic Block A • Room 315',
    officeHours: 'Tue & Thu, 2:00 PM – 3:30 PM',
  },
  'fac-3': {
    id: 'fac-3',
    name: 'Dr. Siddharth Menon',
    designation: 'Associate Professor',
    qualification: 'Ph.D. (IIT Bombay)',
    specialization: 'Operating Systems & Kernel Architecture',
    email: 'siddharth.menon@nexora.edu',
    office: 'Academic Block B • Room 208',
    officeHours: 'Wed & Fri, 11:00 AM – 12:30 PM',
  },
  'fac-4': {
    id: 'fac-4',
    name: 'Dr. Meera Nair',
    designation: 'Assistant Professor',
    qualification: 'Ph.D. (NIT Surathkal)',
    specialization: 'Computer Networks & Edge Security',
    email: 'meera.nair@nexora.edu',
    office: 'Academic Block B • Room 112',
    officeHours: 'Mon & Thu, 4:00 PM – 5:00 PM',
  },
  'fac-5': {
    id: 'fac-5',
    name: 'Prof. Arjun Kulkarni',
    designation: 'Assistant Professor',
    qualification: 'M.S. (IIIT Hyderabad)',
    specialization: 'Statistical Machine Learning & NLP',
    email: 'arjun.kulkarni@nexora.edu',
    office: 'AI Research Wing • Room 104',
    officeHours: 'Tue & Fri, 3:30 PM – 5:00 PM',
  },
};

const STUDY_PROGRESS: Record<string, StudyProgressItem> = {
  'sub-cs501': {
    subjectId: 'sub-cs501',
    completedUnits: 4,
    totalUnits: 5,
    progress: 82,
    currentTopic: 'NP-Completeness & Approximation Algorithms',
    nextMilestone: 'Unit 5 Problem Set due 01 Dec',
  },
  'sub-cs502': {
    subjectId: 'sub-cs502',
    completedUnits: 4,
    totalUnits: 5,
    progress: 78,
    currentTopic: 'Concurrency Control & ARIES Recovery',
    nextMilestone: 'B+ Tree Indexing Report due 04 Dec',
  },
  'sub-cs503': {
    subjectId: 'sub-cs503',
    completedUnits: 4,
    totalUnits: 5,
    progress: 85,
    currentTopic: 'Virtual Memory, Thrashing & File Systems',
    nextMilestone: 'End-Sem Theory Exam on 12 Dec',
  },
  'sub-cs504': {
    subjectId: 'sub-cs504',
    completedUnits: 3,
    totalUnits: 5,
    progress: 68,
    currentTopic: 'Transport Layer Congestion Control (TCP)',
    nextMilestone: 'Unit 4 Quiz on 05 Dec',
  },
  'sub-cs505': {
    subjectId: 'sub-cs505',
    completedUnits: 4,
    totalUnits: 5,
    progress: 76,
    currentTopic: 'Support Vector Machines & Kernel Tricks',
    nextMilestone: 'Mid-Project Code Review on 06 Dec',
  },
  'sub-cs506l': {
    subjectId: 'sub-cs506l',
    completedUnits: 9,
    totalUnits: 10,
    progress: 90,
    currentTopic: 'SQL Query Optimization & POSIX Threads Lab',
    nextMilestone: 'Practical & Viva on 29 Nov',
  },
};

const ACADEMIC_CALENDAR: AcademicCalendarEvent[] = [
  {
    id: 'cal-1',
    title: 'Semester 5 Classes Commenced',
    date: '2026-08-03',
    category: 'academic',
    status: 'completed',
    description: 'Orientation & regular lecture schedule started for Odd Semester 2026–27.',
  },
  {
    id: 'cal-2',
    title: 'Mid-Semester Examinations',
    date: '2026-10-05',
    endDate: '2026-10-12',
    category: 'exam',
    status: 'completed',
    description: 'Internal assessment examinations across all theory courses.',
  },
  {
    id: 'cal-3',
    title: 'Practical & Lab Viva Assessments',
    date: '2026-11-28',
    endDate: '2026-12-04',
    category: 'exam',
    status: 'ongoing',
    description: 'Laboratory evaluations, viva voce, and project demonstrations.',
  },
  {
    id: 'cal-4',
    title: 'End-Semester Theory Examinations',
    date: '2026-12-10',
    endDate: '2026-12-23',
    category: 'exam',
    status: 'upcoming',
    description: 'University-level theory examinations in designated exam halls.',
  },
  {
    id: 'cal-5',
    title: 'Winter Recess & Vacation',
    date: '2026-12-24',
    endDate: '2027-01-04',
    category: 'holiday',
    status: 'upcoming',
    description: 'Campus winter break following Semester 5 examinations.',
  },
  {
    id: 'cal-6',
    title: 'Semester 6 Course Registration',
    date: '2027-01-05',
    endDate: '2027-01-09',
    category: 'registration',
    status: 'upcoming',
    description: 'Elective selection and Even Semester registration portal opens.',
  },
];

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

const subjectTypeBadge: Record<Subject['type'], { label: string; variant: BadgeVariant }> = {
  theory: { label: 'Theory', variant: 'primary' },
  practical: { label: 'Practical', variant: 'info' },
  elective: { label: 'Elective', variant: 'warning' },
};

const calendarStatusBadge: Record<
  AcademicCalendarEvent['status'],
  { label: string; variant: BadgeVariant }
> = {
  completed: { label: 'Completed', variant: 'success' },
  ongoing: { label: 'In Progress', variant: 'warning' },
  upcoming: { label: 'Upcoming', variant: 'info' },
};

interface EnrichedSubject extends Subject {
  facultyName: string;
  attendancePct: number;
  studyProgress: number;
}

export default function Academics() {
  const { profile, departmentName, academics, attendance, isDemoData } = useStudentStore();

  const [subjectSearch, setSubjectSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | Subject['type']>('all');
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: SortDirection }>({
    key: '',
    direction: null,
  });

  const enrichedSubjects = useMemo<EnrichedSubject[]>(() => {
    return academics.subjects.map((sub) => {
      const att = attendance.subjectWise.find((a) => a.subjectId === sub.id);
      const fac = sub.facultyId ? FACULTY_DIRECTORY[sub.facultyId] : undefined;
      const prog = STUDY_PROGRESS[sub.id];
      return {
        ...sub,
        facultyName: fac?.name ?? 'TBA',
        attendancePct: att?.percentage ?? 0,
        studyProgress: prog?.progress ?? 75,
      };
    });
  }, [academics.subjects, attendance.subjectWise]);

  const filteredSubjects = useMemo(() => {
    const q = subjectSearch.trim().toLowerCase();
    const list = enrichedSubjects.filter((sub) => {
      const matchesType = typeFilter === 'all' || sub.type === typeFilter;
      const matchesQuery =
        !q ||
        sub.name.toLowerCase().includes(q) ||
        sub.code.toLowerCase().includes(q) ||
        sub.facultyName.toLowerCase().includes(q);
      return matchesType && matchesQuery;
    });

    if (!sortConfig.key || !sortConfig.direction) return list;

    const dir = sortConfig.direction === 'asc' ? 1 : -1;
    return [...list].sort((a, b) => {
      switch (sortConfig.key) {
        case 'code':
          return a.code.localeCompare(b.code) * dir;
        case 'name':
          return a.name.localeCompare(b.name) * dir;
        case 'credits':
          return (a.credits - b.credits) * dir;
        case 'attendancePct':
          return (a.attendancePct - b.attendancePct) * dir;
        case 'studyProgress':
          return (a.studyProgress - b.studyProgress) * dir;
        default:
          return 0;
      }
    });
  }, [enrichedSubjects, subjectSearch, typeFilter, sortConfig]);

  const subjectColumns: Column<EnrichedSubject>[] = [
    {
      key: 'code',
      header: 'Code',
      sortable: true,
      render: (row) => (
        <span className="font-mono text-xs font-semibold px-2 py-1 rounded-md bg-[var(--color-surface-secondary)] text-[var(--color-primary)] border border-[var(--color-border)]">
          {row.code}
        </span>
      ),
    },
    {
      key: 'name',
      header: 'Subject Name',
      sortable: true,
      render: (row) => (
        <div>
          <p className="font-medium text-[var(--color-text-primary)]">{row.name}</p>
          <p className="text-xs text-[var(--color-text-secondary)]">Semester {row.semester}</p>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (row) => {
        const cfg = subjectTypeBadge[row.type];
        return (
          <Badge variant={cfg.variant} size="sm">
            {cfg.label}
          </Badge>
        );
      },
    },
    {
      key: 'credits',
      header: 'Credits',
      sortable: true,
      render: (row) => (
        <span className="font-semibold text-[var(--color-text-primary)]">{row.credits}</span>
      ),
    },
    {
      key: 'facultyName',
      header: 'Faculty',
      render: (row) => (
        <span className="text-sm text-[var(--color-text-secondary)]">{row.facultyName}</span>
      ),
    },
    {
      key: 'attendancePct',
      header: 'Attendance',
      sortable: true,
      render: (row) => (
        <Badge
          variant={row.attendancePct >= 85 ? 'success' : row.attendancePct >= 75 ? 'warning' : 'error'}
          size="sm"
          dot
        >
          {row.attendancePct}%
        </Badge>
      ),
    },
    {
      key: 'studyProgress',
      header: 'Syllabus Progress',
      sortable: true,
      className: 'min-w-[150px]',
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <div className="flex-1">
            <ProgressBar
              value={row.studyProgress}
              size="sm"
              color={row.studyProgress >= 85 ? 'success' : 'primary'}
            />
          </div>
          <span className="text-xs font-semibold text-[var(--color-text-secondary)] w-9 text-right">
            {row.studyProgress}%
          </span>
        </div>
      ),
    },
  ];

  const creditCompletionPct = Math.round(
    (academics.totalCredits / academics.requiredCredits) * 100
  );

  const uniqueTeachers = useMemo(() => {
    const map = new Map<string, { faculty: FacultyDirectoryItem; subjects: Subject[] }>();
    academics.subjects.forEach((sub) => {
      if (!sub.facultyId) return;
      const fac = FACULTY_DIRECTORY[sub.facultyId];
      if (!fac) return;
      const existing = map.get(fac.id);
      if (existing) {
        existing.subjects.push(sub);
      } else {
        map.set(fac.id, { faculty: fac, subjects: [sub] });
      }
    });
    return Array.from(map.values());
  }, [academics.subjects]);

  const handleCopyEmail = (email: string, name: string) => {
    navigator.clipboard?.writeText(email).catch(() => {});
    toast.success(`Copied ${name}'s email (${email})`);
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6 pb-8"
    >
      {/* Page Header */}
      <motion.div
        variants={itemVariants}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--color-text-primary)] tracking-tight">
              Academics
            </h1>
            {isDemoData && (
              <Badge variant="info" size="sm" dot>
                Demo Data
              </Badge>
            )}
          </div>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">
            Curriculum overview, enrolled subjects, syllabus progress, and faculty directory for Semester {profile.semester}.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="px-3.5 py-2 rounded-xl bg-[var(--color-card)] border border-[var(--color-border)] text-xs font-medium text-[var(--color-text-secondary)]">
            Academic Year:{' '}
            <span className="font-semibold text-[var(--color-text-primary)]">
              {profile.academicYear}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Top KPI Summary Cards */}
      <motion.div
        variants={itemVariants}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="rounded-2xl bg-[var(--color-card)] border border-[var(--color-border)] p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-[var(--color-text-secondary)]">Current CGPA</p>
            <p className="text-2xl font-bold text-[var(--color-text-primary)] mt-1">
              {academics.cgpa.toFixed(2)}
              <span className="text-sm font-normal text-[var(--color-text-secondary)]"> / 10</span>
            </p>
            <p className="text-xs text-[var(--color-success)] mt-1 font-medium">
              First Class Distinction
            </p>
          </div>
          <div className="h-11 w-11 rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)] flex items-center justify-center">
            <Award className="h-5 w-5" />
          </div>
        </div>

        <div className="rounded-2xl bg-[var(--color-card)] border border-[var(--color-border)] p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-[var(--color-text-secondary)]">Ongoing Subjects</p>
            <p className="text-2xl font-bold text-[var(--color-text-primary)] mt-1">
              {academics.ongoingSubjects}
            </p>
            <p className="text-xs text-[var(--color-text-secondary)] mt-1">
              {academics.completedSubjects} completed so far
            </p>
          </div>
          <div className="h-11 w-11 rounded-xl bg-[var(--color-cyan)]/10 text-[var(--color-cyan)] flex items-center justify-center">
            <BookOpen className="h-5 w-5" />
          </div>
        </div>

        <div className="rounded-2xl bg-[var(--color-card)] border border-[var(--color-border)] p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-[var(--color-text-secondary)]">Credits Earned</p>
            <p className="text-2xl font-bold text-[var(--color-text-primary)] mt-1">
              {academics.totalCredits}
              <span className="text-sm font-normal text-[var(--color-text-secondary)]">
                {' '}
                / {academics.requiredCredits}
              </span>
            </p>
            <p className="text-xs text-[var(--color-text-secondary)] mt-1">
              {creditCompletionPct}% degree progress
            </p>
          </div>
          <div className="h-11 w-11 rounded-xl bg-[var(--color-success)]/10 text-[var(--color-success)] flex items-center justify-center">
            <Layers className="h-5 w-5" />
          </div>
        </div>

        <div className="rounded-2xl bg-[var(--color-card)] border border-[var(--color-border)] p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-[var(--color-text-secondary)]">Class Attendance</p>
            <p className="text-2xl font-bold text-[var(--color-text-primary)] mt-1">
              {attendance.overall}%
            </p>
            <p className="text-xs text-[var(--color-success)] mt-1 font-medium">
              Above 75% requirement
            </p>
          </div>
          <div className="h-11 w-11 rounded-xl bg-[var(--color-warning)]/10 text-[var(--color-warning)] flex items-center justify-center">
            <UserCheck className="h-5 w-5" />
          </div>
        </div>
      </motion.div>

      {/* Course Details Card */}
      <motion.div
        variants={itemVariants}
        className="rounded-2xl bg-[var(--color-card)] border border-[var(--color-border)] p-6"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="h-10 w-10 rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)] flex items-center justify-center">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-heading text-lg font-bold text-[var(--color-text-primary)]">
                  B.Tech in {departmentName}
                </h2>
                <p className="text-xs text-[var(--color-text-secondary)]">
                  {profile.collegeName} • Enrollment No: {profile.enrollmentNo}
                </p>
              </div>
              <Badge variant="primary" size="sm" className="ml-auto sm:ml-2">
                Semester {profile.semester} of 8
              </Badge>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
              <div>
                <p className="text-xs text-[var(--color-text-secondary)]">Batch / Duration</p>
                <p className="text-sm font-semibold text-[var(--color-text-primary)] mt-0.5">
                  {profile.admissionYear} – {profile.expectedGradYear} (4 Years)
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--color-text-secondary)]">Department</p>
                <p className="text-sm font-semibold text-[var(--color-text-primary)] mt-0.5">
                  CSE (Code: CSE-01)
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--color-text-secondary)]">Faculty Advisor</p>
                <p className="text-sm font-semibold text-[var(--color-text-primary)] mt-0.5">
                  Dr. Anjali Verma
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--color-text-secondary)]">Scholarship</p>
                <p className="text-sm font-semibold text-[var(--color-success)] mt-0.5">
                  25% Merit Waiver
                </p>
              </div>
            </div>
          </div>

          <div className="lg:w-72 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[var(--color-text-secondary)]">
                Degree Credit Completion
              </span>
              <span className="font-bold text-[var(--color-primary)]">
                {academics.totalCredits} / {academics.requiredCredits}
              </span>
            </div>
            <ProgressBar value={creditCompletionPct} color="primary" size="md" />
            <p className="text-[11px] text-[var(--color-text-secondary)]">
              20 credits enrolled in Semester {profile.semester} • 40 credits remaining after this term.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Enrolled Subjects Table */}
      <motion.div
        variants={itemVariants}
        className="rounded-2xl bg-[var(--color-card)] border border-[var(--color-border)] p-6 space-y-4"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-lg font-bold text-[var(--color-text-primary)]">
              Enrolled Subjects — Semester {profile.semester}
            </h2>
            <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
              {academics.subjects.length} active courses totaling 20 academic credits
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <SearchBar
              value={subjectSearch}
              onChange={setSubjectSearch}
              placeholder="Search subject, code, faculty..."
              inputSize="sm"
              className="sm:w-64"
              fullWidth={false}
            />
            <div className="flex items-center gap-1.5 bg-[var(--color-surface-secondary)] p-1 rounded-xl border border-[var(--color-border)]">
              {(['all', 'theory', 'practical', 'elective'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setTypeFilter(type)}
                  className={cn(
                    'px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors cursor-pointer',
                    typeFilter === type
                      ? 'bg-[var(--color-primary)] text-[var(--color-primary-foreground)] shadow-sm'
                      : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                  )}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
        </div>

        <Table
          columns={subjectColumns}
          data={filteredSubjects}
          rowKey={(row) => row.id}
          onSort={(key, direction) => setSortConfig({ key, direction })}
          emptyTitle="No matching subjects"
          emptyDescription="Try clearing your search or selecting a different subject type."
        />
      </motion.div>

      {/* Study Progress & Academic Calendar Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Study Progress Bars */}
        <motion.div
          variants={itemVariants}
          className="rounded-2xl bg-[var(--color-card)] border border-[var(--color-border)] p-6 space-y-5"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-heading text-lg font-bold text-[var(--color-text-primary)] flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[var(--color-primary)]" />
                Study & Syllabus Progress
              </h2>
              <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
                Unit-wise lecture coverage and upcoming course milestones
              </p>
            </div>
            <Badge variant="primary" size="sm">
              Avg 80%
            </Badge>
          </div>

          <div className="space-y-4">
            {academics.subjects.map((sub) => {
              const prog = STUDY_PROGRESS[sub.id];
              if (!prog) return null;
              return (
                <div
                  key={sub.id}
                  className="p-3.5 rounded-xl bg-[var(--color-surface-secondary)]/60 border border-[var(--color-border)] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--color-text-primary)] truncate">
                        <span className="text-[var(--color-primary)] font-mono text-xs mr-2">
                          {sub.code}
                        </span>
                        {sub.name}
                      </p>
                      <p className="text-xs text-[var(--color-text-secondary)] truncate mt-0.5">
                        Current: {prog.currentTopic}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-[var(--color-text-primary)] shrink-0">
                      {prog.completedUnits}/{prog.totalUnits} Units
                    </span>
                  </div>
                  <ProgressBar
                    value={prog.progress}
                    size="sm"
                    color={prog.progress >= 85 ? 'success' : prog.progress >= 75 ? 'primary' : 'cyan'}
                  />
                  <div className="flex items-center justify-between text-[11px] text-[var(--color-text-secondary)]">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {prog.nextMilestone}
                    </span>
                    <span className="font-semibold text-[var(--color-text-primary)]">
                      {prog.progress}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Academic Calendar */}
        <motion.div
          variants={itemVariants}
          className="rounded-2xl bg-[var(--color-card)] border border-[var(--color-border)] p-6 space-y-5"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-heading text-lg font-bold text-[var(--color-text-primary)] flex items-center gap-2">
                <Calendar className="h-4 w-4 text-[var(--color-primary)]" />
                Academic Calendar 2026–27
              </h2>
              <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
                Key semester dates, examination windows, and registration milestones
              </p>
            </div>
            <Badge variant="neutral" size="sm">
              Odd Sem
            </Badge>
          </div>

          <div className="relative space-y-3.5 before:absolute before:left-[15px] before:top-3 before:bottom-3 before:w-px before:bg-[var(--color-border)]">
            {ACADEMIC_CALENDAR.map((event) => {
              const badge = calendarStatusBadge[event.status];
              return (
                <div key={event.id} className="relative pl-10">
                  <span
                    className={cn(
                      'absolute left-2 top-3.5 h-3.5 w-3.5 rounded-full border-2 border-[var(--color-card)]',
                      event.status === 'completed'
                        ? 'bg-[var(--color-success)]'
                        : event.status === 'ongoing'
                          ? 'bg-[var(--color-warning)]'
                          : 'bg-[var(--color-primary)]'
                    )}
                  />
                  <div className="p-3.5 rounded-xl bg-[var(--color-surface-secondary)]/60 border border-[var(--color-border)] space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">
                        {event.title}
                      </h3>
                      <Badge variant={badge.variant} size="sm">
                        {badge.label}
                      </Badge>
                    </div>
                    <p className="text-xs font-medium text-[var(--color-primary)]">
                      {formatDate(event.date)}
                      {event.endDate ? ` — ${formatDate(event.endDate)}` : ''}
                    </p>
                    <p className="text-xs text-[var(--color-text-secondary)]">
                      {event.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Subject Teachers List */}
      <motion.div
        variants={itemVariants}
        className="rounded-2xl bg-[var(--color-card)] border border-[var(--color-border)] p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-heading text-lg font-bold text-[var(--color-text-primary)] flex items-center gap-2">
              <Users className="h-4 w-4 text-[var(--color-primary)]" />
              Subject Teachers & Mentors
            </h2>
            <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
              Faculty members teaching your Semester {profile.semester} courses
            </p>
          </div>
          <span className="text-xs text-[var(--color-text-secondary)] flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-[var(--color-success)]" />
            {uniqueTeachers.length} Faculty Assigned
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {uniqueTeachers.map(({ faculty, subjects }) => (
            <div
              key={faculty.id}
              className="rounded-xl bg-[var(--color-surface-secondary)]/50 border border-[var(--color-border)] p-4 flex flex-col justify-between gap-4 hover:border-[var(--color-primary)]/40 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <Avatar name={faculty.name} size="md" />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-[var(--color-text-primary)] truncate">
                      {faculty.name}
                    </h3>
                    <p className="text-xs text-[var(--color-primary)] font-medium truncate">
                      {faculty.designation}
                    </p>
                    <p className="text-[11px] text-[var(--color-text-secondary)] truncate">
                      {faculty.qualification}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {subjects.map((sub) => (
                    <Badge key={sub.id} variant="neutral" size="sm">
                      {sub.code} • {sub.name}
                    </Badge>
                  ))}
                </div>

                <div className="space-y-1 text-xs text-[var(--color-text-secondary)] pt-1">
                  <p className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-secondary)]" />
                    <span className="truncate">{faculty.office}</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-secondary)]" />
                    <span className="truncate">Office Hours: {faculty.officeHours}</span>
                  </p>
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => handleCopyEmail(faculty.email, faculty.name)}
              >
                <Mail className="h-3.5 w-3.5 mr-1.5" />
                {faculty.email}
              </Button>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
