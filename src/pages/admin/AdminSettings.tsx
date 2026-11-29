import { useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  Settings,
  Building,
  CalendarCog,
  ShieldCheck,
  History,
  Save,
  Check,
} from 'lucide-react';

import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select, type SelectOption } from '@/components/ui/Select';
import { Tabs, type TabItem } from '@/components/ui/Tabs';
import { Badge } from '@/components/ui/Badge';
import { Table, type Column } from '@/components/ui/Table';
import { SearchBar } from '@/components/ui/SearchBar';
import { cn } from '@/lib/utils';
import type { AuditLog } from '@/types';

const ACADEMIC_YEAR_OPTIONS: SelectOption[] = [
  { value: '2025-26', label: '2025–2026' },
  { value: '2026-27', label: '2026–2027 (Active)' },
  { value: '2027-28', label: '2027–2028' },
];

const SEMESTER_OPTIONS: SelectOption[] = [
  { value: 'odd', label: 'Odd Semester (Sem 1, 3, 5, 7)' },
  { value: 'even', label: 'Even Semester (Sem 2, 4, 6, 8)' },
];

interface PermissionRow {
  module: string;
  admin: boolean;
  hod: boolean;
  faculty: boolean;
  accountant: boolean;
  student: boolean;
}

const INITIAL_PERMISSIONS: PermissionRow[] = [
  { module: 'Student Directory (Write)', admin: true, hod: true, faculty: false, accountant: false, student: false },
  { module: 'Attendance Marking', admin: true, hod: true, faculty: true, accountant: false, student: false },
  { module: 'Marks & Grading Entry', admin: true, hod: true, faculty: true, accountant: false, student: false },
  { module: 'Fee Verification & Receipts', admin: true, hod: false, faculty: false, accountant: true, student: false },
  { module: 'Campus Notices (Publish)', admin: true, hod: true, faculty: false, accountant: false, student: false },
  { module: 'System Settings & Audit Logs', admin: true, hod: false, faculty: false, accountant: false, student: false },
];

const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log-1',
    userId: 'Dr. Rajesh Kulkarni (Admin)',
    action: 'UPDATED_ACADEMIC_CONFIG',
    entity: 'AcademicYear',
    entityId: 'AY-2026-27',
    details: 'Set minimum attendance threshold to 75%',
    ipAddress: '10.24.12.8',
    timestamp: '2026-11-27 11:42 AM',
  },
  {
    id: 'log-2',
    userId: 'Priya Nair (Accountant)',
    action: 'VERIFIED_PAYMENT',
    entity: 'FeeReceipt',
    entityId: 'NX-REC-2026-8841',
    details: 'Verified ₹75,000 UPI payment for NX24CSE001',
    ipAddress: '10.24.15.21',
    timestamp: '2026-11-27 11:18 AM',
  },
  {
    id: 'log-3',
    userId: 'Prof. Vikramaditya Rao (HOD)',
    action: 'ASSIGNED_SUBJECT',
    entity: 'Subject',
    entityId: 'CS502',
    details: 'Assigned Operating Systems to Dr. Siddharth Menon',
    ipAddress: '10.24.18.44',
    timestamp: '2026-11-27 09:55 AM',
  },
  {
    id: 'log-4',
    userId: 'Exam Controller',
    action: 'PUBLISHED_TIMETABLE',
    entity: 'Examination',
    entityId: 'DEC-2026-ODD',
    details: 'Published End-Semester Exam schedule for all UG/PG courses',
    ipAddress: '10.24.10.5',
    timestamp: '2026-11-26 04:30 PM',
  },
  {
    id: 'log-5',
    userId: 'Dr. Rajesh Kulkarni (Admin)',
    action: 'CREATED_STUDENT',
    entity: 'Student',
    entityId: 'NX25CSE029',
    details: 'Enrolled Arjun Reddy into B.Tech CSE Semester 3',
    ipAddress: '10.24.12.8',
    timestamp: '2026-11-26 02:15 PM',
  },
];

