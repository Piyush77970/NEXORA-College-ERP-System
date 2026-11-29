// Student demo data store using Zustand for NEXORA
import { create } from 'zustand';
import type {
  Student,
  Subject,
  AttendanceRecord,
  AttendanceSummary,
  Assignment,
  Submission,
  Resource,
  Examination,
  ExamResult,
  Fee,
  Payment,
  Notice,
  Notification,
  TimetableEntry,
  DashboardStats,
} from '@/types';

export interface WeeklyAttendancePoint {
  day: string;
  date: string;
  present: number;
  absent: number;
  total: number;
  percentage: number;
}

export interface LeaveApplication {
  id: string;
  leaveType: 'medical' | 'personal' | 'academic' | 'emergency';
  fromDate: string;
  toDate: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  appliedAt: string;
}

export interface SemesterRecord {
  semester: number;
  sgpa: number;
  creditsEarned: number;
  totalCredits: number;
  status: 'completed' | 'ongoing';
}

interface StudentState {
  profile: Student;
  departmentName: string;
  attendance: {
    overall: number;
    present: number;
    absent: number;
    total: number;
    subjectWise: AttendanceSummary[];
    weeklyTrend: WeeklyAttendancePoint[];
    records: AttendanceRecord[];
  };
  academics: {
    cgpa: number;
    completedSubjects: number;
    ongoingSubjects: number;
    totalCredits: number;
    requiredCredits: number;
    subjects: Subject[];
    semesters: SemesterRecord[];
  };
  fees: {
    total: number;
    paid: number;
    remaining: number;
    records: Fee[];
  };
  notices: Notice[];
  events: DashboardStats['upcomingEvents'];
  assignments: Assignment[];
  submissions: Submission[];
  resources: Resource[];
  timetable: TimetableEntry[];
  exams: Examination[];
  examResults: ExamResult[];
  notifications: Notification[];
  leaveApplications: LeaveApplication[];
  isDemoData: boolean;

