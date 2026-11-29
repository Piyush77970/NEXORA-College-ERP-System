import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  CreditCard,
  CheckCircle2,
  Receipt,
  Clock,
  AlertTriangle,
  IndianRupee,
  Download,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { SearchBar } from '@/components/ui/SearchBar';
import { Select, type SelectOption } from '@/components/ui/Select';
import { Table, type Column } from '@/components/ui/Table';
import { Modal } from '@/components/ui/Modal';
import { Avatar } from '@/components/ui/Avatar';
import { formatCurrency, formatDate } from '@/lib/utils';

type FeeStatus = 'paid' | 'partial' | 'pending' | 'overdue';

interface StudentFeeRecord {
  id: string;
  receiptNo?: string;
  studentName: string;
  enrollmentNo: string;
  department: string;
  semester: number;
  totalAmount: number;
  paidAmount: number;
  dueDate: string;
  lastPaymentDate?: string;
  paymentMethod?: 'UPI' | 'NetBanking' | 'Card' | 'Cheque';
  transactionId?: string;
  verified: boolean;
  status: FeeStatus;
}

const FEE_OVERVIEW_CHART = [
  { month: 'Jun', collected: 3200000, pending: 1400000 },
  { month: 'Jul', collected: 4800000, pending: 950000 },
  { month: 'Aug', collected: 3900000, pending: 720000 },
  { month: 'Sep', collected: 2800000, pending: 540000 },
  { month: 'Oct', collected: 2150000, pending: 410000 },
  { month: 'Nov', collected: 1600000, pending: 380000 },
];

const INITIAL_FEE_RECORDS: StudentFeeRecord[] = [
  {
    id: 'fee-1',
    receiptNo: 'NX-REC-2026-8841',
    studentName: 'Aarav Sharma',
    enrollmentNo: 'NX24CSE001',
    department: 'CSE',
    semester: 5,
    totalAmount: 75000,
    paidAmount: 75000,
    dueDate: '2026-10-15',
    lastPaymentDate: '2026-10-10',
    paymentMethod: 'UPI',
    transactionId: 'UPI62910485712',
    verified: true,
    status: 'paid',
  },
  {
    id: 'fee-2',
    studentName: 'Diya Deshmukh',
    enrollmentNo: 'NX24ECE018',
    department: 'ECE',
    semester: 5,
    totalAmount: 72000,
    paidAmount: 72000,
    dueDate: '2026-10-15',
    lastPaymentDate: '2026-11-24',
    paymentMethod: 'NetBanking',
    transactionId: 'NB9920144210',
    verified: false,
    status: 'paid',
  },
  {
    id: 'fee-3',
    studentName: 'Rohan Verma',
    enrollmentNo: 'NX23MECH042',
    department: 'MECH',
    semester: 7,
    totalAmount: 68000,
    paidAmount: 40000,
    dueDate: '2026-10-15',
    lastPaymentDate: '2026-10-12',
    paymentMethod: 'Card',
    transactionId: 'CRD4412098711',
    verified: false,
    status: 'partial',
  },
  {
    id: 'fee-4',
    receiptNo: 'NX-REC-2026-8812',
    studentName: 'Ananya Krishnan',
    enrollmentNo: 'NX25AIDS009',
    department: 'AI & DS',
    semester: 3,
    totalAmount: 82000,
    paidAmount: 82000,
    dueDate: '2026-10-15',
    lastPaymentDate: '2026-10-04',
    paymentMethod: 'UPI',
    transactionId: 'UPI7712093341',
    verified: true,
    status: 'paid',
  },
  {
    id: 'fee-5',
    studentName: 'Kabir Malhotra',
    enrollmentNo: 'NX24IT031',
    department: 'IT',
    semester: 5,
    totalAmount: 75000,
    paidAmount: 0,
    dueDate: '2026-12-05',
    verified: false,
    status: 'pending',
  },
  {
    id: 'fee-6',
    studentName: 'Ishaan Gupta',
    enrollmentNo: 'NX23CSE087',
    department: 'CSE',
    semester: 7,
    totalAmount: 75000,
    paidAmount: 0,
    dueDate: '2026-10-15',
    verified: false,
    status: 'overdue',
  },
];

const STATUS_FILTER_OPTIONS: SelectOption[] = [
  { value: 'all', label: 'All Fee Statuses' },
  { value: 'paid', label: 'Paid' },
  { value: 'partial', label: 'Partial' },
  { value: 'pending', label: 'Pending' },
  { value: 'overdue', label: 'Overdue' },
];

const statusBadgeMap: Record<FeeStatus, { label: string; variant: BadgeVariant }> = {
  paid: { label: 'Paid', variant: 'success' },
  partial: { label: 'Partial', variant: 'info' },
  pending: { label: 'Pending', variant: 'warning' },
  overdue: { label: 'Overdue', variant: 'error' },
};

