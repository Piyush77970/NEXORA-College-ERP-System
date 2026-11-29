import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  BookOpen,
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Database,
  Filter,
  Info,
  Lock,
  Search,
  Sparkles,
  TrendingUp,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { useStudentStore } from '@/stores/studentStore';
import { cn, formatDate } from '@/lib/utils';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CircularProgress,
  EmptyState,
  Input,
  ProgressBar,
  Select,
  Table,
  type BadgeVariant,
  type Column,
  type SelectOption,
} from '@/components/ui';

type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';
type CalendarDayStatus = AttendanceStatus | 'holiday' | 'none';

interface SubjectAttendanceItem {
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  type: 'theory' | 'practical' | 'elective';
  faculty: string;
  credits: number;
  academicYear: string;
  semester: number;
  totalClasses: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
  percentage: number;
}

interface DetailedAttendanceRecord {
  id: string;
  date: string;
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  timeSlot: string;
  faculty: string;
  room: string;
  status: AttendanceStatus;
  remarks?: string;
  academicYear: string;
  semester: number;
}

const ACADEMIC_YEAR_OPTIONS: SelectOption[] = [
  { value: '2025-26', label: 'AY 2025–26 (Current)' },
  { value: '2024-25', label: 'AY 2024–25' },
];

const SEMESTER_OPTIONS_BY_YEAR: Record<string, SelectOption[]> = {
  '2025-26': [
    { value: '5', label: 'Semester 5 (Ongoing)' },
    { value: '4', label: 'Semester 4' },
  ],
  '2024-25': [
    { value: '4', label: 'Semester 4' },
    { value: '3', label: 'Semester 3' },
  ],
};

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const DEMO_SUBJECTS_8: SubjectAttendanceItem[] = [
  {
    subjectId: 'sub-cs501',
    subjectCode: 'CS501',
    subjectName: 'Design & Analysis of Algorithms',
    type: 'theory',
    faculty: 'Dr. Anjali Verma',
    credits: 4,
    academicYear: '2025-26',
    semester: 5,
    totalClasses: 32,
    present: 29,
    absent: 2,
    late: 1,
    excused: 0,
    percentage: 91,
  },
  {
    subjectId: 'sub-cs502',
    subjectCode: 'CS502',
    subjectName: 'Database Management Systems',
    type: 'theory',
    faculty: 'Prof. Vikram Rao',
    credits: 4,
    academicYear: '2025-26',
    semester: 5,
    totalClasses: 30,
    present: 26,
    absent: 3,
    late: 1,
    excused: 0,
    percentage: 87,
  },
  {
    subjectId: 'sub-cs503',
    subjectCode: 'CS503',
    subjectName: 'Operating Systems',
    type: 'theory',
    faculty: 'Dr. Siddharth Menon',
    credits: 4,
    academicYear: '2025-26',
    semester: 5,
    totalClasses: 29,
    present: 25,
    absent: 3,
    late: 0,
    excused: 1,
    percentage: 86,
  },
  {
    subjectId: 'sub-cs504',
    subjectCode: 'CS504',
    subjectName: 'Computer Networks',
    type: 'theory',
    faculty: 'Dr. Meera Nair',
    credits: 3,
    academicYear: '2025-26',
    semester: 5,
    totalClasses: 28,
    present: 20,
    absent: 7,
    late: 1,
    excused: 0,
    percentage: 71,
  },
  {
    subjectId: 'sub-cs505',
    subjectCode: 'CS505',
    subjectName: 'Machine Learning Foundations',
    type: 'elective',
    faculty: 'Dr. Rohan Kulkarni',
    credits: 3,
    academicYear: '2025-26',
    semester: 5,
    totalClasses: 24,
    present: 21,
    absent: 2,
    late: 1,
    excused: 0,
    percentage: 88,
  },
  {
    subjectId: 'sub-cs506l',
    subjectCode: 'CS506L',
    subjectName: 'DBMS & OS Integrated Lab',
    type: 'practical',
    faculty: 'Prof. Vikram Rao',
    credits: 2,
    academicYear: '2025-26',
    semester: 5,
    totalClasses: 22,
    present: 20,
    absent: 2,
    late: 0,
    excused: 0,
    percentage: 91,
  },
  {
    subjectId: 'sub-cs507',
    subjectCode: 'CS507',
    subjectName: 'Software Engineering & Agile',
    type: 'theory',
    faculty: 'Prof. Kavita Iyer',
    credits: 3,
    academicYear: '2025-26',
    semester: 5,
    totalClasses: 25,
    present: 20,
    absent: 4,
    late: 1,
    excused: 0,
    percentage: 80,
  },
  {
    subjectId: 'sub-cs508l',
    subjectCode: 'CS508L',
    subjectName: 'Algorithms & ML Computing Lab',
    type: 'practical',
    faculty: 'Dr. Anjali Verma',
    credits: 2,
    academicYear: '2025-26',
    semester: 5,
    totalClasses: 20,
    present: 19,
    absent: 1,
    late: 0,
    excused: 0,
    percentage: 95,
  },
  // Previous semesters for realistic filter switching
  {
    subjectId: 'sub-cs401',
    subjectCode: 'CS401',
    subjectName: 'Theory of Computation',
    type: 'theory',
    faculty: 'Dr. Arvind Joshi',
    credits: 4,
    academicYear: '2025-26',
    semester: 4,
    totalClasses: 38,
    present: 35,
    absent: 3,
    late: 0,
    excused: 0,
    percentage: 92,
  },
  {
    subjectId: 'sub-cs402',
    subjectCode: 'CS402',
    subjectName: 'Computer Architecture',
    type: 'theory',
    faculty: 'Prof. Neha Gupta',
    credits: 4,
    academicYear: '2025-26',
    semester: 4,
    totalClasses: 36,
    present: 31,
    absent: 4,
    late: 1,
    excused: 0,
    percentage: 86,
  },
  {
    subjectId: 'sub-cs301',
    subjectCode: 'CS301',
    subjectName: 'Data Structures & OOP',
    type: 'theory',
    faculty: 'Dr. Anjali Verma',
    credits: 4,
    academicYear: '2024-25',
    semester: 3,
    totalClasses: 40,
    present: 37,
    absent: 3,
    late: 0,
    excused: 0,
    percentage: 93,
  },
];

