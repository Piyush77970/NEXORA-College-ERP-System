import { type FC } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ShieldCheck, Lock } from 'lucide-react';
import NexoraLogo from '@/components/brand/NexoraLogo';
import ThemeToggle from '@/components/layout/ThemeToggle';

const PRIVACY_SECTIONS = [
  {
    title: '1. Information We Collect',
    content:
      'NEXORA collects institutional and academic information required to operate campus services, including your name, institutional email address, enrollment or employee ID, department, course enrollments, attendance logs, examination results, fee transaction references, and support requests.',
  },
  {
    title: '2. How We Use Your Information',
    content:
      'Your data is used strictly to deliver educational and administrative services: authenticating your portal role, recording class attendance, publishing timetables and grades, processing tuition and hostel fee receipts, and sending important academic notifications.',
  },
  {
    title: '3. Role-Based Access & Data Sharing',
    content:
      'Access to records is governed by strict role-based permissions. Students can view their own academic and fee records; faculty can access rosters and grading tools for assigned courses; authorized administrators manage institutional operations. NEXORA never sells or rents personal data to third parties.',
  },
  {
    title: '4. Authentication & Local Storage',
    content:
      'When Firebase Authentication or institutional SSO is enabled, session tokens are managed securely. NEXORA also uses browser local storage to remember your theme preference (light/dark), optional "Remember me" email, and Terms & Conditions acceptance status.',
  },
  {
    title: '5. Data Security & Retention',
    content:
      'All communications are encrypted in transit via HTTPS/TLS. Academic and financial records are retained in accordance with university governance and statutory education regulations.',
  },
  {
    title: '6. Your Rights & Corrections',
    content:
      'You may review your profile details within the portal and request corrections to inaccurate personal or academic records through your department coordinator or the Office of the Registrar.',
  },
  {
    title: '7. Contact Privacy Officer',
    content:
      'For questions regarding data protection or this Privacy Policy, contact our Institutional Data Protection Officer at privacy@nexora.edu.',
  },
];

const PrivacyPage: FC = () => {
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

        {/* Policy Card */}
        <motion.main
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="nexora-card p-6 sm:p-10"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-[var(--color-border)]">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/20 flex items-center justify-center text-[var(--color-primary)] shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--color-text-primary)]">
                  Privacy Policy
                </h1>
                <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                  NEXORA College ERP System &bull; Last Updated November 2026
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[var(--color-success)]/10 text-[var(--color-success)] border border-[var(--color-success)]/20">
              <Lock className="w-3.5 h-3.5" />
              <span>Campus Data Protected</span>
            </span>
          </div>

          <div className="mt-6 space-y-6">
            {PRIVACY_SECTIONS.map((section) => (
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

          <div className="mt-8 pt-6 border-t border-[var(--color-border)] flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/terms"
              className="text-xs font-medium text-[var(--color-primary)] hover:underline"
            >
              Read Terms &amp; Conditions &rarr;
            </Link>
            <Link
              to="/login"
              className="nexora-btn-primary inline-flex items-center gap-2 text-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Login</span>
            </Link>
          </div>
        </motion.main>

        <footer className="mt-8 text-center text-xs text-[var(--color-text-secondary)]/80">
          &copy; 2026 NEXORA. All rights reserved.
        </footer>
      </div>
    </div>
  );
};

export default PrivacyPage;
