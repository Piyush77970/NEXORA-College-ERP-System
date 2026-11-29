import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useForm, type Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import {
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Paperclip,
  Plus,
  Send,
  Users,
} from 'lucide-react';

import { Avatar } from '@/components/ui/Avatar';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { SearchBar } from '@/components/ui/SearchBar';
import { Select } from '@/components/ui/Select';
import { Tabs } from '@/components/ui/Tabs';
import { formatDate } from '@/lib/utils';
import { useFacultyStore } from '@/stores/facultyStore';
import type { Assignment, Submission } from '@/types';

const createAssignmentSchema = z.object({
  title: z.string().min(4, 'Title must be at least 4 characters'),
  subjectId: z.string().min(1, 'Please select a subject'),
  dueDate: z.string().min(1, 'Due date is required'),
  totalMarks: z.coerce
    .number()
    .min(5, 'Minimum 5 marks')
    .max(200, 'Maximum 200 marks'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  attachmentName: z.string().optional(),
});

type CreateAssignmentValues = z.infer<typeof createAssignmentSchema>;

const submissionStatusMap: Record<
  Submission['status'],
  { label: string; variant: BadgeVariant }
> = {
  submitted: { label: 'Needs Grading', variant: 'info' },
  late: { label: 'Late Submission', variant: 'warning' },
  graded: { label: 'Graded', variant: 'success' },
  pending: { label: 'Pending', variant: 'neutral' },
};

export function FacultyAssignments() {
  const {
    classes,
    assignments,
    submissions,
    students,
    createAssignment,
    gradeSubmission,
  } = useFacultyStore();

  const [statusTab, setStatusTab] = useState<'all' | 'active' | 'closed'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedAssignment, setSelectedAssignment] =
    useState<Assignment | null>(null);

  const [gradingId, setGradingId] = useState<string | null>(null);
  const [gradeMarks, setGradeMarks] = useState<string>('');
  const [gradeFeedback, setGradeFeedback] = useState<string>('');

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateAssignmentValues>({
    resolver: zodResolver(createAssignmentSchema) as unknown as Resolver<CreateAssignmentValues>,
    defaultValues: {
      title: '',
      subjectId: classes[0]?.subjectId ?? '',
      dueDate: '2026-12-08',
      totalMarks: 25,
      description: '',
      attachmentName: '',
    },
  });

  const watchedSubjectId = watch('subjectId');

  const filteredAssignments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return assignments.filter((a) => {
      if (statusTab !== 'all' && a.status !== statusTab) return false;
      if (!q) return true;
      const cls = classes.find((c) => c.subjectId === a.subjectId);
      return (
        a.title.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q) ||
        (cls?.subjectCode.toLowerCase().includes(q) ?? false) ||
        (cls?.subjectName.toLowerCase().includes(q) ?? false)
      );
    });
  }, [assignments, classes, searchQuery, statusTab]);

  const assignmentSubmissions = useMemo(() => {
    if (!selectedAssignment) return [];
    return submissions.filter((s) => s.assignmentId === selectedAssignment.id);
  }, [selectedAssignment, submissions]);

  const onCreateSubmit = async (values: CreateAssignmentValues) => {
    await new Promise((r) => setTimeout(r, 250));
    createAssignment({
      title: values.title,
      subjectId: values.subjectId,
      dueDate: values.dueDate,
      totalMarks: values.totalMarks,
      description: values.description,
      attachments: values.attachmentName?.trim()
        ? [values.attachmentName.trim()]
        : undefined,
    });
    toast.success(`Assignment "${values.title}" published`);
    reset();
    setCreateOpen(false);
  };

  const openGradeForm = (sub: Submission) => {
    setGradingId(sub.id);
    setGradeMarks(sub.marks !== undefined ? String(sub.marks) : '');
    setGradeFeedback(sub.feedback ?? '');
  };

  const handleSaveGrade = (sub: Submission) => {
    if (!selectedAssignment) return;
    const numeric = Number(gradeMarks);
    if (
      Number.isNaN(numeric) ||
      numeric < 0 ||
      numeric > selectedAssignment.totalMarks
    ) {
      toast.error(
        `Enter valid marks between 0 and ${selectedAssignment.totalMarks}`
      );
      return;
    }
    gradeSubmission(sub.id, numeric, gradeFeedback.trim());
    toast.success('Submission graded successfully');
    setGradingId(null);
  };

  const subjectOptions = classes.map((c) => ({
    value: c.subjectId,
    label: `${c.subjectCode} — ${c.subjectName}`,
  }));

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
            Assignments &amp; Grading
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Publish coursework, inspect student submissions, and record marks
            with feedback.
          </p>
        </div>
        <Button
          variant="primary"
          size="md"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={() => setCreateOpen(true)}
        >
          Create Assignment
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <Tabs
            variant="pills"
            value={statusTab}
            onChange={(k) => setStatusTab(k as 'all' | 'active' | 'closed')}
            items={[
              { key: 'all', label: 'All', badge: assignments.length },
              {
                key: 'active',
                label: 'Active',
                badge: assignments.filter((a) => a.status === 'active').length,
              },
              {
                key: 'closed',
                label: 'Closed',
                badge: assignments.filter((a) => a.status === 'closed').length,
              },
            ]}
          />
          <div className="w-full md:w-72">
            <SearchBar
              placeholder="Search assignments..."
              value={searchQuery}
              onChange={setSearchQuery}
              debounce={150}
            />
          </div>
        </div>
      </Card>

      {/* Assignment Cards */}
      {filteredAssignments.length === 0 ? (
        <Card>
          <EmptyState
            icon={<FileText className="h-8 w-8" />}
            title="No assignments found"
            description="Try adjusting your search or create a new assignment for your class."
            actionLabel="Create Assignment"
            actionIcon={<Plus className="h-4 w-4" />}
            onAction={() => setCreateOpen(true)}
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filteredAssignments.map((asg) => {
            const cls = classes.find((c) => c.subjectId === asg.subjectId);
            const subs = submissions.filter((s) => s.assignmentId === asg.id);
            const gradedCount = subs.filter((s) => s.status === 'graded').length;
            const pendingCount = subs.filter(
              (s) => s.status === 'submitted' || s.status === 'late'
            ).length;

            return (
              <Card key={asg.id} hoverGlow className="flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="primary" size="sm">
                        {cls?.subjectCode ?? 'CS'}
                      </Badge>
                      <Badge
                        variant={asg.status === 'active' ? 'success' : 'neutral'}
                        size="sm"
                        dot
                      >
                        {asg.status === 'active' ? 'Active' : 'Closed'}
                      </Badge>
                    </div>
                    <span className="text-xs font-semibold text-[var(--color-text-secondary)]">
                      Max Marks: {asg.totalMarks}
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-lg font-semibold text-[var(--color-text-primary)]">
                    {asg.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[var(--color-text-secondary)] line-clamp-2">
                    {asg.description}
                  </p>

                  {asg.attachments && asg.attachments.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {asg.attachments.map((file) => (
                        <span
                          key={file}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-2.5 py-1 text-xs text-[var(--color-text-secondary)]"
                        >
                          <Paperclip className="h-3 w-3 text-[var(--color-primary)]" />
                          {file}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-4">
                  <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--color-text-secondary)]">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                      Due {formatDate(asg.dueDate)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-[var(--color-cyan)]" />
                      {subs.length} Submissions
                    </span>
                    <span className="inline-flex items-center gap-1 text-[var(--color-success)] font-medium">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {gradedCount} Graded
                    </span>
                  </div>

                  <Button
                    variant={pendingCount > 0 ? 'primary' : 'secondary'}
                    size="sm"
                    leftIcon={<ClipboardCheck className="h-3.5 w-3.5" />}
                    onClick={() => {
                      setSelectedAssignment(asg);
                      setGradingId(null);
                    }}
                  >
                    View Submissions ({subs.length})
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create Assignment Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create New Assignment"
        subtitle="Publish an assignment to students in the selected course"
        size="lg"
      >
        <form onSubmit={handleSubmit(onCreateSubmit)} className="space-y-4">
          <Input
            label="Assignment Title"
            placeholder="e.g. Query Optimization & Execution Plans"
            error={errors.title?.message}
            {...register('title')}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Subject"
              options={subjectOptions}
              value={watchedSubjectId}
              onChange={(val) =>
                setValue('subjectId', val as string, { shouldValidate: true })
              }
              error={errors.subjectId?.message}
            />
            <Input
              label="Total Marks"
              type="number"
              placeholder="25"
              error={errors.totalMarks?.message}
              {...register('totalMarks')}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Due Date"
              type="date"
              error={errors.dueDate?.message}
              {...register('dueDate')}
            />
            <Input
              label="Attachment Reference (Optional)"
              placeholder="e.g. Lab_Sheet_05.pdf"
              {...register('attachmentName')}
            />
          </div>

          <div>
            <label className="mb-1.5 block pl-0.5 text-sm font-medium text-[var(--color-text-primary)]">
              Instructions &amp; Description
            </label>
            <textarea
              rows={4}
              placeholder="Provide clear deliverables, rubric, and submission format..."
              className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-input-bg)] p-3.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)]/60 outline-none transition-colors focus:border-[var(--color-primary)]"
              {...register('description')}
            />
            {errors.description && (
              <p className="mt-1 pl-0.5 text-xs text-[var(--color-error)]">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={isSubmitting}
              leftIcon={<Send className="h-4 w-4" />}
            >
              Publish Assignment
            </Button>
          </div>
        </form>
      </Modal>

      {/* View & Grade Submissions Modal */}
      <Modal
        isOpen={!!selectedAssignment}
        onClose={() => {
          setSelectedAssignment(null);
          setGradingId(null);
        }}
        title={selectedAssignment?.title ?? 'Submissions'}
        subtitle={
          selectedAssignment
            ? `Max Marks: ${selectedAssignment.totalMarks} • Due ${formatDate(selectedAssignment.dueDate)}`
            : undefined
        }
        size="xl"
      >
        {assignmentSubmissions.length === 0 ? (
          <EmptyState
            title="No submissions yet"
            description="Students have not uploaded any submissions for this assignment yet."
          />
        ) : (
          <div className="space-y-3">
            {assignmentSubmissions.map((sub) => {
              const student = students.find((s) => s.id === sub.studentId);
              const cfg = submissionStatusMap[sub.status];
              const isEditing = gradingId === sub.id;

              return (
                <div
                  key={sub.id}
                  className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)]/40 p-4"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar name={student?.fullName || 'Student'} size="md" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-sm text-[var(--color-text-primary)]">
                            {student?.fullName}
                          </p>
                          <Badge variant={cfg.variant} size="sm">
                            {cfg.label}
                          </Badge>
                        </div>
                        <p className="text-xs text-[var(--color-text-secondary)]">
                          {student?.enrollmentNo} • Submitted{' '}
                          {formatDate(sub.submittedAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {sub.status === 'graded' && !isEditing && (
                        <Badge variant="primary" size="md">
                          {sub.marks} / {selectedAssignment?.totalMarks}
                        </Badge>
                      )}
                      <Button
                        variant={isEditing ? 'ghost' : 'secondary'}
                        size="sm"
                        onClick={() =>
                          isEditing ? setGradingId(null) : openGradeForm(sub)
                        }
                      >
                        {isEditing
                          ? 'Close'
                          : sub.status === 'graded'
                            ? 'Update Grade'
                            : 'Grade'}
                      </Button>
                    </div>
                  </div>

                  {/* Attachments */}
                  <div className="mt-3 flex flex-wrap gap-2">
                    {sub.attachments.map((file) => (
                      <span
                        key={file}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] px-2.5 py-1 text-xs text-[var(--color-text-primary)]"
                      >
                        <Paperclip className="h-3 w-3 text-[var(--color-primary)]" />
                        {file}
                      </span>
                    ))}
                  </div>

                  {sub.feedback && !isEditing && (
                    <p className="mt-2.5 rounded-lg bg-[var(--color-card)] p-2.5 text-xs text-[var(--color-text-secondary)]">
                      <span className="font-semibold text-[var(--color-text-primary)]">
                        Feedback:{' '}
                      </span>
                      {sub.feedback}
                    </p>
                  )}

                  {isEditing && selectedAssignment && (
                    <div className="mt-4 space-y-3 border-t border-[var(--color-border)] pt-3">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <Input
                          label={`Marks (0 – ${selectedAssignment.totalMarks})`}
                          type="number"
                          min={0}
                          max={selectedAssignment.totalMarks}
                          value={gradeMarks}
                          onChange={(e) => setGradeMarks(e.target.value)}
                          placeholder="e.g. 22"
                        />
                        <div className="sm:col-span-2">
                          <Input
                            label="Feedback for Student"
                            value={gradeFeedback}
                            onChange={(e) => setGradeFeedback(e.target.value)}
                            placeholder="Constructive remarks on approach, code quality, or accuracy..."
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setGradingId(null)}
                        >
                          Cancel
                        </Button>
                        <Button
                          variant="primary"
                          size="sm"
                          leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                          onClick={() => handleSaveGrade(sub)}
                        >
                          Save Grade
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Modal>
    </motion.div>
  );
}

export default FacultyAssignments;
