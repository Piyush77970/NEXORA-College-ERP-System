import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  BellRing,
  Building2,
  Calendar,
  ChevronDown,
  FileText,
  Megaphone,
  Paperclip,
  Star,
  UserCheck,
} from 'lucide-react';

import { useStudentStore } from '@/stores/studentStore';
import { cn, formatDate } from '@/lib/utils';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  SearchBar,
  Select,
  Tabs,
  type BadgeVariant,
  type SelectOption,
  type TabItem,
} from '@/components/ui';
import type { Notice } from '@/types';

type NoticeCategoryFilter = 'all' | Notice['category'];
type SortOrder = 'latest' | 'oldest' | 'important';

const EXTRA_NOTICES: Notice[] = [
  {
    id: 'not-5',
    title: 'Departmental Seminar: Distributed Systems & Cloud Native Architecture',
    content:
      'The Department of Computer Science & Engineering is organizing an expert talk by Dr. Vikram Sethi (Principal Architect, Google Cloud) on Friday, 04 Dec 2026 at 11:00 AM in Seminar Hall 2. Attendance is mandatory for Semester 5 CSE students.',
    category: 'department',
    departmentId: 'dept-cse',
    publishedBy: 'HOD, Computer Science & Engg.',
    publishedAt: '2026-11-20T10:15:00Z',
    attachments: ['Seminar_Brochure_Dec2026.pdf'],
    isImportant: false,
  },
  {
    id: 'not-6',
    title: 'Winter Vacation & Library Extended Hours Notice',
    content:
      'The Central Library will remain open from 8:00 AM to 11:00 PM during the End-Semester Examination preparatory week (01 Dec – 18 Dec 2026). Students must carry their physical or digital NEXORA ID card for late-evening entry.',
    category: 'general',
    publishedBy: 'Registrar Office',
    publishedAt: '2026-11-18T16:45:00Z',
    isImportant: false,
  },
];

const CATEGORY_TABS: TabItem[] = [
  { key: 'all', label: 'All Notices' },
  { key: 'urgent', label: 'Urgent' },
  { key: 'examination', label: 'Examinations' },
  { key: 'placement', label: 'Placements' },
  { key: 'department', label: 'Department' },
  { key: 'event', label: 'Events' },
  { key: 'general', label: 'General' },
];

