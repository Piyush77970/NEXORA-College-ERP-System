import { useState, type FC } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Calendar,
  Download,
  CreditCard,
  Receipt,
  CheckCircle2,
  FileText,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  Badge,
  Button,
  Modal,
  Input,
} from '@/components/ui';
import { useAuthStore } from '@/stores/authStore';
import { useStudentStore } from '@/stores/studentStore';
import { cn, formatCurrency, getGreeting } from '@/lib/utils';

const leaveSchema = z
  .object({
    leaveType: z.enum(['medical', 'personal', 'academic', 'emergency']),
    fromDate: z.string().min(1, 'Start date is required'),
    toDate: z.string().min(1, 'End date is required'),
    reason: z
      .string()
      .min(10, 'Please provide at least 10 characters explaining your reason')
      .max(500, 'Reason must be under 500 characters'),
  })
  .refine((data) => new Date(data.toDate) >= new Date(data.fromDate), {
    message: 'End date cannot be earlier than start date',
    path: ['toDate'],
  });

type LeaveFormValues = z.infer<typeof leaveSchema>;

const COURSE_ATTENDANCE_ROWS = [
  {
    code: 'CS-301',
    name: 'Data Structures',
    faculty: 'Prof. Ananya Iyer',
    sessions: '34 / 36',
    rate: '94.4%',
    eligible: true,
  },
  {
    code: 'CS-304',
    name: 'Operating Systems',
    faculty: 'Dr. Vikram Rao',
    sessions: '29 / 33',
    rate: '87.9%',
    eligible: true,
  },
  {
    code: 'CS-308',
    name: 'Database Systems',
    faculty: 'Prof. Meera Nair',
    sessions: '31 / 34',
    rate: '91.2%',
    eligible: true,
  },
  {
    code: 'MA-302',
    name: 'Probability & Stats',
    faculty: 'Dr. S. Kulkarni',
    sessions: '22 / 30',
    rate: '73.3%',
    eligible: false,
  },
];

const TODAY_TIMETABLE = [
  {
    time: '09:30 AM',
    status: 'Live' as const,
    code: 'CS-301',
    subject: 'Data Structures',
    meta: 'Room B-204 · Prof. Iyer',
  },
  {
    time: '11:15 AM',
    status: 'Next' as const,
    code: 'CS-304',
    subject: 'Operating Systems',
    meta: 'Lab 3 · Dr. Vikram Rao',
  },
  {
    time: '02:00 PM',
    status: 'Later' as const,
    code: 'CS-308',
    subject: 'Database Systems',
    meta: 'Room A-102 · Prof. Nair',
  },
];

const CAMPUS_NOTICES = [
  {
    source: 'Examination Cell',
    date: '26 Nov 2026',
    title: 'End-semester exam timetable and hall ticket release',
  },
  {
    source: 'Central Library',
    date: '24 Nov 2026',
    title: 'Extended reading room hours until 11:00 PM through finals',
  },
  {
    source: 'Student Affairs',
    date: '22 Nov 2026',
    title: 'NEXORA Tech Symposium team registrations close 02 Dec',
  },
];

