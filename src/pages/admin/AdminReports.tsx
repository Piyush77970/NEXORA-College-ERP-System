import { useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  BarChart3,
  Download,
  Calendar,
  FileSpreadsheet,
  FileText,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select, type SelectOption } from '@/components/ui/Select';
import { formatCurrency } from '@/lib/utils';

const PRESET_RANGES: SelectOption[] = [
  { value: 'sem_odd_2026', label: 'Odd Semester (2026–27)' },
  { value: 'last_90_days', label: 'Last 90 Days' },
  { value: 'last_30_days', label: 'Last 30 Days' },
  { value: 'custom', label: 'Custom Date Range' },
];

const ATTENDANCE_BY_MONTH = [
  { month: 'Jun', ug: 89.2, pg: 91.5 },
  { month: 'Jul', ug: 90.8, pg: 92.4 },
  { month: 'Aug', ug: 88.4, pg: 90.1 },
  { month: 'Sep', ug: 92.1, pg: 93.8 },
  { month: 'Oct', ug: 87.5, pg: 89.6 },
  { month: 'Nov', ug: 91.2, pg: 93.0 },
];

const FEE_ANALYTICS = [
  { dept: 'CSE', collected: 5400000, pending: 450000 },
  { dept: 'ECE', collected: 3800000, pending: 620000 },
  { dept: 'IT', collected: 3250000, pending: 310000 },
  { dept: 'MECH', collected: 2800000, pending: 580000 },
  { dept: 'AI & DS', collected: 2450000, pending: 190000 },
  { dept: 'MBA', collected: 1950000, pending: 210000 },
];

const EXAM_PASS_TREND = [
  { exam: 'Internal I', passRate: 91.4, avgScore: 74.2 },
  { exam: 'Mid-Sem', passRate: 88.9, avgScore: 71.8 },
  { exam: 'Internal II', passRate: 93.2, avgScore: 76.5 },
  { exam: 'Practical', passRate: 96.8, avgScore: 84.1 },
  { exam: 'End-Sem', passRate: 92.5, avgScore: 75.9 },
];

const DEPT_PERFORMANCE = [
  { name: 'CSE', value: 8.62, color: 'var(--color-primary)' },
  { name: 'AI & DS', value: 8.85, color: 'var(--color-cyan)' },
  { name: 'ECE', value: 8.15, color: 'var(--color-success)' },
  { name: 'IT', value: 8.40, color: 'var(--color-warning)' },
  { name: 'MECH', value: 7.75, color: 'var(--color-error)' },
];

