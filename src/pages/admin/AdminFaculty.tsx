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
  Users,
  Mail,
  Phone,
  BookOpen,
  Calendar,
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
import { formatDate } from '@/lib/utils';

type FacultyStatus = 'active' | 'on_leave' | 'visiting';

interface AdminFacultyRow {
  id: string;
  employeeId: string;
  fullName: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  qualification: string;
  subjectsCount: number;
  joiningDate: string;
  status: FacultyStatus;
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

const DESIGNATION_OPTIONS: SelectOption[] = [
  { value: 'Professor & HOD', label: 'Professor & HOD' },
  { value: 'Professor', label: 'Professor' },
  { value: 'Associate Professor', label: 'Associate Professor' },
  { value: 'Assistant Professor', label: 'Assistant Professor' },
  { value: 'Visiting Faculty', label: 'Visiting Faculty' },
];

const STATUS_OPTIONS: SelectOption[] = [
  { value: 'active', label: 'Active' },
  { value: 'on_leave', label: 'On Leave' },
  { value: 'visiting', label: 'Visiting' },
];

const INITIAL_FACULTY: AdminFacultyRow[] = [
  {
    id: 'fac-1',
    employeeId: 'NXF-104',
    fullName: 'Dr. Meenakshi Iyer',
    email: 'meenakshi.iyer@nexora.edu.in',
    phone: '+91 98451 22334',
    department: 'AI & DS',
    designation: 'Professor & HOD',
    qualification: 'Ph.D. (IIT Madras)',
    subjectsCount: 3,
    joiningDate: '2018-07-15',
    status: 'active',
  },
  {
    id: 'fac-2',
    employeeId: 'NXF-112',
    fullName: 'Prof. Vikramaditya Rao',
    email: 'vikram.rao@nexora.edu.in',
    phone: '+91 98220 44551',
    department: 'CSE',
    designation: 'Professor & HOD',
    qualification: 'Ph.D. (IISc Bangalore)',
    subjectsCount: 4,
    joiningDate: '2016-08-01',
    status: 'active',
  },
  {
    id: 'fac-3',
    employeeId: 'NXF-138',
    fullName: 'Dr. Siddharth Menon',
    email: 'siddharth.menon@nexora.edu.in',
    phone: '+91 97400 88990',
    department: 'ECE',
    designation: 'Associate Professor',
    qualification: 'Ph.D. (NIT Trichy)',
    subjectsCount: 3,
    joiningDate: '2020-01-10',
    status: 'active',
  },
  {
    id: 'fac-4',
    employeeId: 'NXF-155',
    fullName: 'Anjali Deshpande',
    email: 'anjali.deshpande@nexora.edu.in',
    phone: '+91 98900 11229',
    department: 'IT',
    designation: 'Assistant Professor',
    qualification: 'M.Tech (COEP)',
    subjectsCount: 4,
    joiningDate: '2022-06-20',
    status: 'on_leave',
  },
  {
    id: 'fac-5',
    employeeId: 'NXF-169',
    fullName: 'Dr. Harishankar Joshi',
    email: 'harishankar.joshi@nexora.edu.in',
    phone: '+91 99210 66778',
    department: 'MECH',
    designation: 'Professor',
    qualification: 'Ph.D. (IIT Bombay)',
    subjectsCount: 3,
    joiningDate: '2019-03-12',
    status: 'active',
  },
  {
    id: 'fac-6',
    employeeId: 'NXF-181',
    fullName: 'Kavita Subramanian',
    email: 'kavita.subramanian@nexora.edu.in',
    phone: '+91 98400 55443',
    department: 'MBA',
    designation: 'Visiting Faculty',
    qualification: 'MBA (IIM Ahmedabad)',
    subjectsCount: 2,
    joiningDate: '2024-09-01',
    status: 'visiting',
  },
];

const facultySchema = z.object({
  employeeId: z.string().min(3, 'Employee ID is required'),
  fullName: z.string().min(3, 'Full name is required'),
  email: z.string().email('Valid email required'),
  phone: z.string().min(8, 'Phone number required'),
  department: z.string().min(1, 'Department is required'),
  designation: z.string().min(1, 'Designation is required'),
  qualification: z.string().min(2, 'Qualification is required'),
  subjectsCount: z.coerce.number().min(1).max(8),
  joiningDate: z.string().min(1, 'Joining date is required'),
  status: z.enum(['active', 'on_leave', 'visiting']),
});

type FacultyFormValues = z.infer<typeof facultySchema>;

const statusBadgeMap: Record<FacultyStatus, { label: string; variant: BadgeVariant }> = {
  active: { label: 'Active', variant: 'success' },
  on_leave: { label: 'On Leave', variant: 'warning' },
  visiting: { label: 'Visiting', variant: 'info' },
};

export default function AdminFaculty() {
  const [facultyList, setFacultyList] = useState<AdminFacultyRow[]>(INITIAL_FACULTY);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState<string>('all');
  const [designationFilter, setDesignationFilter] = useState<string>('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingFaculty, setEditingFaculty] = useState<AdminFacultyRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminFacultyRow | null>(null);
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
  } = useForm<FacultyFormValues>({
    resolver: zodResolver(facultySchema) as unknown as Resolver<FacultyFormValues>,
    defaultValues: {
      employeeId: '',
      fullName: '',
      email: '',
      phone: '',
      department: 'CSE',
      designation: 'Assistant Professor',
      qualification: '',
      subjectsCount: 3,
      joiningDate: '2026-07-01',
      status: 'active',
    },
  });

  const filteredFaculty = useMemo(() => {
    const q = search.trim().toLowerCase();
    return facultyList.filter((f) => {
      const matchesSearch =
        !q ||
        f.fullName.toLowerCase().includes(q) ||
        f.employeeId.toLowerCase().includes(q) ||
        f.email.toLowerCase().includes(q);
      const matchesDept = deptFilter === 'all' || f.department === deptFilter;
      const matchesDesig = designationFilter === 'all' || f.designation === designationFilter;
      return matchesSearch && matchesDept && matchesDesig;
    });
  }, [facultyList, search, deptFilter, designationFilter]);

  const openAddModal = () => {
    setEditingFaculty(null);
    reset({
      employeeId: `NXF-${190 + facultyList.length}`,
      fullName: '',
      email: '',
      phone: '+91 ',
      department: 'CSE',
      designation: 'Assistant Professor',
      qualification: 'Ph.D.',
      subjectsCount: 3,
      joiningDate: new Date().toISOString().split('T')[0],
      status: 'active',
    });
    setCreateLogin(true);
    setLoginPassword(generateStrongPassword());
    setModalOpen(true);
  };

  const openEditModal = (faculty: AdminFacultyRow) => {
    setEditingFaculty(faculty);
    reset({
      employeeId: faculty.employeeId,
      fullName: faculty.fullName,
      email: faculty.email,
      phone: faculty.phone,
      department: faculty.department,
      designation: faculty.designation,
      qualification: faculty.qualification,
      subjectsCount: faculty.subjectsCount,
      joiningDate: faculty.joiningDate,
      status: faculty.status,
    });
    setCreateLogin(true);
    setLoginPassword(generateStrongPassword());
    setModalOpen(true);
  };

  const onSubmit = async (data: FacultyFormValues) => {
    if (editingFaculty) {
      setFacultyList((prev) =>
        prev.map((f) => (f.id === editingFaculty.id ? { ...f, ...data } : f)),
      );
      toast.success(`Updated faculty profile for ${data.fullName}`);
      setModalOpen(false);
    } else {
      if (createLogin && loginPassword.length < 6) {
        toast.error('Staff login password must be at least 6 characters');
        return;
      }
      if (createLogin) {
        try {
          await createAccount({
            loginId: data.employeeId,
            email: data.email,
            displayName: data.fullName,
            role: 'faculty',
            password: loginPassword,
            department: data.department,
            isOnboarded: true,
            createdBy: currentUser?.displayName || 'Admin',
          });
        } catch (err: any) {
          toast.error(err?.message || 'Could not create staff login credentials');
          return;
        }
      }
      const newMember: AdminFacultyRow = {
        id: `fac-${Date.now()}`,
        ...data,
      };
      setFacultyList((prev) => [newMember, ...prev]);
      toast.success(
        createLogin
          ? `Added ${data.fullName} & created staff login (${data.employeeId})`
          : `Added ${data.fullName} to faculty directory`,
      );
      setModalOpen(false);
    }
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setFacultyList((prev) => prev.filter((f) => f.id !== deleteTarget.id));
    toast.success(`Removed ${deleteTarget.fullName} from faculty directory`);
    setDeleteTarget(null);
  };

  const columns: Column<AdminFacultyRow>[] = [
    {
      key: 'fullName',
      header: 'Faculty Member',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.fullName} size="sm" />
          <div className="min-w-0">
            <p className="font-semibold text-[var(--color-text-primary)] truncate">
              {row.fullName}
            </p>
            <p className="text-xs text-[var(--color-text-secondary)] font-mono">
              {row.employeeId} • {row.qualification}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'department',
      header: 'Department & Role',
      render: (row) => (
        <div>
          <p className="font-medium text-[var(--color-text-primary)]">{row.designation}</p>
          <p className="text-xs text-[var(--color-text-secondary)]">Dept: {row.department}</p>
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
      key: 'subjectsCount',
      header: 'Load & Joining',
      render: (row) => (
        <div className="space-y-0.5 text-xs">
          <p className="flex items-center gap-1.5 font-medium text-[var(--color-text-primary)]">
            <BookOpen className="h-3 w-3 text-[var(--color-primary)]" />
            {row.subjectsCount} Subjects
          </p>
          <p className="flex items-center gap-1.5 text-[var(--color-text-secondary)]">
            <Calendar className="h-3 w-3" />
            Joined {formatDate(row.joiningDate)}
          </p>
        </div>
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
            onClick={() => openEditModal(row)}
            aria-label={`Edit ${row.fullName}`}
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setDeleteTarget(row)}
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
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--color-cyan)] mb-1">
            <Users className="h-4 w-4" />
            Faculty Management
          </div>
          <h1 className="text-2xl font-bold font-display text-[var(--color-text-primary)]">
            Faculty Directory
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Manage teaching staff, designations, subject allocations, and department assignments.
          </p>
        </div>

        <Button
          variant="primary"
          leftIcon={<UserPlus className="h-4 w-4" />}
          onClick={openAddModal}
        >
          Add Faculty
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-6">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search by faculty name, ID, or email..."
              debounce={150}
            />
          </div>
          <div className="md:col-span-3">
            <Select
              value={deptFilter}
              onChange={(val) => setDeptFilter(String(val))}
              options={[{ value: 'all', label: 'All Departments' }, ...DEPARTMENT_OPTIONS]}
              placeholder="Department"
            />
          </div>
          <div className="md:col-span-3">
            <Select
              value={designationFilter}
              onChange={(val) => setDesignationFilter(String(val))}
              options={[{ value: 'all', label: 'All Designations' }, ...DESIGNATION_OPTIONS]}
              placeholder="Designation"
            />
          </div>
        </div>
      </Card>

      {/* Table */}
      <Card noPadding className="overflow-hidden">
        <Table
          columns={columns}
          data={filteredFaculty}
          rowKey={(row) => row.id}
          emptyTitle="No faculty members found"
          emptyDescription="Try clearing your search or department filters."
          containerClassName="border-0 rounded-none"
        />
      </Card>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingFaculty ? 'Edit Faculty Member' : 'Add Faculty Member'}
        subtitle={
          editingFaculty
            ? `Editing ${editingFaculty.employeeId}`
            : 'Onboard a new faculty member to NEXORA'
        }
        size="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Employee ID"
              placeholder="NXF-190"
              error={errors.employeeId?.message}
              {...register('employeeId')}
            />
            <Input
              label="Full Name"
              placeholder="Dr. Ananya Rao"
              error={errors.fullName?.message}
              {...register('fullName')}
            />
            <Input
              label="Email Address"
              type="email"
              placeholder="faculty@nexora.edu.in"
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label="Phone Number"
              placeholder="+91 98451 22334"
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
            <Controller
              name="designation"
              control={control}
              render={({ field }) => (
                <Select
                  label="Designation"
                  options={DESIGNATION_OPTIONS}
                  value={field.value}
                  onChange={(val) => field.onChange(String(val))}
                  error={errors.designation?.message}
                />
              )}
            />
            <Input
              label="Highest Qualification"
              placeholder="Ph.D. (IIT Bombay)"
              error={errors.qualification?.message}
              {...register('qualification')}
            />
            <Input
              label="Assigned Subjects"
              type="number"
              min={1}
              max={8}
              error={errors.subjectsCount?.message}
              {...register('subjectsCount')}
            />
            <Input
              label="Joining Date"
              type="date"
              error={errors.joiningDate?.message}
              {...register('joiningDate')}
            />
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <Select
                  label="Status"
                  options={STATUS_OPTIONS}
                  value={field.value}
                  onChange={(val) => field.onChange(String(val))}
                  error={errors.status?.message}
                />
              )}
            />
          </div>

          {!editingFaculty && (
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
                  <span>Create Staff Login ID &amp; Password</span>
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
                    <span>Login ID will match Employee ID &amp; Email above.</span>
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
              {editingFaculty ? 'Save Changes' : 'Add Faculty'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Remove Faculty Member?"
        message={
          deleteTarget
            ? `Are you sure you want to remove ${deleteTarget.fullName} (${deleteTarget.employeeId}) from the faculty directory?`
            : ''
        }
        confirmLabel="Remove Faculty"
        danger
      />
    </motion.div>
  );
}
