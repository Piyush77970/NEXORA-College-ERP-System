import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import {
  Bell,
  Plus,
  Pencil,
  Trash2,
  Pin,
  Users,
  Calendar,
} from 'lucide-react';

import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { SearchBar } from '@/components/ui/SearchBar';
import { Select, type SelectOption } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { formatDate } from '@/lib/utils';
import type { Notice } from '@/types';

type NoticeStatus = 'published' | 'scheduled' | 'archived';
type TargetAudience = 'all' | 'students' | 'faculty' | 'parents' | 'cse_dept';

interface AdminNoticeItem {
  id: string;
  title: string;
  content: string;
  category: Notice['category'];
  audience: TargetAudience;
  status: NoticeStatus;
  isImportant: boolean;
  publishedBy: string;
  publishedAt: string;
  expiresAt?: string;
}

const CATEGORY_OPTIONS: SelectOption[] = [
  { value: 'general', label: 'General' },
  { value: 'examination', label: 'Examination' },
  { value: 'department', label: 'Department' },
  { value: 'placement', label: 'Placement' },
  { value: 'event', label: 'Event' },
  { value: 'urgent', label: 'Urgent' },
];

const AUDIENCE_OPTIONS: SelectOption[] = [
  { value: 'all', label: 'All Campus Users' },
  { value: 'students', label: 'Students Only' },
  { value: 'faculty', label: 'Faculty & Staff' },
  { value: 'parents', label: 'Parents / Guardians' },
  { value: 'cse_dept', label: 'CSE Department' },
];

const STATUS_OPTIONS: SelectOption[] = [
  { value: 'published', label: 'Published' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'archived', label: 'Archived' },
];

const INITIAL_NOTICES: AdminNoticeItem[] = [
  {
    id: 'not-1',
    title: 'End-Semester Theory & Practical Examination Timetable (Dec 2026)',
    content:
      'The final timetable for Odd Semester 2026–27 examinations has been released. Students must download their hall tickets from the Examination portal by 5th December.',
    category: 'examination',
    audience: 'students',
    status: 'published',
    isImportant: true,
    publishedBy: 'Controller of Examinations',
    publishedAt: '2026-11-25',
    expiresAt: '2026-12-28',
  },
  {
    id: 'not-2',
    title: 'Faculty Research Grant Proposals – Call for Submissions',
    content:
      'Full-time faculty members are invited to submit seed research grant proposals for the 2027 cycle to the R&D cell before 15th December.',
    category: 'general',
    audience: 'faculty',
    status: 'published',
    isImportant: false,
    publishedBy: 'Dean R&D',
    publishedAt: '2026-11-22',
    expiresAt: '2026-12-15',
  },
  {
    id: 'not-3',
    title: 'Campus Placement Drive: Cloud & AI Engineering Cohort',
    content:
      'Pre-placement talks and technical assessments for final-year B.Tech (CSE, IT, AI & DS) students will be conducted in Auditorium B.',
    category: 'placement',
    audience: 'students',
    status: 'published',
    isImportant: true,
    publishedBy: 'Training & Placement Cell',
    publishedAt: '2026-11-20',
  },
  {
    id: 'not-4',
    title: 'Winter Vacation & Campus Maintenance Schedule',
    content:
      'Administrative offices will remain operational with skeleton staff during the winter break from 24th Dec to 2nd Jan.',
    category: 'event',
    audience: 'all',
    status: 'scheduled',
    isImportant: false,
    publishedBy: 'Registrar Office',
    publishedAt: '2026-12-01',
  },
];

const noticeSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  content: z.string().min(15, 'Content must be at least 15 characters'),
  category: z.enum(['general', 'examination', 'department', 'placement', 'event', 'urgent']),
  audience: z.enum(['all', 'students', 'faculty', 'parents', 'cse_dept']),
  status: z.enum(['published', 'scheduled', 'archived']),
  isImportant: z.boolean(),
  expiresAt: z.string().optional(),
});

