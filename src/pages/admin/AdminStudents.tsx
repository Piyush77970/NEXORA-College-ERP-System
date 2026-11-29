import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useForm, Controller, type Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import {
  UserPlus,
  Pencil,
  Trash2,
  Download,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  KeyRound,
  Sparkles,
} from 'lucide-react';
import { useAccountsStore, generateStrongPassword } from '@/stores/accountsStore';
import { useAuthStore } from '@/stores/authStore';

import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { SearchBar } from '@/components/ui/SearchBar';
import { Select, type SelectOption } from '@/components/ui/Select';
import { Table, type Column } from '@/components/ui/Table';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Avatar } from '@/components/ui/Avatar';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { cn } from '@/lib/utils';

type StudentStatus = 'active' | 'probation' | 'graduated' | 'suspended';

interface AdminStudentRow {
  id: string;
  enrollmentNo: string;
  fullName: string;
  email: string;
  phone: string;
  department: string;
  course: string;
  semester: number;
  cgpa: number;
  status: StudentStatus;
  admissionYear: number;
}

const DEPARTMENT_OPTIONS: SelectOption[] = [
  { value: 'CSE', label: 'Computer Science (CSE)' },
  { value: 'ECE', label: 'Electronics & Comm. (ECE)' },
  { value: 'MECH', label: 'Mechanical Engg. (MECH)' },
  { value: 'CIVIL', label: 'Civil Engg. (CIVIL)' },
  { value: 'IT', label: 'Information Tech. (IT)' },
  { value: 'AI & DS', label: 'AI & Data Science' },
  { value: 'MBA', label: 'Management (MBA)' },
];

const STATUS_OPTIONS: SelectOption[] = [
  { value: 'active', label: 'Active' },
  { value: 'probation', label: 'Probation' },
  { value: 'graduated', label: 'Graduated' },
  { value: 'suspended', label: 'Suspended' },
];

const INITIAL_STUDENTS: AdminStudentRow[] = [
  {
    id: 'stu-1',
    enrollmentNo: 'NX24CSE001',
    fullName: 'Aarav Sharma',
    email: 'aarav.sharma@nexora.edu.in',
    phone: '+91 98765 43210',
    department: 'CSE',
    course: 'B.Tech CSE',
    semester: 5,
    cgpa: 9.14,
    status: 'active',
    admissionYear: 2024,
  },
  {
    id: 'stu-2',
    enrollmentNo: 'NX24ECE018',
    fullName: 'Diya Deshmukh',
    email: 'diya.deshmukh@nexora.edu.in',
    phone: '+91 98230 11223',
    department: 'ECE',
    course: 'B.Tech ECE',
    semester: 5,
    cgpa: 8.76,
    status: 'active',
    admissionYear: 2024,
  },
  {
    id: 'stu-3',
    enrollmentNo: 'NX23MECH042',
    fullName: 'Rohan Verma',
    email: 'rohan.verma@nexora.edu.in',
    phone: '+91 97654 22110',
    department: 'MECH',
    course: 'B.Tech Mechanical',
    semester: 7,
    cgpa: 7.45,
    status: 'probation',
    admissionYear: 2023,
  },
  {
    id: 'stu-4',
    enrollmentNo: 'NX25AIDS009',
    fullName: 'Ananya Krishnan',
    email: 'ananya.krishnan@nexora.edu.in',
    phone: '+91 99001 44556',
    department: 'AI & DS',
    course: 'B.Tech AI & DS',
    semester: 3,
    cgpa: 9.42,
    status: 'active',
    admissionYear: 2025,
  },
  {
    id: 'stu-5',
    enrollmentNo: 'NX24IT031',
    fullName: 'Kabir Malhotra',
    email: 'kabir.malhotra@nexora.edu.in',
    phone: '+91 98111 77889',
    department: 'IT',
    course: 'B.Tech IT',
    semester: 5,
    cgpa: 8.21,
    status: 'active',
    admissionYear: 2024,
  },
  {
    id: 'stu-6',
    enrollmentNo: 'NX22CIV014',
    fullName: 'Sneha Patil',
    email: 'sneha.patil@nexora.edu.in',
    phone: '+91 97300 66554',
    department: 'CIVIL',
    course: 'B.Tech Civil',
    semester: 8,
    cgpa: 8.95,
    status: 'graduated',
    admissionYear: 2022,
  },
  {
    id: 'stu-7',
    enrollmentNo: 'NX25MBA004',
    fullName: 'Vivaan Kapoor',
    email: 'vivaan.kapoor@nexora.edu.in',
    phone: '+91 98450 99887',
    department: 'MBA',
    course: 'MBA Finance',
    semester: 3,
    cgpa: 8.64,
    status: 'active',
    admissionYear: 2025,
  },
  {
    id: 'stu-8',
    enrollmentNo: 'NX23CSE087',
    fullName: 'Ishaan Gupta',
    email: 'ishaan.gupta@nexora.edu.in',
    phone: '+91 99100 33445',
    department: 'CSE',
    course: 'B.Tech CSE',
    semester: 7,
    cgpa: 6.18,
    status: 'suspended',
    admissionYear: 2023,
  },
  {
    id: 'stu-9',
    enrollmentNo: 'NX24ECE052',
    fullName: 'Meera Nair',
    email: 'meera.nair@nexora.edu.in',
    phone: '+91 98950 12345',
    department: 'ECE',
    course: 'B.Tech ECE',
    semester: 5,
    cgpa: 9.05,
    status: 'active',
    admissionYear: 2024,
  },
  {
    id: 'stu-10',
    enrollmentNo: 'NX25CSE029',
    fullName: 'Arjun Reddy',
    email: 'arjun.reddy@nexora.edu.in',
    phone: '+91 98480 54321',
    department: 'CSE',
    course: 'B.Tech CSE',
    semester: 3,
    cgpa: 8.53,
    status: 'active',
    admissionYear: 2025,
  },
];

