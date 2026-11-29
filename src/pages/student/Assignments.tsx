import { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  FolderUp,
  Paperclip,
  Send,
  Trash2,
  Upload,
} from 'lucide-react';

import { useStudentStore } from '@/stores/studentStore';
import { cn, formatDate } from '@/lib/utils';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { SearchBar } from '@/components/ui/SearchBar';
import { Select, type SelectOption } from '@/components/ui/Select';
import { Tabs, type TabItem } from '@/components/ui/Tabs';
import type { Assignment, Submission } from '@/types';

type AssignmentFilterTab = 'all' | 'pending' | 'submitted' | 'graded';

interface EnrichedAssignment {
  assignment: Assignment;
  submission?: Submission;
  subjectCode: string;
  subjectName: string;
  facultyName: string;
  derivedStatus: 'pending' | 'submitted' | 'graded';
}

const FACULTY_NAMES: Record<string, string> = {
  'fac-1': 'Dr. Anjali Verma',
  'fac-2': 'Prof. Vikram Rao',
  'fac-3': 'Dr. Siddharth Menon',
  'fac-4': 'Dr. Meera Nair',
  'fac-5': 'Prof. Arjun Kulkarni',
};

const statusBadgeMap: Record<
  EnrichedAssignment['derivedStatus'],
  { label: string; variant: BadgeVariant }
