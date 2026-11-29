import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  User,
  GraduationCap,
  Users,
  FileText,
  Sparkles,
  ChevronDown,
  Pencil,
  Check,
  X,
  Mail,
  Phone,
  MapPin,
  Calendar,
  ShieldCheck,
  Download,
  Eye,
  Upload,
  Building2,
  Award,
  BookOpen,
  Lock,
  Camera,
  BadgeCheck,
  Briefcase,
  Home,
} from 'lucide-react';

import { useAuthStore } from '@/stores/authStore';
import { useStudentStore } from '@/stores/studentStore';
import { cn, formatDate } from '@/lib/utils';
import {
  Avatar,
  Badge,
  Button,
  Card,
  Input,
  Modal,
  nexoraToast,
} from '@/components/ui';
import type { Student } from '@/types';

/* ── Validation Schemas ──────────────────────────────────────────────── */
const personalSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  phone: z.string().min(10, 'Enter a valid phone number'),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  gender: z.string().min(1, 'Gender is required'),
  currentAddress: z.string().min(5, 'Current address is required'),
  permanentAddress: z.string().min(5, 'Permanent address is required'),
});

const guardianSchema = z.object({
  guardianName: z.string().min(2, 'Guardian name is required'),
  guardianRelation: z.string().min(2, 'Relation is required'),
  guardianPhone: z.string().min(10, 'Enter a valid phone number'),
  guardianEmail: z.string().email('Enter a valid email').or(z.literal('')),
  emergencyContact: z.string().min(10, 'Enter a valid emergency contact'),
});

const additionalSchema = z.object({
  interests: z.string(),
  skills: z.string(),
  hostelDetails: z.string().optional(),
  transportDetails: z.string().optional(),
});

type PersonalFormValues = z.infer<typeof personalSchema>;
type GuardianFormValues = z.infer<typeof guardianSchema>;
type AdditionalFormValues = z.infer<typeof additionalSchema>;

/* ── Document Mock Data ──────────────────────────────────────────────── */
interface StudentDocument {
  id: string;
  name: string;
  category: string;
  fileType: string;
  fileSize: string;
  uploadedAt: string;
  status: 'verified' | 'pending';
}

const INITIAL_DOCUMENTS: StudentDocument[] = [
  {
    id: 'doc-1',
    name: '10th Marksheet & Certificate',
    category: 'Academic',
    fileType: 'PDF',
    fileSize: '1.4 MB',
    uploadedAt: '2023-08-10',
    status: 'verified',
  },
  {
    id: 'doc-2',
    name: '12th Marksheet & Migration',
    category: 'Academic',
    fileType: 'PDF',
    fileSize: '1.8 MB',
    uploadedAt: '2023-08-10',
    status: 'verified',
  },
  {
    id: 'doc-3',
    name: 'Aadhaar Identity Card',
    category: 'Identity',
    fileType: 'PDF',
    fileSize: '820 KB',
    uploadedAt: '2023-08-12',
    status: 'verified',
  },
  {
    id: 'doc-4',
    name: 'Scholarship Income Certificate',
    category: 'Financial',
    fileType: 'PDF',
    fileSize: '1.1 MB',
    uploadedAt: '2025-09-05',
    status: 'verified',
  },
  {
    id: 'doc-5',
    name: 'Anti-Ragging Undertaking (2025-26)',
    category: 'Compliance',
    fileType: 'PDF',
    fileSize: '450 KB',
    uploadedAt: '2026-07-18',
    status: 'pending',
  },
];

/* ── Accordion Section Wrapper ───────────────────────────────────────── */
interface AccordionSectionProps {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  isOpen: boolean;
  onToggle: () => void;
  action?: React.ReactNode;
  badge?: React.ReactNode;
  children: React.ReactNode;
}

