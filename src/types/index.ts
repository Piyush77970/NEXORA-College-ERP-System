// Core types for NEXORA ERP System

export type UserRole = 'student' | 'faculty' | 'admin' | 'hod' | 'principal' | 'accountant' | 'librarian' | 'placement_officer' | 'parent' | 'guest';

export interface User {
  id: string;
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  isOnboarded: boolean;
  termsAccepted: boolean;
  termsVersion?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Student {
  id: string;
  userId: string;
  enrollmentNo: string;
  studentId: string;
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender?: string;
  profilePhoto?: string;
  permanentAddress: string;
  currentAddress: string;
  departmentId: string;
  courseId: string;
  branchId?: string;
  academicYear: string;
  semester: number;
  admissionYear: number;
  expectedGradYear: number;
  collegeName: string;
  guardianName: string;
  guardianRelation: string;
  guardianPhone: string;
  guardianEmail?: string;
  emergencyContact: string;
  scholarshipDetails?: string;
  interests?: string[];
  skills?: string[];
  transportDetails?: string;
  hostelDetails?: string;
  cgpa?: number;
  totalCredits?: number;
}

export interface Faculty {
  id: string;
  userId: string;
  employeeId: string;
  fullName: string;
  email: string;
  phone: string;
  departmentId: string;
  designation: string;
  qualification: string;
  specialization?: string;
  joiningDate: string;
  subjects: string[];
  profilePhoto?: string;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  hodId?: string;
  description?: string;
}

export interface Course {
  id: string;
  name: string;
  code: string;
  departmentId: string;
  duration: number;
  totalSemesters: number;
  totalCredits: number;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  courseId: string;
  semester: number;
  credits: number;
  type: 'theory' | 'practical' | 'elective';
  facultyId?: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  subjectId: string;
  date: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  markedBy: string;
  markedAt: string;
}

export interface AttendanceSummary {
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  totalClasses: number;
  present: number;
  absent: number;
  percentage: number;
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  subjectId: string;
  facultyId: string;
  dueDate: string;
  totalMarks: number;
  attachments?: string[];
  status: 'active' | 'closed' | 'draft';
  createdAt: string;
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  submittedAt: string;
  attachments: string[];
  marks?: number;
  feedback?: string;
  status: 'submitted' | 'graded' | 'late' | 'pending';
}

export interface Resource {
  id: string;
  title: string;
  description?: string;
  subjectId: string;
  semester: number;
  type: 'notes' | 'pdf' | 'assignment' | 'question_paper' | 'practical' | 'study_material' | 'video' | 'announcement';
  fileUrl?: string;
  fileType?: string;
  fileSize?: number;
  uploadedBy: string;
  uploadedAt: string;
}

export interface Examination {
  id: string;
  name: string;
  type: 'internal' | 'semester' | 'practical' | 'viva';
  subjectId: string;
  date: string;
  startTime: string;
  endTime: string;
  totalMarks: number;
  venue?: string;
}

export interface ExamResult {
  id: string;
  examId: string;
  studentId: string;
  marksObtained: number;
  grade?: string;
  status: 'pass' | 'fail' | 'absent' | 'withheld';
}

export interface Fee {
  id: string;
  studentId: string;
  academicYear: string;
  semester: number;
  totalAmount: number;
  paidAmount: number;
  dueDate: string;
  status: 'paid' | 'partial' | 'pending' | 'overdue';
  payments: Payment[];
}

export interface Payment {
  id: string;
  feeId: string;
  amount: number;
  method: 'online' | 'cash' | 'cheque' | 'upi';
  transactionId?: string;
  paidAt: string;
  receipt?: string;
}

export interface Notice {
  id: string;
  title: string;
  content: string;
  category: 'general' | 'examination' | 'department' | 'placement' | 'event' | 'urgent';
  departmentId?: string;
  publishedBy: string;
  publishedAt: string;
  expiresAt?: string;
  attachments?: string[];
  isImportant: boolean;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'assignment' | 'attendance' | 'exam' | 'fee' | 'notice' | 'resource' | 'general';
  read: boolean;
  link?: string;
  createdAt: string;
}

export interface TimetableEntry {
  id: string;
  courseId: string;
  semester: number;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  subjectId: string;
  facultyId: string;
  room: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  entity: string;
  entityId: string;
  details?: string;
  ipAddress?: string;
  timestamp: string;
}

// Dashboard widget types
export interface DashboardStats {
  attendance: {
    overall: number;
    present: number;
    absent: number;
    total: number;
  };
  academics: {
    cgpa: number;
    completedSubjects: number;
    ongoingSubjects: number;
    totalCredits: number;
  };
  fees: {
    total: number;
    paid: number;
    remaining: number;
  };
  upcomingEvents: Array<{
    id: string;
    title: string;
    date: string;
    type: 'exam' | 'assignment' | 'event' | 'review';
  }>;
  notices: Notice[];
}

export interface AdminStats {
  totalStudents: number;
  totalFaculty: number;
  totalDepartments: number;
  totalCourses: number;
  attendanceRate: number;
  feeCollection: number;
  recentActivities: Array<{
    id: string;
    action: string;
    user: string;
    timestamp: string;
  }>;
}
