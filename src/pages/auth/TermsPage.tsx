import { useState, type FC } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { ArrowLeft, FileText, CheckCircle2, ShieldAlert } from 'lucide-react';
import NexoraLogo from '@/components/brand/NexoraLogo';
import ThemeToggle from '@/components/layout/ThemeToggle';
import { useAuthStore } from '@/stores/authStore';
import { formatDate } from '@/lib/utils';

const TERMS_VERSION = '1.0';
const TERMS_STORAGE_KEY = 'nexora-terms-acceptance';

interface StoredTermsAcceptance {
  accepted: boolean;
  version: string;
  acceptedAt: string;
}

const TERMS_SECTIONS = [
  {
    title: '1. Acceptance of Terms',
    content:
      'By accessing or using the NEXORA College ERP System ("Platform"), you agree to be bound by these Terms & Conditions, institutional policies, and all applicable academic and IT regulations. If you do not agree, you must discontinue use of the Platform immediately.',
  },
  {
    title: '2. Authorized Accounts & Eligibility',
    content:
      'Access to NEXORA is restricted to verified students, faculty members, administrators, and authorized staff of the institution. You are responsible for maintaining the confidentiality of your login credentials and for all activities performed under your account.',
  },
  {
    title: '3. Acceptable Use Policy',
    content:
      'You agree to use the Platform solely for legitimate academic, administrative, and campus-management purposes. Attempting to bypass role-based access controls, tamper with attendance or grade records, scrape data, or disrupt system availability is strictly prohibited and may result in disciplinary action.',
  },
  {
    title: '4. Academic Records & Data Accuracy',
    content:
      'While NEXORA strives to display real-time attendance, timetable, fee, and examination data accurately, official transcripts and institutional circulars issued by the Office of the Registrar remain authoritative in the event of any discrepancy.',
  },
  {
    title: '5. Fee Payments & Financial Transactions',
    content:
      'Online fee payments processed through integrated payment gateways are subject to banking settlement timelines and institutional refund policies. Always retain your digital receipt generated within the Platform for future verification.',
  },
  {
    title: '6. Intellectual Property',
    content:
      'All software, interface designs, trademarks, logos, and course materials hosted on NEXORA are the intellectual property of the institution or its respective licensors. Unauthorized redistribution or commercial exploitation is prohibited.',
  },
  {
    title: '7. Service Availability & Updates',
    content:
      'We may perform scheduled maintenance, security patches, or feature upgrades that temporarily affect availability. These Terms may be updated periodically; continued use after an update constitutes acceptance of the revised version.',
  },
];

const TermsPage: FC = () => {
  const { user, setUser } = useAuthStore();
  const [isChecked, setIsChecked] = useState(false);
  const [savedAcceptance, setSavedAcceptance] = useState<StoredTermsAcceptance | null>(() => {
    try {
      const raw = localStorage.getItem(TERMS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoredTermsAcceptance;
        if (parsed.accepted && parsed.version === TERMS_VERSION) {
          return parsed;
        }
      }
    } catch {
      // Ignore malformed localStorage entries
    }
    return null;
  });

  const handleAccept = () => {
    if (!isChecked) {
      toast.error('Please check the acceptance box before continuing.');
      return;
    }

    const record: StoredTermsAcceptance = {
      accepted: true,
      version: TERMS_VERSION,
      acceptedAt: new Date().toISOString(),
    };

    localStorage.setItem(TERMS_STORAGE_KEY, JSON.stringify(record));
    setSavedAcceptance(record);

    if (user) {
      setUser({
        ...user,
        termsAccepted: true,
        termsVersion: TERMS_VERSION,
        updatedAt: record.acceptedAt,
      });
    }

    toast.success(`Terms & Conditions (v${TERMS_VERSION}) accepted.`);
  };

  return (
    <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-text-primary)] px-4 py-6 sm:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Top Bar */}
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-hover)] text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Login</span>
            </Link>
            <NexoraLogo size="sm" showText className="hidden sm:inline-flex" />
          </div>
          <ThemeToggle />
        </header>

        {/* Document Card */}
        <motion.main
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="nexora-card p-6 sm:p-10"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-[var(--color-border)]">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/20 flex items-center justify-center text-[var(--color-primary)] shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--color-text-primary)]">
                  Terms &amp; Conditions
                </h1>
                <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                  NEXORA College ERP System &bull; Effective November 2026
                </p>
              </div>
            </div>

            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[var(--color-primary)]/10 text-[var(--color-primary)] border border-[var(--color-primary)]/20">
              Version {TERMS_VERSION}
            </span>
          </div>

          {/* Saved Acceptance Banner */}
          {savedAcceptance && (
            <div className="mt-6 flex items-center gap-3 p-4 rounded-xl bg-[var(--color-success)]/10 border border-[var(--color-success)]/25 text-sm">
              <CheckCircle2 className="w-5 h-5 text-[var(--color-success)] shrink-0" />
              <div>
                <span className="font-semibold text-[var(--color-text-primary)]">
                  Accepted (Version {savedAcceptance.version})
                </span>{' '}
                <span className="text-[var(--color-text-secondary)]">
                  on {formatDate(savedAcceptance.acceptedAt)}
                </span>
              </div>
            </div>
          )}

          {/* Terms Content */}
          <div className="mt-6 space-y-6">
            {TERMS_SECTIONS.map((section) => (
              <section key={section.title} className="space-y-1.5">
                <h2 className="font-heading text-base font-semibold text-[var(--color-text-primary)]">
                  {section.title}
                </h2>
                <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
                  {section.content}
                </p>
              </section>
            ))}
          </div>

          {/* Acceptance Box */}
          <div className="mt-8 pt-6 border-t border-[var(--color-border)] space-y-4">
            <div className="flex items-start gap-3 p-4 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)]">
              <ShieldAlert className="w-5 h-5 text-[var(--color-primary)] shrink-0 mt-0.5" />
              <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                Please review all sections carefully. By accepting, you acknowledge that your
                acceptance timestamp and version ({TERMS_VERSION}) will be recorded for compliance.
              </p>
            </div>

            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isChecked}
                onChange={(e) => setIsChecked(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-[var(--color-border)] bg-[var(--color-input-bg)] text-[var(--color-primary)] focus:ring-[var(--color-primary)]/30"
              />
              <span className="text-sm text-[var(--color-text-primary)]">
                I have read and agree to the NEXORA Terms &amp; Conditions (Version {TERMS_VERSION}).
              </span>
            </label>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Link
                to="/privacy"
                className="text-xs font-medium text-[var(--color-primary)] hover:underline"
              >
                Read Privacy Policy &rarr;
              </Link>

              <button
                type="button"
                onClick={handleAccept}
                disabled={!isChecked}
                className="nexora-btn-primary text-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                Accept Terms &amp; Conditions
              </button>
            </div>
          </div>
        </motion.main>

        <footer className="mt-8 text-center text-xs text-[var(--color-text-secondary)]/80">
          &copy; 2026 NEXORA. All rights reserved.
        </footer>
      </div>
    </div>
  );
};

export default TermsPage;
