import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  AlertTriangle,
  BookMarked,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Clock,
  IndianRupee,
  Layers,
  MapPin,
  RefreshCw,
  Sparkles,
} from 'lucide-react';

import { cn, formatCurrency, formatDate } from '@/lib/utils';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  EmptyState,
  ProgressBar,
  SearchBar,
  Table,
  Tabs,
  type BadgeVariant,
  type Column,
  type TabItem,
} from '@/components/ui';

type BookGenre =
  | 'all'
  | 'Computer Science'
  | 'AI & ML'
  | 'Mathematics'
  | 'Electronics'
  | 'Management';

interface IssuedBook {
  id: string;
  title: string;
  author: string;
  isbn: string;
  genre: Exclude<BookGenre, 'all'>;
  issuedAt: string;
  dueDate: string;
  renewalsLeft: number;
  finePerDay: number;
  fineAmount: number;
  status: 'active' | 'due_soon' | 'overdue';
}

interface CatalogBook {
  id: string;
  title: string;
  author: string;
  isbn: string;
  genre: Exclude<BookGenre, 'all'>;
  publisher: string;
  edition: string;
  shelf: string;
  totalCopies: number;
  availableCopies: number;
  accentColor: string;
}

const INITIAL_ISSUED_BOOKS: IssuedBook[] = [
  {
    id: 'iss-1',
    title: 'Introduction to Algorithms (CLRS)',
    author: 'Cormen, Leiserson, Rivest, Stein',
    isbn: '978-0262046305',
    genre: 'Computer Science',
    issuedAt: '2026-11-10',
    dueDate: '2026-11-24',
    renewalsLeft: 1,
    finePerDay: 5,
    fineAmount: 15,
    status: 'overdue',
  },
  {
    id: 'iss-2',
    title: 'Database System Concepts',
    author: 'Abraham Silberschatz, Henry F. Korth',
    isbn: '978-0078022159',
    genre: 'Computer Science',
    issuedAt: '2026-11-16',
    dueDate: '2026-11-30',
    renewalsLeft: 2,
    finePerDay: 5,
    fineAmount: 0,
    status: 'due_soon',
  },
  {
    id: 'iss-3',
    title: 'Pattern Recognition and Machine Learning',
    author: 'Christopher M. Bishop',
    isbn: '978-0387310732',
    genre: 'AI & ML',
    issuedAt: '2026-11-21',
    dueDate: '2026-12-05',
    renewalsLeft: 2,
    finePerDay: 5,
    fineAmount: 0,
    status: 'active',
  },
];

const CATALOG_BOOKS: CatalogBook[] = [
  {
    id: 'cat-1',
    title: 'Designing Data-Intensive Applications',
    author: 'Martin Kleppmann',
    isbn: '978-1449373320',
    genre: 'Computer Science',
    publisher: "O'Reilly Media",
    edition: '1st Ed.',
    shelf: 'CS-A12',
    totalCopies: 6,
    availableCopies: 3,
    accentColor: 'var(--color-primary)',
  },
  {
    id: 'cat-2',
    title: 'Operating System Concepts',
    author: 'Silberschatz, Galvin, Gagne',
    isbn: '978-1119800361',
    genre: 'Computer Science',
    publisher: 'Wiley',
    edition: '10th Ed.',
    shelf: 'CS-B04',
    totalCopies: 8,
    availableCopies: 2,
    accentColor: 'var(--color-cyan)',
  },
  {
    id: 'cat-3',
    title: 'Deep Learning',
    author: 'Ian Goodfellow, Yoshua Bengio, Aaron Courville',
    isbn: '978-0262035613',
    genre: 'AI & ML',
    publisher: 'MIT Press',
    edition: '1st Ed.',
    shelf: 'AI-C02',
    totalCopies: 5,
    availableCopies: 0,
    accentColor: 'var(--color-warning)',
  },
  {
    id: 'cat-4',
    title: 'Hands-On Machine Learning with Scikit-Learn & PyTorch',
    author: 'Aurélien Géron',
    isbn: '978-1098125974',
    genre: 'AI & ML',
    publisher: "O'Reilly Media",
    edition: '3rd Ed.',
    shelf: 'AI-C09',
    totalCopies: 7,
    availableCopies: 4,
    accentColor: 'var(--color-success)',
  },
  {
    id: 'cat-5',
    title: 'Linear Algebra and Its Applications',
    author: 'Gilbert Strang',
    isbn: '978-0030105678',
    genre: 'Mathematics',
    publisher: 'Cengage Learning',
    edition: '5th Ed.',
    shelf: 'MA-D01',
    totalCopies: 10,
    availableCopies: 6,
    accentColor: 'var(--color-primary)',
  },
  {
    id: 'cat-6',
    title: 'Discrete Mathematics and Its Applications',
    author: 'Kenneth H. Rosen',
    isbn: '978-1259676512',
    genre: 'Mathematics',
    publisher: 'McGraw Hill',
    edition: '8th Ed.',
    shelf: 'MA-D14',
    totalCopies: 9,
    availableCopies: 5,
    accentColor: 'var(--color-cyan)',
  },
  {
    id: 'cat-7',
    title: 'Digital Design & Computer Architecture',
    author: 'David Harris, Sarah Harris',
    isbn: '978-0128200643',
    genre: 'Electronics',
    publisher: 'Morgan Kaufmann',
    edition: 'RISC-V Ed.',
    shelf: 'EC-E07',
    totalCopies: 4,
    availableCopies: 1,
    accentColor: 'var(--color-warning)',
  },
  {
    id: 'cat-8',
    title: 'The Lean Startup',
    author: 'Eric Ries',
    isbn: '978-0307887894',
    genre: 'Management',
    publisher: 'Crown Business',
    edition: '1st Ed.',
    shelf: 'MG-F03',
    totalCopies: 4,
    availableCopies: 3,
    accentColor: 'var(--color-success)',
  },
];

