import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useForm, type Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import {
  Building2,
  Plus,
  Pencil,
  Users,
  GraduationCap,
  BookOpen,
  UserCheck,
} from 'lucide-react';

import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { SearchBar } from '@/components/ui/SearchBar';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';

interface DepartmentItem {
  id: string;
  code: string;
  name: string;
  hodName: string;
  hodEmail: string;
  facultyCount: number;
  studentCount: number;
  coursesCount: number;
  establishedYear: number;
  description: string;
}

const INITIAL_DEPARTMENTS: DepartmentItem[] = [
  {
    id: 'dept-cse',
    code: 'CSE',
    name: 'Computer Science & Engineering',
    hodName: 'Prof. Vikramaditya Rao',
    hodEmail: 'hod.cse@nexora.edu.in',
    facultyCount: 38,
    studentCount: 580,
    coursesCount: 6,
    establishedYear: 2008,
    description: 'Core computing, distributed systems, cloud architecture, and software engineering.',
  },
  {
    id: 'dept-aids',
    code: 'AI & DS',
    name: 'Artificial Intelligence & Data Science',
    hodName: 'Dr. Meenakshi Iyer',
    hodEmail: 'hod.aids@nexora.edu.in',
    facultyCount: 24,
    studentCount: 260,
    coursesCount: 4,
    establishedYear: 2021,
    description: 'Machine learning, deep neural networks, NLP, and big data analytics.',
  },
  {
    id: 'dept-ece',
    code: 'ECE',
    name: 'Electronics & Communication',
    hodName: 'Dr. Siddharth Menon',
    hodEmail: 'hod.ece@nexora.edu.in',
    facultyCount: 30,
    studentCount: 420,
    coursesCount: 5,
    establishedYear: 2008,
    description: 'VLSI design, embedded systems, signal processing, and IoT networks.',
  },
  {
    id: 'dept-it',
    code: 'IT',
    name: 'Information Technology',
    hodName: 'Dr. Nandini Kulkarni',
    hodEmail: 'hod.it@nexora.edu.in',
    facultyCount: 26,
    studentCount: 360,
    coursesCount: 4,
    establishedYear: 2011,
    description: 'Enterprise systems, cybersecurity, full-stack web engineering, and DevOps.',
  },
  {
    id: 'dept-mech',
    code: 'MECH',
    name: 'Mechanical Engineering',
    hodName: 'Dr. Harishankar Joshi',
    hodEmail: 'hod.mech@nexora.edu.in',
    facultyCount: 28,
    studentCount: 340,
    coursesCount: 4,
    establishedYear: 2009,
    description: 'Robotics, CAD/CAM, thermal engineering, and sustainable manufacturing.',
  },
  {
    id: 'dept-civil',
    code: 'CIVIL',
    name: 'Civil Engineering',
    hodName: 'Dr. Prakash Deshmukh',
    hodEmail: 'hod.civil@nexora.edu.in',
    facultyCount: 22,
    studentCount: 290,
    coursesCount: 3,
    establishedYear: 2010,
    description: 'Structural engineering, smart cities, geotechnics, and green infrastructure.',
  },
  {
    id: 'dept-mba',
    code: 'MBA',
    name: 'School of Management',
    hodName: 'Dr. Shalini Verma',
    hodEmail: 'hod.mba@nexora.edu.in',
    facultyCount: 18,
    studentCount: 200,
    coursesCount: 2,
    establishedYear: 2014,
    description: 'Finance, business analytics, marketing strategy, and operations leadership.',
  },
];

const departmentSchema = z.object({
  code: z.string().min(2, 'Department code is required').max(10),
  name: z.string().min(3, 'Department name is required'),
  hodName: z.string().min(3, 'HOD name is required'),
  hodEmail: z.string().email('Valid HOD email required'),
  facultyCount: z.coerce.number().min(1),
  studentCount: z.coerce.number().min(0),
  coursesCount: z.coerce.number().min(1),
  establishedYear: z.coerce.number().min(1980).max(2027),
  description: z.string().min(10, 'Provide a brief description'),
});