  // Actions
  updateProfile: (patch: Partial<Student>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  applyLeave: (application: Omit<LeaveApplication, 'id' | 'status' | 'appliedAt'>) => void;
  payFee: (feeId: string, amount: number, method: Payment['method']) => void;
  submitAssignment: (assignmentId: string, attachments: string[]) => void;
}

const DEMO_PROFILE: Student = {
  id: 'stu-demo-1',
  userId: 'demo-student-1',
  enrollmentNo: 'CS-2024-0418',
  studentId: 'CS-2024-0418',
  fullName: 'Aarav Sharma',
  email: 'aarav@nexora.edu',
  phone: '+91 98765 43210',
  dateOfBirth: '2005-04-18',
  gender: 'Male',
  permanentAddress: '42, Green Park Extension, New Delhi - 110016',
  currentAddress: 'Room 308, Aryabhatta Hostel, NEXORA Campus',
  departmentId: 'dept-cse',
  courseId: 'course-btech-cse',
  branchId: 'branch-cse',
  academicYear: '2026-27',
  semester: 6,
  admissionYear: 2024,
  expectedGradYear: 2028,
  collegeName: 'NEXORA Institute of Technology',
  guardianName: 'Vikram Sharma',
  guardianRelation: 'Father',
  guardianPhone: '+91 98111 22334',
  guardianEmail: 'vikram.sharma@example.com',
  emergencyContact: '+91 98111 22334',
  scholarshipDetails: 'Merit Scholarship (₹25,000 Tuition Waiver)',
  interests: ['Distributed Systems', 'Machine Learning', 'Open Source'],
  skills: ['TypeScript', 'React', 'Python', 'PostgreSQL', 'Docker'],
  hostelDetails: 'Aryabhatta Hostel • Block B • Room 308',
  cgpa: 8.74,
  totalCredits: 120,
};

const DEMO_SUBJECTS: Subject[] = [
  {
    id: 'sub-cs501',
    name: 'Design & Analysis of Algorithms',
    code: 'CS501',
    courseId: 'course-btech-cse',
    semester: 5,
    credits: 4,
    type: 'theory',
    facultyId: 'fac-1',
  },
  {
    id: 'sub-cs502',
    name: 'Database Management Systems',
    code: 'CS502',
    courseId: 'course-btech-cse',
    semester: 5,
    credits: 4,
    type: 'theory',
    facultyId: 'fac-2',
  },
  {
    id: 'sub-cs503',
    name: 'Operating Systems',
    code: 'CS503',
    courseId: 'course-btech-cse',
    semester: 5,
    credits: 4,
    type: 'theory',
    facultyId: 'fac-3',
  },
  {
    id: 'sub-cs504',
    name: 'Computer Networks',
    code: 'CS504',
    courseId: 'course-btech-cse',
    semester: 5,
    credits: 3,
    type: 'theory',
    facultyId: 'fac-4',
  },
  {
    id: 'sub-cs505',
    name: 'Machine Learning Foundations',
    code: 'CS505',
    courseId: 'course-btech-cse',
    semester: 5,
    credits: 3,
    type: 'elective',
    facultyId: 'fac-5',
  },
  {
    id: 'sub-cs506l',
    name: 'DBMS & OS Integrated Lab',
    code: 'CS506L',
    courseId: 'course-btech-cse',
    semester: 5,
    credits: 2,
    type: 'practical',
    facultyId: 'fac-2',
  },
];

const DEMO_SUBJECT_ATTENDANCE: AttendanceSummary[] = [
  {
    subjectId: 'sub-cs501',
    subjectName: 'Design & Analysis of Algorithms',
    subjectCode: 'CS501',
    totalClasses: 32,
    present: 29,
    absent: 3,
    percentage: 91,
  },
  {
    subjectId: 'sub-cs502',
    subjectName: 'Database Management Systems',
    subjectCode: 'CS502',
    totalClasses: 30,
    present: 26,
    absent: 4,
    percentage: 87,
  },
  {
    subjectId: 'sub-cs503',
    subjectName: 'Operating Systems',
    subjectCode: 'CS503',
    totalClasses: 29,
    present: 25,
    absent: 4,
    percentage: 86,
  },
  {
    subjectId: 'sub-cs504',
    subjectName: 'Computer Networks',
    subjectCode: 'CS504',
    totalClasses: 26,
    present: 21,
    absent: 5,
    percentage: 81,
  },
  {
    subjectId: 'sub-cs505',
    subjectName: 'Machine Learning Foundations',
    subjectCode: 'CS505',
    totalClasses: 24,
    present: 21,
    absent: 3,
    percentage: 88,
  },
  {
    subjectId: 'sub-cs506l',
    subjectName: 'DBMS & OS Integrated Lab',
    subjectCode: 'CS506L',
    totalClasses: 22,
    present: 20,
    absent: 2,
    percentage: 91,
  },
];

const DEMO_WEEKLY_TREND: WeeklyAttendancePoint[] = [
  { day: 'Mon', date: '2026-11-21', present: 5, absent: 0, total: 5, percentage: 100 },
  { day: 'Tue', date: '2026-11-22', present: 4, absent: 1, total: 5, percentage: 80 },
  { day: 'Wed', date: '2026-11-23', present: 4, absent: 0, total: 4, percentage: 100 },
  { day: 'Thu', date: '2026-11-24', present: 3, absent: 2, total: 5, percentage: 60 },
  { day: 'Fri', date: '2026-11-25', present: 5, absent: 0, total: 5, percentage: 100 },
  { day: 'Sat', date: '2026-11-26', present: 2, absent: 0, total: 2, percentage: 100 },
  { day: 'Sun', date: '2026-11-27', present: 0, absent: 0, total: 0, percentage: 0 },
];

const DEMO_ATTENDANCE_RECORDS: AttendanceRecord[] = [
  {
    id: 'att-1',
    studentId: 'stu-demo-1',
    subjectId: 'sub-cs501',
    date: '2026-11-26',
    status: 'present',
    markedBy: 'Dr. Anjali Verma',
    markedAt: '2026-11-26T09:15:00Z',
  },
  {
    id: 'att-2',
    studentId: 'stu-demo-1',
    subjectId: 'sub-cs502',
    date: '2026-11-26',
    status: 'present',
    markedBy: 'Prof. Vikram Rao',
    markedAt: '2026-11-26T10:15:00Z',
  },
  {
    id: 'att-3',
    studentId: 'stu-demo-1',
    subjectId: 'sub-cs504',
    date: '2026-11-24',
    status: 'absent',
    markedBy: 'Dr. Meera Nair',
    markedAt: '2026-11-24T11:15:00Z',
  },
];

const DEMO_SEMESTERS: SemesterRecord[] = [
  { semester: 1, sgpa: 8.42, creditsEarned: 24, totalCredits: 24, status: 'completed' },
  { semester: 2, sgpa: 8.65, creditsEarned: 24, totalCredits: 24, status: 'completed' },
  { semester: 3, sgpa: 8.88, creditsEarned: 26, totalCredits: 26, status: 'completed' },
  { semester: 4, sgpa: 9.01, creditsEarned: 26, totalCredits: 26, status: 'completed' },
  { semester: 5, sgpa: 8.74, creditsEarned: 20, totalCredits: 20, status: 'ongoing' },
];

const DEMO_FEES: Fee[] = [
  {
    id: 'fee-2025-sem5',
    studentId: 'stu-demo-1',
    academicYear: '2025-26',
    semester: 5,
    totalAmount: 150000,
    paidAmount: 120000,
    dueDate: '2026-12-15',
    status: 'partial',
    payments: [
      {
        id: 'pay-1',
        feeId: 'fee-2025-sem5',
        amount: 75000,
        method: 'upi',
        transactionId: 'UPI-NX-908124',
        paidAt: '2026-08-05T10:30:00Z',
        receipt: 'REC-2025-0412',
      },
      {
        id: 'pay-2',
        feeId: 'fee-2025-sem5',
        amount: 45000,
        method: 'online',
        transactionId: 'NB-NX-442190',
        paidAt: '2026-10-12T14:20:00Z',
        receipt: 'REC-2025-0891',
      },
    ],
  },
];

const DEMO_NOTICES: Notice[] = [
  {
    id: 'not-1',
    title: 'End-Semester Theory Examination Schedule Released (Dec 2026)',
    content:
      'The final timetable for Semester 5 End-Semester Examinations has been published. Admit cards will be available from 05 Dec 2026.',
    category: 'examination',
    departmentId: 'dept-cse',
    publishedBy: 'Controller of Examinations',
    publishedAt: '2026-11-26T09:00:00Z',
    isImportant: true,
  },
  {
    id: 'not-2',
    title: 'Campus Placement Pre-Placement Talk: Atlassian & Razorpay',
    content:
      'Pre-final year CSE students are invited to attend the tech career session in Auditorium A on 03 Dec 2026 at 2:00 PM.',
    category: 'placement',
    publishedBy: 'Training & Placement Cell',
    publishedAt: '2026-11-25T15:30:00Z',
    isImportant: true,
  },
  {
    id: 'not-3',
    title: 'Deadline Reminder: Semester 5 Balance Tuition Fee Payment',
    content:
      'Students with pending Semester 5 fee installments are requested to clear dues before 15 Dec 2026 to avoid late fee charges.',
    category: 'urgent',
    publishedBy: 'Accounts & Finance Office',
    publishedAt: '2026-11-24T11:00:00Z',
    isImportant: true,
  },
  {
    id: 'not-4',
    title: 'Annual TechFest NEXUS 2026 — Hackathon Registrations Open',
    content:
      'Form teams of 2-4 members and register your AI/Systems prototypes before 10 Dec 2026. Total prize pool ₹2,50,000.',
    category: 'event',
    departmentId: 'dept-cse',
    publishedBy: 'CSE Student Council',
    publishedAt: '2026-11-22T12:00:00Z',
    isImportant: false,
  },
];

const DEMO_EVENTS: DashboardStats['upcomingEvents'] = [
  {
    id: 'evt-1',
    title: 'DBMS Normalization & Query Tuning Lab Viva',
    date: '2026-11-29',
    type: 'exam',
  },
  {
    id: 'evt-2',
    title: 'DAA Assignment 4: Dynamic Programming & Graph Cuts',
    date: '2026-12-01',
    type: 'assignment',
  },
  {
    id: 'evt-3',
    title: 'Atlassian & Razorpay Pre-Placement Tech Talk',
    date: '2026-12-03',
    type: 'event',
  },
  {
    id: 'evt-4',
    title: 'ML Foundations Mid-Project Code Review',
    date: '2026-12-06',
    type: 'review',
  },
  {
    id: 'evt-5',
    title: 'Operating Systems End-Semester Theory Exam',
    date: '2026-12-12',
    type: 'exam',
  },
];

const DEMO_ASSIGNMENTS: Assignment[] = [
  {
    id: 'asg-1',
    title: 'Dynamic Programming & Network Flow Problem Set',
    description: 'Solve 5 optimization problems with complexity proofs and C++/Python implementations.',
    subjectId: 'sub-cs501',
    facultyId: 'fac-1',
    dueDate: '2026-12-01',
    totalMarks: 25,
    status: 'active',
    createdAt: '2026-11-18T10:00:00Z',
  },
  {
    id: 'asg-2',
    title: 'B+ Tree Indexing & Transaction Recovery Report',
    description: 'Benchmark PostgreSQL query plans before and after composite indexing on 1M rows.',
    subjectId: 'sub-cs502',
    facultyId: 'fac-2',
    dueDate: '2026-12-04',
    totalMarks: 20,
    status: 'active',
    createdAt: '2026-11-20T09:00:00Z',
  },
  {
    id: 'asg-3',
    title: 'TCP Congestion Control Simulation (ns-3)',
    description: 'Compare Reno and CUBIC throughput under varying packet-loss rates.',
    subjectId: 'sub-cs504',
    facultyId: 'fac-4',
    dueDate: '2026-11-25',
    totalMarks: 20,
    status: 'closed',
    createdAt: '2026-11-10T11:00:00Z',
  },
];

const DEMO_SUBMISSIONS: Submission[] = [
  {
    id: 'subm-1',
    assignmentId: 'asg-3',
    studentId: 'stu-demo-1',
    submittedAt: '2026-11-24T19:45:00Z',
    attachments: ['tcp_congestion_report.pdf'],
    marks: 18,
    feedback: 'Clear throughput graphs and well-structured analysis.',
    status: 'graded',
  },
];

const DEMO_RESOURCES: Resource[] = [
  {
    id: 'res-1',
    title: 'Unit 4: Greedy & Dynamic Programming Lecture Notes',
    description: 'Annotated slides with solved gate & university exam examples.',
    subjectId: 'sub-cs501',
    semester: 5,
    type: 'notes',
    fileType: 'PDF',
    fileSize: 2450000,
    uploadedBy: 'Dr. Anjali Verma',
    uploadedAt: '2026-11-20T14:00:00Z',
  },
  {
    id: 'res-2',
    title: 'DBMS Previous Year Question Papers (2022–2025)',
    description: 'Compiled end-semester papers with marking scheme.',
    subjectId: 'sub-cs502',
    semester: 5,
    type: 'question_paper',
    fileType: 'PDF',
    fileSize: 1820000,
    uploadedBy: 'Prof. Vikram Rao',
    uploadedAt: '2026-11-19T11:30:00Z',
  },
  {
    id: 'res-3',
    title: 'OS Virtual Memory & Page Replacement Lab Manual',
    description: 'Step-by-step C lab exercises for LRU, FIFO, and Clock algorithms.',
    subjectId: 'sub-cs503',
    semester: 5,
    type: 'practical',
    fileType: 'PDF',
    fileSize: 3100000,
    uploadedBy: 'Dr. Siddharth Menon',
    uploadedAt: '2026-11-15T16:10:00Z',
  },
];

const DEMO_TIMETABLE: TimetableEntry[] = [
  {
    id: 'tt-1',
    courseId: 'course-btech-cse',
    semester: 5,
    dayOfWeek: 1,
    startTime: '09:00',
    endTime: '10:00',
    subjectId: 'sub-cs501',
    facultyId: 'fac-1',
    room: 'LH-301',
  },
  {
    id: 'tt-2',
    courseId: 'course-btech-cse',
    semester: 5,
    dayOfWeek: 1,
    startTime: '10:15',
    endTime: '11:15',
    subjectId: 'sub-cs502',
    facultyId: 'fac-2',
    room: 'LH-302',
  },
  {
    id: 'tt-3',
    courseId: 'course-btech-cse',
    semester: 5,
    dayOfWeek: 1,
    startTime: '11:30',
    endTime: '12:30',
    subjectId: 'sub-cs503',
    facultyId: 'fac-3',
    room: 'LH-301',
  },
  {
    id: 'tt-4',
    courseId: 'course-btech-cse',
    semester: 5,
    dayOfWeek: 2,
    startTime: '09:00',
    endTime: '10:00',
    subjectId: 'sub-cs504',
    facultyId: 'fac-4',
    room: 'LH-204',
  },
  {
    id: 'tt-5',
    courseId: 'course-btech-cse',
    semester: 5,
    dayOfWeek: 2,
    startTime: '14:00',
    endTime: '16:00',
    subjectId: 'sub-cs506l',
    facultyId: 'fac-2',
    room: 'CSE-Lab-2',
  },
];

const DEMO_EXAMS: Examination[] = [
  {
    id: 'exam-1',
    name: 'DBMS Practical & Viva',
    type: 'practical',
    subjectId: 'sub-cs506l',
    date: '2026-11-29',
    startTime: '10:00',
    endTime: '13:00',
    totalMarks: 50,
    venue: 'CSE-Lab-2',
  },
  {
    id: 'exam-2',
    name: 'Operating Systems End-Sem',
    type: 'semester',
    subjectId: 'sub-cs503',
    date: '2026-12-12',
    startTime: '09:30',
    endTime: '12:30',
    totalMarks: 100,
    venue: 'Exam Hall B',
  },
  {
    id: 'exam-3',
    name: 'Design & Analysis of Algorithms End-Sem',
    type: 'semester',
    subjectId: 'sub-cs501',
    date: '2026-12-15',
    startTime: '09:30',
    endTime: '12:30',
    totalMarks: 100,
    venue: 'Exam Hall A',
  },
];

const DEMO_EXAM_RESULTS: ExamResult[] = [
  {
    id: 'res-ex-1',
    examId: 'mid-cs501',
    studentId: 'stu-demo-1',
    marksObtained: 44,
    grade: 'A+',
    status: 'pass',
  },
  {
    id: 'res-ex-2',
    examId: 'mid-cs502',
    studentId: 'stu-demo-1',
    marksObtained: 41,
    grade: 'A',
    status: 'pass',
  },
  {
    id: 'res-ex-3',
    examId: 'mid-cs503',
    studentId: 'stu-demo-1',
    marksObtained: 39,
    grade: 'A',
    status: 'pass',
  },
];

const DEMO_NOTIFICATIONS: Notification[] = [
  {
    id: 'notif-1',
    userId: 'demo-student-1',
    title: 'End-Sem Timetable Published',
    message: 'Semester 5 theory exam dates are now live.',
    type: 'exam',
    read: false,
    link: '/dashboard/exams',
    createdAt: '2026-11-26T09:10:00Z',
  },
  {
    id: 'notif-2',
    userId: 'demo-student-1',
    title: 'Fee Due Reminder',
    message: 'Balance ₹30,000 for Semester 5 is due on 15 Dec 2026.',
    type: 'fee',
    read: false,
    link: '/dashboard/fees',
    createdAt: '2026-11-24T11:05:00Z',
  },
  {
    id: 'notif-3',
    userId: 'demo-student-1',
    title: 'Assignment Graded',
    message: 'You scored 18/20 in TCP Congestion Control Simulation.',
    type: 'assignment',
    read: true,
    link: '/dashboard/assignments',
    createdAt: '2026-11-25T16:00:00Z',
  },
];

export const useStudentStore = create<StudentState>()((set) => ({
  profile: DEMO_PROFILE,
  departmentName: 'Computer Science & Engineering',
  attendance: {
    overall: 87,
    present: 142,
    absent: 21,
    total: 163,
    subjectWise: DEMO_SUBJECT_ATTENDANCE,
    weeklyTrend: DEMO_WEEKLY_TREND,
    records: DEMO_ATTENDANCE_RECORDS,
  },
  academics: {
    cgpa: 8.74,
    completedSubjects: 24,
    ongoingSubjects: 6,
    totalCredits: 120,
    requiredCredits: 180,
    subjects: DEMO_SUBJECTS,
    semesters: DEMO_SEMESTERS,
  },
  fees: {
    total: 150000,
    paid: 120000,
    remaining: 30000,
    records: DEMO_FEES,
  },
  notices: DEMO_NOTICES,
  events: DEMO_EVENTS,
  assignments: DEMO_ASSIGNMENTS,
  submissions: DEMO_SUBMISSIONS,
  resources: DEMO_RESOURCES,
  timetable: DEMO_TIMETABLE,
  exams: DEMO_EXAMS,
  examResults: DEMO_EXAM_RESULTS,
  notifications: DEMO_NOTIFICATIONS,
  leaveApplications: [],
  isDemoData: true,

  updateProfile: (patch) =>
    set((state) => ({
      profile: { ...state.profile, ...patch },
    })),

  markNotificationRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    })),

  markAllNotificationsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    })),

  applyLeave: (application) =>
    set((state) => ({
      leaveApplications: [
        {
          ...application,
          id: `leave-${Date.now()}`,
          status: 'pending',
          appliedAt: new Date().toISOString(),
        },
        ...state.leaveApplications,
      ],
    })),

  payFee: (feeId, amount, method) =>
    set((state) => {
      const payment: Payment = {
        id: `pay-${Date.now()}`,
        feeId,
        amount,
        method,
        transactionId: `TXN-NX-${Math.floor(100000 + Math.random() * 900000)}`,
        paidAt: new Date().toISOString(),
        receipt: `REC-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      };

      const updatedRecords = state.fees.records.map((fee) => {
        if (fee.id !== feeId) return fee;
        const nextPaid = Math.min(fee.totalAmount, fee.paidAmount + amount);
        return {
          ...fee,
          paidAmount: nextPaid,
          status: nextPaid >= fee.totalAmount ? ('paid' as const) : ('partial' as const),
          payments: [...fee.payments, payment],
        };
      });

      const totalPaid = updatedRecords.reduce((acc, f) => acc + f.paidAmount, 0);
      const totalAmount = updatedRecords.reduce((acc, f) => acc + f.totalAmount, 0);

      return {
        fees: {
          total: totalAmount,
          paid: totalPaid,
          remaining: Math.max(0, totalAmount - totalPaid),
          records: updatedRecords,
        },
      };
    }),

  submitAssignment: (assignmentId, attachments) =>
    set((state) => ({
      submissions: [
        {
          id: `subm-${Date.now()}`,
          assignmentId,
          studentId: state.profile.id,
          submittedAt: new Date().toISOString(),
          attachments,
          status: 'submitted',
        },
        ...state.submissions,
      ],
    })),
}));
