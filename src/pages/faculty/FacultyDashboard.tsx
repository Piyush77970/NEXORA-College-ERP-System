import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Clock,
  FileText,
  FolderOpen,
  GraduationCap,
  MapPin,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { Avatar } from '@/components/ui/Avatar';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { cn, formatDate, getGreeting } from '@/lib/utils';
import { useAuthStore } from '@/stores/authStore';
import { useFacultyStore } from '@/stores/facultyStore';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.07 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] as const },
  },
};

const scheduleStatusMap: Record<
  'completed' | 'ongoing' | 'upcoming',
  { label: string; variant: BadgeVariant }
> = {
  completed: { label: 'Completed', variant: 'success' },
  ongoing: { label: 'In Progress', variant: 'primary' },
  upcoming: { label: 'Upcoming', variant: 'info' },
};

const examTypeVariant: Record<string, BadgeVariant> = {
  internal: 'primary',
  practical: 'info',
  semester: 'warning',
  viva: 'neutral',
};

const activityIconMap = {
  attendance: CalendarCheck,
  assignment: FileText,
  marks: Award,
  resource: FolderOpen,
};

export function FacultyDashboard() {
  const { user } = useAuthStore();
  const {
    profile,
    classes,
    schedule,
    students,
    assignments,
    submissions,
    exams,
    activities,
  } = useFacultyStore();

  const displayName = user?.displayName || profile.fullName || 'Dr. Anjali Verma';
  const greeting = getGreeting();

  const pendingSubmissions = submissions.filter(
    (s) => s.status === 'submitted' || s.status === 'late'
  );

  const avgAttendance = classes.length
    ? Math.round(
        classes.reduce((acc, c) => acc + c.avgAttendance, 0) / classes.length
      )
    : 0;

  const attendanceChartData = classes.map((c) => ({
    code: c.subjectCode,
    name: c.subjectName,
    attendance: c.avgAttendance,
  }));

  const kpiCards = [
    {
      label: 'Assigned Classes',
      value: classes.length,
      sub: '4 active subjects this sem',
      icon: BookOpen,
      accent: 'text-[var(--color-primary)] bg-[var(--color-primary)]/12',
    },
    {
      label: 'Total Students',
      value: students.length,
      sub: 'Across Sem 3, 5 & 7 CSE',
      icon: Users,
      accent: 'text-[var(--color-cyan)] bg-[var(--color-cyan)]/12',
    },
    {
      label: 'Pending Grading',
      value: pendingSubmissions.length,
      sub: `${submissions.filter((s) => s.status === 'graded').length} already graded`,
      icon: FileText,
      accent: 'text-[var(--color-warning)] bg-[var(--color-warning)]/12',
    },
    {
      label: 'Avg. Attendance',
      value: `${avgAttendance}%`,
      sub: 'Above 75% threshold',
      icon: TrendingUp,
      accent: 'text-[var(--color-success)] bg-[var(--color-success)]/12',
    },
  ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6 pb-8"
    >
      {/* Hero Greeting Banner */}
      <motion.div
        variants={itemVariants}
        className="relative overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-6 sm:p-7"
      >
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[var(--color-primary)]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 right-32 h-44 w-44 rounded-full bg-[var(--color-cyan)]/10 blur-3xl" />

        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <Avatar name={displayName} size="xl" online />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="primary" size="sm">
                  <Sparkles className="h-3 w-3" />
                  Faculty Portal
                </Badge>
                <Badge variant="neutral" size="sm">
                  {profile.employeeId}
                </Badge>
              </div>
              <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[var(--color-text-primary)] sm:text-3xl">
                {greeting}, {displayName}
              </h1>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                {profile.designation} • Department of Computer Science &amp; Engineering •{' '}
                {profile.specialization}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link to="/faculty/attendance">
              <Button
                variant="primary"
                size="md"
                leftIcon={<CalendarCheck className="h-4 w-4" />}
              >
                Mark Attendance
              </Button>
            </Link>
            <Link to="/faculty/assignments">
              <Button
                variant="secondary"
                size="md"
                leftIcon={<FileText className="h-4 w-4" />}
              >
                Grade Submissions
              </Button>
            </Link>
            <Link to="/faculty/marks">
              <Button
                variant="outline"
                size="md"
                leftIcon={<Award className="h-4 w-4" />}
              >
                Enter Marks
              </Button>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* KPI Strip */}
      <motion.div
        variants={itemVariants}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label} hoverGlow className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-[var(--color-text-secondary)]">
                    {kpi.label}
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold text-[var(--color-text-primary)]">
                    {kpi.value}
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                    {kpi.sub}
                  </p>
                </div>
                <div
                  className={cn(
                    'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
                    kpi.accent
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </Card>
          );
        })}
      </motion.div>

      {/* Main Grid: My Classes + Today's Schedule */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* My Classes Card */}
        <motion.div variants={itemVariants} className="xl:col-span-7">
          <Card className="h-full">
            <CardHeader
              title="My Classes"
              subtitle="Assigned courses and live attendance health"
              action={
                <Link
                  to="/faculty/students"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:underline"
                >
                  View Roster <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
            />
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {classes.map((cls) => (
                <div
                  key={cls.id}
                  className="group rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)]/50 p-4 transition-all hover:border-[var(--color-primary)]/40 hover:bg-[var(--color-hover)]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <Badge variant="primary" size="sm">
                      {cls.subjectCode}
                    </Badge>
                    <span className="text-xs font-medium text-[var(--color-text-secondary)]">
                      Sem {cls.semester} • {cls.credits} Cr
                    </span>
                  </div>
                  <h4 className="mt-2.5 font-display text-sm font-semibold text-[var(--color-text-primary)] line-clamp-1">
                    {cls.subjectName}
                  </h4>
                  <p className="mt-0.5 text-xs text-[var(--color-text-secondary)]">
                    {cls.name}
                  </p>
                  <div className="mt-3 flex items-center justify-between text-xs text-[var(--color-text-secondary)]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                      {cls.room}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-[var(--color-cyan)]" />
                      {cls.studentCount} Students
                    </span>
                  </div>
                  <div className="mt-3">
                    <ProgressBar
                      value={cls.avgAttendance}
                      label="Avg. Attendance"
                      showPercentage
                      size="sm"
                      color={
                        cls.avgAttendance >= 85
                          ? 'success'
                          : cls.avgAttendance >= 75
                            ? 'primary'
                            : 'warning'
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>

        {/* Today's Schedule */}
        <motion.div variants={itemVariants} className="xl:col-span-5">
          <Card className="h-full">
            <CardHeader
              title="Today's Schedule"
              subtitle="Friday • Academic Block & Labs"
              action={
                <Badge variant="info" size="sm" dot>
                  {schedule.length} Sessions
                </Badge>
              }
            />
            <div className="space-y-3">
              {schedule.map((slot) => {
                const statusCfg = scheduleStatusMap[slot.status];
                return (
                  <div
                    key={slot.id}
                    className={cn(
                      'flex items-start justify-between gap-3 rounded-xl border p-3.5 transition-colors',
                      slot.status === 'ongoing'
                        ? 'border-[var(--color-primary)]/40 bg-[var(--color-primary)]/5'
                        : 'border-[var(--color-border)] bg-[var(--color-surface-secondary)]/40'
                    )}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)]">
                          <Clock className="h-3.5 w-3.5" />
                          {slot.startTime} – {slot.endTime}
                        </span>
                        <Badge variant={statusCfg.variant} size="sm" dot>
                          {statusCfg.label}
                        </Badge>
                      </div>
                      <p className="mt-1.5 font-medium text-sm text-[var(--color-text-primary)] truncate">
                        {slot.subjectCode}: {slot.subjectName}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[var(--color-text-secondary)]">
                        <span>{slot.className}</span>
                        <span>•</span>
                        <span>{slot.room}</span>
                        <span>•</span>
                        <span>{slot.type}</span>
                      </div>
                    </div>
                    {slot.status !== 'completed' && (
                      <Link to="/faculty/attendance" className="shrink-0">
                        <Button variant="ghost" size="sm">
                          Take
                        </Button>
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Attendance Overview + Pending Assignments to Grade */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Attendance Overview Chart */}
        <motion.div variants={itemVariants} className="xl:col-span-6">
          <Card className="h-full">
            <CardHeader
              title="Attendance Overview"
              subtitle="Class-wise average attendance percentage"
              action={
                <Link
                  to="/faculty/attendance"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:underline"
                >
                  Open Register <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
            />
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={attendanceChartData}
                  margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--color-border)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="code"
                    tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    unit="%"
                  />
                  <Tooltip
                    cursor={{ fill: 'var(--color-hover)' }}
                    contentStyle={{
                      backgroundColor: 'var(--color-card)',
                      borderColor: 'var(--color-border)',
                      borderRadius: '12px',
                      color: 'var(--color-text-primary)',
                      fontSize: '12px',
                    }}
                    formatter={(value: unknown) => [`${value}%`, 'Attendance']}
                  />
                  <Bar dataKey="attendance" radius={[8, 8, 0, 0]} maxBarSize={48}>
                    {attendanceChartData.map((entry, idx) => (
                      <Cell
                        key={entry.code}
                        fill={
                          idx % 2 === 0
                            ? 'var(--color-primary)'
                            : 'var(--color-cyan)'
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>

        {/* Pending Assignments to Grade */}
        <motion.div variants={itemVariants} className="xl:col-span-6">
          <Card className="h-full">
            <CardHeader
              title="Pending Assignments to Grade"
              subtitle="Student submissions awaiting evaluation"
              action={
                <Link
                  to="/faculty/assignments"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:underline"
                >
                  Grade All <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
            />
            {pendingSubmissions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <CheckCircle2 className="h-10 w-10 text-[var(--color-success)] mb-2" />
                <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                  All caught up!
                </p>
                <p className="text-xs text-[var(--color-text-secondary)]">
                  No pending submissions left to grade.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingSubmissions.slice(0, 4).map((sub) => {
                  const student = students.find((s) => s.id === sub.studentId);
                  const assignment = assignments.find(
                    (a) => a.id === sub.assignmentId
                  );
                  return (
                    <div
                      key={sub.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)]/40 p-3.5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar
                          name={student?.fullName || 'Student'}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-semibold text-[var(--color-text-primary)] truncate">
                              {student?.fullName}
                            </p>
                            {sub.status === 'late' && (
                              <Badge variant="warning" size="sm">
                                Late
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-[var(--color-text-secondary)] truncate">
                            {assignment?.title} • {formatDate(sub.submittedAt)}
                          </p>
                        </div>
                      </div>
                      <Link to="/faculty/assignments" className="shrink-0">
                        <Button variant="secondary" size="sm">
                          Review
                        </Button>
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </motion.div>
      </div>

      {/* Upcoming Exams + Recent Activity */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Upcoming Exams */}
        <motion.div variants={itemVariants} className="xl:col-span-6">
          <Card className="h-full">
            <CardHeader
              title="Upcoming Exams"
              subtitle="Scheduled assessments & practical evaluations"
              action={
                <Link
                  to="/faculty/marks"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:underline"
                >
                  Marks Entry <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
            />
            <div className="space-y-3">
              {exams.map((exam) => {
                const cls = classes.find((c) => c.subjectId === exam.subjectId);
                return (
                  <div
                    key={exam.id}
                    className="flex flex-col gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)]/40 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant={examTypeVariant[exam.type] ?? 'neutral'}
                          size="sm"
                        >
                          {exam.type.toUpperCase()}
                        </Badge>
                        <span className="text-xs font-semibold text-[var(--color-primary)]">
                          {cls?.subjectCode}
                        </span>
                      </div>
                      <h4 className="mt-1.5 text-sm font-semibold text-[var(--color-text-primary)]">
                        {exam.name}
                      </h4>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[var(--color-text-secondary)]">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {formatDate(exam.date)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {exam.startTime} – {exam.endTime}
                        </span>
                        {exam.venue && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" />
                            {exam.venue}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <p className="text-xs text-[var(--color-text-secondary)]">
                          Max Marks
                        </p>
                        <p className="font-display text-lg font-bold text-[var(--color-text-primary)]">
                          {exam.totalMarks}
                        </p>
                      </div>
                      <GraduationCap className="h-5 w-5 text-[var(--color-primary)]" />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </motion.div>

        {/* Recent Activity */}
        <motion.div variants={itemVariants} className="xl:col-span-6">
          <Card className="h-full">
            <CardHeader
              title="Recent Activity"
              subtitle="Latest updates across your courses"
            />
            <div className="space-y-4">
              {activities.slice(0, 5).map((act) => {
                const Icon = activityIconMap[act.type];
                return (
                  <div key={act.id} className="flex items-start gap-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary)]/12 text-[var(--color-primary)]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1 border-b border-[var(--color-border)]/60 pb-3 last:border-b-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[var(--color-text-primary)] truncate">
                          {act.title}
                        </p>
                        <span className="shrink-0 text-[11px] text-[var(--color-text-secondary)]">
                          {act.timestamp}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--color-text-secondary)]">
                        {act.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}

export default FacultyDashboard;