const GENRE_TABS: TabItem[] = [
  { key: 'all', label: 'All Genres' },
  { key: 'Computer Science', label: 'Computer Science' },
  { key: 'AI & ML', label: 'AI & ML' },
  { key: 'Mathematics', label: 'Mathematics' },
  { key: 'Electronics', label: 'Electronics' },
  { key: 'Management', label: 'Management' },
];

const issuedStatusMap: Record<IssuedBook['status'], { label: string; variant: BadgeVariant }> = {
  active: { label: 'Active', variant: 'success' },
  due_soon: { label: 'Due Soon', variant: 'warning' },
  overdue: { label: 'Overdue', variant: 'error' },
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

export function Library() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<BookGenre>('all');
  const [issuedBooks, setIssuedBooks] = useState<IssuedBook[]>(INITIAL_ISSUED_BOOKS);

  const totalFine = useMemo(
    () => issuedBooks.reduce((sum, b) => sum + b.fineAmount, 0),
    [issuedBooks],
  );

  const overdueCount = useMemo(
    () => issuedBooks.filter((b) => b.status === 'overdue').length,
    [issuedBooks],
  );

  const filteredIssued = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return issuedBooks;
    return issuedBooks.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.isbn.toLowerCase().includes(q),
    );
  }, [issuedBooks, searchQuery]);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CATALOG_BOOKS.filter((book) => {
      const matchesGenre = selectedGenre === 'all' || book.genre === selectedGenre;
      const matchesQuery =
        !q ||
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.isbn.toLowerCase().includes(q) ||
        book.genre.toLowerCase().includes(q);
      return matchesGenre && matchesQuery;
    });
  }, [searchQuery, selectedGenre]);

  const handleRenewBook = (book: IssuedBook) => {
    if (book.status === 'overdue') {
      toast.error(`Clear ₹${book.fineAmount} fine at the library desk before renewing "${book.title}".`);
      return;
    }
    if (book.renewalsLeft <= 0) {
      toast.error('Maximum renewal limit reached for this book.');
      return;
    }

    const nextDue = new Date(book.dueDate);
    nextDue.setDate(nextDue.getDate() + 14);

    setIssuedBooks((prev) =>
      prev.map((item) =>
        item.id === book.id
          ? {
              ...item,
              dueDate: nextDue.toISOString().split('T')[0],
              renewalsLeft: item.renewalsLeft - 1,
              status: 'active',
            }
          : item,
      ),
    );
    toast.success(`Renewed "${book.title}" until ${formatDate(nextDue)}`);
  };

  const issuedColumns: Column<IssuedBook>[] = [
    {
      key: 'title',
      header: 'Book Details',
      render: (row) => (
        <div>
          <p className="font-semibold text-[var(--color-text-primary)]">{row.title}</p>
          <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
            {row.author} • ISBN: <span className="font-mono">{row.isbn}</span>
          </p>
        </div>
      ),
    },
    {
      key: 'issuedAt',
      header: 'Issued On',
      render: (row) => (
        <span className="text-[var(--color-text-secondary)]">{formatDate(row.issuedAt)}</span>
      ),
    },
    {
      key: 'dueDate',
      header: 'Due Date',
      render: (row) => (
        <span
          className={cn(
            'font-medium',
            row.status === 'overdue'
              ? 'text-[var(--color-error)]'
              : row.status === 'due_soon'
                ? 'text-[var(--color-warning)]'
                : 'text-[var(--color-text-primary)]',
          )}
        >
          {formatDate(row.dueDate)}
        </span>
      ),
    },
    {
      key: 'fineAmount',
      header: 'Fine',
      render: (row) => (
        <span
          className={cn(
            'font-semibold',
            row.fineAmount > 0 ? 'text-[var(--color-error)]' : 'text-[var(--color-text-secondary)]',
          )}
        >
          {row.fineAmount > 0 ? formatCurrency(row.fineAmount) : '₹0'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => {
        const cfg = issuedStatusMap[row.status];
        return (
          <Badge variant={cfg.variant} size="sm" dot>
            {cfg.label}
          </Badge>
        );
      },
    },
    {
      key: 'action',
      header: 'Action',
      headerClassName: 'text-right',
      className: 'text-right',
      render: (row) => (
        <Button
          variant="outline"
          size="sm"
          leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
          onClick={() => handleRenewBook(row)}
          disabled={row.renewalsLeft <= 0}
        >
          Renew ({row.renewalsLeft})
        </Button>
      ),
    },
  ];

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
        className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-[var(--color-text-primary)]">
            Central Library
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">
            Manage issued books, track due dates &amp; fines, and browse the digital catalog
          </p>
        </div>
        <div className="w-full md:w-80">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search by title, author, or ISBN..."
            debounce={150}
          />
        </div>
      </motion.div>

      {/* Summary & Fine Details */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card hoverGlow className="lg:col-span-2">
          <CardHeader
            title="Borrowing Overview"
            subtitle="Maximum 4 books allowed per student for 14 days"
            action={
              <Badge variant="primary" size="sm">
                {issuedBooks.length} / 4 Issued
              </Badge>
            }
          />
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl bg-[var(--color-surface-secondary)] p-4 border border-[var(--color-border)]">
                <div className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
                  <BookOpen className="h-4 w-4 text-[var(--color-primary)]" />
                  Currently Issued
                </div>
                <p className="text-2xl font-bold font-display text-[var(--color-text-primary)] mt-1">
                  {issuedBooks.length}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--color-surface-secondary)] p-4 border border-[var(--color-border)]">
                <div className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
                  <CalendarClock className="h-4 w-4 text-[var(--color-warning)]" />
                  Overdue Books
                </div>
                <p className="text-2xl font-bold font-display text-[var(--color-text-primary)] mt-1">
                  {overdueCount}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--color-surface-secondary)] p-4 border border-[var(--color-border)]">
                <div className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
                  <Layers className="h-4 w-4 text-[var(--color-cyan)]" />
                  Remaining Quota
                </div>
                <p className="text-2xl font-bold font-display text-[var(--color-text-primary)] mt-1">
                  {Math.max(0, 4 - issuedBooks.length)}
                </p>
              </div>
            </div>
            <ProgressBar
              value={issuedBooks.length}
              max={4}
              label="Borrowing Quota Used"
              showPercentage
              color="primary"
              size="sm"
            />
          </CardContent>
        </Card>

        {/* Fine Details Card */}
        <Card
          hoverGlow
          className={cn(
            totalFine > 0
              ? 'border-[var(--color-error)]/30 bg-[var(--color-error)]/5'
              : 'border-[var(--color-success)]/30',
          )}
        >
          <CardHeader
            title="Fine Details"
            subtitle="Late return penalty: ₹5 / day"
            action={
              totalFine > 0 ? (
                <Badge variant="error" size="sm" dot>
                  Due
                </Badge>
              ) : (
                <Badge variant="success" size="sm" dot>
                  Clear
                </Badge>
              )
            }
          />
          <CardContent className="space-y-4">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-[var(--color-text-secondary)]">Pending Fine</span>
              <span
                className={cn(
                  'text-3xl font-bold font-display',
                  totalFine > 0 ? 'text-[var(--color-error)]' : 'text-[var(--color-success)]',
                )}
              >
                {formatCurrency(totalFine)}
              </span>
            </div>
            <div className="space-y-2 text-xs text-[var(--color-text-secondary)] border-t border-[var(--color-border)] pt-3">
              <div className="flex items-center justify-between">
                <span>Grace Period</span>
                <span className="font-medium text-[var(--color-text-primary)]">0 Days</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Total Paid This Semester</span>
                <span className="font-medium text-[var(--color-text-primary)]">₹0</span>
              </div>
            </div>
            {totalFine > 0 ? (
              <Button
                variant="danger"
                fullWidth
                size="sm"
                leftIcon={<IndianRupee className="h-4 w-4" />}
                onClick={() => {
                  setIssuedBooks((prev) =>
                    prev.map((b) => ({ ...b, fineAmount: 0, status: b.status === 'overdue' ? 'due_soon' : b.status })),
                  );
                  toast.success(`Library fine of ${formatCurrency(totalFine)} cleared!`);
                }}
              >
                Clear Fine ({formatCurrency(totalFine)})
              </Button>
            ) : (
              <div className="flex items-center gap-2 text-xs text-[var(--color-success)] font-medium">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                No pending library fines.
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Currently Issued Books Table */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader
            title="Currently Issued Books"
            subtitle="Active borrowings linked to your student ID"
            action={
              overdueCount > 0 ? (
                <Badge variant="error" size="sm">
                  <AlertTriangle className="h-3 w-3" /> {overdueCount} Overdue
                </Badge>
              ) : undefined
            }
          />
          <CardContent>
            <Table
              columns={issuedColumns}
              data={filteredIssued}
              rowKey={(row) => row.id}
              emptyTitle="No matching issued books"
              emptyDescription="Try clearing your search query to view all issued books."
            />
          </CardContent>
        </Card>
      </motion.div>

      {/* Book Catalog Browser */}
      <motion.div variants={itemVariants} className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold font-display text-[var(--color-text-primary)]">
              Library Catalog
            </h2>
            <p className="text-xs text-[var(--color-text-secondary)]">
              Browse textbooks, reference guides, and journals across departments
            </p>
          </div>
          <Badge variant="info" size="md">
            <Sparkles className="h-3.5 w-3.5" /> Online Reservation: Coming Soon
          </Badge>
        </div>

        <div className="overflow-x-auto pb-1">
          <Tabs
            items={GENRE_TABS}
            variant="pills"
            value={selectedGenre}
            onChange={(key) => setSelectedGenre(key as BookGenre)}
          />
        </div>

        {filteredCatalog.length === 0 ? (
          <Card>
            <EmptyState
              icon={<BookMarked className="h-8 w-8" />}
              title="No books found"
              description="No catalog entries match your current search or genre filter."
              actionLabel="Reset Filters"
              onAction={() => {
                setSearchQuery('');
                setSelectedGenre('all');
              }}
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {filteredCatalog.map((book) => {
              const isAvailable = book.availableCopies > 0;
              return (
                <Card key={book.id} hoverGlow className="flex flex-col justify-between h-full">
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <Badge variant="neutral" size="sm">
                        {book.genre}
                      </Badge>
                      <Badge variant={isAvailable ? 'success' : 'error'} size="sm" dot>
                        {isAvailable ? `${book.availableCopies}/${book.totalCopies} Available` : 'Out of Stock'}
                      </Badge>
                    </div>

                    <div
                      className="h-1.5 w-12 rounded-full mb-3"
                      style={{ backgroundColor: book.accentColor }}
                    />

                    <h3 className="font-bold text-base text-[var(--color-text-primary)] font-display line-clamp-2">
                      {book.title}
                    </h3>
                    <p className="text-xs text-[var(--color-text-secondary)] mt-1 line-clamp-1">
                      {book.author}
                    </p>

                    <div className="mt-4 space-y-1.5 text-xs text-[var(--color-text-secondary)]">
                      <div className="flex items-center justify-between">
                        <span>Publisher</span>
                        <span className="font-medium text-[var(--color-text-primary)]">
                          {book.publisher} ({book.edition})
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>ISBN</span>
                        <span className="font-mono text-[var(--color-text-primary)]">{book.isbn}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" /> Shelf
                        </span>
                        <span className="font-semibold text-[var(--color-primary)]">{book.shelf}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-[var(--color-border)] flex items-center justify-between gap-2">
                    <Badge variant="warning" size="sm">
                      <Clock className="h-3 w-3" /> Reserve • Coming Soon
                    </Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        toast('Online book reservation is coming soon! Visit shelf ' + book.shelf + ' to issue.', {
                          icon: '📚',
                        })
                      }
                    >
                      Details
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

export default Library;