const studentSchema = z.object({
  enrollmentNo: z.string().min(4, 'Enrollment number is required'),
  fullName: z.string().min(3, 'Full name must be at least 3 characters'),
  email: z.string().email('Enter a valid email address'),
  phone: z.string().min(8, 'Valid phone number is required'),
  department: z.string().min(1, 'Select a department'),
  course: z.string().min(2, 'Course name is required'),
  semester: z.coerce.number().min(1, 'Min 1').max(8, 'Max 8'),
  cgpa: z.coerce.number().min(0, 'Min 0').max(10, 'Max 10'),
  status: z.enum(['active', 'probation', 'graduated', 'suspended']),
  admissionYear: z.coerce.number().min(2018).max(2027),
});

type StudentFormValues = z.infer<typeof studentSchema>;

const statusBadgeMap: Record<StudentStatus, { label: string; variant: BadgeVariant }> = {
  active: { label: 'Active', variant: 'success' },
  probation: { label: 'Probation', variant: 'warning' },
  graduated: { label: 'Graduated', variant: 'info' },
  suspended: { label: 'Suspended', variant: 'error' },
};

const PAGE_SIZE = 6;

export default function AdminStudents() {
  const [students, setStudents] = useState<AdminStudentRow[]>(INITIAL_STUDENTS);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<AdminStudentRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminStudentRow | null>(null);
  const [createLogin, setCreateLogin] = useState(true);
  const [loginPassword, setLoginPassword] = useState(() => generateStrongPassword());
  const createAccount = useAccountsStore((s) => s.createAccount);
  const currentUser = useAuthStore((s) => s.user);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<StudentFormValues>({
    resolver: zodResolver(studentSchema) as unknown as Resolver<StudentFormValues>,
    defaultValues: {
      enrollmentNo: '',
      fullName: '',
      email: '',
      phone: '',
      department: 'CSE',
      course: 'B.Tech CSE',
      semester: 1,
      cgpa: 8.0,
      status: 'active',
      admissionYear: 2026,
    },
  });

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      const matchesSearch =
        !q ||
        s.fullName.toLowerCase().includes(q) ||
        s.enrollmentNo.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q);
      const matchesDept = deptFilter === 'all' || s.department === deptFilter;
      const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [students, search, deptFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedStudents = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredStudents.slice(start, start + PAGE_SIZE);
  }, [filteredStudents, currentPage]);

  const openAddModal = () => {
    setEditingStudent(null);
    reset({
      enrollmentNo: `NX26CSE${String(students.length + 1).padStart(3, '0')}`,
      fullName: '',
      email: '',
      phone: '+91 ',
      department: 'CSE',
      course: 'B.Tech CSE',
      semester: 1,
      cgpa: 8.5,
      status: 'active',
      admissionYear: 2026,
    });
    setCreateLogin(true);
    setLoginPassword(generateStrongPassword());
    setModalOpen(true);
  };

  const openEditModal = (student: AdminStudentRow) => {
    setEditingStudent(student);
    reset({
      enrollmentNo: student.enrollmentNo,
      fullName: student.fullName,
      email: student.email,
      phone: student.phone,
      department: student.department,
      course: student.course,
      semester: student.semester,
      cgpa: student.cgpa,
      status: student.status,
      admissionYear: student.admissionYear,
    });
    setCreateLogin(true);
    setLoginPassword(generateStrongPassword());
    setModalOpen(true);
  };

  const onSubmit = async (data: StudentFormValues) => {
    if (editingStudent) {
      setStudents((prev) =>
        prev.map((s) => (s.id === editingStudent.id ? { ...s, ...data } : s)),
      );
      toast.success(`Updated record for ${data.fullName}`);
      setModalOpen(false);
    } else {
      if (createLogin && loginPassword.length < 6) {
        toast.error('Student login password must be at least 6 characters');
        return;
      }
      if (createLogin) {
        try {
          await createAccount({
            loginId: data.enrollmentNo,
            email: data.email,
            displayName: data.fullName,
            role: 'student',
            password: loginPassword,
            department: data.department,
            isOnboarded: true,
            createdBy: currentUser?.displayName || 'Admin',
          });
        } catch (err: any) {
          toast.error(err?.message || 'Could not create student login credentials');
          return;
        }
      }
      const newStudent: AdminStudentRow = {
        id: `stu-${Date.now()}`,
        ...data,
      };
      setStudents((prev) => [newStudent, ...prev]);
      toast.success(
        createLogin
          ? `Enrolled ${data.fullName} & created login (${data.enrollmentNo})`
          : `Enrolled ${data.fullName} successfully`,
      );
      setModalOpen(false);
    }
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setStudents((prev) => prev.filter((s) => s.id !== deleteTarget.id));
    toast.success(`Removed ${deleteTarget.fullName} from directory`);
    setDeleteTarget(null);
  };

  const handleExportCSV = () => {
    toast.success(`Exported ${filteredStudents.length} student records to CSV`);
  };

  const columns: Column<AdminStudentRow>[] = [
    {
      key: 'fullName',
      header: 'Student',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.fullName} size="sm" />
          <div className="min-w-0">
            <p className="font-semibold text-[var(--color-text-primary)] truncate">
              {row.fullName}
            </p>
            <p className="text-xs text-[var(--color-text-secondary)] font-mono">
              {row.enrollmentNo}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'department',
      header: 'Program & Dept',
      render: (row) => (
        <div>
          <p className="font-medium text-[var(--color-text-primary)]">{row.course}</p>
          <p className="text-xs text-[var(--color-text-secondary)]">
            Dept: {row.department} • Sem {row.semester}
          </p>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Contact',
      render: (row) => (
        <div className="space-y-0.5 text-xs text-[var(--color-text-secondary)]">
          <p className="flex items-center gap-1.5 text-[var(--color-text-primary)]">
            <Mail className="h-3 w-3 text-[var(--color-text-secondary)]" />
            {row.email}
          </p>
          <p className="flex items-center gap-1.5">
            <Phone className="h-3 w-3" />
            {row.phone}
          </p>
        </div>
      ),
    },
    {
      key: 'cgpa',
      header: 'CGPA',
      sortable: true,
      render: (row) => (
        <span className="font-semibold text-[var(--color-text-primary)]">
          {row.cgpa.toFixed(2)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => {
        const badge = statusBadgeMap[row.status];
        return (
          <Badge variant={badge.variant} size="sm" dot>
            {badge.label}
          </Badge>
        );
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      headerClassName: 'text-right',
      className: 'text-right',
      render: (row) => (
        <div className="inline-flex items-center justify-end gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              openEditModal(row);
            }}
            aria-label={`Edit ${row.fullName}`}
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              setDeleteTarget(row);
            }}
            className="text-[var(--color-error)] hover:bg-[var(--color-error)]/10"
            aria-label={`Delete ${row.fullName}`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--color-primary)] mb-1">
            <GraduationCap className="h-4 w-4" />
            Student Directory
          </div>
          <h1 className="text-2xl font-bold font-display text-[var(--color-text-primary)]">
            Manage Students
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)]">
            View, enroll, update, and filter student records across all departments.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            leftIcon={<Download className="h-4 w-4" />}
            onClick={handleExportCSV}
          >
            Export CSV
          </Button>
          <Button
            variant="primary"
            leftIcon={<UserPlus className="h-4 w-4" />}
            onClick={openAddModal}
          >
            Add Student
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-6">
            <SearchBar
              value={search}
              onChange={(val) => {
                setSearch(val);
                setPage(1);
              }}
              placeholder="Search by name, enrollment no, or email..."
              debounce={150}
            />
          </div>
          <div className="md:col-span-3">
            <Select
              value={deptFilter}
              onChange={(val) => {
                setDeptFilter(String(val));
                setPage(1);
              }}
              options={[{ value: 'all', label: 'All Departments' }, ...DEPARTMENT_OPTIONS]}
              placeholder="Department"
            />
          </div>
          <div className="md:col-span-3">
            <Select
              value={statusFilter}
              onChange={(val) => {
                setStatusFilter(String(val));
                setPage(1);
              }}
              options={[{ value: 'all', label: 'All Statuses' }, ...STATUS_OPTIONS]}
              placeholder="Status"
            />
          </div>
        </div>
      </Card>

      {/* Table & Pagination */}
      <Card noPadding className="overflow-hidden">
        <Table
          columns={columns}
          data={paginatedStudents}
          rowKey={(row) => row.id}
          emptyTitle="No students match your filters"
          emptyDescription="Try adjusting your search query or department filter."
          containerClassName="border-0 rounded-none"
        />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3.5 border-t border-[var(--color-border)] bg-[var(--color-surface-secondary)]/40">
          <p className="text-xs text-[var(--color-text-secondary)]">
            Showing{' '}
            <span className="font-semibold text-[var(--color-text-primary)]">
              {filteredStudents.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1}
            </span>
            –
            <span className="font-semibold text-[var(--color-text-primary)]">
              {Math.min(currentPage * PAGE_SIZE, filteredStudents.length)}
            </span>{' '}
            of{' '}
            <span className="font-semibold text-[var(--color-text-primary)]">
              {filteredStudents.length}
            </span>{' '}
            students
          </p>

          <div className="flex items-center gap-1.5">
            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              leftIcon={<ChevronLeft className="h-3.5 w-3.5" />}
            >
              Prev
            </Button>
            {Array.from({ length: totalPages }).map((_, idx) => {
              const pageNum = idx + 1;
              return (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setPage(pageNum)}
                  className={cn(
                    'h-8 w-8 rounded-lg text-xs font-semibold transition-colors',
                    pageNum === currentPage
                      ? 'bg-[var(--color-primary)] text-[var(--color-primary-foreground)]'
                      : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-hover)]',
                  )}
                >
                  {pageNum}
                </button>
              );
            })}
            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              rightIcon={<ChevronRight className="h-3.5 w-3.5" />}
            >
              Next
            </Button>
          </div>
        </div>
      </Card>

      {/* Add / Edit Student Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingStudent ? 'Edit Student Record' : 'Enroll New Student'}
        subtitle={
          editingStudent
            ? `Updating profile for ${editingStudent.enrollmentNo}`
            : 'Enter academic and contact details for the new student'
        }
        size="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Enrollment No"
              placeholder="NX26CSE001"
              error={errors.enrollmentNo?.message}
              {...register('enrollmentNo')}
            />
            <Input
              label="Full Name"
              placeholder="Aarav Sharma"
              error={errors.fullName?.message}
              {...register('fullName')}
            />
            <Input
              label="Email Address"
              type="email"
              placeholder="student@nexora.edu.in"
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label="Phone Number"
              placeholder="+91 98765 43210"
              error={errors.phone?.message}
              {...register('phone')}
            />
            <Controller
              name="department"
              control={control}
              render={({ field }) => (
                <Select
                  label="Department"
                  options={DEPARTMENT_OPTIONS}
                  value={field.value}
                  onChange={(val) => field.onChange(String(val))}
                  error={errors.department?.message}
                />
              )}
            />
            <Input
              label="Course / Program"
              placeholder="B.Tech CSE"
              error={errors.course?.message}
              {...register('course')}
            />
            <Input
              label="Current Semester"
              type="number"
              min={1}
              max={8}
              error={errors.semester?.message}
              {...register('semester')}
            />
            <Input
              label="CGPA"
              type="number"
              step="0.01"
              min={0}
              max={10}
              error={errors.cgpa?.message}
              {...register('cgpa')}
            />
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <Select
                  label="Academic Status"
                  options={STATUS_OPTIONS}
                  value={field.value}
                  onChange={(val) => field.onChange(String(val))}
                  error={errors.status?.message}
                />
              )}
            />
            <Input
              label="Admission Year"
              type="number"
              min={2018}
              max={2027}
              error={errors.admissionYear?.message}
              {...register('admissionYear')}
            />
          </div>

          {!editingStudent && (
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)]/50 p-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <label className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[var(--color-text-primary)] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={createLogin}
                    onChange={(e) => setCreateLogin(e.target.checked)}
                    className="h-4 w-4 rounded border-[var(--color-border)] text-[var(--color-primary)]"
                  />
                  <KeyRound className="h-4 w-4 text-[var(--color-primary)]" />
                  <span>Create Portal Login ID &amp; Password</span>
                </label>
                {createLogin && (
                  <button
                    type="button"
                    onClick={() => setLoginPassword(generateStrongPassword())}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
                  >
                    <Sparkles className="h-3 w-3" />
                    Generate Password
                  </button>
                )}
              </div>

              {createLogin && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="text-xs text-[var(--color-text-secondary)] flex flex-col justify-center">
                    <span>Login ID will match Enrollment No &amp; Email above.</span>
                  </div>
                  <Input
                    label="Initial Password"
                    type="text"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                  />
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--color-border)]">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              {editingStudent ? 'Save Changes' : 'Enroll Student'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Student Record?"
        message={
          deleteTarget
            ? `Are you sure you want to permanently remove ${deleteTarget.fullName} (${deleteTarget.enrollmentNo})?`
            : ''
        }
        confirmLabel="Delete Student"
        danger
      />
    </motion.div>
  );
}
