import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  Users,
  GraduationCap,
  Building2,
  BookOpen,
  TrendingUp,
  TrendingDown,
  UserPlus,
  BellPlus,
  FileBarChart2,
  CreditCard,
  CalendarCheck,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Download,
  KeyRound,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/stores/authStore';
import { formatCurrency, getGreeting, cn } from '@/lib/utils';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const },
  },
};

const ATTENDANCE_TREND_DATA = [
  { month: 'Jun', attendance: 88.2, target: 85 },
  { month: 'Jul', attendance: 90.5, target: 85 },
  { month: 'Aug', attendance: 89.1, target: 85 },
  { month: 'Sep', attendance: 92.4, target: 85 },
  { month: 'Oct', attendance: 87.8, target: 85 },
  { month: 'Nov', attendance: 91.6, target: 85 },
];

const FEE_COLLECTION_DATA = [
  { name: 'Collected', value: 18450000, color: 'var(--color-success)' },
  { name: 'Partial', value: 2850000, color: 'var(--color-cyan)' },
  { name: 'Pending', value: 2150000, color: 'var(--color-warning)' },
  { name: 'Overdue', value: 950000, color: 'var(--color-error)' },
];

const DEPT_STUDENTS_DATA = [
  { dept: 'CSE', students: 580, capacity: 600 },
  { dept: 'ECE', students: 420, capacity: 450 },
  { dept: 'MECH', students: 340, capacity: 400 },
  { dept: 'CIVIL', students: 290, capacity: 360 },
  { dept: 'IT', students: 360, capacity: 380 },
  { dept: 'AI & DS', students: 260, capacity: 280 },
  { dept: 'MBA', students: 200, capacity: 240 },
];

interface ActivityItem {
  id: string;
  action: string;
  user: string;
  role: string;
  timestamp: string;
  type: 'student' | 'fee' | 'notice' | 'faculty' | 'exam';
}

const RECENT_ACTIVITIES: ActivityItem[] = [
  {
    id: 'act-1',
    action: 'Verified semester fee payment of ₹68,500 for Aarav Sharma (CSE-2401)',
    user: 'Priya Nair',
    role: 'Accounts Admin',
    timestamp: '8 mins ago',
    type: 'fee',
  },
  {
    id: 'act-2',
    action: 'Enrolled 14 new lateral-entry students in B.Tech Computer Science',
    user: 'Dr. Rajesh Kulkarni',
    role: 'Super Admin',
    timestamp: '32 mins ago',
    type: 'student',
  },
  {
    id: 'act-3',
    action: 'Published End-Semester Examination Schedule (Dec 2026)',
    user: 'Exam Controller',
    role: 'Admin',
    timestamp: '1 hour ago',
    type: 'exam',
  },
  {
    id: 'act-4',
    action: 'Updated faculty workload & timetable for AI & Data Science Dept',
    user: 'Dr. Meenakshi Iyer',
    role: 'HOD - AI & DS',
    timestamp: '3 hours ago',
    type: 'faculty',
  },
  {
    id: 'act-5',
    action: 'Issued campus-wide circular regarding Annual Tech Fest 2026',
    user: 'Student Welfare Office',
    role: 'Admin',
    timestamp: '5 hours ago',
    type: 'notice',
  },
];