function AccordionSection({
  title,
  subtitle,
  icon,
  isOpen,
  onToggle,
  action,
  badge,
  children,
}: AccordionSectionProps) {
  return (
    <Card noPadding className="overflow-hidden">
      <div
        role="button"
        tabIndex={0}
        onClick={onToggle}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggle();
          }
        }}
        aria-expanded={isOpen}
        className={cn(
          'w-full flex items-center justify-between gap-4 px-6 py-4 text-left cursor-pointer select-none',
          'transition-colors duration-200 hover:bg-[var(--color-hover)]/60',
          isOpen && 'border-b border-[var(--color-border)] bg-[var(--color-surface-secondary)]/40',
        )}
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary)]/12 text-[var(--color-primary)]">
            {icon}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-base font-semibold text-[var(--color-text-primary)] font-display">
                {title}
              </h2>
              {badge}
            </div>
            <p className="text-xs text-[var(--color-text-secondary)] truncate mt-0.5">
              {subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
          {action}
          <button
            type="button"
            onClick={onToggle}
            aria-label={isOpen ? `Collapse ${title}` : `Expand ${title}`}
            className="p-2 rounded-lg text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-hover)] transition-colors"
          >
            <ChevronDown
              className={cn(
                'h-4 w-4 transition-transform duration-300',
                isOpen && 'rotate-180',
              )}
            />
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="p-6">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}

/* ── Read-Only Field Display ─────────────────────────────────────────── */
function InfoField({
  label,
  value,
  icon,
  locked = false,
  className,
}: {
  label: string;
  value?: string | number | null;
  icon?: React.ReactNode;
  locked?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)]/50 px-4 py-3',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2 mb-1">
        <span className="text-xs font-medium text-[var(--color-text-secondary)] flex items-center gap-1.5">
          {icon && <span className="[&_svg]:h-3.5 [&_svg]:w-3.5">{icon}</span>}
          {label}
        </span>
        {locked && (
          <span
            title="Read-only institutional field"
            className="inline-flex items-center gap-1 text-[10px] font-semibold text-[var(--color-text-secondary)] bg-[var(--color-card)] px-1.5 py-0.5 rounded-md border border-[var(--color-border)]"
          >
            <Lock className="h-2.5 w-2.5" />
            Read-only
          </span>
        )}
      </div>
      <p className="text-sm font-semibold text-[var(--color-text-primary)] break-words">
        {value || '—'}
      </p>
    </div>
  );
}