const DEMO_HISTORY_RECORDS: DetailedAttendanceRecord[] = [
  {
    id: 'att-rec-1',
    date: '2026-11-26',
    subjectId: 'sub-cs501',
    subjectCode: 'CS501',
    subjectName: 'Design & Analysis of Algorithms',
    timeSlot: '09:00 AM – 10:00 AM',
    faculty: 'Dr. Anjali Verma',
    room: 'LH-301',
    status: 'present',
    academicYear: '2025-26',
    semester: 5,
  },
  {
    id: 'att-rec-2',
    date: '2026-11-26',
    subjectId: 'sub-cs502',
    subjectCode: 'CS502',
    subjectName: 'Database Management Systems',
    timeSlot: '10:15 AM – 11:15 AM',
    faculty: 'Prof. Vikram Rao',
    room: 'LH-302',
    status: 'present',
    academicYear: '2025-26',
    semester: 5,
  },
  {
    id: 'att-rec-3',
    date: '2026-11-25',
    subjectId: 'sub-cs508l',
    subjectCode: 'CS508L',
    subjectName: 'Algorithms & ML Computing Lab',
    timeSlot: '02:00 PM – 04:00 PM',
    faculty: 'Dr. Anjali Verma',
    room: 'CSE-Lab-1',
    status: 'present',
    academicYear: '2025-26',
    semester: 5,
  },
  {
    id: 'att-rec-4',
    date: '2026-11-25',
    subjectId: 'sub-cs505',
    subjectCode: 'CS505',
    subjectName: 'Machine Learning Foundations',
    timeSlot: '11:30 AM – 12:30 PM',
    faculty: 'Dr. Rohan Kulkarni',
    room: 'LH-205',
    status: 'late',
    remarks: 'Joined 8 mins after lecture start',
    academicYear: '2025-26',
    semester: 5,
  },
  {
    id: 'att-rec-5',
    date: '2026-11-24',
    subjectId: 'sub-cs504',
    subjectCode: 'CS504',
    subjectName: 'Computer Networks',
    timeSlot: '09:00 AM – 10:00 AM',
    faculty: 'Dr. Meera Nair',
    room: 'LH-204',
    status: 'absent',
    academicYear: '2025-26',
    semester: 5,
  },
  {
    id: 'att-rec-6',
    date: '2026-11-24',
    subjectId: 'sub-cs507',
    subjectCode: 'CS507',
    subjectName: 'Software Engineering & Agile',
    timeSlot: '11:30 AM – 12:30 PM',
    faculty: 'Prof. Kavita Iyer',
    room: 'LH-304',
    status: 'present',
    academicYear: '2025-26',
    semester: 5,
  },
  {
    id: 'att-rec-7',
    date: '2026-11-23',
    subjectId: 'sub-cs503',
    subjectCode: 'CS503',
    subjectName: 'Operating Systems',
    timeSlot: '10:15 AM – 11:15 AM',
    faculty: 'Dr. Siddharth Menon',
    room: 'LH-301',
    status: 'excused',
    remarks: 'Approved Hackathon Duty Leave',
    academicYear: '2025-26',
    semester: 5,
  },
  {
    id: 'att-rec-8',
    date: '2026-11-21',
    subjectId: 'sub-cs506l',
    subjectCode: 'CS506L',
    subjectName: 'DBMS & OS Integrated Lab',
    timeSlot: '02:00 PM – 04:00 PM',
    faculty: 'Prof. Vikram Rao',
    room: 'CSE-Lab-2',
    status: 'present',
    academicYear: '2025-26',
    semester: 5,
  },
  {
    id: 'att-rec-9',
    date: '2026-11-19',
    subjectId: 'sub-cs504',
    subjectCode: 'CS504',
    subjectName: 'Computer Networks',
    timeSlot: '09:00 AM – 10:00 AM',
    faculty: 'Dr. Meera Nair',
    room: 'LH-204',
    status: 'absent',
    academicYear: '2025-26',
    semester: 5,
  },
  {
    id: 'att-rec-10',
    date: '2026-11-18',
    subjectId: 'sub-cs501',
    subjectCode: 'CS501',
    subjectName: 'Design & Analysis of Algorithms',
    timeSlot: '09:00 AM – 10:00 AM',
    faculty: 'Dr. Anjali Verma',
    room: 'LH-301',
    status: 'present',
    academicYear: '2025-26',
    semester: 5,
  },
  {
    id: 'att-rec-11',
    date: '2026-11-14',
    subjectId: 'sub-cs507',
    subjectCode: 'CS507',
    subjectName: 'Software Engineering & Agile',
    timeSlot: '11:30 AM – 12:30 PM',
    faculty: 'Prof. Kavita Iyer',
    room: 'LH-304',
    status: 'late',
    remarks: 'Arrived 5 mins late',
    academicYear: '2025-26',
    semester: 5,
  },
  {
    id: 'att-rec-12',
    date: '2026-11-11',
    subjectId: 'sub-cs502',
    subjectCode: 'CS502',
    subjectName: 'Database Management Systems',
    timeSlot: '10:15 AM – 11:15 AM',
    faculty: 'Prof. Vikram Rao',
    room: 'LH-302',
    status: 'present',
    academicYear: '2025-26',
    semester: 5,
  },
];

