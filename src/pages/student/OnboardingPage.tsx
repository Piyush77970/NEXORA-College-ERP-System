import { useState, type FC } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GraduationCap,
  BookOpen,
  Building2,
  Users,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import toast from 'react-hot-toast';
import NexoraLogo from '@/components/brand/NexoraLogo';
import ThemeToggle from '@/components/layout/ThemeToggle';
import { useAuthStore } from '@/stores/authStore';
import { useStudentStore } from '@/stores/studentStore';
import { cn } from '@/lib/utils';

type PortalChoice = 'student' | 'faculty' | 'admin' | 'parent';

const WORKSPACE_ROLES: {
  id: PortalChoice;
  label: string;
  description: string;
  icon: typeof GraduationCap;
  iconClass: string;
}[] = [
  {
    id: 'student',
    label: 'Student',
    description: 'Attendance, timetable, fees, and results',
    icon: GraduationCap,
    iconClass: 'bg-blue-500/15 text-blue-500',
  },
  {
    id: 'faculty',
    label: 'Faculty',
    description: 'Class rosters, attendance, and grading',
    icon: BookOpen,
    iconClass: 'bg-teal-500/15 text-teal-500',
  },
  {
    id: 'admin',
    label: 'Administration',
    description: 'Operations, fee audits, and circulars',
    icon: Building2,
    iconClass: 'bg-purple-500/15 text-purple-500',
  },
  {
    id: 'parent',
    label: 'Parent',
    description: 'Ward attendance, grades, and fee payments',
    icon: Users,
    iconClass: 'bg-slate-500/15 text-slate-400',
  },
];

const DEPARTMENTS = [
  'B.Tech Computer Science',
  'B.Tech Artificial Intelligence & DS',
  'B.Tech Electronics & Communication',
  'B.Tech Mechanical Engineering',
  'MBA Technology Management',
];

const TERMS = [
  'Semester VI • 2026-27',
  'Semester V • 2026-27',
  'Semester IV • 2026-27',
  'Semester II • 2026-27',
];

