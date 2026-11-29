import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  Eye,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  ShieldAlert,
  UserCheck,
  Users,
} from 'lucide-react';

import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { SearchBar } from '@/components/ui/SearchBar';
import { Select } from '@/components/ui/Select';
import { Table, type Column } from '@/components/ui/Table';
import { formatDate } from '@/lib/utils';
import {
  useFacultyStore,
  type FacultyStudentRecord,
} from '@/stores/facultyStore';

export function FacultyStudents() {
  const { classes, students } = useFacultyStore();

  const [selectedClassId, setSelectedClassId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeStudent, setActiveStudent] =
    useState<FacultyStudentRecord | null>(null);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((s) => {
      if (selectedClassId !== 'all' && !s.classIds.includes(selectedClassId)) {
        return false;
      }
      if (!q) return true;
      return (
        s.fullName.toLowerCase().includes(q) ||
        s.enrollmentNo.toLowerCase().includes(q) ||
        s.studentId.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q)
      );
    });
  }, [students, selectedClassId, searchQuery]);

  const classOptions = [
    { value: 'all', label: 'All Assigned Classes' },
    ...classes.map((c) => ({
      value: c.id,
      label: `${c.subjectCode} — ${c.name}`,
    })),
  ];

  const columns: Column<FacultyStudentRecord>[] = [
    {
      key: 'fullName',
      header: 'Student',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.fullName} size="sm" />
          <div>
            <p className="font-semibold text-[var(--color-text-primary)]">
              {row.fullName}
            </p>
            <p className="text-xs text-[var(--color-text-secondary)]">
              {row.email}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'enrollmentNo',
      header: 'Enrollment No.',
      sortable: true,
      render: (row) => (
        <div>
          <p className="font-medium text-[var(--color-text-primary)]">
            {row.enrollmentNo}
          </p>
          <p className="text-xs text-[var(--color-text-secondary)]">
            ID: {row.studentId}
          </p>
        </div>
      ),
    },
    {
      key: 'semester',
      header: 'Semester',
      render: (row) => (
        <Badge variant="primary" size="sm">
          Sem {row.semester}
        </Badge>
      ),
    },
    {
      key: 'cgpa',
      header: 'CGPA',
      sortable: true,
      render: (row) => (
        <span className="font-display font-bold text-[var(--color-text-primary)]">
          {row.cgpa?.toFixed(2) ?? '—'}
        </span>
      ),
    },
    {
      key: 'attendancePercentage',
      header: 'Attendance',
      sortable: true,
      render: (row) => (
        <div className="w-32">
          <ProgressBar
            value={row.attendancePercentage}
            size="sm"
            showPercentage
            color={
              row.attendancePercentage >= 85
                ? 'success'
                : row.attendancePercentage >= 75
                  ? 'primary'
                  : 'error'
            }
          />
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Profile',
      render: (row) => (
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<Eye className="h-3.5 w-3.5" />}
          onClick={(e) => {
            e.stopPropagation();
            setActiveStudent(row);
          }}
        >
          View
        </Button>
      ),
    },
  ];

  const lowAttendanceCount = filteredStudents.filter(
    (s) => s.attendancePercentage < 75
  ).length;
  const avgCgpa = filteredStudents.length
    ? (
        filteredStudents.reduce((acc, s) => acc + (s.cgpa ?? 0), 0) /
        filteredStudents.length
      ).toFixed(2)
    : '0.00';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6 pb-8"
    >
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--color-text-primary)]">
            My Classes &amp; Students
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Browse students enrolled in your assigned courses and inspect their
            academic profiles.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge variant="primary" size="md">
            <Users className="h-3.5 w-3.5" />
            {filteredStudents.length} Students
          </Badge>
          <Badge variant="info" size="md">
            <Award className="h-3.5 w-3.5" />
            Avg CGPA: {avgCgpa}
          </Badge>
          {lowAttendanceCount > 0 && (
            <Badge variant="error" size="md" dot>
              <ShieldAlert className="h-3.5 w-3.5" />
              {lowAttendanceCount} Below 75%
            </Badge>
          )}
        </div>
      </div>

      {/* Filters */}
      <Card>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
          <div className="md:col-span-6">
            <Select
              label="Filter by Class / Subject"
              options={classOptions}
              value={selectedClassId}
              onChange={(val) => setSelectedClassId(val as string)}
            />
          </div>
          <div className="md:col-span-6">
            <SearchBar
              placeholder="Search by name, enrollment no, or email..."
              value={searchQuery}
              onChange={setSearchQuery}
              debounce={150}
            />
          </div>
        </div>
      </Card>

      {/* Student Table */}
      <Card>
        <CardHeader
          title="Enrolled Student Directory"
          subtitle="Click any student row or View button to open their complete academic profile"
        />
        <Table
          columns={columns}
          data={filteredStudents}
          rowKey={(row) => row.id}
          onRowClick={(row) => setActiveStudent(row)}
          emptyTitle="No matching students"
          emptyDescription="Try changing the class filter or search query."
        />
      </Card>

      {/* Student Profile Modal */}
      <Modal
        isOpen={!!activeStudent}
        onClose={() => setActiveStudent(null)}
        title="Student Academic Profile"
        subtitle={activeStudent?.collegeName}
        size="lg"
      >
        {activeStudent && (
          <div className="space-y-5">
            {/* Top Identity Banner */}
            <div className="flex flex-col gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)]/50 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <Avatar name={activeStudent.fullName} size="xl" online />
                <div>
                  <h3 className="font-display text-xl font-bold text-[var(--color-text-primary)]">
                    {activeStudent.fullName}
                  </h3>
                  <p className="text-sm text-[var(--color-text-secondary)]">
                    {activeStudent.enrollmentNo} • {activeStudent.studentId}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Badge variant="primary" size="sm">
                      <GraduationCap className="h-3 w-3" />
                      Semester {activeStudent.semester}
                    </Badge>
                    <Badge variant="success" size="sm">
                      CGPA: {activeStudent.cgpa?.toFixed(2)}
                    </Badge>
                    <Badge
                      variant={
                        activeStudent.attendancePercentage >= 75
                          ? 'info'
                          : 'error'
                      }
                      size="sm"
                    >
                      <UserCheck className="h-3 w-3" />
                      {activeStudent.attendancePercentage}% Attendance
                    </Badge>
                  </div>
                </div>
              </div>
            </div>

            {/* Academic & Contact Grid */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[var(--color-border)] p-4 space-y-2.5">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
                  Contact Information
                </h4>
                <div className="flex items-center gap-2 text-sm text-[var(--color-text-primary)]">
                  <Mail className="h-4 w-4 text-[var(--color-primary)] shrink-0" />
                  <span className="truncate">{activeStudent.email}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-[var(--color-text-primary)]">
                  <Phone className="h-4 w-4 text-[var(--color-primary)] shrink-0" />
                  <span>{activeStudent.phone}</span>
                </div>
                <div className="flex items-start gap-2 text-sm text-[var(--color-text-secondary)]">
                  <MapPin className="h-4 w-4 text-[var(--color-primary)] shrink-0 mt-0.5" />
                  <span>{activeStudent.currentAddress}</span>
                </div>
              </div>

              <div className="rounded-xl border border-[var(--color-border)] p-4 space-y-2.5">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
                  Academic &amp; Guardian Details
                </h4>
                <p className="text-sm text-[var(--color-text-primary)]">
                  <span className="text-[var(--color-text-secondary)]">
                    Batch:{' '}
                  </span>
                  {activeStudent.admissionYear} –{' '}
                  {activeStudent.expectedGradYear}
                </p>
                <p className="text-sm text-[var(--color-text-primary)]">
                  <span className="text-[var(--color-text-secondary)]">
                    Total Credits:{' '}
                  </span>
                  {activeStudent.totalCredits ?? 0}
                </p>
                <p className="text-sm text-[var(--color-text-primary)]">
                  <span className="text-[var(--color-text-secondary)]">
                    Date of Birth:{' '}
                  </span>
                  {formatDate(activeStudent.dateOfBirth)}
                </p>
                <p className="text-sm text-[var(--color-text-primary)]">
                  <span className="text-[var(--color-text-secondary)]">
                    Guardian:{' '}
                  </span>
                  {activeStudent.guardianName} ({activeStudent.guardianRelation}) •{' '}
                  {activeStudent.guardianPhone}
                </p>
              </div>
            </div>

            {/* Skills */}
            {activeStudent.skills && activeStudent.skills.length > 0 && (
              <div className="rounded-xl border border-[var(--color-border)] p-4">
                <h4 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
                  Technical Skills
                </h4>
                <div className="flex flex-wrap gap-2">
                  {activeStudent.skills.map((skill) => (
                    <Badge key={skill} variant="neutral" size="md">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </motion.div>
  );
}

export default FacultyStudents;