> = {
  pending: { label: 'Pending', variant: 'warning' },
  submitted: { label: 'Submitted', variant: 'info' },
  graded: { label: 'Graded', variant: 'success' },
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const },
  },
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function Assignments() {
  const { academics, assignments, submissions, submitAssignment, isDemoData } = useStudentStore();

  const [activeTab, setActiveTab] = useState<AssignmentFilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');

  const [detailTarget, setDetailTarget] = useState<EnrichedAssignment | null>(null);
  const [submitTarget, setSubmitTarget] = useState<EnrichedAssignment | null>(null);

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [submissionNote, setSubmissionNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const enrichedList = useMemo<EnrichedAssignment[]>(() => {
    return assignments.map((assignment) => {
      const submission = submissions.find((s) => s.assignmentId === assignment.id);
      const subject = academics.subjects.find((s) => s.id === assignment.subjectId);
      let derivedStatus: EnrichedAssignment['derivedStatus'] = 'pending';
      if (submission) {
        derivedStatus = submission.status === 'graded' ? 'graded' : 'submitted';
      }

      return {
        assignment,
        submission,
        subjectCode: subject?.code ?? 'CS5XX',
        subjectName: subject?.name ?? 'Core Subject',
        facultyName: FACULTY_NAMES[assignment.facultyId] ?? 'Course Faculty',
        derivedStatus,
      };
    });
  }, [assignments, submissions, academics.subjects]);

  const counts = useMemo(() => {
    return {
      all: enrichedList.length,
      pending: enrichedList.filter((i) => i.derivedStatus === 'pending').length,
      submitted: enrichedList.filter((i) => i.derivedStatus === 'submitted').length,
      graded: enrichedList.filter((i) => i.derivedStatus === 'graded').length,
    };
  }, [enrichedList]);

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedList.filter((item) => {
      const matchesTab = activeTab === 'all' || item.derivedStatus === activeTab;
      const matchesSubject =
        subjectFilter === 'all' || item.assignment.subjectId === subjectFilter;
      const matchesSearch =
        !q ||
        item.assignment.title.toLowerCase().includes(q) ||
        item.assignment.description.toLowerCase().includes(q) ||
        item.subjectCode.toLowerCase().includes(q) ||
        item.subjectName.toLowerCase().includes(q);
      return matchesTab && matchesSubject && matchesSearch;
    });
  }, [enrichedList, activeTab, subjectFilter, searchQuery]);

  const tabItems: TabItem[] = [
    { key: 'all', label: 'All', badge: counts.all },
    { key: 'pending', label: 'Pending', badge: counts.pending },
    { key: 'submitted', label: 'Submitted', badge: counts.submitted },
    { key: 'graded', label: 'Graded', badge: counts.graded },
  ];

  const subjectOptions: SelectOption[] = useMemo(
    () => [
      { value: 'all', label: 'All Subjects' },
      ...academics.subjects.map((sub) => ({
        value: sub.id,
        label: `${sub.code} — ${sub.name}`,
      })),
    ],
    [academics.subjects]
  );

  const openSubmitModal = (item: EnrichedAssignment) => {
    setSubmitTarget(item);
    setSelectedFiles([]);
    setSubmissionNote('');
  };

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length === 0) return;
    setSelectedFiles((prev) => [...prev, ...files]);
    e.target.value = '';
  };

  const handleRemoveFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleConfirmSubmit = () => {
    if (!submitTarget) return;
    if (selectedFiles.length === 0) {
      toast.error('Please attach at least one file before submitting.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      submitAssignment(
        submitTarget.assignment.id,
        selectedFiles.map((f) => f.name)
      );
      toast.success(`Submitted "${submitTarget.assignment.title}" successfully!`);
      setIsSubmitting(false);
      setSubmitTarget(null);
      setSelectedFiles([]);
      setSubmissionNote('');
    }, 350);
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6 pb-8"
    >
      {/* Page Header */}
      <motion.div
        variants={itemVariants}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--color-text-primary)] tracking-tight">
              Assignments
            </h1>
            {isDemoData && (
              <Badge variant="info" size="sm" dot>
                Demo Data
              </Badge>
            )}
          </div>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">
            Track coursework deadlines, upload submissions, and review faculty grading feedback.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3.5 py-2 rounded-xl bg-[var(--color-card)] border border-[var(--color-border)] text-xs font-medium text-[var(--color-text-secondary)]">
            Pending:{' '}
            <span className="font-bold text-[var(--color-warning)]">{counts.pending}</span>
            {' • '}
            Completed:{' '}
            <span className="font-bold text-[var(--color-success)]">
              {counts.submitted + counts.graded}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Filter Bar: Tabs + Search + Subject Select */}
      <motion.div
        variants={itemVariants}
        className="rounded-2xl bg-[var(--color-card)] border border-[var(--color-border)] p-4 space-y-4"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <Tabs
            items={tabItems}
            variant="pills"
            value={activeTab}
            onChange={(key) => setActiveTab(key as AssignmentFilterTab)}
          />

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search assignments..."
              inputSize="sm"
              className="sm:w-60"
              fullWidth={false}
            />
            <div className="sm:w-64">
              <Select
                options={subjectOptions}
                value={subjectFilter}
                onChange={(val) => setSubjectFilter(Array.isArray(val) ? val[0] : val)}
                placeholder="Filter by subject"
              />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Assignment Cards Grid */}
      {filteredList.length === 0 ? (
        <motion.div
          variants={itemVariants}
          className="rounded-2xl bg-[var(--color-card)] border border-[var(--color-border)] p-8"
        >
          <EmptyState
            title="No assignments found"
            description="No assignments match your current tab, search query, or subject filter."
            action={
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setActiveTab('all');
                  setSearchQuery('');
                  setSubjectFilter('all');
                }}
              >
                Reset Filters
              </Button>
            }
          />
        </motion.div>
      ) : (
        <motion.div
          variants={containerVariants}
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5"
        >
          {filteredList.map((item) => {
            const { assignment, submission, subjectCode, subjectName, facultyName, derivedStatus } =
              item;
            const statusCfg = statusBadgeMap[derivedStatus];
            const scorePct =
              submission?.marks !== undefined
                ? Math.round((submission.marks / assignment.totalMarks) * 100)
                : 0;

            return (
              <motion.div
                key={assignment.id}
                variants={itemVariants}
                className="rounded-2xl bg-[var(--color-card)] border border-[var(--color-border)] p-5 flex flex-col justify-between gap-4 hover:border-[var(--color-primary)]/40 transition-colors"
              >
                <div className="space-y-3">
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded-lg bg-[var(--color-surface-secondary)] text-[var(--color-primary)] border border-[var(--color-border)]">
                      {subjectCode}
                    </span>
                    <Badge variant={statusCfg.variant} size="sm" dot>
                      {statusCfg.label}
                    </Badge>
                  </div>

                  {/* Title & Subject */}
                  <div>
                    <h3 className="font-heading text-base font-bold text-[var(--color-text-primary)] line-clamp-2">
                      {assignment.title}
                    </h3>
                    <p className="text-xs text-[var(--color-text-secondary)] mt-1 flex items-center gap-1.5">
                      <BookOpen className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{subjectName}</span>
                    </p>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-[var(--color-text-secondary)] line-clamp-2 leading-relaxed">
                    {assignment.description}
                  </p>

                  {/* Meta Info */}
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[var(--color-border)] text-xs">
                    <div className="flex items-center gap-1.5 text-[var(--color-text-secondary)]">
                      <Calendar className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                      <span>Due {formatDate(assignment.dueDate)}</span>
                    </div>
                    <div className="flex items-center justify-end gap-1.5 font-semibold text-[var(--color-text-primary)]">
                      <Award className="h-3.5 w-3.5 text-[var(--color-warning)]" />
                      <span>{assignment.totalMarks} Marks</span>
                    </div>
                  </div>

                  {/* Graded Score or Submitted Info */}
                  {derivedStatus === 'graded' && submission?.marks !== undefined && (
                    <div className="p-3 rounded-xl bg-[var(--color-success)]/10 border border-[var(--color-success)]/25 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[var(--color-success)]">
                          Score: {submission.marks} / {assignment.totalMarks}
                        </span>
                        <span className="font-bold text-[var(--color-success)]">{scorePct}%</span>
                      </div>
                      <ProgressBar value={scorePct} size="sm" color="success" />
                    </div>
                  )}

                  {derivedStatus === 'submitted' && submission && (
                    <div className="p-2.5 rounded-xl bg-[var(--color-cyan)]/10 border border-[var(--color-cyan)]/25 flex items-center gap-2 text-xs text-[var(--color-cyan)]">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span className="truncate">
                        Submitted on {formatDate(submission.submittedAt)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Card Actions */}
                <div className="flex items-center gap-2.5 pt-1">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => setDetailTarget(item)}
                  >
                    <Eye className="h-3.5 w-3.5 mr-1.5" />
                    View Details
                  </Button>

                  {derivedStatus === 'pending' && (
                    <Button
                      variant="primary"
                      size="sm"
                      className="flex-1"
                      onClick={() => openSubmitModal(item)}
                    >
                      <Upload className="h-3.5 w-3.5 mr-1.5" />
                      Submit
                    </Button>
                  )}
                </div>

                <p className="text-[11px] text-[var(--color-text-secondary)]">
                  Assigned by {facultyName}
                </p>
              </motion.div>
            );
          })}
        </motion.div>
      )}

      {/* View Details Modal */}
      <Modal
        isOpen={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
        title={detailTarget?.assignment.title ?? 'Assignment Details'}
        subtitle={
          detailTarget
            ? `${detailTarget.subjectCode} • ${detailTarget.subjectName}`
            : undefined
        }
        size="lg"
        footer={
          <div className="flex items-center justify-end gap-2.5">
            <Button variant="ghost" size="sm" onClick={() => setDetailTarget(null)}>
              Close
            </Button>
            {detailTarget?.derivedStatus === 'pending' && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  const target = detailTarget;
                  setDetailTarget(null);
                  openSubmitModal(target);
                }}
              >
                <Upload className="h-4 w-4 mr-1.5" />
                Submit Assignment
              </Button>
            )}
          </div>
        }
      >
        {detailTarget && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge variant={statusBadgeMap[detailTarget.derivedStatus].variant} size="md" dot>
                {statusBadgeMap[detailTarget.derivedStatus].label}
              </Badge>
              <Badge variant="neutral" size="md">
                Max Marks: {detailTarget.assignment.totalMarks}
              </Badge>
              <Badge variant="neutral" size="md">
                Due: {formatDate(detailTarget.assignment.dueDate)}
              </Badge>
            </div>

            <div className="rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] p-4 space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
                Instructions & Brief
              </h4>
              <p className="text-sm text-[var(--color-text-primary)] leading-relaxed">
                {detailTarget.assignment.description}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="rounded-xl bg-[var(--color-surface-secondary)]/60 border border-[var(--color-border)] p-3.5 space-y-1">
                <p className="text-[var(--color-text-secondary)]">Faculty In-Charge</p>
                <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                  {detailTarget.facultyName}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--color-surface-secondary)]/60 border border-[var(--color-border)] p-3.5 space-y-1">
                <p className="text-[var(--color-text-secondary)]">Published On</p>
                <p className="text-sm font-semibold text-[var(--color-text-primary)] flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                  {formatDate(detailTarget.assignment.createdAt)}
                </p>
              </div>
            </div>

            {detailTarget.submission && (
              <div className="rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-[var(--color-text-primary)]">
                    Your Submission
                  </h4>
                  <span className="text-xs text-[var(--color-text-secondary)]">
                    {formatDate(detailTarget.submission.submittedAt)}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {detailTarget.submission.attachments.map((file) => (
                    <span
                      key={file}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--color-card)] border border-[var(--color-border)] text-xs font-medium text-[var(--color-text-primary)]"
                    >
                      <Paperclip className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                      {file}
                    </span>
                  ))}
                </div>

                {detailTarget.submission.marks !== undefined && (
                  <div className="pt-2 border-t border-[var(--color-border)] space-y-1.5">
                    <p className="text-xs font-semibold text-[var(--color-success)]">
                      Marks Awarded: {detailTarget.submission.marks} /{' '}
                      {detailTarget.assignment.totalMarks}
                    </p>
                    {detailTarget.submission.feedback && (
                      <p className="text-xs text-[var(--color-text-secondary)]">
                        <span className="font-semibold text-[var(--color-text-primary)]">
                          Faculty Feedback:
                        </span>{' '}
                        {detailTarget.submission.feedback}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Submit Assignment Modal */}
      <Modal
        isOpen={Boolean(submitTarget)}
        onClose={() => setSubmitTarget(null)}
        title="Submit Assignment"
        subtitle={
          submitTarget
            ? `${submitTarget.subjectCode} • ${submitTarget.assignment.title}`
            : undefined
        }
        size="md"
        footer={
          <div className="flex items-center justify-end gap-2.5">
            <Button variant="ghost" size="sm" onClick={() => setSubmitTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleConfirmSubmit}
              disabled={isSubmitting || selectedFiles.length === 0}
            >
              <Send className="h-3.5 w-3.5 mr-1.5" />
              {isSubmitting ? 'Submitting...' : 'Submit Work'}
            </Button>
          </div>
        }
      >
        {submitTarget && (
          <div className="space-y-4">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.doc,.docx,.zip,.py,.cpp,.c,.txt,.ipynb"
              onChange={handleFilePick}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                'w-full rounded-xl border-2 border-dashed border-[var(--color-border)] hover:border-[var(--color-primary)]',
                'bg-[var(--color-surface-secondary)]/50 p-6 text-center transition-colors cursor-pointer'
              )}
            >
              <div className="mx-auto h-11 w-11 rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)] flex items-center justify-center mb-2.5">
                <FolderUp className="h-5 w-5" />
              </div>
              <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                Click to select assignment files
              </p>
              <p className="text-xs text-[var(--color-text-secondary)] mt-1">
                Supports PDF, DOCX, ZIP, IPYNB, C++/Python source files
              </p>
            </button>

            {selectedFiles.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[var(--color-text-secondary)]">
                  Attached Files ({selectedFiles.length})
                </p>
                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                  {selectedFiles.map((file, idx) => (
                    <div
                      key={`${file.name}-${idx}`}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)]"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="h-4 w-4 text-[var(--color-primary)] shrink-0" />
                        <span className="text-xs font-medium text-[var(--color-text-primary)] truncate">
                          {file.name}
                        </span>
                        <span className="text-[11px] text-[var(--color-text-secondary)] shrink-0">
                          ({formatFileSize(file.size)})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveFile(idx)}
                        className="text-[var(--color-text-secondary)] hover:text-[var(--color-error)] p-1 cursor-pointer"
                        aria-label={`Remove ${file.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="assignment-note"
                className="block text-xs font-medium text-[var(--color-text-secondary)]"
              >
                Submission Notes (Optional)
              </label>
              <textarea
                id="assignment-note"
                rows={3}
                value={submissionNote}
                onChange={(e) => setSubmissionNote(e.target.value)}
                placeholder="Add any comments or references for your faculty..."
                className="w-full rounded-xl bg-[var(--color-input-bg)] border border-[var(--color-border)] px-3 py-2 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40"
              />
            </div>
          </div>
        )}
      </Modal>
    </motion.div>
  );
}