const SORT_OPTIONS: SelectOption[] = [
  { value: 'latest', label: 'Latest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'important', label: 'Important First' },
];

const categoryBadgeMap: Record<Notice['category'], { label: string; variant: BadgeVariant }> = {
  urgent: { label: 'Urgent', variant: 'error' },
  examination: { label: 'Examination', variant: 'warning' },
  placement: { label: 'Placement', variant: 'success' },
  department: { label: 'Department', variant: 'primary' },
  event: { label: 'Event', variant: 'info' },
  general: { label: 'General', variant: 'neutral' },
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

export function Notices() {
  const storeNotices = useStudentStore((s) => s.notices);

  const [category, setCategory] = useState<NoticeCategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOrder>('latest');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [starredOverrides, setStarredOverrides] = useState<Record<string, boolean>>({});

  const allNotices = useMemo(() => {
    const existingIds = new Set(storeNotices.map((n) => n.id));
    const merged = [...storeNotices, ...EXTRA_NOTICES.filter((n) => !existingIds.has(n.id))];
    return merged.map((notice) => ({
      ...notice,
      isImportant: starredOverrides[notice.id] ?? notice.isImportant,
    }));
  }, [storeNotices, starredOverrides]);

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = allNotices.filter((notice) => {
      const matchesCategory = category === 'all' || notice.category === category;
      const matchesSearch =
        !q ||
        notice.title.toLowerCase().includes(q) ||
        notice.content.toLowerCase().includes(q) ||
        notice.publishedBy.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'important') {
        if (a.isImportant !== b.isImportant) return a.isImportant ? -1 : 1;
      }
      const timeA = new Date(a.publishedAt).getTime();
      const timeB = new Date(b.publishedAt).getTime();
      return sortBy === 'oldest' ? timeA - timeB : timeB - timeA;
    });
  }, [allNotices, category, searchQuery, sortBy]);

  const importantCount = useMemo(
    () => allNotices.filter((n) => n.isImportant).length,
    [allNotices],
  );

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleStar = (e: React.MouseEvent, notice: Notice) => {
    e.stopPropagation();
    const nextState = !notice.isImportant;
    setStarredOverrides((prev) => ({ ...prev, [notice.id]: nextState }));
    toast.success(nextState ? 'Marked as important' : 'Removed from important notices');
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6 pb-8"
    >
      {/* Header */}
      <motion.div
        variants={itemVariants}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-[var(--color-text-primary)]">
            Campus Notices &amp; Circulars
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">
            Official announcements from Administration, Examinations, and Placement Cell
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="warning" size="md">
            <Star className="h-3.5 w-3.5 fill-current" /> {importantCount} Important
          </Badge>
          <Badge variant="primary" size="md">
            <BellRing className="h-3.5 w-3.5" /> {allNotices.length} Total
          </Badge>
        </div>
      </motion.div>

      {/* Search & Sort Controls */}
      <motion.div variants={itemVariants} className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="flex-1 max-w-xl">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search notices by title, keyword, or issuer..."
            debounce={150}
          />
        </div>
        <div className="w-full sm:w-52">
          <Select
            options={SORT_OPTIONS}
            value={sortBy}
            onChange={(val) => setSortBy((Array.isArray(val) ? val[0] : val) as SortOrder)}
            placeholder="Sort by"
          />
        </div>
      </motion.div>

      {/* Category Filter Tabs */}
      <motion.div variants={itemVariants} className="overflow-x-auto pb-1">
        <Tabs
          items={CATEGORY_TABS}
          variant="pills"
          value={category}
          onChange={(key) => setCategory(key as NoticeCategoryFilter)}
        />
      </motion.div>

      {/* Notices List */}
      {filteredAndSorted.length === 0 ? (
        <motion.div variants={itemVariants}>
          <Card>
            <EmptyState
              icon={<Megaphone className="h-8 w-8" />}
              title="No notices match your filters"
              description="Try switching categories or clearing your search query."
              actionLabel="Reset Filters"
              onAction={() => {
                setCategory('all');
                setSearchQuery('');
                setSortBy('latest');
              }}
            />
          </Card>
        </motion.div>
      ) : (
        <motion.div variants={itemVariants} className="space-y-3.5">
          {filteredAndSorted.map((notice) => {
            const isExpanded = Boolean(expandedIds[notice.id]);
            const catBadge = categoryBadgeMap[notice.category];

            return (
              <Card
                key={notice.id}
                hoverGlow
                noPadding
                className={cn(
                  'overflow-hidden transition-colors',
                  notice.isImportant && 'border-[var(--color-warning)]/40',
                )}
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => toggleExpand(notice.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleExpand(notice.id);
                    }
                  }}
                  className="w-full text-left p-5 cursor-pointer hover:bg-[var(--color-hover)]/40 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={catBadge.variant} size="sm" dot>
                          {catBadge.label}
                        </Badge>
                        {notice.isImportant && (
                          <Badge variant="warning" size="sm">
                            Important
                          </Badge>
                        )}
                        <span className="text-xs text-[var(--color-text-secondary)] flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {formatDate(notice.publishedAt)}
                        </span>
                      </div>

                      <h3 className="text-base sm:text-lg font-bold font-display text-[var(--color-text-primary)]">
                        {notice.title}
                      </h3>

                      {!isExpanded && (
                        <p className="text-sm text-[var(--color-text-secondary)] line-clamp-1">
                          {notice.content}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--color-text-secondary)] pt-0.5">
                        <span className="flex items-center gap-1">
                          <UserCheck className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                          {notice.publishedBy}
                        </span>
                        {notice.departmentId && (
                          <span className="flex items-center gap-1">
                            <Building2 className="h-3.5 w-3.5" />
                            CSE Department
                          </span>
                        )}
                        {notice.attachments && notice.attachments.length > 0 && (
                          <span className="flex items-center gap-1 text-[var(--color-primary)] font-medium">
                            <Paperclip className="h-3.5 w-3.5" />
                            {notice.attachments.length} Attachment
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => toggleStar(e, notice)}
                        aria-label={notice.isImportant ? 'Unstar notice' : 'Star notice as important'}
                        className={cn(
                          'p-2 rounded-xl transition-colors',
                          notice.isImportant
                            ? 'text-[var(--color-warning)] bg-[var(--color-warning)]/15 hover:bg-[var(--color-warning)]/25'
                            : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-hover)] hover:text-[var(--color-text-primary)]',
                        )}
                      >
                        <Star className={cn('h-4 w-4', notice.isImportant && 'fill-current')} />
                      </button>
                      <div className="p-2 text-[var(--color-text-secondary)]">
                        <ChevronDown
                          className={cn(
                            'h-4 w-4 transition-transform duration-200',
                            isExpanded && 'rotate-180',
                          )}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: 'easeInOut' }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 pt-3 border-t border-[var(--color-border)] bg-[var(--color-surface-secondary)]/40 space-y-4">
                        <p className="text-sm leading-relaxed text-[var(--color-text-primary)] whitespace-pre-line">
                          {notice.content}
                        </p>

                        {notice.attachments && notice.attachments.length > 0 && (
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            {notice.attachments.map((file) => (
                              <Button
                                key={file}
                                variant="outline"
                                size="sm"
                                leftIcon={<FileText className="h-3.5 w-3.5" />}
                                onClick={() => toast.success(`Downloaded ${file}`)}
                              >
                                {file}
                              </Button>
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            );
          })}
        </motion.div>
      )}
    </motion.div>
  );
}

export default Notices;