const STATUS_BADGE_MAP: Record<AttendanceStatus, { label: string; variant: BadgeVariant }> = {
  present: { label: 'Present', variant: 'success' },
  absent: { label: 'Absent', variant: 'error' },
  late: { label: 'Late', variant: 'warning' },
  excused: { label: 'Excused', variant: 'info' },
};

function getPercentageColor(pct: number): 'success' | 'warning' | 'error' {
  if (pct >= 85) return 'success';
  if (pct >= 75) return 'warning';
  return 'error';
}

function getStandingLabel(pct: number): { label: string; variant: BadgeVariant } {
  if (pct >= 85) return { label: 'Good Standing', variant: 'success' };
  if (pct >= 75) return { label: 'Borderline', variant: 'warning' };
  return { label: 'Shortfall (<75%)', variant: 'error' };
}

function getClassesHint(present: number, total: number): string {
  if (total === 0) return 'No classes yet';
  const pct = (present / total) * 100;
  if (pct >= 75) {
    // Max classes can miss while staying >= 75%: (present / (total + x)) >= 0.75 => x <= (present/0.75) - total
    const buffer = Math.floor(present / 0.75 - total);
    return buffer > 0 ? `Can miss ${buffer} class${buffer === 1 ? '' : 'es'}` : 'On 75% boundary';
  }
  // Classes needed consecutively to reach 75%: (present + x) / (total + x) >= 0.75 => x >= 3*total - 4*present
  const needed = Math.ceil(3 * total - 4 * present);
  return `Attend next ${Math.max(1, needed)} class${needed === 1 ? '' : 'es'} for 75%`;
}

