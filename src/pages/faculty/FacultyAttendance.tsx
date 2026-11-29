import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  CalendarCheck,
  CheckCheck,
  CheckCircle2,
  Clock,
  History,
  Save,
  UserCheck,
  UserX,
  XCircle,
} from 'lucide-react';

import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { SearchBar } from '@/components/ui/SearchBar';
import { Select } from '@/components/ui/Select';
import { Table, type Column } from '@/components/ui/Table';
import { cn, formatDate } from '@/lib/utils';
import {
  useFacultyStore,
  type AttendanceSessionSummary,
} from '@/stores/facultyStore';

type AttendanceStatus = 'present' | 'absent' | 'late';

export function FacultyAttendance() {
  const { classes, students, attendanceHistory, saveAttendance } =
    useFacultyStore();

  const [selectedClassId, setSelectedClassId] = useState<string>(
    classes[0]?.id ?? ''
  );
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [statuses, setStatuses] = useState<Record<string, AttendanceStatus>>(
    {}
  );
  const [isSaving, setIsSaving] = useState(false);

  const selectedClass = useMemo(
    () => classes.find((c) => c.id === selectedClassId),
    [classes, selectedClassId]
  );

  const classStudents = useMemo(
    () => students.filter((s) => s.classIds.includes(selectedClassId)),
    [students, selectedClassId]
  );

  useEffect(() => {
    const initial: Record<string, AttendanceStatus> = {};
    for (const student of classStudents) {
      initial[student.id] = 'present';
    }
    setStatuses(initial);
  }, [selectedClassId, classStudents]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return classStudents;
    return classStudents.filter(
      (s) =>
        s.fullName.toLowerCase().includes(q) ||
        s.enrollmentNo.toLowerCase().includes(q) ||
        s.studentId.toLowerCase().includes(q)
    );
  }, [classStudents, searchQuery]);

  const summary = useMemo(() => {
    const values = Object.values(statuses);
    const present = values.filter((v) => v === 'present').length;
    const absent = values.filter((v) => v === 'absent').length;
    const late = values.filter((v) => v === 'late').length;
    const total = classStudents.length;
    const pct = total > 0 ? Math.round(((present + late) / total) * 100) : 0;
    return { present, absent, late, total, pct };
  }, [statuses, classStudents.length]);

  const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
    setStatuses((prev) => ({ ...prev, [studentId]: status }));
  };

  const handleBulkMark = (status: AttendanceStatus) => {
    const updated: Record<string, AttendanceStatus> = {};
    for (const student of classStudents) {
      updated[student.id] = status;
    }
    setStatuses(updated);
    toast.success(`Marked all ${classStudents.length} students as ${status}`);
  };

  const handleSave = async () => {
    if (!selectedClass) return;
    setIsSaving(true);
    await new Promise((r) => setTimeout(r, 350));
    saveAttendance(selectedClass.id, selectedDate, statuses);
    setIsSaving(false);
    toast.success(
      `Attendance saved for ${selectedClass.subjectCode} (${formatDate(selectedDate)})`
    );
  };

  const classOptions = classes.map((c) => ({
    value: c.id,
    label: `${c.subjectCode} — ${c.subjectName} (${c.name})`,
  }));

  const historyColumns: Column<AttendanceSessionSummary>[] = [
    {
      key: 'date',
      header: 'Date',
      sortable: true,
      render: (row) => (
        <span className="font-medium text-[var(--color-text-primary)]">
          {formatDate(row.date)}
        </span>
      ),
    },
    {
      key: 'subjectCode',
      header: 'Subject & Class',
      render: (row) => (
        <div>
          <p className="font-semibold text-[var(--color-text-primary)]">
            {row.subjectCode} — {row.subjectName}
          </p>
          <p className="text-xs text-[var(--color-text-secondary)]">
            {row.className}
          </p>
        </div>
      ),
    },
    {
      key: 'presentCount',
      header: 'Present',
      render: (row) => (
        <Badge variant="success" size="sm">
          {row.presentCount} / {row.totalStudents}
        </Badge>
      ),
    },
    {
      key: 'absentCount',
      header: 'Absent',
      render: (row) => (
        <Badge variant={row.absentCount > 0 ? 'error' : 'neutral'} size="sm">
          {row.absentCount}
        </Badge>
      ),
    },
    {
      key: 'lateCount',
      header: 'Late',
      render: (row) => (
        <Badge variant={row.lateCount > 0 ? 'warning' : 'neutral'} size="sm">
          {row.lateCount}
        </Badge>
      ),
    },
    {
      key: 'percentage',
      header: 'Rate',
      render: (row) => {
        const rate = row.totalStudents
          ? Math.round(
              ((row.presentCount + row.lateCount) / row.totalStudents) * 100
            )
          : 0;
        return (
          <span className="font-semibold text-[var(--color-text-primary)]">
            {rate}%
          </span>
        );
      },
    },
  ];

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
            Attendance Register
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Mark daily class attendance, manage late arrivals, and review session
            history.
          </p>
        </div>
        <Button
          variant="primary"
          size="md"
          isLoading={isSaving}
          leftIcon={<Save className="h-4 w-4" />}
          onClick={handleSave}
        >
          Save Attendance
        </Button>
      </div>

      {/* Filters & Selectors */}
      <Card>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
          <div className="md:col-span-6">
            <Select
              label="Class & Subject"
              options={classOptions}
              value={selectedClassId}
              onChange={(val) => setSelectedClassId(val as string)}
            />
          </div>
          <div className="md:col-span-3">
            <label className="mb-1.5 block pl-0.5 text-sm font-medium text-[var(--color-text-primary)]">
              Session Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-input-bg)] px-3.5 text-sm text-[var(--color-text-primary)] outline-none transition-colors focus:border-[var(--color-primary)]"
            />
          </div>
          <div className="md:col-span-3">
            <SearchBar
              placeholder="Search student or roll no..."
              value={searchQuery}
              onChange={setSearchQuery}
              debounce={150}
            />
          </div>
        </div>

        {/* Live Stats + Bulk Actions */}
        <div className="mt-5 flex flex-col gap-4 border-t border-[var(--color-border)] pt-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant="neutral" size="md">
              Total: {summary.total}
            </Badge>
            <Badge variant="success" size="md" dot>
              Present: {summary.present}
            </Badge>
            <Badge variant="error" size="md" dot>
              Absent: {summary.absent}
            </Badge>
            <Badge variant="warning" size="md" dot>
              Late: {summary.late}
            </Badge>
            <Badge variant="primary" size="md">
              Rate: {summary.pct}%
            </Badge>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<CheckCheck className="h-3.5 w-3.5 text-[var(--color-success)]" />}
              onClick={() => handleBulkMark('present')}
            >
              Mark All Present
            </Button>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<UserX className="h-3.5 w-3.5 text-[var(--color-error)]" />}
              onClick={() => handleBulkMark('absent')}
            >
              Mark All Absent
            </Button>
          </div>
        </div>
      </Card>

      {/* Student Roster */}
      <Card>
        <CardHeader
          title={selectedClass ? `${selectedClass.subjectCode} — ${selectedClass.subjectName}` : 'Student List'}
          subtitle={
            selectedClass
              ? `${selectedClass.name} • Room ${selectedClass.room}`
              : undefined
          }
          action={
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-text-secondary)]">
              <CalendarCheck className="h-4 w-4 text-[var(--color-primary)]" />
              {formatDate(selectedDate)}
            </span>
          }
        />

        <div className="space-y-2.5">
          {filteredStudents.map((student, index) => {
            const current = statuses[student.id] ?? 'present';
            return (
              <div
                key={student.id}
                className="flex flex-col gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)]/35 p-3.5 transition-colors hover:bg-[var(--color-hover)]/60 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-6 text-xs font-semibold text-[var(--color-text-secondary)]">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <Avatar name={student.fullName} size="md" />
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-[var(--color-text-primary)] truncate">
                      {student.fullName}
                    </p>
                    <p className="text-xs text-[var(--color-text-secondary)]">
                      {student.enrollmentNo} • Overall Attendance:{' '}
                      <span
                        className={cn(
                          'font-semibold',
                          student.attendancePercentage < 75
                            ? 'text-[var(--color-error)]'
                            : 'text-[var(--color-success)]'
                        )}
                      >
                        {student.attendancePercentage}%
                      </span>
                    </p>
                  </div>
                </div>

                {/* Present / Absent / Late Toggles */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleStatusChange(student.id, 'present')}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all',
                      current === 'present'
                        ? 'border-[var(--color-success)] bg-[var(--color-success)]/15 text-[var(--color-success)] shadow-sm'
                        : 'border-[var(--color-border)] bg-transparent text-[var(--color-text-secondary)] hover:bg-[var(--color-hover)]'
                    )}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Present
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStatusChange(student.id, 'absent')}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all',
                      current === 'absent'
                        ? 'border-[var(--color-error)] bg-[var(--color-error)]/15 text-[var(--color-error)] shadow-sm'
                        : 'border-[var(--color-border)] bg-transparent text-[var(--color-text-secondary)] hover:bg-[var(--color-hover)]'
                    )}
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Absent
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStatusChange(student.id, 'late')}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all',
                      current === 'late'
                        ? 'border-[var(--color-warning)] bg-[var(--color-warning)]/15 text-[var(--color-warning)] shadow-sm'
                        : 'border-[var(--color-border)] bg-transparent text-[var(--color-text-secondary)] hover:bg-[var(--color-hover)]'
                    )}
                  >
                    <Clock className="h-3.5 w-3.5" />
                    Late
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex justify-end border-t border-[var(--color-border)] pt-4">
          <Button
            variant="primary"
            size="md"
            isLoading={isSaving}
            leftIcon={<UserCheck className="h-4 w-4" />}
            onClick={handleSave}
          >
            Save Attendance ({summary.present + summary.late}/{summary.total})
          </Button>
        </div>
      </Card>

      {/* Attendance History */}
      <Card>
        <CardHeader
          title="Attendance History"
          subtitle="Recently recorded attendance sessions"
          action={
            <Badge variant="neutral" size="sm">
              <History className="h-3 w-3" />
              {attendanceHistory.length} Records
            </Badge>
          }
        />
        <Table
          columns={historyColumns}
          data={attendanceHistory}
          rowKey={(row) => row.id}
          emptyTitle="No attendance history yet"
          emptyDescription="Saved attendance sessions will appear here."
        />
      </Card>
    </motion.div>
  );
}

export default FacultyAttendance;