export default function AdminReports() {
  const [rangePreset, setRangePreset] = useState('sem_odd_2026');
  const [startDate, setStartDate] = useState('2026-06-01');
  const [endDate, setEndDate] = useState('2026-11-27');

  const handleExport = (format: 'CSV' | 'PDF') => {
    toast.success(
      `Generating ${format} analytics bundle (${startDate} to ${endDate})...`,
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--color-primary)] mb-1">
            <BarChart3 className="h-4 w-4" />
            Institutional Intelligence
          </div>
          <h1 className="text-2xl font-bold font-display text-[var(--color-text-primary)]">
            Reports & Analytics
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Comprehensive insights across attendance, fee collections, examinations, and department KPIs.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            leftIcon={<FileSpreadsheet className="h-4 w-4" />}
            onClick={() => handleExport('CSV')}
          >
            Export CSV
          </Button>
          <Button
            variant="primary"
            leftIcon={<FileText className="h-4 w-4" />}
            onClick={() => handleExport('PDF')}
          >
            Export PDF
          </Button>
        </div>
      </div>

      {/* Date Range Filter Bar */}
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-4">
            <Select
              label="Reporting Period"
              value={rangePreset}
              onChange={(val) => setRangePreset(String(val))}
              options={PRESET_RANGES}
            />
          </div>
          <div className="md:col-span-3">
            <Input
              label="From Date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="md:col-span-3">
            <Input
              label="To Date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          <div className="md:col-span-2">
            <Button
              variant="outline"
              fullWidth
              leftIcon={<Calendar className="h-4 w-4" />}
              onClick={() => toast.success(`Analytics refreshed for ${startDate} – ${endDate}`)}
            >
              Apply
            </Button>
          </div>
        </div>
      </Card>

      {/* 2x2 Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Attendance Analytics */}
        <Card>
          <CardHeader
            title="Attendance Analytics (UG vs PG)"
            subtitle="Monthly average attendance percentage"
            action={
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<Download className="h-3.5 w-3.5" />}
                onClick={() => toast.success('Attendance report exported')}
              >
                Export
              </Button>
            }
          />
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={ATTENDANCE_BY_MONTH} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="ugGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="pgGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-cyan)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="var(--color-cyan)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[80, 100]} tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--color-card)',
                      borderColor: 'var(--color-border)',
                      borderRadius: '12px',
                      color: 'var(--color-text-primary)',
                    }}
                  />
                  <Legend />
                  <Area type="monotone" dataKey="ug" name="UG Programs" stroke="var(--color-primary)" fill="url(#ugGrad)" strokeWidth={2} />
                  <Area type="monotone" dataKey="pg" name="PG Programs" stroke="var(--color-cyan)" fill="url(#pgGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* 2. Fee Collection by Department */}
        <Card>
          <CardHeader
            title="Department Fee Collection"
            subtitle="Collected vs pending tuition dues"
            action={
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<Download className="h-3.5 w-3.5" />}
                onClick={() => toast.success('Fee analytics report exported')}
              >
                Export
              </Button>
            }
          />
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={FEE_ANALYTICS} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                  <XAxis dataKey="dept" tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--color-card)',
                      borderColor: 'var(--color-border)',
                      borderRadius: '12px',
                      color: 'var(--color-text-primary)',
                    }}
                    formatter={(value: unknown) => [formatCurrency(Number(value)), 'Amount']}
                  />
                  <Legend />
                  <Bar dataKey="collected" name="Collected" fill="var(--color-success)" radius={[6, 6, 0, 0]} barSize={20} />
                  <Bar dataKey="pending" name="Pending" fill="var(--color-warning)" radius={[6, 6, 0, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* 3. Examination Outcomes */}
        <Card>
          <CardHeader
            title="Examination Pass Rate & Average Score"
            subtitle="Across internal, practical, and semester assessments"
            action={
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<Download className="h-3.5 w-3.5" />}
                onClick={() => toast.success('Examination report exported')}
              >
                Export
              </Button>
            }
          />
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={EXAM_PASS_TREND} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                  <XAxis dataKey="exam" tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[60, 100]} tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--color-card)',
                      borderColor: 'var(--color-border)',
                      borderRadius: '12px',
                      color: 'var(--color-text-primary)',
                    }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="passRate" name="Pass Rate (%)" stroke="var(--color-success)" strokeWidth={2.5} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="avgScore" name="Avg Score (%)" stroke="var(--color-primary)" strokeWidth={2.5} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* 4. Department CGPA Benchmark */}
        <Card>
          <CardHeader
            title="Department Academic Index (Avg CGPA)"
            subtitle="Comparative CGPA performance across major departments"
            action={
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<Download className="h-3.5 w-3.5" />}
                onClick={() => toast.success('Department performance report exported')}
              >
                Export
              </Button>
            }
          />
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={DEPT_PERFORMANCE}
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                      stroke="none"
                    >
                      {DEPT_PERFORMANCE.map((entry) => (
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
                      formatter={(value: unknown) => [`${value} CGPA`, 'Average']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-3">
                {DEPT_PERFORMANCE.map((dept) => (
                  <div
                    key={dept.name}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--color-surface-secondary)]/60 border border-[var(--color-border)]/60"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: dept.color }}
                      />
                      <span className="text-sm font-medium text-[var(--color-text-primary)]">
                        {dept.name}
                      </span>
                    </div>
                    <span className="text-sm font-bold font-display text-[var(--color-text-primary)]">
                      {dept.value.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}
