import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useForm, type Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  CreditCard,
  Download,
  FileText,
  IndianRupee,
  Receipt,
  ShieldCheck,
  Smartphone,
  Wallet,
  Building2,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
} from 'recharts';

import { useStudentStore } from '@/stores/studentStore';
import { cn, formatCurrency, formatDate } from '@/lib/utils';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  Input,
  Modal,
  ProgressBar,
  Table,
  type BadgeVariant,
  type Column,
} from '@/components/ui';
import type { Fee, Payment } from '@/types';

interface FeeBreakdownItem {
  id: string;
  head: string;
  category: string;
  amount: number;
  paid: number;
  status: 'paid' | 'partial' | 'pending';
  description: string;
}

const FEE_BREAKDOWN: FeeBreakdownItem[] = [
  {
    id: 'brk-tuition',
    head: 'Tuition Fee (Semester 5)',
    category: 'Academic',
    amount: 95000,
    paid: 95000,
    status: 'paid',
    description: 'Core B.Tech CSE instructional & laboratory access fee',
  },
  {
    id: 'brk-lab',
    head: 'Computing & Innovation Lab Fee',
    category: 'Academic',
    amount: 18000,
    paid: 18000,
    status: 'paid',
    description: 'Cloud credits, GPU cluster & systems lab maintenance',
  },
  {
    id: 'brk-exam',
    head: 'End-Semester Examination Fee',
    category: 'Examination',
    amount: 7000,
    paid: 7000,
    status: 'paid',
    description: 'Theory, practical, and grade card processing',
  },
  {
    id: 'brk-library',
    head: 'Central Library & Digital Journals',
    category: 'Facilities',
    amount: 8000,
    paid: 0,
    status: 'pending',
    description: 'IEEE, ACM digital library & physical book lending',
  },
  {
    id: 'brk-dev',
    head: 'Campus Development & TechFest Fund',
    category: 'Student Welfare',
    amount: 12000,
    paid: 0,
    status: 'pending',
    description: 'Infrastructure, clubs, and annual NEXUS TechFest',
  },
  {
    id: 'brk-hostel',
    head: 'Sports, Medical & Student Insurance',
    category: 'Facilities',
    amount: 10000,
    paid: 0,
    status: 'pending',
    description: 'On-campus health center & sports complex membership',
  },
];

const PAYMENT_METHODS: Array<{
  value: Payment['method'];
  label: string;
  hint: string;
  icon: typeof Smartphone;
}> = [
  { value: 'upi', label: 'UPI / QR', hint: 'Instant via GPay, PhonePe, BHIM', icon: Smartphone },
  { value: 'online', label: 'Net Banking / Card', hint: 'Debit, Credit, or NEFT/RTGS', icon: CreditCard },
  { value: 'cheque', label: 'Demand Draft / Cheque', hint: 'Accounts counter verification', icon: Building2 },
  { value: 'cash', label: 'Challan / Cash', hint: 'Pay at designated bank branch', icon: Wallet },
];

const statusBadgeMap: Record<Fee['status'] | FeeBreakdownItem['status'], { label: string; variant: BadgeVariant }> = {
  paid: { label: 'Paid', variant: 'success' },
  partial: { label: 'Partially Paid', variant: 'warning' },
  pending: { label: 'Pending', variant: 'info' },
  overdue: { label: 'Overdue', variant: 'error' },
};