type NoticeFormValues = z.infer<typeof noticeSchema>;

const categoryBadgeMap: Record<Notice['category'], { label: string; variant: BadgeVariant }> = {
  general: { label: 'General', variant: 'neutral' },
  examination: { label: 'Examination', variant: 'error' },
  department: { label: 'Department', variant: 'primary' },
  placement: { label: 'Placement', variant: 'success' },
  event: { label: 'Event', variant: 'info' },
  urgent: { label: 'Urgent', variant: 'error' },
};

const statusBadgeMap: Record<NoticeStatus, { label: string; variant: BadgeVariant }> = {
  published: { label: 'Published', variant: 'success' },
  scheduled: { label: 'Scheduled', variant: 'warning' },
  archived: { label: 'Archived', variant: 'neutral' },
};

const audienceLabels: Record<TargetAudience, string> = {
  all: 'All Campus Users',
  students: 'Students Only',
  faculty: 'Faculty & Staff',
  parents: 'Parents / Guardians',
  cse_dept: 'CSE Department',
};

export default function AdminNotices() {
  const [notices, setNotices] = useState<AdminNoticeItem[]>(INITIAL_NOTICES);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingNotice, setEditingNotice] = useState<AdminNoticeItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminNoticeItem | null>(null);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NoticeFormValues>({
    resolver: zodResolver(noticeSchema),
    defaultValues: {
      title: '',
      content: '',
      category: 'general',
      audience: 'all',
      status: 'published',
      isImportant: false,
      expiresAt: '',
    },
  });

  const filteredNotices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notices.filter((n) => {
      const matchesSearch =
        !q || n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q);
      const matchesCat = categoryFilter === 'all' || n.category === categoryFilter;
      return matchesSearch && matchesCat;
    });
  }, [notices, search, categoryFilter]);

  const openCreateModal = () => {
    setEditingNotice(null);
    reset({
      title: '',
      content: '',
      category: 'general',
      audience: 'all',
      status: 'published',
      isImportant: false,
      expiresAt: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (notice: AdminNoticeItem) => {
    setEditingNotice(notice);
    reset({
      title: notice.title,
      content: notice.content,
      category: notice.category,
      audience: notice.audience,
      status: notice.status,
      isImportant: notice.isImportant,
      expiresAt: notice.expiresAt || '',
    });
    setModalOpen(true);
  };

  const onSubmit = (data: NoticeFormValues) => {
    if (editingNotice) {
      setNotices((prev) =>
        prev.map((n) => (n.id === editingNotice.id ? { ...n, ...data } : n)),
      );
      toast.success('Notice updated successfully');
    } else {
      const newNotice: AdminNoticeItem = {
        id: `not-${Date.now()}`,
        ...data,
        publishedBy: 'Admin Office',
        publishedAt: new Date().toISOString().split('T')[0],
      };
      setNotices((prev) => [newNotice, ...prev]);
      toast.success('Notice published to target audience');
    }
    setModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setNotices((prev) => prev.filter((n) => n.id !== deleteTarget.id));
    toast.success('Notice deleted');
    setDeleteTarget(null);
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
            <Bell className="h-4 w-4" />
            Campus Communications
          </div>
          <h1 className="text-2xl font-bold font-display text-[var(--color-text-primary)]">
            Notices & Circulars
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Create, schedule, and target official announcements across students, faculty, and parents.
          </p>
        </div>

        <Button
          variant="primary"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={openCreateModal}
        >
          Create Notice
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-8">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search notices by title or content..."
              debounce={150}
            />
          </div>
          <div className="md:col-span-4">
            <Select
              value={categoryFilter}
              onChange={(val) => setCategoryFilter(String(val))}
              options={[{ value: 'all', label: 'All Categories' }, ...CATEGORY_OPTIONS]}
              placeholder="Category"
            />
          </div>
        </div>
      </Card>

      {/* Notices List */}
      <div className="space-y-4">
        {filteredNotices.map((notice) => {
          const catBadge = categoryBadgeMap[notice.category];
          const statBadge = statusBadgeMap[notice.status];
          return (
            <Card key={notice.id} hoverGlow className="p-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={catBadge.variant} size="sm">
                      {catBadge.label}
                    </Badge>
                    <Badge variant={statBadge.variant} size="sm" dot>
                      {statBadge.label}
                    </Badge>
                    {notice.isImportant && (
                      <Badge variant="warning" size="sm">
                        <Pin className="h-3 w-3" /> Pinned
                      </Badge>
                    )}
                    <span className="inline-flex items-center gap-1 text-xs text-[var(--color-text-secondary)]">
                      <Users className="h-3.5 w-3.5" />
                      {audienceLabels[notice.audience]}
                    </span>
                  </div>

                  <h3 className="text-base font-bold font-display text-[var(--color-text-primary)]">
                    {notice.title}
                  </h3>
                  <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
                    {notice.content}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[var(--color-text-secondary)]">
                    <span>Published by: {notice.publishedBy}</span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(notice.publishedAt)}
                    </span>
                    {notice.expiresAt && (
                      <span>Expires: {formatDate(notice.expiresAt)}</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={<Pencil className="h-3.5 w-3.5" />}
                    onClick={() => openEditModal(notice)}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeleteTarget(notice)}
                    className="text-[var(--color-error)] hover:bg-[var(--color-error)]/10"
                    aria-label="Delete notice"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}

        {filteredNotices.length === 0 && (
          <Card className="p-10 text-center">
            <p className="text-sm text-[var(--color-text-secondary)]">
              No notices match your current search or category filter.
            </p>
          </Card>
        )}
      </div>

      {/* Create / Edit Notice Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingNotice ? 'Edit Notice' : 'Create New Notice'}
        subtitle="Configure notice details, target audience, and publication status"
        size="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Notice Title"
            placeholder="Enter a clear, concise headline..."
            error={errors.title?.message}
            {...register('title')}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Controller
              name="category"
              control={control}
              render={({ field }) => (
                <Select
                  label="Category"
                  options={CATEGORY_OPTIONS}
                  value={field.value}
                  onChange={(val) => field.onChange(String(val))}
                  error={errors.category?.message}
                />
              )}
            />
            <Controller
              name="audience"
              control={control}
              render={({ field }) => (
                <Select
                  label="Target Audience"
                  options={AUDIENCE_OPTIONS}
                  value={field.value}
                  onChange={(val) => field.onChange(String(val))}
                  error={errors.audience?.message}
                />
              )}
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

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-[var(--color-text-primary)]">
              Notice Content
            </label>
            <textarea
              rows={4}
              className="w-full rounded-xl px-4 py-2.5 text-sm bg-[var(--color-input-bg)] text-[var(--color-text-primary)] border border-[var(--color-border)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40 focus:border-[var(--color-primary)]"
              placeholder="Write the full announcement details..."
              {...register('content')}
            />
            {errors.content && (
              <p className="text-xs text-[var(--color-error)]">{errors.content.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <Input
              label="Expiry Date (Optional)"
              type="date"
              {...register('expiresAt')}
            />
            <label className="flex items-center gap-2.5 pt-5 cursor-pointer select-none">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-[var(--color-border)] text-[var(--color-primary)] focus:ring-[var(--color-primary)]"
                {...register('isImportant')}
              />
              <span className="text-sm font-medium text-[var(--color-text-primary)]">
                Pin as Important Notice
              </span>
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--color-border)]">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              {editingNotice ? 'Update Notice' : 'Publish Notice'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Notice?"
        message={
          deleteTarget
            ? `Are you sure you want to remove "${deleteTarget.title}"?`
            : ''
        }
        confirmLabel="Delete"
        danger
      />
    </motion.div>
  );
}