type DepartmentFormValues = z.infer<typeof departmentSchema>;

export default function AdminDepartments() {
  const [departments, setDepartments] = useState<DepartmentItem[]>(INITIAL_DEPARTMENTS);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<DepartmentItem | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<DepartmentFormValues>({
    resolver: zodResolver(departmentSchema) as unknown as Resolver<DepartmentFormValues>,
    defaultValues: {
      code: '',
      name: '',
      hodName: '',
      hodEmail: '',
      facultyCount: 10,
      studentCount: 120,
      coursesCount: 2,
      establishedYear: 2026,
      description: '',
    },
  });

  const filteredDepartments = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return departments;
    return departments.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.code.toLowerCase().includes(q) ||
        d.hodName.toLowerCase().includes(q),
    );
  }, [departments, search]);

  const openAddModal = () => {
    setEditingDept(null);
    reset({
      code: '',
      name: '',
      hodName: '',
      hodEmail: '',
      facultyCount: 12,
      studentCount: 120,
      coursesCount: 2,
      establishedYear: 2026,
      description: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (dept: DepartmentItem) => {
    setEditingDept(dept);
    reset({
      code: dept.code,
      name: dept.name,
      hodName: dept.hodName,
      hodEmail: dept.hodEmail,
      facultyCount: dept.facultyCount,
      studentCount: dept.studentCount,
      coursesCount: dept.coursesCount,
      establishedYear: dept.establishedYear,
      description: dept.description,
    });
    setModalOpen(true);
  };

  const onSubmit = (data: DepartmentFormValues) => {
    if (editingDept) {
      setDepartments((prev) =>
        prev.map((d) => (d.id === editingDept.id ? { ...d, ...data } : d)),
      );
      toast.success(`Updated ${data.name}`);
    } else {
      const newDept: DepartmentItem = {
        id: `dept-${Date.now()}`,
        ...data,
      };
      setDepartments((prev) => [newDept, ...prev]);
      toast.success(`Created ${data.name} department`);
    }
    setModalOpen(false);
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
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--color-success)] mb-1">
            <Building2 className="h-4 w-4" />
            Academic Structure
          </div>
          <h1 className="text-2xl font-bold font-display text-[var(--color-text-primary)]">
            Departments
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Oversee academic departments, Heads of Department (HOD), and program capacities.
          </p>
        </div>

        <Button
          variant="primary"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={openAddModal}
        >
          Add Department
        </Button>
      </div>

      {/* Search */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search departments by name, code, or HOD..."
            containerClassName="sm:max-w-md"
            debounce={150}
          />
          <div className="flex items-center gap-3 text-xs text-[var(--color-text-secondary)]">
            <span>
              Total Departments:{' '}
              <strong className="text-[var(--color-text-primary)]">{departments.length}</strong>
            </span>
            <span>•</span>
            <span>
              Total Students:{' '}
              <strong className="text-[var(--color-text-primary)]">
                {departments.reduce((s, d) => s + d.studentCount, 0).toLocaleString('en-IN')}
              </strong>
            </span>
          </div>
        </div>
      </Card>

      {/* Department Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredDepartments.map((dept) => (
          <Card key={dept.id} hoverGlow className="flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-11 w-11 rounded-xl bg-[var(--color-primary)]/12 text-[var(--color-primary)] flex items-center justify-center font-bold font-display text-sm shrink-0">
                    {dept.code}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold font-display text-[var(--color-text-primary)] truncate">
                      {dept.name}
                    </h3>
                    <p className="text-xs text-[var(--color-text-secondary)]">
                      Est. {dept.establishedYear}
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => openEditModal(dept)}
                  aria-label={`Edit ${dept.name}`}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
              </div>

              <p className="text-xs text-[var(--color-text-secondary)] mt-3 leading-relaxed line-clamp-2">
                {dept.description}
              </p>

              {/* HOD Box */}
              <div className="mt-4 p-3 rounded-xl bg-[var(--color-surface-secondary)]/70 border border-[var(--color-border)]/70 flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-[var(--color-cyan)]/12 text-[var(--color-cyan)] shrink-0">
                  <UserCheck className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-wider text-[var(--color-text-secondary)] font-semibold">
                    Head of Department
                  </p>
                  <p className="text-xs font-semibold text-[var(--color-text-primary)] truncate">
                    {dept.hodName}
                  </p>
                </div>
              </div>
            </div>

            {/* Metrics Footer */}
            <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-[var(--color-border)]">
              <div className="text-center p-2 rounded-lg bg-[var(--color-surface-secondary)]/40">
                <div className="flex items-center justify-center gap-1 text-[var(--color-primary)] text-xs font-semibold">
                  <GraduationCap className="h-3.5 w-3.5" />
                  {dept.studentCount}
                </div>
                <p className="text-[11px] text-[var(--color-text-secondary)] mt-0.5">Students</p>
              </div>
              <div className="text-center p-2 rounded-lg bg-[var(--color-surface-secondary)]/40">
                <div className="flex items-center justify-center gap-1 text-[var(--color-cyan)] text-xs font-semibold">
                  <Users className="h-3.5 w-3.5" />
                  {dept.facultyCount}
                </div>
                <p className="text-[11px] text-[var(--color-text-secondary)] mt-0.5">Faculty</p>
              </div>
              <div className="text-center p-2 rounded-lg bg-[var(--color-surface-secondary)]/40">
                <div className="flex items-center justify-center gap-1 text-[var(--color-success)] text-xs font-semibold">
                  <BookOpen className="h-3.5 w-3.5" />
                  {dept.coursesCount}
                </div>
                <p className="text-[11px] text-[var(--color-text-secondary)] mt-0.5">Courses</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {filteredDepartments.length === 0 && (
        <Card className="p-10 text-center">
          <Badge variant="neutral" className="mb-2">
            No Matches
          </Badge>
          <p className="text-sm text-[var(--color-text-secondary)]">
            No departments matched "{search}". Try another keyword.
          </p>
        </Card>
      )}

      {/* Add / Edit Department Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingDept ? 'Edit Department' : 'Create Department'}
        subtitle={
          editingDept
            ? `Updating ${editingDept.code} department details`
            : 'Add a new academic department to NEXORA'
        }
        size="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Department Code"
              placeholder="CSE"
              error={errors.code?.message}
              {...register('code')}
            />
            <Input
              label="Department Name"
              placeholder="Computer Science & Engineering"
              error={errors.name?.message}
              {...register('name')}
            />
            <Input
              label="HOD Name"
              placeholder="Dr. Vikramaditya Rao"
              error={errors.hodName?.message}
              {...register('hodName')}
            />
            <Input
              label="HOD Email"
              type="email"
              placeholder="hod.cse@nexora.edu.in"
              error={errors.hodEmail?.message}
              {...register('hodEmail')}
            />
            <Input
              label="Student Count"
              type="number"
              min={0}
              error={errors.studentCount?.message}
              {...register('studentCount')}
            />
            <Input
              label="Faculty Count"
              type="number"
              min={1}
              error={errors.facultyCount?.message}
              {...register('facultyCount')}
            />
            <Input
              label="Courses Offered"
              type="number"
              min={1}
              error={errors.coursesCount?.message}
              {...register('coursesCount')}
            />
            <Input
              label="Established Year"
              type="number"
              min={1980}
              max={2027}
              error={errors.establishedYear?.message}
              {...register('establishedYear')}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-[var(--color-text-primary)]">
              Description
            </label>
            <textarea
              rows={3}
              className="w-full rounded-xl px-4 py-2.5 text-sm bg-[var(--color-input-bg)] text-[var(--color-text-primary)] border border-[var(--color-border)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40 focus:border-[var(--color-primary)]"
              placeholder="Key focus areas, research labs, and programs..."
              {...register('description')}
            />
            {errors.description && (
              <p className="text-xs text-[var(--color-error)]">{errors.description.message}</p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--color-border)]">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              {editingDept ? 'Save Changes' : 'Create Department'}
            </Button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
}