const methodLabelMap: Record<Payment['method'], string> = {
  upi: 'UPI',
  online: 'Net Banking / Card',
  cash: 'Cash / Challan',
  cheque: 'Cheque / DD',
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

export function Fees() {
  const { fees, profile, payFee } = useStudentStore();
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);

  const activeFee: Fee | undefined = fees.records[0];
  const remainingAmount = fees.remaining;
  const paidPercentage = fees.total > 0 ? Math.round((fees.paid / fees.total) * 100) : 0;

  const paymentSchema = useMemo(
    () =>
      z.object({
        amount: z.coerce
          .number()
          .min(100, 'Minimum payment amount is ₹100')
          .max(Math.max(100, remainingAmount), `Amount cannot exceed remaining due (${formatCurrency(remainingAmount)})`),
        method: z.enum(['upi', 'online', 'cash', 'cheque']),
        remarks: z.string().max(120, 'Remarks must be under 120 characters').optional(),
      }),
    [remainingAmount],
  );

  type PayFormValues = z.infer<typeof paymentSchema>;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PayFormValues>({
    resolver: zodResolver(paymentSchema) as unknown as Resolver<PayFormValues>,
    defaultValues: {
      amount: remainingAmount > 0 ? remainingAmount : 0,
      method: 'upi',
      remarks: '',
    },
  });

  const selectedMethod = watch('method');

  const allPayments = useMemo<Payment[]>(() => {
    return fees.records
      .flatMap((record) => record.payments)
      .sort((a, b) => new Date(b.paidAt).getTime() - new Date(a.paidAt).getTime());
  }, [fees.records]);

  // Dynamically allocate paidAmount across breakdown items so paying updates the breakdown live
  const computedBreakdown = useMemo<FeeBreakdownItem[]>(() => {
    let pool = fees.paid;
    return FEE_BREAKDOWN.map((item) => {
      const allocated = Math.min(item.amount, Math.max(0, pool));
      pool -= allocated;
      const status: FeeBreakdownItem['status'] =
        allocated >= item.amount ? 'paid' : allocated > 0 ? 'partial' : 'pending';
      return {
        ...item,
        paid: allocated,
        status,
      };
    });
  }, [fees.paid]);

  const chartData = useMemo(
    () => [
      { name: 'Paid', value: fees.paid, color: 'var(--color-success)' },
      { name: 'Remaining', value: fees.remaining, color: 'var(--color-warning)' },
    ],
    [fees.paid, fees.remaining],
  );

  const openPayModal = () => {
    if (remainingAmount <= 0) {
      toast.success('All semester fees are already cleared!');
      return;
    }
    reset({
      amount: remainingAmount,
      method: 'upi',
      remarks: '',
    });
    setIsPayModalOpen(true);
  };

  const onSubmitPayment = async (values: PayFormValues) => {
    if (!activeFee) return;
    await new Promise((resolve) => setTimeout(resolve, 600));
    payFee(activeFee.id, values.amount, values.method);
    setIsPayModalOpen(false);
    toast.success(`Payment of ${formatCurrency(values.amount)} processed successfully!`);
  };

  const handleDownloadReceipt = (payment: Payment) => {
    const receiptNo = payment.receipt ?? payment.id.toUpperCase();
    toast.success(`Receipt ${receiptNo} downloaded (PDF)`);
  };

  const breakdownColumns: Column<FeeBreakdownItem>[] = [
    {
      key: 'head',
      header: 'Fee Head',
      render: (row) => (
        <div>
          <p className="font-semibold text-[var(--color-text-primary)]">{row.head}</p>
          <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">{row.description}</p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (row) => <Badge variant="neutral" size="sm">{row.category}</Badge>,
    },
    {
      key: 'amount',
      header: 'Total Fee',
      render: (row) => (
        <span className="font-medium text-[var(--color-text-primary)]">
          {formatCurrency(row.amount)}
        </span>
      ),
    },
    {
      key: 'paid',
      header: 'Paid',
      render: (row) => (
        <span className="font-medium text-[var(--color-success)]">
          {formatCurrency(row.paid)}
        </span>
      ),
    },
    {
      key: 'balance',
      header: 'Balance',
      render: (row) => {
        const balance = Math.max(0, row.amount - row.paid);
        return (
          <span
            className={cn(
              'font-semibold',
              balance > 0 ? 'text-[var(--color-warning)]' : 'text-[var(--color-text-secondary)]',
            )}
          >
            {formatCurrency(balance)}
          </span>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => {
        const cfg = statusBadgeMap[row.status];
        return (
          <Badge variant={cfg.variant} size="sm" dot>
            {cfg.label}
          </Badge>
        );
      },
    },
  ];

  const paymentColumns: Column<Payment>[] = [
    {
      key: 'receipt',
      header: 'Receipt No.',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Receipt className="h-4 w-4 text-[var(--color-primary)] shrink-0" />
          <span className="font-mono text-xs font-semibold text-[var(--color-text-primary)]">
            {row.receipt ?? 'N/A'}
          </span>
        </div>
      ),
    },
    {
      key: 'paidAt',
      header: 'Payment Date',
      sortable: true,
      render: (row) => (
        <span className="text-[var(--color-text-secondary)]">{formatDate(row.paidAt)}</span>
      ),
    },
    {
      key: 'method',
      header: 'Mode',
      render: (row) => (
        <Badge variant="primary" size="sm">
          {methodLabelMap[row.method]}
        </Badge>
      ),
    },
    {
      key: 'transactionId',
      header: 'Transaction ID',
      render: (row) => (
        <span className="font-mono text-xs text-[var(--color-text-secondary)]">
          {row.transactionId ?? '—'}
        </span>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (row) => (
        <span className="font-semibold text-[var(--color-success)]">
          {formatCurrency(row.amount)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Receipt',
      headerClassName: 'text-right',
      className: 'text-right',
      render: (row) => (
        <Button
          variant="ghost"
          size="sm"
          leftIcon={<Download className="h-3.5 w-3.5" />}
          onClick={() => handleDownloadReceipt(row)}
        >
          Download Receipt
        </Button>
      ),
    },
  ];

  const feeStatus = activeFee?.status ?? (remainingAmount === 0 ? 'paid' : 'partial');
  const statusInfo = statusBadgeMap[feeStatus];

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
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-[var(--color-text-primary)]">
            Fee &amp; Payments
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">
            Academic Year {activeFee?.academicYear ?? '2025-26'} • Semester {activeFee?.semester ?? profile.semester} •{' '}
            <span className="font-medium text-[var(--color-text-primary)]">{profile.enrollmentNo}</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            leftIcon={<FileText className="h-4 w-4" />}
            onClick={() => toast.success('Consolidated Fee Statement exported (PDF)')}
          >
            Fee Statement
          </Button>
          <Button
            variant="primary"
            leftIcon={<CreditCard className="h-4 w-4" />}
            onClick={openPayModal}
            disabled={remainingAmount <= 0}
          >
            {remainingAmount > 0 ? `Pay Now (${formatCurrency(remainingAmount)})` : 'All Dues Cleared'}
          </Button>
        </div>
      </motion.div>

      {/* Fee Summary Card */}
      <motion.div variants={itemVariants}>
        <Card variant="elevated" className="overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-xl bg-[var(--color-primary)]/15 text-[var(--color-primary)] flex items-center justify-center">
                    <IndianRupee className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold font-display text-[var(--color-text-primary)]">
                      Semester {activeFee?.semester ?? 5} Fee Summary
                    </h2>
                    <p className="text-xs text-[var(--color-text-secondary)]">
                      B.Tech Computer Science &amp; Engineering
                    </p>
                  </div>
                </div>
                <Badge variant={statusInfo.variant} dot>
                  {statusInfo.label}
                </Badge>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="rounded-xl bg-[var(--color-surface-secondary)] p-4 border border-[var(--color-border)]">
                  <p className="text-xs font-medium text-[var(--color-text-secondary)]">Total Fee</p>
                  <p className="text-lg sm:text-xl font-bold text-[var(--color-text-primary)] mt-1 font-display">
                    {formatCurrency(fees.total)}
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--color-success)]/10 p-4 border border-[var(--color-success)]/20">
                  <p className="text-xs font-medium text-[var(--color-success)]">Paid Amount</p>
                  <p className="text-lg sm:text-xl font-bold text-[var(--color-success)] mt-1 font-display">
                    {formatCurrency(fees.paid)}
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--color-warning)]/10 p-4 border border-[var(--color-warning)]/20">
                  <p className="text-xs font-medium text-[var(--color-warning)]">Remaining Due</p>
                  <p className="text-lg sm:text-xl font-bold text-[var(--color-warning)] mt-1 font-display">
                    {formatCurrency(fees.remaining)}
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--color-surface-secondary)] p-4 border border-[var(--color-border)]">
                  <p className="text-xs font-medium text-[var(--color-text-secondary)] flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" /> Due Date
                  </p>
                  <p className="text-base sm:text-lg font-bold text-[var(--color-text-primary)] mt-1 font-display">
                    {activeFee ? formatDate(activeFee.dueDate) : '—'}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <ProgressBar
                  value={fees.paid}
                  max={fees.total || 1}
                  label={`Payment Progress (${paidPercentage}% completed)`}
                  showPercentage
                  color={remainingAmount === 0 ? 'success' : 'primary'}
                  size="md"
                />
                {remainingAmount > 0 ? (
                  <p className="text-xs text-[var(--color-text-secondary)] flex items-center gap-1.5">
                    <AlertCircle className="h-3.5 w-3.5 text-[var(--color-warning)] shrink-0" />
                    Clear the remaining balance of{' '}
                    <span className="font-semibold text-[var(--color-text-primary)]">
                      {formatCurrency(remainingAmount)}
                    </span>{' '}
                    before {activeFee ? formatDate(activeFee.dueDate) : 'the deadline'} to avoid late fee charges.
                  </p>
                ) : (
                  <p className="text-xs text-[var(--color-success)] flex items-center gap-1.5 font-medium">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    All dues for Semester {activeFee?.semester ?? 5} have been settled.
                  </p>
                )}
              </div>
            </div>

            {/* Donut Chart */}
            <div className="lg:col-span-4 flex flex-col items-center justify-center border-t lg:border-t-0 lg:border-l border-[var(--color-border)] pt-6 lg:pt-0 lg:pl-6">
              <div className="h-44 w-44 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={72}
                      paddingAngle={remainingAmount > 0 ? 4 : 0}
                      stroke="none"
                    >
                      {chartData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <RechartsTooltip
                      formatter={(val) => formatCurrency(Number(val ?? 0))}
                      contentStyle={{
                        backgroundColor: 'var(--color-card)',
                        borderColor: 'var(--color-border)',
                        borderRadius: '12px',
                        color: 'var(--color-text-primary)',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-2xl font-bold font-display text-[var(--color-text-primary)]">
                    {paidPercentage}%
                  </span>
                  <span className="text-[11px] text-[var(--color-text-secondary)]">Paid</span>
                </div>
              </div>
              <div className="flex items-center gap-4 mt-2 text-xs text-[var(--color-text-secondary)]">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-success)]" />
                  Paid
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-warning)]" />
                  Remaining
                </span>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Fee Breakdown Table */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader
            title="Fee Breakdown"
            subtitle="Component-wise allocation for the current semester"
            action={
              <Badge variant="info" size="sm">
                {computedBreakdown.length} Components
              </Badge>
            }
          />
          <CardContent>
            <Table
              columns={breakdownColumns}
              data={computedBreakdown}
              rowKey={(row) => row.id}
            />
          </CardContent>
        </Card>
      </motion.div>

      {/* Payment History Table */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader
            title="Payment History"
            subtitle="Verified transactions and downloadable fee receipts"
            action={
              <Badge variant="primary" size="sm">
                {allPayments.length} {allPayments.length === 1 ? 'Transaction' : 'Transactions'}
              </Badge>
            }
          />
          <CardContent>
            <Table
              columns={paymentColumns}
              data={allPayments}
              rowKey={(row) => row.id}
              emptyTitle="No payments recorded yet"
              emptyDescription="Your completed fee transactions and receipts will appear here."
            />
          </CardContent>
        </Card>
      </motion.div>

      {/* Pay Now Modal */}
      <Modal
        isOpen={isPayModalOpen}
        onClose={() => setIsPayModalOpen(false)}
        title="Make Fee Payment"
        subtitle={`Semester ${activeFee?.semester ?? 5} • Remaining Balance: ${formatCurrency(remainingAmount)}`}
        size="md"
      >
        <form onSubmit={handleSubmit(onSubmitPayment)} className="space-y-5">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-medium text-[var(--color-text-primary)]">
                Payment Amount (INR)
              </label>
              <div className="flex items-center gap-2">
                {remainingAmount >= 10000 && (
                  <button
                    type="button"
                    onClick={() => setValue('amount', Math.round(remainingAmount / 2), { shouldValidate: true })}
                    className="text-xs font-medium text-[var(--color-primary)] hover:underline"
                  >
                    Pay 50%
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setValue('amount', remainingAmount, { shouldValidate: true })}
                  className="text-xs font-medium text-[var(--color-primary)] hover:underline"
                >
                  Pay Full ({formatCurrency(remainingAmount)})
                </button>
              </div>
            </div>
            <Input
              type="number"
              step="1"
              min={100}
              max={remainingAmount}
              leftIcon={<IndianRupee className="h-4 w-4" />}
              error={errors.amount?.message}
              {...register('amount')}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-2">
              Select Payment Method
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {PAYMENT_METHODS.map((m) => {
                const Icon = m.icon;
                const active = selectedMethod === m.value;
                return (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => setValue('method', m.value, { shouldValidate: true })}
                    className={cn(
                      'flex items-start gap-3 p-3 rounded-xl border text-left transition-all',
                      active
                        ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10 ring-1 ring-[var(--color-primary)]'
                        : 'border-[var(--color-border)] bg-[var(--color-surface-secondary)] hover:bg-[var(--color-hover)]',
                    )}
                  >
                    <Icon
                      className={cn(
                        'h-4 w-4 mt-0.5 shrink-0',
                        active ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-secondary)]',
                      )}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--color-text-primary)]">{m.label}</p>
                      <p className="text-[11px] text-[var(--color-text-secondary)] leading-tight mt-0.5">
                        {m.hint}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <Input
            label="Remarks (Optional)"
            placeholder="e.g., Semester 5 final installment"
            error={errors.remarks?.message}
            {...register('remarks')}
          />

          <div className="flex items-center gap-2 rounded-xl bg-[var(--color-surface-secondary)] px-3.5 py-2.5 text-xs text-[var(--color-text-secondary)] border border-[var(--color-border)]">
            <ShieldCheck className="h-4 w-4 text-[var(--color-success)] shrink-0" />
            <span>256-bit encrypted gateway. Instant digital receipt generated upon confirmation.</span>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={() => setIsPayModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Confirm &amp; Pay
            </Button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
}

export default Fees;
