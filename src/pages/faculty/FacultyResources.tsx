import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import {
  BookOpen,
  FileCode2,
  FileQuestion,
  FileText,
  FolderOpen,
  Trash2,
  UploadCloud,
  Video,
} from 'lucide-react';

import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { SearchBar } from '@/components/ui/SearchBar';
import { Select } from '@/components/ui/Select';
import { formatDate } from '@/lib/utils';
import { useFacultyStore } from '@/stores/facultyStore';
import type { Resource } from '@/types';

const uploadResourceSchema = z.object({
  title: z.string().min(4, 'Resource title must be at least 4 characters'),
  subjectId: z.string().min(1, 'Please select a subject'),
  type: z.enum([
    'notes',
    'pdf',
    'practical',
    'study_material',
    'question_paper',
    'video',
  ]),
  description: z.string().min(6, 'Please enter a brief description'),
});

type UploadResourceValues = z.infer<typeof uploadResourceSchema>;

const resourceTypeMeta: Record<
  Resource['type'],
  { label: string; variant: BadgeVariant; icon: typeof FileText }
> = {
  notes: { label: 'Lecture Notes', variant: 'primary', icon: BookOpen },
  pdf: { label: 'PDF Document', variant: 'info', icon: FileText },
  practical: { label: 'Lab Practical', variant: 'success', icon: FileCode2 },
  study_material: {
    label: 'Study Material',
    variant: 'primary',
    icon: FolderOpen,
  },
  question_paper: {
    label: 'Question Paper',
    variant: 'warning',
    icon: FileQuestion,
  },
  video: { label: 'Video Lecture', variant: 'info', icon: Video },
  assignment: { label: 'Assignment', variant: 'neutral', icon: FileText },
  announcement: { label: 'Announcement', variant: 'neutral', icon: FileText },
};