/* ── Main Profile Component ──────────────────────────────────────────── */
export function Profile() {
  const { user, setUser } = useAuthStore();
  const storeProfile = useStudentStore((s) => s.profile);
  const departmentName = useStudentStore((s) => s.departmentName);
  const academics = useStudentStore((s) => s.academics);

  const [profile, setProfile] = useState<Student>(storeProfile);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    personal: true,
    academic: true,
    guardian: false,
    documents: false,
    additional: false,
  });

  const [editingSection, setEditingSection] = useState<
    'personal' | 'guardian' | 'additional' | null
  >(null);
  const [documents, setDocuments] = useState<StudentDocument[]>(INITIAL_DOCUMENTS);
  const [previewDoc, setPreviewDoc] = useState<StudentDocument | null>(null);

  const toggleSection = (key: string) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  /* ── Personal Form ─────────────────────────────────────────────────── */
  const personalForm = useForm<PersonalFormValues>({
    resolver: zodResolver(personalSchema),
    defaultValues: {
      fullName: profile.fullName,
      phone: profile.phone,
      dateOfBirth: profile.dateOfBirth,
      gender: profile.gender || 'Prefer not to say',
      currentAddress: profile.currentAddress,
      permanentAddress: profile.permanentAddress,
    },
  });

  /* ── Guardian Form ─────────────────────────────────────────────────── */
  const guardianForm = useForm<GuardianFormValues>({
    resolver: zodResolver(guardianSchema),
    defaultValues: {
      guardianName: profile.guardianName,
      guardianRelation: profile.guardianRelation,
      guardianPhone: profile.guardianPhone,
      guardianEmail: profile.guardianEmail || '',
      emergencyContact: profile.emergencyContact,
    },
  });

  /* ── Additional Form ───────────────────────────────────────────────── */
  const additionalForm = useForm<AdditionalFormValues>({
    resolver: zodResolver(additionalSchema),
    defaultValues: {
      interests: (profile.interests || []).join(', '),
      skills: (profile.skills || []).join(', '),
      hostelDetails: profile.hostelDetails || '',
      transportDetails: profile.transportDetails || '',
    },
  });

  const startEditing = (section: 'personal' | 'guardian' | 'additional') => {
    setOpenSections((prev) => ({ ...prev, [section]: true }));
    if (section === 'personal') {
      personalForm.reset({
        fullName: profile.fullName,
        phone: profile.phone,
        dateOfBirth: profile.dateOfBirth,
        gender: profile.gender || 'Prefer not to say',
        currentAddress: profile.currentAddress,
        permanentAddress: profile.permanentAddress,
      });
    } else if (section === 'guardian') {
      guardianForm.reset({
        guardianName: profile.guardianName,
        guardianRelation: profile.guardianRelation,
        guardianPhone: profile.guardianPhone,
        guardianEmail: profile.guardianEmail || '',
        emergencyContact: profile.emergencyContact,
      });
    } else {
      additionalForm.reset({
        interests: (profile.interests || []).join(', '),
        skills: (profile.skills || []).join(', '),
        hostelDetails: profile.hostelDetails || '',
        transportDetails: profile.transportDetails || '',
      });
    }
    setEditingSection(section);
  };

  const handleSavePersonal = (values: PersonalFormValues) => {
    setProfile((prev) => ({ ...prev, ...values }));
    if (user) {
      setUser({ ...user, displayName: values.fullName });
    }
    useStudentStore.setState((state) => ({
      profile: { ...state.profile, ...values },
    }));
    setEditingSection(null);
    nexoraToast.success({
      title: 'Personal details updated',
      description: 'Your personal information has been saved.',
    });
  };

  const handleSaveGuardian = (values: GuardianFormValues) => {
    setProfile((prev) => ({ ...prev, ...values }));
    useStudentStore.setState((state) => ({
      profile: { ...state.profile, ...values },
    }));
    setEditingSection(null);
    nexoraToast.success({
      title: 'Guardian details updated',
      description: 'Parent/guardian and emergency contacts saved.',
    });
  };

  const handleSaveAdditional = (values: AdditionalFormValues) => {
    const parsedInterests = values.interests
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const parsedSkills = values.skills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const updates = {
      interests: parsedInterests,
      skills: parsedSkills,
      hostelDetails: values.hostelDetails || undefined,
      transportDetails: values.transportDetails || undefined,
    };

    setProfile((prev) => ({ ...prev, ...updates }));
    useStudentStore.setState((state) => ({
      profile: { ...state.profile, ...updates },
    }));
    setEditingSection(null);
    nexoraToast.success({
      title: 'Additional details updated',
      description: 'Skills, interests, and campus preferences saved.',
    });
  };

  const handleAvatarUpload = () => {
    nexoraToast.info({
      title: 'Avatar upload ready',
      description: 'Photo sync with campus ID card is enabled in production.',
    });
  };

  const handleMockUploadDocument = () => {
    const newDoc: StudentDocument = {
      id: `doc-${Date.now()}`,
      name: `Bonafide Certificate Request #${documents.length + 1}`,
      category: 'Academic',
      fileType: 'PDF',
      fileSize: '640 KB',
      uploadedAt: new Date().toISOString().split('T')[0],
      status: 'pending',
    };
    setDocuments((prev) => [newDoc, ...prev]);
    nexoraToast.success({
      title: 'Document uploaded',
      description: `${newDoc.name} submitted for verification.`,
    });
  };

  const handleDownloadDoc = (doc: StudentDocument) => {
    nexoraToast.success({
      title: 'Download started',
      description: `Downloading ${doc.name} (${doc.fileSize})`,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6 max-w-5xl mx-auto pb-10"
    >
      {/* ── Profile Header Banner ───────────────────────────────────── */}
      <Card noPadding className="overflow-hidden">
        <div className="relative h-36 sm:h-44 bg-gradient-to-r from-[var(--color-primary)] via-[var(--color-primary-dark)] to-[var(--color-cyan)]">
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'radial-gradient(circle at 20% 25%, white 1.5px, transparent 1.5px), radial-gradient(circle at 80% 70%, white 1.5px, transparent 1.5px)',
              backgroundSize: '32px 32px',
            }}
          />
          <div className="absolute top-4 right-4 flex items-center gap-2">
            <Badge variant="neutral" className="bg-black/30 text-white border-white/20 backdrop-blur-md">
              <BadgeCheck className="h-3.5 w-3.5 text-[var(--color-cyan)]" />
              Verified Student
            </Badge>
          </div>
        </div>

        <div className="px-6 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 sm:-mt-14">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              <div className="relative w-fit">
                <div className="rounded-full p-1 bg-[var(--color-card)] shadow-xl">
                  <Avatar
                    src={profile.profilePhoto || user?.photoURL}
                    name={profile.fullName}
                    size="xl"
                    online
                    className="h-24 w-24 text-2xl"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAvatarUpload}
                  aria-label="Change profile photo"
                  className="absolute bottom-1 right-1 p-1.5 rounded-full bg-[var(--color-primary)] text-[var(--color-primary-foreground)] shadow-md hover:bg-[var(--color-primary-dark)] transition-colors"
                >
                  <Camera className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="pt-1 sm:pb-1">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="text-2xl font-bold text-[var(--color-text-primary)] font-display">
                    {profile.fullName}
                  </h1>
                  <Badge variant="primary" size="sm">
                    Semester {profile.semester}
                  </Badge>
                </div>
                <p className="text-sm text-[var(--color-text-secondary)] mt-0.5">
                  {departmentName} • {profile.collegeName}
                </p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-[var(--color-text-secondary)]">
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                    Enrollment: <strong className="text-[var(--color-text-primary)]">{profile.enrollmentNo}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Mail className="h-3.5 w-3.5 text-[var(--color-cyan)]" />
                    {profile.email}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 sm:pb-1">
              <div className="px-4 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-center">
                <p className="text-[11px] uppercase tracking-wider text-[var(--color-text-secondary)] font-semibold">
                  CGPA
                </p>
                <p className="text-lg font-bold text-[var(--color-primary)] font-display">
                  {profile.cgpa ?? academics.cgpa}
                </p>
              </div>
              <div className="px-4 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-center">
                <p className="text-[11px] uppercase tracking-wider text-[var(--color-text-secondary)] font-semibold">
                  Credits
                </p>
                <p className="text-lg font-bold text-[var(--color-text-primary)] font-display">
                  {profile.totalCredits ?? academics.totalCredits}
                </p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* ── Accordion Sections ──────────────────────────────────────── */}
      <div className="space-y-4">
        {/* 1. Personal Information */}
        <AccordionSection
          id="personal"
          title="Personal Information"
          subtitle="Contact details, date of birth, and residential addresses"
          icon={<User className="h-5 w-5" />}
          isOpen={openSections.personal}
          onToggle={() => toggleSection('personal')}
          action={
            editingSection !== 'personal' && (
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<Pencil className="h-3.5 w-3.5" />}
                onClick={() => startEditing('personal')}
              >
                Edit
              </Button>
            )
          }
        >
          {editingSection === 'personal' ? (
            <form
              onSubmit={personalForm.handleSubmit(handleSavePersonal)}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Full Name"
                  error={personalForm.formState.errors.fullName?.message}
                  {...personalForm.register('fullName')}
                />
                <Input
                  label="Phone Number"
                  error={personalForm.formState.errors.phone?.message}
                  {...personalForm.register('phone')}
                />
                <Input
                  label="Date of Birth"
                  type="date"
                  error={personalForm.formState.errors.dateOfBirth?.message}
                  {...personalForm.register('dateOfBirth')}
                />
                <Input
                  label="Gender"
                  error={personalForm.formState.errors.gender?.message}
                  {...personalForm.register('gender')}
                />
                <Input
                  label="Current Address"
                  containerClassName="md:col-span-2"
                  error={personalForm.formState.errors.currentAddress?.message}
                  {...personalForm.register('currentAddress')}
                />
                <Input
                  label="Permanent Address"
                  containerClassName="md:col-span-2"
                  error={personalForm.formState.errors.permanentAddress?.message}
                  {...personalForm.register('permanentAddress')}
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  leftIcon={<X className="h-4 w-4" />}
                  onClick={() => setEditingSection(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  leftIcon={<Check className="h-4 w-4" />}
                >
                  Save Changes
                </Button>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <InfoField label="Full Name" value={profile.fullName} icon={<User />} />
              <InfoField label="Institutional Email" value={profile.email} icon={<Mail />} locked />
              <InfoField label="Phone Number" value={profile.phone} icon={<Phone />} />
              <InfoField
                label="Date of Birth"
                value={formatDate(profile.dateOfBirth)}
                icon={<Calendar />}
              />
              <InfoField label="Gender" value={profile.gender} icon={<User />} />
              <InfoField
                label="Current Address"
                value={profile.currentAddress}
                icon={<MapPin />}
                className="sm:col-span-2 lg:col-span-3"
              />
              <InfoField
                label="Permanent Address"
                value={profile.permanentAddress}
                icon={<Home />}
                className="sm:col-span-2 lg:col-span-3"
              />
            </div>
          )}
        </AccordionSection>

        {/* 2. Academic Information (Read-only Enrollment No & Student ID) */}
        <AccordionSection
          id="academic"
          title="Academic Profile"
          subtitle="Enrollment number, student ID, program, and semester standing"
          icon={<GraduationCap className="h-5 w-5" />}
          isOpen={openSections.academic}
          onToggle={() => toggleSection('academic')}
          badge={
            <Badge variant="info" size="sm">
              AY {profile.academicYear}
            </Badge>
          }
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <InfoField
              label="Enrollment Number"
              value={profile.enrollmentNo}
              icon={<ShieldCheck />}
              locked
            />
            <InfoField
              label="Student ID"
              value={profile.studentId}
              icon={<BadgeCheck />}
              locked
            />
            <InfoField
              label="College / Institute"
              value={profile.collegeName}
              icon={<Building2 />}
              locked
            />
            <InfoField
              label="Department"
              value={departmentName}
              icon={<BookOpen />}
              locked
            />
            <InfoField
              label="Current Semester"
              value={`Semester ${profile.semester}`}
              icon={<GraduationCap />}
              locked
            />
            <InfoField
              label="Batch Duration"
              value={`${profile.admissionYear} – ${profile.expectedGradYear}`}
              icon={<Calendar />}
              locked
            />
            <InfoField
              label="Cumulative GPA"
              value={`${profile.cgpa ?? academics.cgpa} / 10.0`}
              icon={<Award />}
              locked
            />
            <InfoField
              label="Credits Earned"
              value={`${profile.totalCredits ?? academics.totalCredits} / ${academics.requiredCredits}`}
              icon={<BookOpen />}
              locked
            />
            <InfoField
              label="Scholarship"
              value={profile.scholarshipDetails || 'None'}
              icon={<Sparkles />}
              locked
            />
          </div>
        </AccordionSection>

        {/* 3. Parent / Guardian Details */}
        <AccordionSection
          id="guardian"
          title="Parent & Guardian Details"
          subtitle="Primary guardian contact and emergency information"
          icon={<Users className="h-5 w-5" />}
          isOpen={openSections.guardian}
          onToggle={() => toggleSection('guardian')}
          action={
            editingSection !== 'guardian' && (
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<Pencil className="h-3.5 w-3.5" />}
                onClick={() => startEditing('guardian')}
              >
                Edit
              </Button>
            )
          }
        >
          {editingSection === 'guardian' ? (
            <form
              onSubmit={guardianForm.handleSubmit(handleSaveGuardian)}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Guardian Name"
                  error={guardianForm.formState.errors.guardianName?.message}
                  {...guardianForm.register('guardianName')}
                />
                <Input
                  label="Relationship"
                  error={guardianForm.formState.errors.guardianRelation?.message}
                  {...guardianForm.register('guardianRelation')}
                />
                <Input
                  label="Guardian Phone"
                  error={guardianForm.formState.errors.guardianPhone?.message}
                  {...guardianForm.register('guardianPhone')}
                />
                <Input
                  label="Guardian Email"
                  type="email"
                  error={guardianForm.formState.errors.guardianEmail?.message}
                  {...guardianForm.register('guardianEmail')}
                />
                <Input
                  label="Emergency Contact Number"
                  containerClassName="md:col-span-2"
                  error={guardianForm.formState.errors.emergencyContact?.message}
                  {...guardianForm.register('emergencyContact')}
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  leftIcon={<X className="h-4 w-4" />}
                  onClick={() => setEditingSection(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  leftIcon={<Check className="h-4 w-4" />}
                >
                  Save Changes
                </Button>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <InfoField label="Guardian Name" value={profile.guardianName} icon={<User />} />
              <InfoField label="Relationship" value={profile.guardianRelation} icon={<Users />} />
              <InfoField label="Guardian Phone" value={profile.guardianPhone} icon={<Phone />} />
              <InfoField label="Guardian Email" value={profile.guardianEmail} icon={<Mail />} />
              <InfoField
                label="Emergency Contact"
                value={profile.emergencyContact}
                icon={<Phone />}
              />
            </div>
          )}
        </AccordionSection>

        {/* 4. Documents */}
        <AccordionSection
          id="documents"
          title="Documents & Certificates"
          subtitle="Verified academic transcripts, identity proofs, and compliance forms"
          icon={<FileText className="h-5 w-5" />}
          isOpen={openSections.documents}
          onToggle={() => toggleSection('documents')}
          badge={
            <Badge variant="success" size="sm">
              {documents.filter((d) => d.status === 'verified').length}/{documents.length} Verified
            </Badge>
          }
          action={
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Upload className="h-3.5 w-3.5" />}
              onClick={handleMockUploadDocument}
            >
              Upload
            </Button>
          }
        >
          <div className="divide-y divide-[var(--color-border)] rounded-xl border border-[var(--color-border)] overflow-hidden">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-[var(--color-card)] hover:bg-[var(--color-hover)]/40 transition-colors"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-[var(--color-text-primary)] truncate">
                        {doc.name}
                      </p>
                      <Badge
                        variant={doc.status === 'verified' ? 'success' : 'warning'}
                        size="sm"
                        dot
                      >
                        {doc.status === 'verified' ? 'Verified' : 'Pending'}
                      </Badge>
                    </div>
                    <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
                      {doc.category} • {doc.fileType} • {doc.fileSize} • Uploaded{' '}
                      {formatDate(doc.uploadedAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Eye className="h-3.5 w-3.5" />}
                    onClick={() => setPreviewDoc(doc)}
                  >
                    Preview
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={<Download className="h-3.5 w-3.5" />}
                    onClick={() => handleDownloadDoc(doc)}
                  >
                    Download
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </AccordionSection>

        {/* 5. Additional Information */}
        <AccordionSection
          id="additional"
          title="Additional Information"
          subtitle="Technical skills, academic interests, hostel, and transport details"
          icon={<Sparkles className="h-5 w-5" />}
          isOpen={openSections.additional}
          onToggle={() => toggleSection('additional')}
          action={
            editingSection !== 'additional' && (
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<Pencil className="h-3.5 w-3.5" />}
                onClick={() => startEditing('additional')}
              >
                Edit
              </Button>
            )
          }
        >
          {editingSection === 'additional' ? (
            <form
              onSubmit={additionalForm.handleSubmit(handleSaveAdditional)}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Skills (comma separated)"
                  placeholder="TypeScript, React, Python"
                  {...additionalForm.register('skills')}
                />
                <Input
                  label="Academic Interests (comma separated)"
                  placeholder="Distributed Systems, Machine Learning"
                  {...additionalForm.register('interests')}
                />
                <Input
                  label="Hostel Details"
                  placeholder="Block, Room Number"
                  {...additionalForm.register('hostelDetails')}
                />
                <Input
                  label="Transport Details"
                  placeholder="Bus Route / Pass Number"
                  {...additionalForm.register('transportDetails')}
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  leftIcon={<X className="h-4 w-4" />}
                  onClick={() => setEditingSection(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  leftIcon={<Check className="h-4 w-4" />}
                >
                  Save Changes
                </Button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InfoField
                  label="Hostel Accommodation"
                  value={profile.hostelDetails || 'Day Scholar'}
                  icon={<Home />}
                />
                <InfoField
                  label="Campus Transport"
                  value={profile.transportDetails || 'Not Availed'}
                  icon={<Briefcase />}
                />
              </div>

              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)]/50 p-4">
                <p className="text-xs font-medium text-[var(--color-text-secondary)] mb-2.5">
                  Technical Skills
                </p>
                <div className="flex flex-wrap gap-2">
                  {(profile.skills || []).length > 0 ? (
                    profile.skills!.map((skill) => (
                      <Badge key={skill} variant="primary" size="md">
                        {skill}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-[var(--color-text-secondary)]">No skills added</span>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)]/50 p-4">
                <p className="text-xs font-medium text-[var(--color-text-secondary)] mb-2.5">
                  Areas of Interest
                </p>
                <div className="flex flex-wrap gap-2">
                  {(profile.interests || []).length > 0 ? (
                    profile.interests!.map((interest) => (
                      <Badge key={interest} variant="info" size="md">
                        {interest}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-[var(--color-text-secondary)]">
                      No interests added
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </AccordionSection>
      </div>

      {/* ── Document Preview Modal ──────────────────────────────────── */}
      <Modal
        isOpen={!!previewDoc}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.name}
        subtitle={
          previewDoc
            ? `${previewDoc.category} • ${previewDoc.fileType} (${previewDoc.fileSize})`
            : undefined
        }
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setPreviewDoc(null)}>
              Close
            </Button>
            {previewDoc && (
              <Button
                leftIcon={<Download className="h-4 w-4" />}
                onClick={() => {
                  handleDownloadDoc(previewDoc);
                  setPreviewDoc(null);
                }}
              >
                Download
              </Button>
            )}
          </>
        }
      >
        {previewDoc && (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface-secondary)]/60 p-8 text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-primary)]/15 text-[var(--color-primary)]">
              <FileText className="h-7 w-7" />
            </div>
            <p className="text-sm font-semibold text-[var(--color-text-primary)]">
              {previewDoc.name}
            </p>
            <p className="text-xs text-[var(--color-text-secondary)] mt-1">
              Uploaded on {formatDate(previewDoc.uploadedAt)} • Status:{' '}
              <span className="capitalize font-semibold">{previewDoc.status}</span>
            </p>
            <p className="text-xs text-[var(--color-text-secondary)] mt-4 max-w-sm">
              Document preview is rendered securely from the institutional vault. Download the
              certified PDF copy for official use.
            </p>
          </div>
        )}
      </Modal>
    </motion.div>
  );
}

export default Profile;
