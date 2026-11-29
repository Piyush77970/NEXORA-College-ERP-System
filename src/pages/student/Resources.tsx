import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  FileText,
  FileCode2,
  ClipboardList,
  FlaskConical,
  Video,
  Download,
  Eye,
  Calendar,
  User,
  HardDrive,
  SlidersHorizontal,
  PlayCircle,
  Sparkles,
  Layers,
} from 'lucide-react';

import { useStudentStore } from '@/stores/studentStore';
import { formatDate } from '@/lib/utils';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Modal,
  SearchBar,
  Select,
  Tabs,
  nexoraToast,
  type BadgeVariant,
  type TabItem,
} from '@/components/ui';
import type { Resource } from '@/types';

/* ── Extended Demo Resources ─────────────────────────────────────────── */
const EXTRA_RESOURCES: Resource[] = [
  {
    id: 'res-extra-1',
    title: 'Dynamic Programming & Greedy Algorithms Lecture Notes',
    description:
      'Comprehensive unit-wise notes covering Memoization, Tabulation, Knapsack, and Huffman Coding.',
    subjectId: 'sub-cs501',
    semester: 5,
    type: 'notes',
    fileType: 'PDF',
    fileSize: 2450000,
    uploadedBy: 'Dr. Anjali Verma',
    uploadedAt: '2026-11-18T10:30:00Z',
  },
  {
    id: 'res-extra-2',
    title: 'B+ Trees & Transaction Concurrency Control Slides',
    description:
      'Annotated PDF deck explaining Two-Phase Locking (2PL), Timestamp Ordering, and ARIES recovery.',
    subjectId: 'sub-cs502',
    semester: 5,
    type: 'pdf',
    fileType: 'PDF',
    fileSize: 4120000,
    uploadedBy: 'Prof. Vikram Rao',
    uploadedAt: '2026-11-14T14:00:00Z',
  },
  {
    id: 'res-extra-3',
    title: 'End-Semester Question Paper Archive (2023–2025)',
    description:
      'Previous 3 years solved university question papers for Design & Analysis of Algorithms.',
    subjectId: 'sub-cs501',
    semester: 5,
    type: 'question_paper',
    fileType: 'PDF',
    fileSize: 1850000,
    uploadedBy: 'Exam Cell • CSE',
    uploadedAt: '2026-11-10T09:15:00Z',
  },
  {
    id: 'res-extra-4',
    title: 'Computer Networks TCP/IP & Socket Programming Guide',
    description:
      'Complete reference material on sliding window protocols, subnetting, and Python socket labs.',
    subjectId: 'sub-cs504',
    semester: 5,
    type: 'study_material',
    fileType: 'PDF',
    fileSize: 5300000,
    uploadedBy: 'Dr. Meera Nair',
    uploadedAt: '2026-11-08T11:45:00Z',
  },
  {
    id: 'res-extra-5',
    title: 'Video Lecture: Dijkstra, Bellman-Ford & Floyd-Warshall',
    description:
      '65-minute recorded walkthrough with dry-run trace tables and complexity proofs.',
    subjectId: 'sub-cs501',
    semester: 5,
    type: 'video',
    fileType: 'MP4',
    fileSize: 148000000,
    uploadedBy: 'Dr. Anjali Verma',
    uploadedAt: '2026-11-19T17:20:00Z',
  },
  {
    id: 'res-extra-6',
    title: 'DBMS SQL Joins, Triggers & Normalization Lab Sheet',
    description:
      'Hands-on PostgreSQL lab exercises from 1NF through BCNF with sample schemas.',
    subjectId: 'sub-cs506l',
    semester: 5,
    type: 'practical',
    fileType: 'ZIP',
    fileSize: 1240000,
    uploadedBy: 'Prof. Vikram Rao',
    uploadedAt: '2026-11-12T13:00:00Z',
  },
  {
    id: 'res-extra-7',
    title: 'Operating Systems Mid-Sem Question Paper + Marking Key',
    description:
      'Official Autumn 2026 Mid-Sem paper covering CPU scheduling, deadlocks, and semaphores.',
    subjectId: 'sub-cs503',
    semester: 5,
    type: 'question_paper',
    fileType: 'PDF',
    fileSize: 980000,
    uploadedBy: 'Dr. Siddharth Menon',
    uploadedAt: '2026-10-28T15:40:00Z',
  },
  {
    id: 'res-extra-8',
    title: 'Video Tutorial: Deadlock Avoidance & Banker’s Algorithm',
    description:
      'Visual step-by-step simulation of safe sequence detection and resource allocation graphs.',
    subjectId: 'sub-cs503',
    semester: 4,
    type: 'video',
    fileType: 'MP4',
    fileSize: 92000000,
    uploadedBy: 'Dr. Siddharth Menon',
    uploadedAt: '2026-11-02T18:10:00Z',
  },
];