function buildCalendarDayStatus(
  year: number,
  month: number,
  day: number,
  records: DetailedAttendanceRecord[],
): CalendarDayStatus {
  const dateObj = new Date(year, month, day);
  const dow = dateObj.getDay();
  const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  if (dow === 0) return 'holiday';

  const dayRecords = records.filter((r) => r.date === iso);
  if (dayRecords.length > 0) {
    if (dayRecords.some((r) => r.status === 'absent')) return 'absent';
    if (dayRecords.some((r) => r.status === 'late')) return 'late';
    if (dayRecords.some((r) => r.status === 'excused')) return 'excused';
    return 'present';
  }

  // Deterministic demo pattern for past working days in Oct/Nov 2026
  const today = new Date(2026, 10, 27);
  if (dateObj > today) return 'none';
  if (year === 2026 && (month === 9 || month === 10)) {
    const seed = (day * 7 + month * 3) % 13;
    if (seed === 0) return 'absent';
    if (seed === 4) return 'late';
    if (seed === 9) return 'excused';
    return 'present';
  }

  return 'none';
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

export function Attendance() {
  const { profile, departmentName, isDemoData } = useStudentStore();

  const [academicYear, setAcademicYear] = useState<string>('2025-26');
  const [semester, setSemester] = useState<string>('5');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [historySearch, setHistorySearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Calendar state (default November 2026 matching current date)
  const [calYear, setCalYear] = useState<number>(2026);
  const [calMonth, setCalMonth] = useState<number>(10); // 0-indexed: 10 = November
  const [selectedDate, setSelectedDate] = useState<string>('2026-11-26');

  const semesterOptions = useMemo(
    () => SEMESTER_OPTIONS_BY_YEAR[academicYear] ?? SEMESTER_OPTIONS_BY_YEAR['2025-26'],
    [academicYear],
  );

  const handleYearChange = (val: string | string[]) => {
    const nextYear = Array.isArray(val) ? val[0] : val;
    setAcademicYear(nextYear);
    const nextSemOpts = SEMESTER_OPTIONS_BY_YEAR[nextYear];
    if (nextSemOpts && nextSemOpts.length > 0) {
      setSemester(nextSemOpts[0].value);
    }
    setSubjectFilter('all');
  };

  const filteredSubjects = useMemo(() => {
    const semNum = Number(semester);
    return DEMO_SUBJECTS_8.filter(
      (s) => s.academicYear === academicYear && s.semester === semNum,
    );
  }, [academicYear, semester]);

  const subjectOptions: SelectOption[] = useMemo(
    () => [
      { value: 'all', label: `All Subjects (${filteredSubjects.length})` },
      ...filteredSubjects.map((s) => ({
        value: s.subjectId,
        label: `${s.subjectCode} — ${s.subjectName}`,
      })),
    ],
    [filteredSubjects],
  );

  const displayedSubjects = useMemo(() => {
    if (subjectFilter === 'all') return filteredSubjects;
    return filteredSubjects.filter((s) => s.subjectId === subjectFilter);
  }, [filteredSubjects, subjectFilter]);

  const overallStats = useMemo(() => {
    const list = displayedSubjects;
    const total = list.reduce((acc, s) => acc + s.totalClasses, 0);
    const present = list.reduce((acc, s) => acc + s.present, 0);
    const absent = list.reduce((acc, s) => acc + s.absent, 0);
    const late = list.reduce((acc, s) => acc + s.late, 0);
    const excused = list.reduce((acc, s) => acc + s.excused, 0);
    const percentage = total > 0 ? Math.round((present / total) * 100) : 0;
    const belowThreshold = list.filter((s) => s.percentage < 75).length;
    return { total, present, absent, late, excused, percentage, belowThreshold };
  }, [displayedSubjects]);

  const filteredHistory = useMemo(() => {
    const semNum = Number(semester);
    return DEMO_HISTORY_RECORDS.filter((rec) => {
      if (rec.academicYear !== academicYear || rec.semester !== semNum) return false;
      if (subjectFilter !== 'all' && rec.subjectId !== subjectFilter) return false;
      if (statusFilter !== 'all' && rec.status !== statusFilter) return false;
      if (historySearch.trim()) {
        const q = historySearch.toLowerCase();
        return (
          rec.subjectName.toLowerCase().includes(q) ||
          rec.subjectCode.toLowerCase().includes(q) ||
          rec.faculty.toLowerCase().includes(q) ||
          rec.date.includes(q)
        );
      }
      return true;
    });
  }, [academicYear, semester, subjectFilter, statusFilter, historySearch]);

  // Calendar grid computation
  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(calYear, calMonth, 1).getDay();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const cells: Array<{
      day: number | null;
      iso: string | null;
      status: CalendarDayStatus;
    }> = [];

    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push({ day: null, iso: null, status: 'none' });
    }

    const scopedRecords = DEMO_HISTORY_RECORDS.filter((r) =>
      subjectFilter === 'all' ? true : r.subjectId === subjectFilter,
    );

    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const status = buildCalendarDayStatus(calYear, calMonth, d, scopedRecords);
      cells.push({ day: d, iso, status });
    }

    return cells;
  }, [calYear, calMonth, subjectFilter]);

  const selectedDayRecords = useMemo(
    () =>
      DEMO_HISTORY_RECORDS.filter(
        (r) => r.date === selectedDate && (subjectFilter === 'all' || r.subjectId === subjectFilter),
      ),
    [selectedDate, subjectFilter],
  );

  const goPrevMonth = () => {
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear((y) => y - 1);
    } else {
      setCalMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear((y) => y + 1);
    } else {
      setCalMonth((m) => m + 1);
    }
  };

  const columns: Column<SubjectAttendanceItem>[] = [
    {
      key: 'subjectName',
      header: 'Subject',
      sortable: true,
      render: (row) => (
        <div className="min-w-[180px]">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[var(--color-text-primary)]">{row.subjectName}</span>
          </div>
          <div className="flex items-center gap-2 mt-0.5 text-xs text-[var(--color-text-secondary)]">
            <span className="font-mono font-medium text-[var(--color-primary)]">{row.subjectCode}</span>
            <span>•</span>
            <span className="capitalize">{row.type}</span>
            <span>•</span>
            <span>{row.credits} Credits</span>
          </div>
        </div>
      ),
    },
    {
      key: 'faculty',
      header: 'Faculty',
      render: (row) => (
        <span className="text-sm text-[var(--color-text-secondary)] whitespace-nowrap">
          {row.faculty}
        </span>
      ),
    },
    {
      key: 'classes',
      header: 'Attended / Total',
      render: (row) => (
        <div className="text-sm whitespace-nowrap">
          <span className="font-semibold text-[var(--color-text-primary)]">{row.present}</span>
          <span className="text-[var(--color-text-secondary)]"> / {row.totalClasses}</span>
          <p className="text-[11px] text-[var(--color-text-secondary)] mt-0.5">
            {row.absent} absent{row.late > 0 ? `, ${row.late} late` : ''}
          </p>
        </div>
      ),
    },
    {
      key: 'percentage',
      header: 'Attendance %',
      sortable: true,
      render: (row) => {
        const color = getPercentageColor(row.percentage);
        return (
          <div className="w-36">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-bold text-[var(--color-text-primary)]">{row.percentage}%</span>
              <span className="text-[11px] text-[var(--color-text-secondary)]">Min 75%</span>
            </div>
            <ProgressBar value={row.percentage} color={color} size="sm" />
          </div>
        );
      },
    },
    {
      key: 'status',
      header: 'Standing & Action',
      render: (row) => {
        const standing = getStandingLabel(row.percentage);
        return (
          <div className="whitespace-nowrap">
            <Badge variant={standing.variant} size="sm" dot>
              {standing.label}
            </Badge>
            <p className="text-[11px] text-[var(--color-text-secondary)] mt-1">
              {getClassesHint(row.present, row.totalClasses)}
            </p>
          </div>
        );
      },
    },
  ];

  const overallColor = getPercentageColor(overallStats.percentage);

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6 pb-8"
    >
      {/* Header Banner */}
      <motion.div
        variants={itemVariants}
        className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
      >
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold font-display text-[var(--color-text-primary)]">
              Attendance Tracker
            </h1>
            {isDemoData && (
              <Badge variant="info" size="sm" dot>
                <Database className="h-3 w-3" />
                Demo Data
              </Badge>
            )}
            <Badge variant="neutral" size="sm">
              <Lock className="h-3 w-3" />
              Read-Only
            </Badge>
          </div>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">
            {profile.fullName} ({profile.enrollmentNo}) • {departmentName} • Minimum 75% required per subject
          </p>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full lg:w-auto lg:min-w-[560px]">
          <Select
            options={ACADEMIC_YEAR_OPTIONS}
            value={academicYear}
            onChange={handleYearChange}
            placeholder="Academic Year"
          />
          <Select
            options={semesterOptions}
            value={semester}
            onChange={(val) => {
              setSemester(Array.isArray(val) ? val[0] : val);
              setSubjectFilter('all');
            }}
            placeholder="Semester"
          />
          <Select
            options={subjectOptions}
            value={subjectFilter}
            onChange={(val) => setSubjectFilter(Array.isArray(val) ? val[0] : val)}
            placeholder="All Subjects"
            searchable
          />
        </div>
      </motion.div>

      {/* Read-Only Student Notice */}
      <motion.div variants={itemVariants}>
        <div className="flex items-start gap-3 p-4 rounded-2xl border border-[var(--color-primary)]/25 bg-[var(--color-primary)]/5">
          <div className="p-2 rounded-xl bg-[var(--color-primary)]/15 text-[var(--color-primary)] shrink-0">
            <Info className="h-4 w-4" />
          </div>
          <div className="flex-1 text-sm">
            <p className="font-semibold text-[var(--color-text-primary)]">
              Student Read-Only Attendance Ledger
            </p>
            <p className="text-[var(--color-text-secondary)] mt-0.5">
              Attendance is marked directly by course faculty after each session and locked after 48 hours.
              If you notice any discrepancy, please contact your subject faculty or submit a duty/medical leave request from the Dashboard.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Top Overview Grid: Circular Progress + Quick Metrics */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Overall Circular Progress Card */}
        <Card variant="elevated" hoverGlow className="lg:col-span-5">
          <CardHeader
            title="Overall Attendance"
            subtitle={`Semester ${semester} • AY ${academicYear}`}
            action={
              <Badge variant={getStandingLabel(overallStats.percentage).variant} size="sm" dot>
                {getStandingLabel(overallStats.percentage).label}
              </Badge>
            }
          />
          <CardContent className="flex flex-col sm:flex-row items-center gap-6">
            <div className="shrink-0">
              <CircularProgress
                value={overallStats.percentage}
                size={136}
                strokeWidth={11}
                color={overallColor}
                label="Aggregate"
              />
            </div>
            <div className="flex-1 w-full space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)]">
                  <div className="flex items-center gap-1.5 text-xs text-[var(--color-text-secondary)]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[var(--color-success)]" />
                    Present
                  </div>
                  <p className="text-xl font-bold text-[var(--color-text-primary)] mt-1">
                    {overallStats.present}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)]">
                  <div className="flex items-center gap-1.5 text-xs text-[var(--color-text-secondary)]">
                    <XCircle className="h-3.5 w-3.5 text-[var(--color-error)]" />
                    Absent
                  </div>
                  <p className="text-xl font-bold text-[var(--color-text-primary)] mt-1">
                    {overallStats.absent}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs px-1">
                <span className="text-[var(--color-text-secondary)]">
                  Total Classes: <strong className="text-[var(--color-text-primary)]">{overallStats.total}</strong>
                </span>
                <span className="text-[var(--color-text-secondary)]">
                  Late / Excused:{' '}
                  <strong className="text-[var(--color-text-primary)]">
                    {overallStats.late + overallStats.excused}
                  </strong>
                </span>
              </div>
              <div className="pt-1">
                <p className="text-xs text-[var(--color-text-secondary)] flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-[var(--color-primary)] shrink-0" />
                  {getClassesHint(overallStats.present, overallStats.total)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Summary KPI Cards */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Card hoverGlow>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
                  Subjects Enrolled
                </p>
                <p className="text-3xl font-bold font-display text-[var(--color-text-primary)] mt-2">
                  {displayedSubjects.length}
                </p>
                <p className="text-xs text-[var(--color-text-secondary)] mt-1">
                  Theory, Electives & Practical Labs
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
                <BookOpen className="h-5 w-5" />
              </div>
            </div>
          </Card>

          <Card hoverGlow>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
                  Exam Eligibility
                </p>
                <p className="text-3xl font-bold font-display text-[var(--color-text-primary)] mt-2">
                  {displayedSubjects.length - overallStats.belowThreshold}/{displayedSubjects.length}
                </p>
                <p className="text-xs text-[var(--color-text-secondary)] mt-1">
                  Subjects meeting ≥ 75% criterion
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[var(--color-success)]/10 text-[var(--color-success)]">
                <UserCheck className="h-5 w-5" />
              </div>
            </div>
          </Card>

          <Card hoverGlow>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
                  Shortfall Alerts
                </p>
                <p className="text-3xl font-bold font-display text-[var(--color-text-primary)] mt-2">
                  {overallStats.belowThreshold}
                </p>
                <p className="text-xs text-[var(--color-text-secondary)] mt-1">
                  {overallStats.belowThreshold > 0
                    ? 'Action needed in CS504 (71%)'
                    : 'All subjects above 75% threshold'}
                </p>
              </div>
              <div
                className={cn(
                  'p-3 rounded-xl',
                  overallStats.belowThreshold > 0
                    ? 'bg-[var(--color-error)]/10 text-[var(--color-error)]'
                    : 'bg-[var(--color-success)]/10 text-[var(--color-success)]',
                )}
              >
                <AlertTriangle className="h-5 w-5" />
              </div>
            </div>
          </Card>

          <Card hoverGlow>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
                  Best Subject Streak
                </p>
                <p className="text-3xl font-bold font-display text-[var(--color-text-primary)] mt-2">
                  95%
                </p>
                <p className="text-xs text-[var(--color-text-secondary)] mt-1">
                  CS508L • Algorithms & ML Lab
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[var(--color-cyan)]/10 text-[var(--color-cyan)]">
                <TrendingUp className="h-5 w-5" />
              </div>
            </div>
          </Card>
        </div>
      </motion.div>

      {/* Subject-Wise Attendance Table (8 Subjects) */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader
            title="Subject-Wise Attendance Breakdown"
            subtitle={`Showing ${displayedSubjects.length} subject${displayedSubjects.length === 1 ? '' : 's'} for Semester ${semester} (${academicYear})`}
            action={
              subjectFilter !== 'all' ? (
                <Button variant="ghost" size="sm" onClick={() => setSubjectFilter('all')}>
                  Show All Subjects
                </Button>
              ) : null
            }
          />
          <Table
            columns={columns}
            data={displayedSubjects}
            rowKey={(row) => row.subjectId}
            emptyTitle="No subjects found"
            emptyDescription="Try switching the Academic Year or Semester filter."
          />
        </Card>
      </motion.div>

      {/* Monthly Calendar View + Day Details + Color Legend */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <Card className="xl:col-span-7">
          <CardHeader
            title="Monthly Attendance Calendar"
            subtitle="Click any date to inspect session-wise attendance details"
            action={
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={goPrevMonth} aria-label="Previous month">
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <div className="px-3 py-1.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-sm font-semibold text-[var(--color-text-primary)] min-w-[148px] text-center">
                  {MONTH_NAMES[calMonth]} {calYear}
                </div>
                <Button variant="outline" size="sm" onClick={goNextMonth} aria-label="Next month">
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            }
          />

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-2 mb-2">
            {WEEKDAY_LABELS.map((day) => (
              <div
                key={day}
                className="text-center text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)] py-1"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-2">
            {calendarCells.map((cell, idx) => {
              if (!cell.day || !cell.iso) {
                return <div key={`empty-${idx}`} className="h-11 sm:h-12 rounded-xl" />;
              }

              const isSelected = selectedDate === cell.iso;
              const statusClasses: Record<CalendarDayStatus, string> = {
                present:
                  'bg-[var(--color-success)]/12 text-[var(--color-success)] border-[var(--color-success)]/30 hover:bg-[var(--color-success)]/20',
                absent:
                  'bg-[var(--color-error)]/12 text-[var(--color-error)] border-[var(--color-error)]/30 hover:bg-[var(--color-error)]/20',
                late:
                  'bg-[var(--color-warning)]/12 text-[var(--color-warning)] border-[var(--color-warning)]/30 hover:bg-[var(--color-warning)]/20',
                excused:
                  'bg-[var(--color-cyan)]/12 text-[var(--color-cyan)] border-[var(--color-cyan)]/30 hover:bg-[var(--color-cyan)]/20',
                holiday:
                  'bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]/60 border-[var(--color-border)]',
                none: 'bg-transparent text-[var(--color-text-secondary)] border-[var(--color-border)] hover:bg-[var(--color-hover)]',
              };

              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => setSelectedDate(cell.iso!)}
                  className={cn(
                    'h-11 sm:h-12 rounded-xl border text-sm font-semibold flex flex-col items-center justify-center transition-all duration-150',
                    statusClasses[cell.status],
                    isSelected && 'ring-2 ring-[var(--color-primary)] ring-offset-2 ring-offset-[var(--color-card)]',
                  )}
                >
                  <span>{cell.day}</span>
                </button>
              );
            })}
          </div>

          {/* Color Legend */}
          <div className="mt-5 pt-4 border-t border-[var(--color-border)] flex flex-wrap items-center gap-4 text-xs text-[var(--color-text-secondary)]">
            <span className="font-semibold text-[var(--color-text-primary)]">Color Legend:</span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-[var(--color-success)]" />
              Present
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-[var(--color-error)]" />
              Absent
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-[var(--color-warning)]" />
              Late
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-[var(--color-cyan)]" />
              Excused / Duty Leave
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-[var(--color-text-secondary)]/40" />
              Sunday / Holiday
            </span>
          </div>
        </Card>

        {/* Selected Day Breakdown */}
        <Card className="xl:col-span-5">
          <CardHeader
            title={`Sessions on ${formatDate(selectedDate)}`}
            subtitle="Detailed class-by-class log for the selected date"
            action={<CalendarIcon className="h-5 w-5 text-[var(--color-primary)]" />}
          />
          {selectedDayRecords.length === 0 ? (
            <EmptyState
              icon={<CalendarIcon className="h-6 w-6" />}
              title="No logged sessions for this date"
              description="Either it was a holiday/weekend, or no detailed session logs were recorded for the selected filters."
            />
          ) : (
            <div className="space-y-3">
              {selectedDayRecords.map((rec) => {
                const badge = STATUS_BADGE_MAP[rec.status];
                return (
                  <div
                    key={rec.id}
                    className="p-3.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)]/60 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-[var(--color-primary)]">
                          {rec.subjectCode}
                        </span>
                        <span className="text-sm font-semibold text-[var(--color-text-primary)] truncate">
                          {rec.subjectName}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-text-secondary)] mt-1">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {rec.timeSlot}
                        </span>
                        <span>•</span>
                        <span>{rec.faculty}</span>
                        <span>•</span>
                        <span>{rec.room}</span>
                      </div>
                      {rec.remarks && (
                        <p className="text-xs text-[var(--color-text-secondary)] italic mt-1">
                          Note: {rec.remarks}
                        </p>
                      )}
                    </div>
                    <Badge variant={badge.variant} size="sm" dot className="shrink-0">
                      {badge.label}
                    </Badge>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </motion.div>

      {/* Attendance History Log */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader
            title="Recent Attendance History"
            subtitle="Chronological session log across your enrolled courses"
            action={
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <div className="w-full sm:w-56">
                  <Input
                    value={historySearch}
                    onChange={(e) => setHistorySearch(e.target.value)}
                    placeholder="Search subject, faculty..."
                    leftIcon={<Search className="h-4 w-4" />}
                  />
                </div>
                <div className="w-full sm:w-40">
                  <Select
                    options={[
                      { value: 'all', label: 'All Statuses' },
                      { value: 'present', label: 'Present' },
                      { value: 'absent', label: 'Absent' },
                      { value: 'late', label: 'Late' },
                      { value: 'excused', label: 'Excused' },
                    ]}
                    value={statusFilter}
                    onChange={(val) => setStatusFilter(Array.isArray(val) ? val[0] : val)}
                    placeholder="Status"
                  />
                </div>
              </div>
            }
          />

          {filteredHistory.length === 0 ? (
            <EmptyState
              icon={<Filter className="h-6 w-6" />}
              title="No attendance records match"
              description="Try clearing your search query or switching the status/subject filter."
              action={{
                label: 'Reset Filters',
                onClick: () => {
                  setHistorySearch('');
                  setStatusFilter('all');
                  setSubjectFilter('all');
                },
              }}
            />
          ) : (
            <div className="divide-y divide-[var(--color-border)]">
              {filteredHistory.map((rec) => {
                const badge = STATUS_BADGE_MAP[rec.status];
                return (
                  <div
                    key={rec.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="px-2.5 py-1.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-center shrink-0 min-w-[76px]">
                        <p className="text-xs font-bold text-[var(--color-text-primary)]">
                          {formatDate(rec.date)}
                        </p>
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
                            {rec.subjectCode}
                          </span>
                          <span className="font-semibold text-sm text-[var(--color-text-primary)] truncate">
                            {rec.subjectName}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--color-text-secondary)] mt-1">
                          {rec.timeSlot} • {rec.faculty} • Room {rec.room}
                          {rec.remarks ? ` • ${rec.remarks}` : ''}
                        </p>
                      </div>
                    </div>
                    <Badge variant={badge.variant} size="sm" dot className="self-start sm:self-center shrink-0">
                      {badge.label}
                    </Badge>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </motion.div>
    </motion.div>
  );
}

export default Attendance;