const OnboardingPage: FC = () => {
  const navigate = useNavigate();
  const { user, setUser } = useAuthStore();
  const updateProfile = useStudentStore((s) => s.updateProfile);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedPortal, setSelectedPortal] = useState<PortalChoice>('student');
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [currentTerm, setCurrentTerm] = useState(TERMS[0]);

  // Step 2: Personal & Academic Details
  const [fullName, setFullName] = useState(user?.displayName || 'Aarav Sharma');
  const [phone, setPhone] = useState('+91 98765 43210');
  const [dob, setDob] = useState('2005-04-18');
  const [enrollmentNo] = useState(user?.id || 'CS-2024-0418');
  const [currentAddress, setCurrentAddress] = useState(
    'Room 308, Aryabhatta Hostel, NEXORA Campus',
  );

  // Step 3: Guardian & Preferences
  const [guardianName, setGuardianName] = useState('Vikram Sharma');
  const [guardianRelation, setGuardianRelation] = useState('Father');
  const [guardianPhone, setGuardianPhone] = useState('+91 98111 22334');
  const [hostelDetails, setHostelDetails] = useState('Aryabhatta Hostel — Block B');
  const [transportDetails, setTransportDetails] = useState('Campus Shuttle Route 4');

  const completeOnboarding = () => {
    if (user) {
      setUser({
        ...user,
        displayName: fullName.trim() || user.displayName,
        isOnboarded: true,
        updatedAt: new Date().toISOString(),
      });
    }
    updateProfile({
      fullName: fullName.trim() || 'Aarav Sharma',
      phone,
      dateOfBirth: dob,
      currentAddress,
      guardianName,
      guardianRelation,
      guardianPhone,
      hostelDetails,
      transportDetails,
      academicYear: '2026-27',
    });
    toast.success('Workspace setup complete! Welcome to NEXORA.');
    navigate('/dashboard', { replace: true });
  };

  const handleNext = () => {
    if (step === 1) {
      setStep(2);
      return;
    }
    if (step === 2) {
      if (!fullName.trim() || !phone.trim()) {
        toast.error('Please provide your full name and phone number.');
        return;
      }
      setStep(3);
      return;
    }
    completeOnboarding();
  };

  return (
    <div className="min-h-screen flex flex-col justify-between nexora-auth-backdrop text-[var(--color-text-primary)]">
      {/* Top Header */}
      <header className="w-full max-w-7xl mx-auto px-5 sm:px-8 py-5 flex items-center justify-between gap-4">
        <NexoraLogo size="md" showText />
        <div className="flex items-center gap-4">
          <span className="text-xs font-medium text-[var(--color-text-secondary)]">
            Step {step} of 3
          </span>
          <button
            type="button"
            onClick={completeOnboarding}
            className="text-xs font-semibold text-[var(--color-text-primary)] hover:text-[var(--color-primary)] transition-colors cursor-pointer"
          >
            Skip setup
          </button>
          <ThemeToggle />
        </div>
      </header>

      {/* Main Centered Onboarding Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-6">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="w-full max-w-[620px] rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-6 sm:p-8 shadow-sm dark:shadow-2xl dark:shadow-black/40"
        >
          {/* 3-Segment Step Bar */}
          <div className="grid grid-cols-3 gap-2 mb-6">
            {[1, 2, 3].map((segment) => (
              <div
                key={segment}
                className={cn(
                  'h-1 rounded-full transition-colors duration-300',
                  segment <= step
                    ? 'bg-[var(--color-primary)]'
                    : 'bg-[var(--color-border)]',
                )}
              />
            ))}
          </div>

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step-1"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
              >
                <p className="text-xs font-semibold text-[var(--color-primary)] mb-1">
                  Welcome to NEXORA
                </p>
                <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
                  Set up your workspace
                </h1>
                <p className="mt-1.5 text-xs sm:text-sm text-[var(--color-text-secondary)]">
                  Select your primary portal role and department so your dashboard highlights the
                  schedules and records you need first.
                </p>

                {/* 2x2 Portal Role Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
                  {WORKSPACE_ROLES.map((item) => {
                    const Icon = item.icon;
                    const active = selectedPortal === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedPortal(item.id)}
                        className={cn(
                          'flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all cursor-pointer',
                          active
                            ? 'border-[var(--color-primary)] bg-[var(--color-nav-active-bg)]/60 dark:bg-[#1A2547]/60'
                            : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-hover)]/50',
                        )}
                      >
                        <div
                          className={cn(
                            'h-9 w-9 rounded-lg flex items-center justify-center shrink-0',
                            item.iconClass,
                          )}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-semibold text-[var(--color-text-primary)]">
                            {item.label}
                          </p>
                          <p className="text-[11px] text-[var(--color-text-secondary)] mt-0.5 leading-snug">
                            {item.description}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Department & Term Selects */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-5">
                  <div>
                    <label className="block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5">
                      Department
                    </label>
                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl text-xs sm:text-sm border border-[var(--color-border)] bg-[var(--color-input-bg)] text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-primary)]"
                    >
                      {DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5">
                      Current term
                    </label>
                    <select
                      value={currentTerm}
                      onChange={(e) => setCurrentTerm(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl text-xs sm:text-sm border border-[var(--color-border)] bg-[var(--color-input-bg)] text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-primary)]"
                    >
                      {TERMS.map((term) => (
                        <option key={term} value={term}>
                          {term}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step-2"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
              >
                <p className="text-xs font-semibold text-[var(--color-primary)] mb-1">
                  Personal &amp; Academic Profile
                </p>
                <h2 className="font-display text-xl font-bold text-[var(--color-text-primary)]">
                  Verify your student details
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-[var(--color-text-secondary)]">
                  Institutional identifiers are verified by the Registrar and remain read-only.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-5">
                  <div>
                    <label className="block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="nexora-input py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5">
                      Enrollment ID (Verified)
                    </label>
                    <input
                      type="text"
                      value={enrollmentNo}
                      readOnly
                      className="nexora-input py-2 text-sm opacity-75 cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="nexora-input py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5">
                      Date of Birth
                    </label>
                    <input
                      type="date"
                      value={dob}
                      onChange={(e) => setDob(e.target.value)}
                      className="nexora-input py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5">
                      Current Address
                    </label>
                    <input
                      type="text"
                      value={currentAddress}
                      onChange={(e) => setCurrentAddress(e.target.value)}
                      className="nexora-input py-2 text-sm"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step-3"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
              >
                <p className="text-xs font-semibold text-[var(--color-primary)] mb-1">
                  Guardian &amp; Campus Preferences
                </p>
                <h2 className="font-display text-xl font-bold text-[var(--color-text-primary)]">
                  Emergency contact &amp; facilities
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-[var(--color-text-secondary)]">
                  Confirm guardian details and campus hostel/transport assignments.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-5">
                  <div>
                    <label className="block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5">
                      Guardian Name
                    </label>
                    <input
                      type="text"
                      value={guardianName}
                      onChange={(e) => setGuardianName(e.target.value)}
                      className="nexora-input py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5">
                      Relationship
                    </label>
                    <input
                      type="text"
                      value={guardianRelation}
                      onChange={(e) => setGuardianRelation(e.target.value)}
                      className="nexora-input py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5">
                      Guardian Contact
                    </label>
                    <input
                      type="tel"
                      value={guardianPhone}
                      onChange={(e) => setGuardianPhone(e.target.value)}
                      className="nexora-input py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5">
                      Hostel Allocation
                    </label>
                    <input
                      type="text"
                      value={hostelDetails}
                      onChange={(e) => setHostelDetails(e.target.value)}
                      className="nexora-input py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5">
                      Transport Route
                    </label>
                    <input
                      type="text"
                      value={transportDetails}
                      onChange={(e) => setTransportDetails(e.target.value)}
                      className="nexora-input py-2 text-sm"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Footer Action Row */}
          <div className="mt-7 flex items-center justify-between">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-hover)] text-[var(--color-text-primary)] cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>
            ) : (
              <div />
            )}

            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-[var(--color-primary)] text-[var(--color-primary-foreground)] hover:bg-[var(--color-primary-dark)] transition-all cursor-pointer"
            >
              {step === 3 ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Complete Setup
                </>
              ) : (
                'Continue'
              )}
            </button>
          </div>
        </motion.div>
      </main>

      {/* Bottom Footer */}
      <footer className="w-full max-w-7xl mx-auto px-5 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--color-text-secondary)]">
        <span>NEXORA Academic Systems &bull; IT Helpdesk ext. 4100</span>
        <Link to="/privacy" className="hover:text-[var(--color-text-primary)] transition-colors">
          Privacy &amp; Acceptable Use Policy
        </Link>
      </footer>
    </div>
  );
};

export default OnboardingPage;
