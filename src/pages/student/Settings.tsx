import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Shield,
  Bell,
  Eye,
  Globe,
  Info,
  KeyRound,
  Sun,
  Moon,
  CheckCircle2,
  Smartphone,
  Mail,
  Lock,
  Download,
  FileText,
  ExternalLink,
  Sparkles,
} from 'lucide-react';

import { useTheme } from '@/contexts/ThemeContext';
import { useAuthStore } from '@/stores/authStore';
import { cn } from '@/lib/utils';
import { NexoraLogo } from '@/components/brand/NexoraLogo';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  Input,
  Modal,
  Select,
  nexoraToast,
} from '@/components/ui';

/* ── Password Schema ─────────────────────────────────────────────────── */
const passwordSchema = z
  .object({
    currentPassword: z.string().min(6, 'Enter your current password (min 6 characters)'),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters')
      .regex(/[A-Z]/, 'Include at least one uppercase letter')
      .regex(/[0-9]/, 'Include at least one number'),
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type PasswordFormValues = z.infer<typeof passwordSchema>;

/* ── Reusable Toggle Switch ──────────────────────────────────────────── */
interface ToggleRowProps {
  title: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  icon?: React.ReactNode;
}

function ToggleRow({ title, description, checked, onChange, icon }: ToggleRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5 border-b border-[var(--color-border)] last:border-b-0">
      <div className="flex items-start gap-3 min-w-0">
        {icon && (
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] [&_svg]:h-4 [&_svg]:w-4">
            {icon}
          </div>
        )}
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[var(--color-text-primary)]">{title}</p>
          <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">{description}</p>
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out',
          'focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40',
          checked ? 'bg-[var(--color-primary)]' : 'bg-[var(--color-surface-secondary)] border-[var(--color-border)]',
        )}
      >
        <span
          className={cn(
            'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out',
            checked ? 'translate-x-5' : 'translate-x-0',
          )}
        />
      </button>
    </div>
  );
}