const activityBadgeMap: Record<ActivityItem['type'], { label: string; variant: BadgeVariant }> = {
  student: { label: 'Admission', variant: 'primary' },
  fee: { label: 'Finance', variant: 'success' },
  notice: { label: 'Notice', variant: 'info' },
  faculty: { label: 'Faculty', variant: 'warning' },
  exam: { label: 'Exam', variant: 'error' },
};

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [attendanceRange, setAttendanceRange] = useState<'6m' | 'sem'>('6m');

  const totalFeeVolume = FEE_COLLECTION_DATA.reduce((sum, item) => sum + item.value, 0);

  const statCards = [
    {
      title: 'Total Students',
      value: '2,450',
      change: '+6.4%',
      trend: 'up' as const,
      subtitle: 'Across 7 active programs',
      icon: GraduationCap,
      color: 'var(--color-primary)',
      bgClass: 'bg-[var(--color-primary)]/12 text-[var(--color-primary)]',
      path: '/admin/students',
    },
    {
      title: 'Total Faculty',
      value: '186',
      change: '+4.2%',
      trend: 'up' as const,
      subtitle: '142 Full-time • 44 Visiting',
      icon: Users,
      color: 'var(--color-cyan)',
      bgClass: 'bg-[var(--color-cyan)]/12 text-[var(--color-cyan)]',
      path: '/admin/faculty',
    },
    {
      title: 'Departments',
      value: '12',
      change: '100%',
      trend: 'up' as const,
      subtitle: 'All HOD positions filled',
      icon: Building2,
      color: 'var(--color-success)',
      bgClass: 'bg-[var(--color-success)]/12 text-[var(--color-success)]',
      path: '/admin/departments',
    },
    {
      title: 'Active Courses',
      value: '28',
      change: '+3 New',
      trend: 'up' as const,
      subtitle: 'UG, PG & Diploma tracks',
      icon: BookOpen,
      color: 'var(--color-warning)',
      bgClass: 'bg-[var(--color-warning)]/12 text-[var(--color-warning)]',
      path: '/admin/reports',
    },
  ];

  const quickActions = [
    {
      label: 'Add Student',
      description: 'Register new admission',
      icon: UserPlus,
      onClick: () => navigate('/admin/students'),
      color: 'text-[var(--color-primary)] bg-[var(--color-primary)]/10',
    },
    {
      label: 'Verify Fees',
      description: 'Review pending receipts',
      icon: CreditCard,
      onClick: () => navigate('/admin/fees'),
      color: 'text-[var(--color-success)] bg-[var(--color-success)]/10',
    },
    {
      label: 'Post Notice',
      description: 'Broadcast announcement',
      icon: BellPlus,
      onClick: () => navigate('/admin/notices'),
      color: 'text-[var(--color-cyan)] bg-[var(--color-cyan)]/10',
    },
    {
      label: 'View Reports',
      description: 'Analytics & exports',
      icon: FileBarChart2,
      onClick: () => navigate('/admin/reports'),
      color: 'text-[var(--color-warning)] bg-[var(--color-warning)]/10',
    },
  ];

  const handleExportSnapshot = () => {
    toast.success('Executive summary report exported as PDF');
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Header Banner */}
      <motion.div
        variants={itemVariants}
        className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="primary" size="sm" dot>
              Academic Year 2026–27
            </Badge>
            <span className="text-xs text-[var(--color-text-secondary)]">
              Odd Semester • Live Campus Metrics
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-[var(--color-text-primary)] tracking-tight">
            {getGreeting()}, {user?.displayName || 'Administrator'}
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)] mt-0.5">
            Here is your institution-wide overview across academics, finance, and operations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="secondary"
            size="md"
            leftIcon={<KeyRound className="h-4 w-4" />}
            onClick={() => navigate('/admin/accounts')}
          >
            Create Login ID
          </Button>
          <Button
            variant="secondary"
            size="md"
            leftIcon={<Download className="h-4 w-4" />}
            onClick={handleExportSnapshot}
          >
            Export Summary
          </Button>
          <Button
            variant="primary"
            size="md"
            leftIcon={<Sparkles className="h-4 w-4" />}
            onClick={() => navigate('/admin/notices')}
          >
            New Notice
          </Button>
        </div>
      </motion.div>

      {/* KPI Stat Cards */}
      <motion.div
        variants={itemVariants}
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card
              key={stat.title}
              hoverGlow
              onClick={() => navigate(stat.path)}
              className="cursor-pointer group relative overflow-hidden"
            >
              <div className="flex items-start justify-between">
                <div className={cn('p-3 rounded-xl transition-transform duration-200 group-hover:scale-105', stat.bgClass)}>
                  <Icon className="h-5 w-5" />
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-[var(--color-success)]/12 text-[var(--color-success)]">
                  {stat.trend === 'up' ? (
                    <TrendingUp className="h-3 w-3" />
                  ) : (
                    <TrendingDown className="h-3 w-3" />
                  )}
                  {stat.change}
                </span>
              </div>

              <div className="mt-4">
                <p className="text-sm font-medium text-[var(--color-text-secondary)]">
                  {stat.title}
                </p>
                <div className="flex items-baseline justify-between mt-1">
                  <h2 className="text-3xl font-bold font-display text-[var(--color-text-primary)]">
                    {stat.value}
                  </h2>
                  <ArrowUpRight className="h-4 w-4 text-[var(--color-text-secondary)] opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <p className="text-xs text-[var(--color-text-secondary)] mt-1.5">
                  {stat.subtitle}
                </p>
              </div>
            </Card>
          );
        })}
      </motion.div>

      {/* Quick Actions */}
      <motion.div variants={itemVariants}>
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
              Quick Actions
            </h3>
            <span className="text-xs text-[var(--color-text-secondary)]">
              Jump directly to common admin workflows
            </span>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.label}
                  type="button"
                  onClick={action.onClick}
                  className={cn(
                    'flex items-center gap-3 p-3.5 rounded-xl border border-[var(--color-border)]',
                    'bg-[var(--color-surface-secondary)]/50 hover:bg-[var(--color-hover)]',
                    'hover:border-[var(--color-primary)]/40 transition-all text-left group',
                  )}
                >
                  <div className={cn('p-2.5 rounded-xl shrink-0', action.color)}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--color-text-primary)] group-hover:text-[var(--color-primary)] transition-colors truncate">
                      {action.label}
                    </p>
                    <p className="text-xs text-[var(--color-text-secondary)] truncate">
                      {action.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </Card>
      </motion.div>

      {/* Charts Row 1: Attendance Trend + Fee Collection Pie */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div variants={itemVariants} className="lg:col-span-2">
          <Card className="h-full">
            <CardHeader
              title="Campus Attendance Trend"
              subtitle="Monthly average attendance vs 85% institutional benchmark"
              action={
                <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)]">
                  <button
                    type="button"
                    onClick={() => setAttendanceRange('6m')}
                    className={cn(
                      'px-2.5 py-1 text-xs font-medium rounded-md transition-colors',
                      attendanceRange === '6m'
                        ? 'bg-[var(--color-card)] text-[var(--color-text-primary)] shadow-sm'
                        : 'text-[var(--color-text-secondary)]',
                    )}
                  >
                    6 Months
                  </button>
                  <button
                    type="button"
                    onClick={() => setAttendanceRange('sem')}
                    className={cn(
                      'px-2.5 py-1 text-xs font-medium rounded-md transition-colors',
                      attendanceRange === 'sem'
                        ? 'bg-[var(--color-card)] text-[var(--color-text-primary)] shadow-sm'
                        : 'text-[var(--color-text-secondary)]',
                    )}
                  >
                    This Sem
                  </button>
                </div>
              }
            />
            <CardContent>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={attendanceRange === '6m' ? ATTENDANCE_TREND_DATA : ATTENDANCE_TREND_DATA.slice(2)}
                    margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="attendanceGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                    <XAxis
                      dataKey="month"
                      tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[75, 100]}
                      tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `${v}%`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--color-card)',
                        borderColor: 'var(--color-border)',
                        borderRadius: '12px',
                        color: 'var(--color-text-primary)',
                      }}
                      formatter={(value: unknown) => [`${value}%`, 'Attendance']}
                    />
                    <Area
                      type="monotone"
                      dataKey="attendance"
                      stroke="var(--color-primary)"
                      strokeWidth={2.5}
                      fill="url(#attendanceGrad)"
                    />
                    <Area
                      type="monotone"
                      dataKey="target"
                      stroke="var(--color-cyan)"
                      strokeWidth={1.5}
                      strokeDasharray="5 5"
                      fill="transparent"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[var(--color-border)] text-xs text-[var(--color-text-secondary)]">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-primary)]" />
                    Actual Attendance (Avg 89.9%)
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-cyan)]" />
                    Minimum Benchmark (85%)
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-[var(--color-success)] font-medium">
                  <CalendarCheck className="h-3.5 w-3.5" />
                  +2.4% vs last semester
                </span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Fee Collection Pie Chart */}
        <motion.div variants={itemVariants}>
          <Card className="h-full flex flex-col">
            <CardHeader
              title="Fee Collection"
              subtitle="Semester 2026–27 status"
              action={
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/admin/fees')}
                >
                  Details
                </Button>
              }
            />
            <CardContent className="flex-1 flex flex-col justify-between">
              <div className="relative h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={FEE_COLLECTION_DATA}
                      cx="50%"
                      cy="50%"
                      innerRadius={58}
                      outerRadius={84}
                      paddingAngle={4}
                      dataKey="value"
                      stroke="none"
                    >
                      {FEE_COLLECTION_DATA.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--color-card)',
                        borderColor: 'var(--color-border)',
                        borderRadius: '12px',
                        color: 'var(--color-text-primary)',
                      }}
                      formatter={(value: unknown) => [formatCurrency(Number(value)), 'Amount']}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-xs text-[var(--color-text-secondary)]">Total</span>
                  <span className="text-lg font-bold font-display text-[var(--color-text-primary)]">
                    ₹2.44 Cr
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 mt-3">
                {FEE_COLLECTION_DATA.map((item) => {
                  const pct = ((item.value / totalFeeVolume) * 100).toFixed(1);
                  return (
                    <div key={item.name} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="font-medium text-[var(--color-text-primary)]">
                          {item.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[var(--color-text-secondary)]">
                        <span className="font-semibold text-[var(--color-text-primary)]">
                          {formatCurrency(item.value)}
                        </span>
                        <span>({pct}%)</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Charts Row 2: Department-wise Students + Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <motion.div variants={itemVariants} className="lg:col-span-3">
          <Card className="h-full">
            <CardHeader
              title="Department-wise Student Distribution"
              subtitle="Enrolled students vs sanctioned intake capacity"
              action={
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/admin/departments')}
                >
                  View All
                </Button>
              }
            />
            <CardContent>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={DEPT_STUDENTS_DATA}
                    margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                    <XAxis
                      dataKey="dept"
                      tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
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
                      }}
                    />
                    <Bar
                      dataKey="students"
                      name="Enrolled"
                      fill="var(--color-primary)"
                      radius={[6, 6, 0, 0]}
                      barSize={24}
                    />
                    <Bar
                      dataKey="capacity"
                      name="Capacity"
                      fill="var(--color-cyan)"
                      fillOpacity={0.35}
                      radius={[6, 6, 0, 0]}
                      barSize={24}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Activities */}
        <motion.div variants={itemVariants} className="lg:col-span-2">
          <Card className="h-full flex flex-col">
            <CardHeader
              title="Recent Activities"
              subtitle="Latest administrative actions"
              action={
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/admin/settings')}
                >
                  Audit Log
                </Button>
              }
            />
            <CardContent className="flex-1 space-y-3">
              {RECENT_ACTIVITIES.map((activity) => {
                const badge = activityBadgeMap[activity.type];
                return (
                  <div
                    key={activity.id}
                    className="flex items-start gap-3 p-3 rounded-xl bg-[var(--color-surface-secondary)]/60 border border-[var(--color-border)]/70 hover:border-[var(--color-primary)]/30 transition-colors"
                  >
                    <div className="mt-0.5 shrink-0">
                      {activity.type === 'fee' ? (
                        <CheckCircle2 className="h-4 w-4 text-[var(--color-success)]" />
                      ) : activity.type === 'exam' ? (
                        <AlertCircle className="h-4 w-4 text-[var(--color-error)]" />
                      ) : (
                        <Clock className="h-4 w-4 text-[var(--color-primary)]" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-[var(--color-text-primary)] leading-relaxed">
                        {activity.action}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-1.5">
                        <Badge variant={badge.variant} size="sm">
                          {badge.label}
                        </Badge>
                        <span className="text-[11px] text-[var(--color-text-secondary)]">
                          by {activity.user} • {activity.timestamp}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