function formatFileSize(bytes?: number): string {
  if (!bytes) return '1.2 MB';
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function FacultyResources() {
  const { classes, resources, uploadResource, deleteResource } =
    useFacultyStore();

  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Resource | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<UploadResourceValues>({
    resolver: zodResolver(uploadResourceSchema),
    defaultValues: {
      title: '',
      subjectId: classes[0]?.subjectId ?? '',
      type: 'notes',
      description: '',
    },
  });

  const watchedSubject = watch('subjectId');
  const watchedType = watch('type');

  const filteredResources = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return resources.filter((res) => {
      if (subjectFilter !== 'all' && res.subjectId !== subjectFilter) {
        return false;
      }
      if (!q) return true;
      return (
        res.title.toLowerCase().includes(q) ||
        (res.description?.toLowerCase().includes(q) ?? false) ||
        (res.fileUrl?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [resources, subjectFilter, searchQuery]);

  const onUploadSubmit = async (values: UploadResourceValues) => {
    await new Promise((r) => setTimeout(r, 300));
    const cls = classes.find((c) => c.subjectId === values.subjectId);
    const ext =
      selectedFile?.name.split('.').pop()?.toUpperCase() ||
      (values.type === 'video' ? 'MP4' : 'PDF');

    uploadResource({
      title: values.title,
      description: values.description,
      subjectId: values.subjectId,
      semester: cls?.semester ?? 5,
      type: values.type,
      fileUrl:
        selectedFile?.name ||
        `${values.title.toLowerCase().replace(/\s+/g, '_')}.${ext.toLowerCase()}`,
      fileType: ext,
      fileSize: selectedFile?.size ?? 2150000,
    });

    toast.success(`Resource "${values.title}" uploaded`);
    setSelectedFile(null);
    reset({
      title: '',
      subjectId: values.subjectId,
      type: 'notes',
      description: '',
    });
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    deleteResource(deleteTarget.id);
    toast.success(`Deleted "${deleteTarget.title}"`);
    setDeleteTarget(null);
  };

  const subjectOptions = classes.map((c) => ({
    value: c.subjectId,
    label: `${c.subjectCode} — ${c.subjectName}`,
  }));

  const filterSubjectOptions = [
    { value: 'all', label: 'All Subjects' },
    ...subjectOptions,
  ];

  const typeOptions = [
    { value: 'notes', label: 'Lecture Notes' },
    { value: 'study_material', label: 'Study Material' },
    { value: 'practical', label: 'Lab Practical' },
    { value: 'question_paper', label: 'Question Paper' },
    { value: 'pdf', label: 'PDF Reference' },
    { value: 'video', label: 'Video Recording' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6 pb-8"
    >
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl font-bold text-[var(--color-text-primary)]">
          Course Resources &amp; Materials
        </h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Share lecture notes, lab manuals, question papers, and recordings with
          your students.
        </p>
      </div>

      {/* Layout: Upload Form + Resource Library */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Upload Resource Form */}
        <div className="xl:col-span-5">
          <Card>
            <CardHeader
              title="Upload New Resource"
              subtitle="Publish study materials directly to a course"
            />
            <form onSubmit={handleSubmit(onUploadSubmit)} className="space-y-4">
              <Input
                label="Resource Title"
                placeholder="e.g. Unit 5: Distributed Transactions"
                error={errors.title?.message}
                {...register('title')}
              />

              <Select
                label="Subject"
                options={subjectOptions}
                value={watchedSubject}
                onChange={(val) =>
                  setValue('subjectId', val as string, { shouldValidate: true })
                }
                error={errors.subjectId?.message}
              />

              <Select
                label="Resource Category"
                options={typeOptions}
                value={watchedType}
                onChange={(val) =>
                  setValue('type', val as UploadResourceValues['type'], {
                    shouldValidate: true,
                  })
                }
              />

              <div>
                <label className="mb-1.5 block pl-0.5 text-sm font-medium text-[var(--color-text-primary)]">
                  Attachment File
                </label>
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[var(--color-border)] bg-[var(--color-surface-secondary)]/40 px-4 py-5 text-center transition-colors hover:border-[var(--color-primary)]/60">
                  <UploadCloud className="h-7 w-7 text-[var(--color-primary)] mb-1.5" />
                  <span className="text-sm font-medium text-[var(--color-text-primary)]">
                    {selectedFile
                      ? selectedFile.name
                      : 'Click to attach PDF, DOCX, ZIP or MP4'}
                  </span>
                  <span className="mt-0.5 text-xs text-[var(--color-text-secondary)]">
                    {selectedFile
                      ? formatFileSize(selectedFile.size)
                      : 'Optional in demo mode (auto-generates file reference)'}
                  </span>
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) =>
                      setSelectedFile(e.target.files?.[0] ?? null)
                    }
                  />
                </label>
              </div>

              <div>
                <label className="mb-1.5 block pl-0.5 text-sm font-medium text-[var(--color-text-primary)]">
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Briefly summarize topics covered in this resource..."
                  className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-input-bg)] p-3 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)]/60 outline-none transition-colors focus:border-[var(--color-primary)]"
                  {...register('description')}
                />
                {errors.description && (
                  <p className="mt-1 pl-0.5 text-xs text-[var(--color-error)]">
                    {errors.description.message}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                variant="primary"
                fullWidth
                isLoading={isSubmitting}
                leftIcon={<UploadCloud className="h-4 w-4" />}
              >
                Upload Resource
              </Button>
            </form>
          </Card>
        </div>

        {/* Uploaded Resources List */}
        <div className="xl:col-span-7 space-y-4">
          <Card>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Select
                options={filterSubjectOptions}
                value={subjectFilter}
                onChange={(val) => setSubjectFilter(val as string)}
              />
              <SearchBar
                placeholder="Search uploaded resources..."
                value={searchQuery}
                onChange={setSearchQuery}
                debounce={150}
              />
            </div>
          </Card>

          {filteredResources.length === 0 ? (
            <Card>
              <EmptyState
                icon={<FolderOpen className="h-8 w-8" />}
                title="No resources found"
                description="Upload study material using the form or clear your active filters."
              />
            </Card>
          ) : (
            <div className="space-y-3">
              {filteredResources.map((res) => {
                const cls = classes.find((c) => c.subjectId === res.subjectId);
                const meta = resourceTypeMeta[res.type];
                const Icon = meta.icon;

                return (
                  <Card key={res.id} hoverGlow className="p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary)]/12 text-[var(--color-primary)]">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="primary" size="sm">
                              {cls?.subjectCode ?? 'COURSE'}
                            </Badge>
                            <Badge variant={meta.variant} size="sm">
                              {meta.label}
                            </Badge>
                            <span className="text-xs font-medium text-[var(--color-text-secondary)]">
                              {res.fileType ?? 'PDF'} •{' '}
                              {formatFileSize(res.fileSize)}
                            </span>
                          </div>
                          <h3 className="mt-1.5 font-display text-base font-semibold text-[var(--color-text-primary)]">
                            {res.title}
                          </h3>
                          {res.description && (
                            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                              {res.description}
                            </p>
                          )}
                          <p className="mt-2 text-[11px] text-[var(--color-text-secondary)]">
                            File: <span className="font-medium">{res.fileUrl}</span> •
                            Uploaded {formatDate(res.uploadedAt)}
                          </p>
                        </div>
                      </div>

                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Delete ${res.title}`}
                        className="shrink-0 text-[var(--color-error)] hover:bg-[var(--color-error)]/10 hover:text-[var(--color-error)]"
                        onClick={() => setDeleteTarget(res)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Resource?"
        message={`"${deleteTarget?.title}" will be permanently removed from student access.`}
        confirmLabel="Delete Resource"
        danger
      />
    </motion.div>
  );
}

export default FacultyResources;