/* ── Main Settings Page ──────────────────────────────────────────────── */
export function Settings() {
  const { theme, setTheme } = useTheme();
  const { user } = useAuthStore();

  /* Notification Preferences */
  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    pushNotifications: true,
    smsUrgent: false,
    assignmentReminders: true,
    attendanceWarnings: true,
    examUpdates: true,
    feeReminders: true,
  });

  /* Privacy Preferences */
  const [privacy, setPrivacy] = useState({
    showProfileToClassmates: true,
    showEmailInDirectory: false,
    showOnlineStatus: true,
    allowAnalytics: true,
  });

  /* Language & Region */
  const [language, setLanguage] = useState<string>('en-IN');
  const [dateFormat, setDateFormat] = useState<string>('DD MMM YYYY');

  /* Legal Modal */
  const [legalModal, setLegalModal] = useState<'terms' | 'privacy' | null>(null);

  /* Password Form */
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
  });

  const onPasswordSubmit = async (_values: PasswordFormValues) => {
    setIsUpdatingPassword(true);
    await new Promise((r) => setTimeout(r, 600));
    setIsUpdatingPassword(false);
    reset();
    nexoraToast.success({
      title: 'Password updated',
      description: 'Your account password has been changed securely.',
    });
  };

  const handleNotificationToggle = (key: keyof typeof notifications, val: boolean) => {
    setNotifications((prev) => ({ ...prev, [key]: val }));
    nexoraToast.info({
      title: 'Notification preference saved',
      description: 'Your alert settings have been updated.',
    });
  };

  const handlePrivacyToggle = (key: keyof typeof privacy, val: boolean) => {
    setPrivacy((prev) => ({ ...prev, [key]: val }));
    nexoraToast.info({
      title: 'Privacy setting updated',
      description: 'Your directory & visibility preferences are saved.',
    });
  };

  const handleExportData = () => {
    nexoraToast.success({
      title: 'Data export requested',
      description: 'A copy of your academic & profile archive will be emailed shortly.',
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6 max-w-4xl mx-auto pb-10"
    >
      {/* ── Page Header ─────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)] font-display">
            Settings & Preferences
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">
            Manage your account security, notifications, appearance, and privacy controls.
          </p>
        </div>
        <Badge variant="primary" dot>
          {user?.email || 'student@nexora.edu'}
        </Badge>
      </div>

      {/* ── 1. Account Security ─────────────────────────────────────── */}
      <Card>
        <CardHeader
          title="Account Security"
          subtitle="Update your password and keep your NEXORA account protected"
          action={
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-primary)]/12 text-[var(--color-primary)]">
              <Shield className="h-5 w-5" />
            </div>
          }
        />
        <form onSubmit={handleSubmit(onPasswordSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label="Current Password"
              isPassword
              placeholder="••••••••"
              prefixIcon={<KeyRound />}
              error={errors.currentPassword?.message}
              {...register('currentPassword')}
            />
            <Input
              label="New Password"
              isPassword
              placeholder="Min 8 chars, 1 uppercase, 1 number"
              prefixIcon={<Lock />}
              error={errors.newPassword?.message}
              {...register('newPassword')}
            />
            <Input
              label="Confirm New Password"
              isPassword
              placeholder="Re-enter new password"
              prefixIcon={<CheckCircle2 />}
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
            />
          </div>
          <div className="flex items-center justify-between pt-2 flex-wrap gap-3">
            <p className="text-xs text-[var(--color-text-secondary)]">
              Last password change: 42 days ago • Active session verified
            </p>
            <Button type="submit" isLoading={isUpdatingPassword}>
              Update Password
            </Button>
          </div>
        </form>
      </Card>

      {/* ── 2. Appearance ───────────────────────────────────────────── */}
      <Card>
        <CardHeader
          title="Appearance"
          subtitle="Customize how NEXORA looks on your device"
          action={<ThemeToggle />}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => {
              setTheme('dark');
              nexoraToast.info({ title: 'Dark theme activated' });
            }}
            className={cn(
              'flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all',
              theme === 'dark'
                ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10'
                : 'border-[var(--color-border)] bg-[var(--color-surface-secondary)]/40 hover:border-[var(--color-primary)]/40',
            )}
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-[var(--color-cyan)] border border-slate-700">
              <Moon className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                  Dark Mode
                </p>
                {theme === 'dark' && (
                  <Badge variant="primary" size="sm">
                    Active
                  </Badge>
                )}
              </div>
              <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
                Low-glare interface optimized for evening study
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setTheme('light');
              nexoraToast.info({ title: 'Light theme activated' });
            }}
            className={cn(
              'flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all',
              theme === 'light'
                ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10'
                : 'border-[var(--color-border)] bg-[var(--color-surface-secondary)]/40 hover:border-[var(--color-primary)]/40',
            )}
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-500 border border-amber-200">
              <Sun className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                  Light Mode
                </p>
                {theme === 'light' && (
                  <Badge variant="primary" size="sm">
                    Active
                  </Badge>
                )}
              </div>
              <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
                Crisp high-contrast daylight workspace
              </p>
            </div>
          </button>
        </div>
      </Card>

      {/* ── 3. Notification Preferences ─────────────────────────────── */}
      <Card>
        <CardHeader
          title="Notifications"
          subtitle="Choose how and when you receive academic and campus updates"
          action={
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-cyan)]/12 text-[var(--color-cyan)]">
              <Bell className="h-5 w-5" />
            </div>
          }
        />
        <div>
          <ToggleRow
            icon={<Mail />}
            title="Email Notifications"
            description="Receive daily digests, grade releases, and fee receipts via email"
            checked={notifications.emailAlerts}
            onChange={(v) => handleNotificationToggle('emailAlerts', v)}
          />
          <ToggleRow
            icon={<Bell />}
            title="In-App & Push Alerts"
            description="Instant browser notifications for timetable changes and notices"
            checked={notifications.pushNotifications}
            onChange={(v) => handleNotificationToggle('pushNotifications', v)}
          />
          <ToggleRow
            icon={<Smartphone />}
            title="Urgent SMS Alerts"
            description="Critical exam reschedules and campus emergency broadcasts"
            checked={notifications.smsUrgent}
            onChange={(v) => handleNotificationToggle('smsUrgent', v)}
          />
          <ToggleRow
            icon={<Sparkles />}
            title="Assignment Deadlines"
            description="Remind me 24 hours before an assignment submission closes"
            checked={notifications.assignmentReminders}
            onChange={(v) => handleNotificationToggle('assignmentReminders', v)}
          />
          <ToggleRow
            icon={<Shield />}
            title="Attendance Threshold Warnings"
            description="Alert when subject attendance drops below 75%"
            checked={notifications.attendanceWarnings}
            onChange={(v) => handleNotificationToggle('attendanceWarnings', v)}
          />
          <ToggleRow
            icon={<FileText />}
            title="Exam & Result Announcements"
            description="Notify immediately when hall tickets or results are published"
            checked={notifications.examUpdates}
            onChange={(v) => handleNotificationToggle('examUpdates', v)}
          />
        </div>
      </Card>

      {/* ── 4. Privacy & Data ───────────────────────────────────────── */}
      <Card>
        <CardHeader
          title="Privacy & Data"
          subtitle="Control your visibility in campus directories and export your records"
          action={
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-success)]/12 text-[var(--color-success)]">
              <Eye className="h-5 w-5" />
            </div>
          }
        />
        <div>
          <ToggleRow
            title="Visible to Classmates"
            description="Allow students in your semester batch to view your name and branch"
            checked={privacy.showProfileToClassmates}
            onChange={(v) => handlePrivacyToggle('showProfileToClassmates', v)}
          />
          <ToggleRow
            title="Show Email in Peer Directory"
            description="Display your institutional email for project team collaboration"
            checked={privacy.showEmailInDirectory}
            onChange={(v) => handlePrivacyToggle('showEmailInDirectory', v)}
          />
          <ToggleRow
            title="Show Active Status"
            description="Display online indicator on your profile avatar"
            checked={privacy.showOnlineStatus}
            onChange={(v) => handlePrivacyToggle('showOnlineStatus', v)}
          />
          <ToggleRow
            title="Usage Diagnostics"
            description="Help improve NEXORA performance with anonymized telemetry"
            checked={privacy.allowAnalytics}
            onChange={(v) => handlePrivacyToggle('allowAnalytics', v)}
          />
        </div>
        <div className="mt-4 pt-4 border-t border-[var(--color-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[var(--color-text-primary)]">
              Download Personal Archive
            </p>
            <p className="text-xs text-[var(--color-text-secondary)]">
              Export your profile, attendance history, and grade records as JSON/PDF.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Download className="h-4 w-4" />}
            onClick={handleExportData}
          >
            Export My Data
          </Button>
        </div>
      </Card>

      {/* ── 5. Language & Region ────────────────────────────────────── */}
      <Card>
        <CardHeader
          title="Language & Region"
          subtitle="Set your preferred display language and date formatting"
          action={
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-warning)]/12 text-[var(--color-warning)]">
              <Globe className="h-5 w-5" />
            </div>
          }
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Interface Language"
            value={language}
            onChange={(val) => {
              const selected = Array.isArray(val) ? val[0] : val;
              setLanguage(selected);
              nexoraToast.success({ title: 'Language preference updated' });
            }}
            options={[
              { value: 'en-IN', label: 'English (India)' },
              { value: 'en-US', label: 'English (United States)' },
              { value: 'hi-IN', label: 'हिन्दी (Hindi)' },
            ]}
          />
          <Select
            label="Date Format"
            value={dateFormat}
            onChange={(val) => {
              const selected = Array.isArray(val) ? val[0] : val;
              setDateFormat(selected);
              nexoraToast.success({ title: 'Date format updated' });
            }}
            options={[
              { value: 'DD MMM YYYY', label: '27 Nov 2026 (DD MMM YYYY)' },
              { value: 'DD/MM/YYYY', label: '27/11/2026 (DD/MM/YYYY)' },
              { value: 'YYYY-MM-DD', label: '2026-11-27 (ISO)' },
            ]}
          />
        </div>
      </Card>

      {/* ── 6. About NEXORA ─────────────────────────────────────────── */}
      <Card>
        <CardHeader
          title="About NEXORA"
          subtitle="Platform information, terms of service, and privacy policy"
          action={
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-primary)]/12 text-[var(--color-primary)]">
              <Info className="h-5 w-5" />
            </div>
          }
        />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)]/50 p-4">
          <div className="flex items-center gap-3.5">
            <NexoraLogo size="md" />
            <div>
              <p className="text-base font-bold text-[var(--color-text-primary)] font-display">
                NEXORA College ERP
              </p>
              <p className="text-xs text-[var(--color-text-secondary)]">
                Learn • Manage • Grow — Version 2.4.0 (Build 2026.11)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="secondary"
              size="sm"
              rightIcon={<ExternalLink className="h-3.5 w-3.5" />}
              onClick={() => setLegalModal('terms')}
            >
              Terms of Service
            </Button>
            <Button
              variant="secondary"
              size="sm"
              rightIcon={<ExternalLink className="h-3.5 w-3.5" />}
              onClick={() => setLegalModal('privacy')}
            >
              Privacy Policy
            </Button>
          </div>
        </div>
      </Card>

      {/* ── Legal Modal ─────────────────────────────────────────────── */}
      <Modal
        isOpen={!!legalModal}
        onClose={() => setLegalModal(null)}
        title={legalModal === 'terms' ? 'Terms of Service' : 'Privacy Policy'}
        subtitle="NEXORA Institute of Technology • Effective Academic Year 2025-26"
        size="md"
        footer={
          <Button onClick={() => setLegalModal(null)}>
            I Understand
          </Button>
        }
      >
        {legalModal === 'terms' ? (
          <div className="space-y-3 text-sm text-[var(--color-text-secondary)] leading-relaxed">
            <p>
              <strong className="text-[var(--color-text-primary)]">1. Acceptable Use:</strong>{' '}
              The NEXORA ERP portal is provided exclusively for enrolled students, faculty, and
              authorized staff to manage academic records, attendance, fees, and learning
              resources.
            </p>
            <p>
              <strong className="text-[var(--color-text-primary)]">2. Academic Integrity:</strong>{' '}
              Course materials, question papers, and lab manuals downloaded from NEXORA are for
              personal educational use only and must not be redistributed commercially.
            </p>
            <p>
              <strong className="text-[var(--color-text-primary)]">3. Account Security:</strong>{' '}
              You are responsible for safeguarding your login credentials and reporting any
              unauthorized access immediately to the IT Administration Desk.
            </p>
          </div>
        ) : (
          <div className="space-y-3 text-sm text-[var(--color-text-secondary)] leading-relaxed">
            <p>
              <strong className="text-[var(--color-text-primary)]">1. Data Collection:</strong>{' '}
              NEXORA stores institutional academic records, attendance logs, fee transactions, and
              guardian contact information solely for educational administration.
            </p>
            <p>
              <strong className="text-[var(--color-text-primary)]">2. Data Protection:</strong>{' '}
              All personal data is encrypted in transit and at rest. Access is strictly role-based
              and audited.
            </p>
            <p>
              <strong className="text-[var(--color-text-primary)]">3. Your Rights:</strong>{' '}
              You may request corrections to personal contact details or export your academic
              archive at any time through Settings.
            </p>
          </div>
        )}
      </Modal>
    </motion.div>
  );
}

export default Settings;