export const StudentDashboard: FC = () => {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const { profile, academics, applyLeave, isDemoData } = useStudentStore();

  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LeaveFormValues>({
    resolver: zodResolver(leaveSchema),
    defaultValues: {
      leaveType: 'medical',
      fromDate: '',
      toDate: '',
      reason: '',
    },
  });

  const fullName = user?.displayName || profile.fullName || 'Aarav Sharma';
  const firstName = fullName.split(' ')[0];
  const greeting = getGreeting();
  const isParentView = user?.role === 'parent';

  const handleDownloadTimetable = () => {
    const lines = [
      `NEXORA College ERP - Weekly Timetable (${profile.academicYear}, Semester ${profile.semester})`,
      `Student: ${fullName} (${profile.enrollmentNo})`,
      '',
      ...TODAY_TIMETABLE.map((c) => `${c.time} | ${c.code} ${c.subject} | ${c.meta}`),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `NEXORA-Timetable-${profile.enrollmentNo}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Timetable downloaded');
  };

  const onSubmitLeave = async (values: LeaveFormValues) => {
    await new Promise((r) => setTimeout(r, 350));
    applyLeave(values);
    toast.success('Leave application submitted for review');
    reset();
    setIsLeaveModalOpen(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-5"
    >
      {/* Greeting & Quick CTA Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[var(--color-text-primary)]">
              {greeting}, {firstName}
            </h1>
            {isDemoData && (
              <Badge variant="neutral" size="sm">
                Demo Data
              </Badge>
            )}
            {isParentView && (
              <Badge variant="info" size="sm">
                Parent View · Ward: Aarav
              </Badge>
            )}
          </div>
          <p className="mt-1 text-xs sm:text-sm text-[var(--color-text-secondary)]">
            3 classes scheduled today &bull; Next session begins at 09:30 AM in Room B-204.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadTimetable}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border border-[var(--color-border)] bg-[var(--color-card)] hover:bg-[var(--color-hover)] text-[var(--color-text-primary)] transition-colors cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Download timetable
          </button>
          <button
            type="button"
            onClick={() => navigate('/dashboard/fees')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--color-primary)] text-[var(--color-primary-foreground)] hover:bg-[var(--color-primary-dark)] transition-colors cursor-pointer"
          >
            <CreditCard className="h-3.5 w-3.5" />
            Pay semester fee
          </button>
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Attendance KPI */}
        <div
          onClick={() => navigate('/dashboard/attendance')}
          className="nexora-card p-4 sm:p-5 cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[var(--color-text-secondary)]">
              Attendance
            </span>
            <Badge variant="success" size="sm">
              Eligible
            </Badge>
          </div>
          <p className="mt-3 font-display text-2xl font-bold text-[var(--color-text-primary)]">
            88.4%
          </p>
          <p className="mt-1 text-[11px] text-[var(--color-text-secondary)]">
            13.4% above 75% exam threshold
          </p>
        </div>

        {/* CGPA KPI */}
        <div
          onClick={() => navigate('/dashboard/academics')}
          className="nexora-card p-4 sm:p-5 cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[var(--color-text-secondary)]">CGPA</span>
            <Badge variant="purple" size="sm">
              Sem VI
            </Badge>
          </div>
          <p className="mt-3 font-display text-2xl font-bold text-[var(--color-text-primary)]">
            {academics.cgpa.toFixed(2)}
          </p>
          <p className="mt-1 text-[11px] text-[var(--color-text-secondary)]">
            116 of 160 credits completed
          </p>
        </div>

        {/* Fee Balance KPI */}
        <div
          onClick={() => navigate('/dashboard/fees')}
          className="nexora-card p-4 sm:p-5 cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[var(--color-text-secondary)]">
              Fee balance
            </span>
            <Badge variant="warning" size="sm">
              Due
            </Badge>
          </div>
          <p className="mt-3 font-display text-2xl font-bold text-[var(--color-text-primary)]">
            {formatCurrency(18500)}
          </p>
          <p className="mt-1 text-[11px] text-[var(--color-text-secondary)]">
            Installment due 15 Dec 2026
          </p>
        </div>

        {/* Exams KPI */}
        <div
          onClick={() => navigate('/dashboard/examination')}
          className="nexora-card p-4 sm:p-5 cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[var(--color-text-secondary)]">Exams</span>
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-sky-500/10 text-sky-500">
              <Calendar className="h-3.5 w-3.5" />
            </span>
          </div>
          <p className="mt-3 font-display text-2xl font-bold text-[var(--color-text-primary)]">
            2 papers
          </p>
          <p className="mt-1 text-[11px] text-[var(--color-text-secondary)]">
            Finals start 08 Dec 2026
          </p>
        </div>
      </div>

      {/* Main 2-Column Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Course Attendance + Today's Timetable */}
        <div className="lg:col-span-8 space-y-5">
          {/* Course Attendance Card */}
          <div className="nexora-card p-5">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="font-display text-sm sm:text-base font-bold text-[var(--color-text-primary)]">
                Course attendance
              </h2>
              <button
                type="button"
                onClick={() => navigate('/dashboard/attendance')}
                className="text-xs font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
              >
                View log
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--color-border)] text-[11px] font-medium text-[var(--color-text-secondary)]">
                    <th className="pb-2.5 pr-4">Course</th>
                    <th className="pb-2.5 pr-4">Faculty</th>
                    <th className="pb-2.5 pr-4">Sessions</th>
                    <th className="pb-2.5 pr-4">Rate</th>
                    <th className="pb-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)] text-xs sm:text-[13px]">
                  {COURSE_ATTENDANCE_ROWS.map((row) => (
                    <tr
                      key={row.code}
                      className="hover:bg-[var(--color-hover)]/40 transition-colors"
                    >
                      <td className="py-3 pr-4 whitespace-nowrap">
                        <span className="font-semibold text-[var(--color-primary)] mr-1.5">
                          {row.code}
                        </span>
                        <span className="font-medium text-[var(--color-text-primary)]">
                          {row.name}
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-[var(--color-text-secondary)] whitespace-nowrap">
                        {row.faculty}
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs text-[var(--color-text-primary)] whitespace-nowrap">
                        {row.sessions}
                      </td>
                      <td className="py-3 pr-4 font-semibold text-[var(--color-text-primary)] whitespace-nowrap">
                        {row.rate}
                      </td>
                      <td className="py-3 text-right whitespace-nowrap">
                        <Badge variant={row.eligible ? 'success' : 'error'} size="sm">
                          {row.eligible ? 'Eligible' : 'Low'}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Today's Timetable Card */}
          <div className="nexora-card p-5">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="font-display text-sm sm:text-base font-bold text-[var(--color-text-primary)]">
                Today&apos;s timetable
              </h2>
              <button
                type="button"
                onClick={() => navigate('/dashboard/timetable')}
                className="text-xs font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] transition-colors cursor-pointer"
              >
                Fri, 27 Nov &bull; 3 classes
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {TODAY_TIMETABLE.map((slot) => (
                <div
                  key={slot.code}
                  onClick={() => navigate('/dashboard/timetable')}
                  className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)]/45 p-3.5 hover:border-[var(--color-primary)]/40 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--color-text-primary)]">
                      {slot.time}
                    </span>
                    <Badge
                      variant={
                        slot.status === 'Live'
                          ? 'success'
                          : slot.status === 'Next'
                            ? 'info'
                            : 'neutral'
                      }
                      size="sm"
                    >
                      {slot.status}
                    </Badge>
                  </div>
                  <p className="mt-2.5 text-[11px] font-semibold text-[var(--color-text-secondary)]">
                    {slot.code}
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-[var(--color-text-primary)] truncate">
                    {slot.subject}
                  </p>
                  <p className="mt-1 text-[11px] text-[var(--color-text-secondary)] truncate">
                    {slot.meta}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Fee Ledger + Campus Notices */}
        <div className="lg:col-span-4 space-y-5">
          {/* Fee Ledger Card */}
          <div className="nexora-card p-5">
            <div className="flex items-start justify-between gap-2 mb-4">
              <div>
                <h2 className="font-display text-sm sm:text-base font-bold text-[var(--color-text-primary)]">
                  Fee ledger
                </h2>
                <p className="text-[11px] font-mono text-[var(--color-text-secondary)] mt-0.5">
                  Invoice #NX-2026-4412
                </p>
              </div>
              <Badge variant="warning" size="sm">
                Due 15 Dec
              </Badge>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[var(--color-text-secondary)]">Tuition &amp; lab fees</span>
                <span className="font-medium text-[var(--color-text-primary)]">
                  {formatCurrency(68500)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--color-text-secondary)]">Merit scholarship</span>
                <span className="font-medium text-emerald-500">-{formatCurrency(25000)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--color-text-secondary)]">Paid (Installment 1)</span>
                <span className="font-medium text-[var(--color-text-primary)]">
                  -{formatCurrency(25000)}
                </span>
              </div>
              <div className="pt-2.5 border-t border-[var(--color-border)] flex items-center justify-between text-sm">
                <span className="font-bold text-[var(--color-text-primary)]">Balance due</span>
                <span className="font-display font-bold text-[var(--color-text-primary)]">
                  {formatCurrency(18500)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 mt-4">
              <button
                type="button"
                onClick={() => {
                  toast.success('Receipt #NX-2026-4412 downloaded');
                }}
                className="inline-flex items-center justify-center gap-1.5 h-9 rounded-xl text-xs font-semibold border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-hover)] text-[var(--color-text-primary)] transition-colors cursor-pointer"
              >
                <Receipt className="h-3.5 w-3.5" />
                Receipt
              </button>
              <button
                type="button"
                onClick={() => navigate('/dashboard/fees')}
                className="inline-flex items-center justify-center h-9 rounded-xl text-xs font-semibold bg-[var(--color-primary)] text-[var(--color-primary-foreground)] hover:bg-[var(--color-primary-dark)] transition-colors cursor-pointer"
              >
                Pay ₹18,500
              </button>
            </div>
          </div>

          {/* Campus Notices Card */}
          <div className="nexora-card p-5">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="font-display text-sm sm:text-base font-bold text-[var(--color-text-primary)]">
                Campus notices
              </h2>
              <button
                type="button"
                onClick={() => navigate('/dashboard/notices')}
                className="text-xs font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
              >
                View all
              </button>
            </div>

            <div className="divide-y divide-[var(--color-border)]">
              {CAMPUS_NOTICES.map((notice) => (
                <div
                  key={notice.title}
                  onClick={() => navigate('/dashboard/notices')}
                  className="py-3 first:pt-0 last:pb-0 cursor-pointer group"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-semibold text-[var(--color-primary)]">
                      {notice.source}
                    </span>
                    <span className="text-[var(--color-text-secondary)]">{notice.date}</span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-[var(--color-text-primary)] group-hover:text-[var(--color-primary)] transition-colors leading-snug">
                    {notice.title}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-3 border-t border-[var(--color-border)] flex items-center justify-between">
              <button
                type="button"
                onClick={() => setIsLeaveModalOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] transition-colors cursor-pointer"
              >
                <FileText className="h-3.5 w-3.5" />
                Apply for Leave
              </button>
              <button
                type="button"
                onClick={() => navigate('/dashboard/assignments')}
                className="text-xs font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] transition-colors cursor-pointer"
              >
                Assignments &rarr;
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Apply Leave Modal */}
      <Modal
        isOpen={isLeaveModalOpen}
        onClose={() => setIsLeaveModalOpen(false)}
        title="Apply for Academic / Medical Leave"
        subtitle="Submit leave request to your faculty advisor"
        size="md"
      >
        <form onSubmit={handleSubmit(onSubmitLeave)} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--color-text-primary)] mb-1.5">
              Leave Type
            </label>
            <select
              {...register('leaveType')}
              className={cn(
                'w-full h-10 px-3 rounded-xl text-sm border border-[var(--color-border)] bg-[var(--color-input-bg)] text-[var(--color-text-primary)]',
                'focus:outline-none focus:border-[var(--color-primary)]',
              )}
            >
              <option value="medical">Medical Leave</option>
              <option value="personal">Personal Leave</option>
              <option value="academic">Academic / Conference Duty</option>
              <option value="emergency">Family Emergency</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input label="From Date" type="date" {...register('fromDate')} error={errors.fromDate?.message} />
            <Input label="To Date" type="date" {...register('toDate')} error={errors.toDate?.message} />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--color-text-primary)] mb-1.5">
              Reason
            </label>
            <textarea
              rows={3}
              placeholder="Explain the reason for your leave..."
              {...register('reason')}
              className="nexora-input text-sm resize-none"
            />
            {errors.reason && (
              <p className="mt-1 text-xs text-[var(--color-error)]">{errors.reason.message}</p>
            )}
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsLeaveModalOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isSubmitting}
              leftIcon={<CheckCircle2 className="h-4 w-4" />}
            >
              Submit Application
            </Button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
};

export default StudentDashboard;