export default function AdminFees() {
  const [records, setRecords] = useState<StudentFeeRecord[]>(INITIAL_FEE_RECORDS);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [receiptModalRecord, setReceiptModalRecord] = useState<StudentFeeRecord | null>(null);

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((r) => {
      const matchesSearch =
        !q ||
        r.studentName.toLowerCase().includes(q) ||
        r.enrollmentNo.toLowerCase().includes(q) ||
        (r.transactionId?.toLowerCase().includes(q) ?? false);
      const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [records, search, statusFilter]);

  const summary = useMemo(() => {
    const totalExpected = records.reduce((s, r) => s + r.totalAmount, 0);
    const totalCollected = records.reduce((s, r) => s + r.paidAmount, 0);
    const pendingVerification = records.filter((r) => r.paidAmount > 0 && !r.verified).length;
    const overdueCount = records.filter((r) => r.status === 'overdue').length;
    return { totalExpected, totalCollected, pendingVerification, overdueCount };
  }, [records]);

  const handleVerifyPayment = (record: StudentFeeRecord) => {
    const generatedReceipt =
      record.receiptNo || `NX-REC-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    setRecords((prev) =>
      prev.map((r) =>
        r.id === record.id
          ? {
              ...r,
              verified: true,
              receiptNo: generatedReceipt,
            }
          : r,
      ),
    );
    toast.success(`Payment verified & receipt ${generatedReceipt} issued for ${record.studentName}`);
  };

  const handleGenerateReceipt = (record: StudentFeeRecord) => {
    if (!record.receiptNo) {
      const receiptNo = `NX-REC-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const updated = { ...record, receiptNo };
      setRecords((prev) => prev.map((r) => (r.id === record.id ? updated : r)));
      setReceiptModalRecord(updated);
    } else {
      setReceiptModalRecord(record);
    }
  };

  const columns: Column<StudentFeeRecord>[] = [
    {
      key: 'studentName',
      header: 'Student',
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.studentName} size="sm" />
          <div className="min-w-0">
            <p className="font-semibold text-[var(--color-text-primary)] truncate">
              {row.studentName}
            </p>
            <p className="text-xs text-[var(--color-text-secondary)] font-mono">
              {row.enrollmentNo} • {row.department} Sem {row.semester}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'amounts',
      header: 'Fee Breakdown',
      render: (row) => (
        <div className="text-xs">
          <p className="font-semibold text-[var(--color-text-primary)]">
            Paid: {formatCurrency(row.paidAmount)}
          </p>
          <p className="text-[var(--color-text-secondary)]">
            Total: {formatCurrency(row.totalAmount)}
          </p>
        </div>
      ),
    },
    {
      key: 'paymentInfo',
      header: 'Transaction',
      render: (row) =>
        row.transactionId ? (
          <div className="text-xs">
            <p className="font-medium text-[var(--color-text-primary)]">
              {row.paymentMethod} • {row.transactionId}
            </p>
            <p className="text-[var(--color-text-secondary)]">
              {row.lastPaymentDate ? formatDate(row.lastPaymentDate) : '—'}
            </p>
          </div>
        ) : (
          <span className="text-xs text-[var(--color-text-secondary)]">
            Due {formatDate(row.dueDate)}
          </span>
        ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => {
        const badge = statusBadgeMap[row.status];
        return (
          <div className="flex items-center gap-1.5">
            <Badge variant={badge.variant} size="sm" dot>
              {badge.label}
            </Badge>
            {row.verified && (
              <Badge variant="primary" size="sm">
                Verified
              </Badge>
            )}
          </div>
        );
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      headerClassName: 'text-right',
      className: 'text-right',
      render: (row) => (
        <div className="inline-flex items-center justify-end gap-2">
          {row.paidAmount > 0 && !row.verified && (
            <Button
              variant="primary"
              size="sm"
              leftIcon={<ShieldCheck className="h-3.5 w-3.5" />}
              onClick={() => handleVerifyPayment(row)}
            >
              Verify
            </Button>
          )}
          {row.paidAmount > 0 && (
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Receipt className="h-3.5 w-3.5" />}
              onClick={() => handleGenerateReceipt(row)}
            >
              Receipt
            </Button>
          )}
          {row.paidAmount === 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => toast.success(`Payment reminder sent to ${row.studentName}`)}
            >
              Send Reminder
            </Button>
          )}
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
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--color-success)] mb-1">
            <CreditCard className="h-4 w-4" />
            Finance & Accounts
          </div>
          <h1 className="text-2xl font-bold font-display text-[var(--color-text-primary)]">
            Fee Management
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Monitor fee collections, verify student transactions, and issue official receipts.
          </p>
        </div>

        <Button
          variant="secondary"
          leftIcon={<Download className="h-4 w-4" />}
          onClick={() => toast.success('Fee ledger exported to Excel')}
        >
          Export Ledger
        </Button>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card>
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-[var(--color-primary)]/12 text-[var(--color-primary)]">
              <IndianRupee className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-[var(--color-text-secondary)]">Total Expected</p>
              <p className="text-xl font-bold font-display text-[var(--color-text-primary)]">
                {formatCurrency(summary.totalExpected)}
              </p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-[var(--color-success)]/12 text-[var(--color-success)]">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-[var(--color-text-secondary)]">Collected</p>
              <p className="text-xl font-bold font-display text-[var(--color-text-primary)]">
                {formatCurrency(summary.totalCollected)}
              </p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-[var(--color-warning)]/12 text-[var(--color-warning)]">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-[var(--color-text-secondary)]">Awaiting Verification</p>
              <p className="text-xl font-bold font-display text-[var(--color-text-primary)]">
                {summary.pendingVerification}
              </p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-[var(--color-error)]/12 text-[var(--color-error)]">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-[var(--color-text-secondary)]">Overdue Accounts</p>
              <p className="text-xl font-bold font-display text-[var(--color-text-primary)]">
                {summary.overdueCount}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Fee Collection Overview Chart */}
      <Card>
        <CardHeader
          title="Monthly Fee Collection Overview"
          subtitle="Collected vs pending fee volume across the semester (INR)"
        />
        <CardContent>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={FEE_OVERVIEW_CHART} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--color-card)',
                    borderColor: 'var(--color-border)',
                    borderRadius: '12px',
                    color: 'var(--color-text-primary)',
                  }}
                  formatter={(value: unknown) => [formatCurrency(Number(value)), 'Amount']}
                />
                <Legend />
                <Bar
                  dataKey="collected"
                  name="Collected"
                  fill="var(--color-success)"
                  radius={[6, 6, 0, 0]}
                  barSize={26}
                />
                <Bar
                  dataKey="pending"
                  name="Pending"
                  fill="var(--color-warning)"
                  radius={[6, 6, 0, 0]}
                  barSize={26}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Filters & Student Fee Status Table */}
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-8">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search by student name, enrollment no, or transaction ID..."
              debounce={150}
            />
          </div>
          <div className="md:col-span-4">
            <Select
              value={statusFilter}
              onChange={(val) => setStatusFilter(String(val))}
              options={STATUS_FILTER_OPTIONS}
              placeholder="Filter by status"
            />
          </div>
        </div>
      </Card>

      <Card noPadding className="overflow-hidden">
        <Table
          columns={columns}
          data={filteredRecords}
          rowKey={(row) => row.id}
          emptyTitle="No fee records found"
          emptyDescription="Try adjusting your search or status filter."
          containerClassName="border-0 rounded-none"
        />
      </Card>

      {/* Official Receipt Modal */}
      <Modal
        isOpen={!!receiptModalRecord}
        onClose={() => setReceiptModalRecord(null)}
        title="Official Fee Receipt"
        subtitle="NEXORA Institute of Technology & Management"
        size="md"
      >
        {receiptModalRecord && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-3 text-sm">
              <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-2.5">
                <span className="text-xs text-[var(--color-text-secondary)]">Receipt No</span>
                <span className="font-mono font-bold text-[var(--color-primary)]">
                  {receiptModalRecord.receiptNo}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--color-text-secondary)]">Student Name</span>
                <span className="font-semibold text-[var(--color-text-primary)]">
                  {receiptModalRecord.studentName}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--color-text-secondary)]">Enrollment No</span>
                <span className="font-mono text-[var(--color-text-primary)]">
                  {receiptModalRecord.enrollmentNo}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--color-text-secondary)]">Department / Sem</span>
                <span className="text-[var(--color-text-primary)]">
                  {receiptModalRecord.department} • Semester {receiptModalRecord.semester}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--color-text-secondary)]">Payment Method</span>
                <span className="text-[var(--color-text-primary)]">
                  {receiptModalRecord.paymentMethod || 'Online'} (
                  {receiptModalRecord.transactionId || 'TXN-VERIFIED'})
                </span>
              </div>
              <div className="flex items-center justify-between pt-2.5 border-t border-[var(--color-border)]">
                <span className="font-semibold text-[var(--color-text-primary)]">Amount Paid</span>
                <span className="text-lg font-bold font-display text-[var(--color-success)]">
                  {formatCurrency(receiptModalRecord.paidAmount)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <Button
                variant="secondary"
                leftIcon={<Printer className="h-4 w-4" />}
                onClick={() => {
                  toast.success(`Receipt ${receiptModalRecord.receiptNo} sent to printer`);
                  setReceiptModalRecord(null);
                }}
              >
                Print Receipt
              </Button>
              <Button
                variant="primary"
                leftIcon={<Download className="h-4 w-4" />}
                onClick={() => {
                  toast.success(`Downloaded ${receiptModalRecord.receiptNo}.pdf`);
                  setReceiptModalRecord(null);
                }}
              >
                Download PDF
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </motion.div>
  );
}