const SETTINGS_TABS: TabItem[] = [
  { key: 'academic', label: 'Academic & College', icon: <CalendarCog className="h-4 w-4" /> },
  { key: 'permissions', label: 'Role Matrix', icon: <ShieldCheck className="h-4 w-4" /> },
  { key: 'audit', label: 'Audit Logs', icon: <History className="h-4 w-4" />, badge: INITIAL_AUDIT_LOGS.length },
];

export default function AdminSettings() {
  const [activeTab, setActiveTab] = useState('academic');

  // Academic & College Config State
  const [academicYear, setAcademicYear] = useState('2026-27');
  const [semesterMode, setSemesterMode] = useState('odd');
  const [attendanceMin, setAttendanceMin] = useState('75');
  const [collegeName, setCollegeName] = useState('NEXORA Institute of Technology & Management');
  const [collegeCode, setCollegeCode] = useState('NX-INST-01');
  const [affiliation, setAffiliation] = useState('Autonomous • NAAC A+ Accredited');
  const [contactEmail, setContactEmail] = useState('registrar@nexora.edu.in');
  const [contactPhone, setContactPhone] = useState('+91 20 2560 8800');
  const [address, setAddress] = useState('Knowledge Park, Sector 14, Pune, Maharashtra 411004');

  // Role Permission Matrix
  const [permissions, setPermissions] = useState<PermissionRow[]>(INITIAL_PERMISSIONS);

  // Audit Log Search
  const [logSearch, setLogSearch] = useState('');

  const filteredLogs = INITIAL_AUDIT_LOGS.filter((log) => {
    const q = logSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      log.userId.toLowerCase().includes(q) ||
      log.action.toLowerCase().includes(q) ||
      log.entityId.toLowerCase().includes(q) ||
      (log.details?.toLowerCase().includes(q) ?? false)
    );
  });

  const handleSaveAcademic = () => {
    toast.success('Academic year, semester & college settings saved');
  };

  const togglePermission = (
    moduleName: string,
    roleKey: keyof Omit<PermissionRow, 'module'>,
  ) => {
    setPermissions((prev) =>
      prev.map((row) =>
        row.module === moduleName ? { ...row, [roleKey]: !row[roleKey] } : row,
      ),
    );
    toast.success(`Updated ${roleKey.toUpperCase()} permission for ${moduleName}`);
  };

  const auditColumns: Column<AuditLog>[] = [
    {
      key: 'timestamp',
      header: 'Timestamp',
      render: (row) => (
        <span className="text-xs font-mono text-[var(--color-text-secondary)]">
          {row.timestamp}
        </span>
      ),
    },
    {
      key: 'userId',
      header: 'Actor',
      render: (row) => (
        <span className="text-xs font-semibold text-[var(--color-text-primary)]">
          {row.userId}
        </span>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (row) => (
        <Badge variant="primary" size="sm">
          {row.action}
        </Badge>
      ),
    },
    {
      key: 'entity',
      header: 'Target',
      render: (row) => (
        <span className="text-xs font-mono text-[var(--color-text-primary)]">
          {row.entity} ({row.entityId})
        </span>
      ),
    },
    {
      key: 'details',
      header: 'Details',
      render: (row) => (
        <span className="text-xs text-[var(--color-text-secondary)]">{row.details}</span>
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
      <div>
        <div className="flex items-center gap-2 text-xs font-medium text-[var(--color-primary)] mb-1">
          <Settings className="h-4 w-4" />
          System Administration
        </div>
        <h1 className="text-2xl font-bold font-display text-[var(--color-text-primary)]">
          ERP Settings & Governance
        </h1>
        <p className="text-sm text-[var(--color-text-secondary)]">
          Configure academic cycles, institutional profile, role-based access control, and audit logs.
        </p>
      </div>

      <Tabs
        items={SETTINGS_TABS}
        value={activeTab}
        onChange={setActiveTab}
        variant="pills"
      />

      {/* Tab 1: Academic & College Info */}
      {activeTab === 'academic' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader
              title="Academic Cycle Configuration"
              subtitle="Control active academic year, semester, and attendance rules"
            />
            <CardContent className="space-y-4">
              <Select
                label="Active Academic Year"
                value={academicYear}
                onChange={(val) => setAcademicYear(String(val))}
                options={ACADEMIC_YEAR_OPTIONS}
              />
              <Select
                label="Current Semester Cycle"
                value={semesterMode}
                onChange={(val) => setSemesterMode(String(val))}
                options={SEMESTER_OPTIONS}
              />
              <Input
                label="Minimum Attendance Threshold (%)"
                type="number"
                min={50}
                max={95}
                value={attendanceMin}
                onChange={(e) => setAttendanceMin(e.target.value)}
                helperText="Students below this threshold are flagged for exam detention review"
              />
              <div className="pt-2">
                <Button
                  variant="primary"
                  leftIcon={<Save className="h-4 w-4" />}
                  onClick={handleSaveAcademic}
                >
                  Save Academic Config
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader
              title="Institution Profile"
              subtitle="Displayed on official receipts, mark sheets, and circulars"
              action={<Building className="h-5 w-5 text-[var(--color-primary)]" />}
            />
            <CardContent className="space-y-4">
              <Input
                label="Institution Name"
                value={collegeName}
                onChange={(e) => setCollegeName(e.target.value)}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Institution Code"
                  value={collegeCode}
                  onChange={(e) => setCollegeCode(e.target.value)}
                />
                <Input
                  label="Accreditation / Affiliation"
                  value={affiliation}
                  onChange={(e) => setAffiliation(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Official Email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                />
                <Input
                  label="Helpline Phone"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                />
              </div>
              <Input
                label="Campus Address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
              <div className="pt-2">
                <Button
                  variant="primary"
                  leftIcon={<Save className="h-4 w-4" />}
                  onClick={handleSaveAcademic}
                >
                  Update Institution Info
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tab 2: Role & Permission Matrix */}
      {activeTab === 'permissions' && (
        <Card>
          <CardHeader
            title="Role & Permission Matrix"
            subtitle="Click any permission cell to toggle module access for that role"
          />
          <CardContent>
            <div className="overflow-x-auto rounded-xl border border-[var(--color-border)]">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-secondary)]">
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
                      Module / Capability
                    </th>
                    {(['admin', 'hod', 'faculty', 'accountant', 'student'] as const).map((role) => (
                      <th
                        key={role}
                        className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]"
                      >
                        {role}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {permissions.map((row) => (
                    <tr
                      key={row.module}
                      className="border-b border-[var(--color-border)] last:border-b-0 hover:bg-[var(--color-hover)]/40"
                    >
                      <td className="px-4 py-3 font-medium text-[var(--color-text-primary)]">
                        {row.module}
                      </td>
                      {(['admin', 'hod', 'faculty', 'accountant', 'student'] as const).map((roleKey) => {
                        const enabled = row[roleKey];
                        return (
                          <td key={roleKey} className="px-4 py-3 text-center">
                            <button
                              type="button"
                              onClick={() => togglePermission(row.module, roleKey)}
                              className={cn(
                                'inline-flex h-7 w-7 items-center justify-center rounded-lg border transition-colors',
                                enabled
                                  ? 'bg-[var(--color-success)]/15 border-[var(--color-success)]/30 text-[var(--color-success)]'
                                  : 'bg-[var(--color-surface-secondary)] border-[var(--color-border)] text-[var(--color-text-secondary)]/40',
                              )}
                              aria-label={`Toggle ${roleKey} for ${row.module}`}
                            >
                              {enabled ? <Check className="h-4 w-4" /> : '—'}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tab 3: Audit Logs */}
      {activeTab === 'audit' && (
        <div className="space-y-4">
          <Card className="p-4">
            <SearchBar
              value={logSearch}
              onChange={setLogSearch}
              placeholder="Filter audit logs by actor, action, entity ID, or details..."
              debounce={150}
            />
          </Card>

          <Card noPadding className="overflow-hidden">
            <Table
              columns={auditColumns}
              data={filteredLogs}
              rowKey={(row) => row.id}
              emptyTitle="No matching audit logs"
              emptyDescription="Try searching with a different keyword."
              containerClassName="border-0 rounded-none"
            />
          </Card>
        </div>
      )}
    </motion.div>
  );
}