/* ── Helpers ─────────────────────────────────────────────────────────── */
function formatFileSize(bytes?: number): string {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const typeMeta: Record<
  Resource['type'],
  { label: string; badge: BadgeVariant; icon: React.ReactNode }
> = {
  notes: {
    label: 'Notes',
    badge: 'primary',
    icon: <BookOpen className="h-5 w-5" />,
  },
  pdf: {
    label: 'PDF',
    badge: 'info',
    icon: <FileText className="h-5 w-5" />,
  },
  question_paper: {
    label: 'Question Paper',
    badge: 'warning',
    icon: <ClipboardList className="h-5 w-5" />,
  },
  practical: {
    label: 'Practical',
    badge: 'success',
    icon: <FlaskConical className="h-5 w-5" />,
  },
  study_material: {
    label: 'Study Material',
    badge: 'primary',
    icon: <Layers className="h-5 w-5" />,
  },
  video: {
    label: 'Video',
    badge: 'error',
    icon: <Video className="h-5 w-5" />,
  },
  assignment: {
    label: 'Assignment',
    badge: 'neutral',
    icon: <FileCode2 className="h-5 w-5" />,
  },
  announcement: {
    label: 'Announcement',
    badge: 'info',
    icon: <Sparkles className="h-5 w-5" />,
  },
};

/* ── Main Resources Component ────────────────────────────────────────── */
export function Resources() {
  const storeResources = useStudentStore((s) => s.resources);
  const subjects = useStudentStore((s) => s.academics.subjects);

  /* Merge store resources with extra demo resources (deduplicated by id) */
  const allResources = useMemo(() => {
    const map = new Map<string, Resource>();
    for (const r of storeResources) map.set(r.id, r);
    for (const r of EXTRA_RESOURCES) {
      if (!map.has(r.id)) map.set(r.id, r);
    }
    return Array.from(map.values());
  }, [storeResources]);

  const subjectLookup = useMemo(() => {
    const map = new Map<string, { name: string; code: string }>();
    for (const s of subjects) {
      map.set(s.id, { name: s.name, code: s.code });
    }
    return map;
  }, [subjects]);

  /* Filters & UI state */
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [selectedSemester, setSelectedSemester] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('newest');
  const [previewResource, setPreviewResource] = useState<Resource | null>(null);

  /* Category Tabs */
  const categoryTabs: TabItem[] = useMemo(() => {
    const countFor = (type: string) =>
      type === 'all'
        ? allResources.length
        : allResources.filter((r) => r.type === type).length;

    return [
      { key: 'all', label: 'All', badge: countFor('all') },
      { key: 'notes', label: 'Notes', badge: countFor('notes') },
      { key: 'pdf', label: 'PDFs', badge: countFor('pdf') },
      { key: 'question_paper', label: 'Question Papers', badge: countFor('question_paper') },
      { key: 'practical', label: 'Practicals', badge: countFor('practical') },
      { key: 'study_material', label: 'Study Material', badge: countFor('study_material') },
      { key: 'video', label: 'Videos', badge: countFor('video') },
    ];
  }, [allResources]);

  /* Subject & Semester options */
  const subjectOptions = useMemo(
    () => [
      { value: 'all', label: 'All Subjects' },
      ...subjects.map((s) => ({ value: s.id, label: `${s.code} — ${s.name}` })),
    ],
    [subjects],
  );

  const semesterOptions = useMemo(() => {
    const sems = Array.from(new Set(allResources.map((r) => r.semester))).sort((a, b) => a - b);
    return [
      { value: 'all', label: 'All Semesters' },
      ...sems.map((sem) => ({ value: String(sem), label: `Semester ${sem}` })),
    ];
  }, [allResources]);

  /* Filtered & Sorted Resources */
  const filteredResources = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = allResources.filter((res) => {
      if (activeCategory !== 'all' && res.type !== activeCategory) return false;
      if (selectedSubject !== 'all' && res.subjectId !== selectedSubject) return false;
      if (selectedSemester !== 'all' && String(res.semester) !== selectedSemester) return false;

      if (q) {
        const sub = subjectLookup.get(res.subjectId);
        const haystack = `${res.title} ${res.description ?? ''} ${res.uploadedBy} ${sub?.name ?? ''} ${sub?.code ?? ''}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          return new Date(a.uploadedAt).getTime() - new Date(b.uploadedAt).getTime();
        case 'title-asc':
          return a.title.localeCompare(b.title);
        case 'size-desc':
          return (b.fileSize ?? 0) - (a.fileSize ?? 0);
        case 'newest':
        default:
          return new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime();
      }
    });
  }, [
    allResources,
    activeCategory,
    selectedSubject,
    selectedSemester,
    searchQuery,
    sortBy,
    subjectLookup,
  ]);

  const handleDownload = (res: Resource) => {
    nexoraToast.success({
      title: 'Download started',
      description: `${res.title} (${formatFileSize(res.fileSize)})`,
    });
  };

  const handleResetFilters = () => {
    setActiveCategory('all');
    setSearchQuery('');
    setSelectedSubject('all');
    setSelectedSemester('all');
    setSortBy('newest');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6 max-w-6xl mx-auto pb-10"
    >
      {/* ── Header ──────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)] font-display">
            Academic Resources
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">
            Browse lecture notes, question papers, lab manuals, and recorded video sessions.
          </p>
        </div>
        <Badge variant="primary" size="md">
          {filteredResources.length} of {allResources.length} Resources
        </Badge>
      </div>

      {/* ── Category Tabs ───────────────────────────────────────────── */}
      <div className="overflow-x-auto pb-1">
        <Tabs
          items={categoryTabs}
          variant="pills"
          value={activeCategory}
          onChange={setActiveCategory}
          className="min-w-max"
        />
      </div>

      {/* ── Search, Filters & Sort Bar ──────────────────────────────── */}
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-5">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search notes, subjects, faculty…"
              debounce={200}
            />
          </div>

          <div className="md:col-span-3">
            <Select
              options={subjectOptions}
              value={selectedSubject}
              onChange={(v) => setSelectedSubject(Array.isArray(v) ? v[0] : v)}
              searchable
              placeholder="Filter by subject"
            />
          </div>

          <div className="md:col-span-2">
            <Select
              options={semesterOptions}
              value={selectedSemester}
              onChange={(v) => setSelectedSemester(Array.isArray(v) ? v[0] : v)}
              placeholder="Semester"
            />
          </div>

          <div className="md:col-span-2">
            <Select
              options={[
                { value: 'newest', label: 'Newest First' },
                { value: 'oldest', label: 'Oldest First' },
                { value: 'title-asc', label: 'Title (A–Z)' },
                { value: 'size-desc', label: 'Largest File' },
              ]}
              value={sortBy}
              onChange={(v) => setSortBy(Array.isArray(v) ? v[0] : v)}
              placeholder="Sort by"
            />
          </div>
        </div>
      </Card>

      {/* ── Resource Cards Grid ─────────────────────────────────────── */}
      {filteredResources.length === 0 ? (
        <Card>
          <EmptyState
            icon={<SlidersHorizontal className="h-8 w-8" />}
            title="No matching resources found"
            description="Try adjusting your search query, subject, or semester filters."
            actionLabel="Reset All Filters"
            onAction={handleResetFilters}
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredResources.map((res, index) => {
            const meta = typeMeta[res.type] || typeMeta.notes;
            const sub = subjectLookup.get(res.subjectId);

            return (
              <motion.div
                key={res.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: Math.min(index * 0.04, 0.25) }}
              >
                <Card
                  hoverGlow
                  className="h-full flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    {/* Top row: Icon + Type Badge */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary)]/12 text-[var(--color-primary)]">
                        {meta.icon}
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap justify-end">
                        <Badge variant={meta.badge} size="sm">
                          {meta.label}
                        </Badge>
                        {res.fileType && (
                          <Badge variant="neutral" size="sm">
                            {res.fileType}
                          </Badge>
                        )}
                      </div>
                    </div>

                    {/* Title & Description */}
                    <div>
                      <h3 className="text-base font-semibold text-[var(--color-text-primary)] font-display line-clamp-2">
                        {res.title}
                      </h3>
                      {res.description && (
                        <p className="text-xs text-[var(--color-text-secondary)] mt-1.5 line-clamp-2 leading-relaxed">
                          {res.description}
                        </p>
                      )}
                    </div>

                    {/* Subject & Metadata */}
                    <div className="space-y-1.5 pt-1 text-xs text-[var(--color-text-secondary)]">
                      <div className="flex items-center gap-1.5">
                        <BookOpen className="h-3.5 w-3.5 text-[var(--color-cyan)] shrink-0" />
                        <span className="truncate font-medium text-[var(--color-text-primary)]">
                          {sub ? `${sub.code} • ${sub.name}` : res.subjectId}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 truncate">
                          <User className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{res.uploadedBy}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 shrink-0">
                          <HardDrive className="h-3.5 w-3.5" />
                          {formatFileSize(res.fileSize)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5" />
                          {formatDate(res.uploadedAt)}
                        </span>
                        <span>Sem {res.semester}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-3 border-t border-[var(--color-border)]">
                    <Button
                      variant="secondary"
                      size="sm"
                      fullWidth
                      leftIcon={
                        res.type === 'video' ? (
                          <PlayCircle className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )
                      }
                      onClick={() => setPreviewResource(res)}
                    >
                      {res.type === 'video' ? 'Watch' : 'Preview'}
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      fullWidth
                      leftIcon={<Download className="h-4 w-4" />}
                      onClick={() => handleDownload(res)}
                    >
                      Download
                    </Button>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* ── Resource Preview Modal ──────────────────────────────────── */}
      <Modal
        isOpen={!!previewResource}
        onClose={() => setPreviewResource(null)}
        title={previewResource?.title}
        subtitle={
          previewResource
            ? `${typeMeta[previewResource.type]?.label ?? previewResource.type} • ${
                subjectLookup.get(previewResource.subjectId)?.name ?? previewResource.subjectId
              }`
            : undefined
        }
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setPreviewResource(null)}>
              Close
            </Button>
            {previewResource && (
              <Button
                leftIcon={<Download className="h-4 w-4" />}
                onClick={() => {
                  handleDownload(previewResource);
                  setPreviewResource(null);
                }}
              >
                Download ({formatFileSize(previewResource.fileSize)})
              </Button>
            )}
          </>
        }
      >
        {previewResource && (
          <div className="space-y-4">
            <div className="rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface-secondary)]/60 p-8 flex flex-col items-center justify-center text-center">
              <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--color-primary)]/15 text-[var(--color-primary)]">
                {previewResource.type === 'video' ? (
                  <PlayCircle className="h-8 w-8" />
                ) : (
                  typeMeta[previewResource.type]?.icon ?? <FileText className="h-8 w-8" />
                )}
              </div>
              <p className="text-base font-semibold text-[var(--color-text-primary)] font-display">
                {previewResource.type === 'video'
                  ? 'HD Lecture Stream Ready'
                  : `${previewResource.fileType ?? 'Document'} Preview`}
              </p>
              <p className="text-xs text-[var(--color-text-secondary)] mt-1 max-w-md">
                {previewResource.description ||
                  'Verified course resource published by faculty for enrolled students.'}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl bg-[var(--color-surface-secondary)]/50 border border-[var(--color-border)] p-3">
                <p className="text-[11px] text-[var(--color-text-secondary)]">Uploaded By</p>
                <p className="text-xs font-semibold text-[var(--color-text-primary)] mt-0.5 truncate">
                  {previewResource.uploadedBy}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--color-surface-secondary)]/50 border border-[var(--color-border)] p-3">
                <p className="text-[11px] text-[var(--color-text-secondary)]">Semester</p>
                <p className="text-xs font-semibold text-[var(--color-text-primary)] mt-0.5">
                  Semester {previewResource.semester}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--color-surface-secondary)]/50 border border-[var(--color-border)] p-3">
                <p className="text-[11px] text-[var(--color-text-secondary)]">File Size</p>
                <p className="text-xs font-semibold text-[var(--color-text-primary)] mt-0.5">
                  {formatFileSize(previewResource.fileSize)}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--color-surface-secondary)]/50 border border-[var(--color-border)] p-3">
                <p className="text-[11px] text-[var(--color-text-secondary)]">Published</p>
                <p className="text-xs font-semibold text-[var(--color-text-primary)] mt-0.5">
                  {formatDate(previewResource.uploadedAt)}
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </motion.div>
  );
}

export default Resources;
