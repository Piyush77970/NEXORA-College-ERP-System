import { create } from 'zustand';
import type {
  Assignment,
  AttendanceRecord,
  Examination,
  ExamResult,
  Faculty,
  Resource,
  Student,
  Submission,
} from '@/types';

export interface FacultyClass {
  id: string;
  name: string;
  section: string;
  semester: number;
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  room: string;
  scheduleText: string;
  studentCount: number;
  avgAttendance: number;
  credits: number;
}

export interface FacultyScheduleSlot {
  id: string;
  startTime: string;
  endTime: string;
  subjectCode: string;
  subjectName: string;
  className: string;
  room: string;
  type: 'Lecture' | 'Lab' | 'Tutorial';
  status: 'completed' | 'ongoing' | 'upcoming';
}

export interface AttendanceSessionSummary {
  id: string;
  date: string;
  classId: string;
  className: string;
  subjectCode: string;
  subjectName: string;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  totalStudents: number;
}

export interface FacultyActivity {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  type: 'attendance' | 'assignment' | 'marks' | 'resource';
}

export interface FacultyStudentRecord extends Student {
  classIds: string[];
  attendancePercentage: number;
  lastActive: string;
}

const INITIAL_FACULTY_PROFILE: Faculty = {
  id: 'fac-101',
  userId: 'demo-faculty-1',
  employeeId: 'FAC-CSE-2019-014',
  fullName: 'Dr. Anjali Verma',
  email: 'anjali.verma@nexora.edu',
  phone: '+91 98204 51732',
  departmentId: 'dept-cse',
  designation: 'Associate Professor',
  qualification: 'Ph.D. (Computer Science), IIT Delhi',
  specialization: 'Distributed Systems & Machine Learning',
  joiningDate: '2019-07-15',
  subjects: ['sub-cs501', 'sub-cs502', 'sub-cs304', 'sub-cs701'],
};

const INITIAL_CLASSES: FacultyClass[] = [
  {
    id: 'cls-cse-5a',
    name: 'B.Tech CSE Sem 5 - Sec A',
    section: 'A',
    semester: 5,
    subjectId: 'sub-cs501',
    subjectCode: 'CS501',
    subjectName: 'Database Management Systems',
    room: 'LH-302',
    scheduleText: 'Mon, Wed, Fri • 09:00 AM',
    studentCount: 10,
    avgAttendance: 88,
    credits: 4,
  },
  {
    id: 'cls-cse-5b',
    name: 'B.Tech CSE Sem 5 - Sec B',
    section: 'B',
    semester: 5,
    subjectId: 'sub-cs502',
    subjectCode: 'CS502',
    subjectName: 'DBMS Lab',
    room: 'Lab-204',
    scheduleText: 'Tue, Thu • 11:15 AM',
    studentCount: 8,
    avgAttendance: 92,
    credits: 2,
  },
  {
    id: 'cls-cse-3a',
    name: 'B.Tech CSE Sem 3 - Sec A',
    section: 'A',
    semester: 3,
    subjectId: 'sub-cs304',
    subjectCode: 'CS304',
    subjectName: 'Data Structures & Algorithms',
    room: 'LH-105',
    scheduleText: 'Mon, Tue, Thu • 02:00 PM',
    studentCount: 8,
    avgAttendance: 84,
    credits: 4,
  },
  {
    id: 'cls-cse-7a',
    name: 'B.Tech CSE Sem 7 - Elective',
    section: 'A',
    semester: 7,
    subjectId: 'sub-cs701',
    subjectCode: 'CS701',
    subjectName: 'Distributed Cloud Systems',
    room: 'Seminar Hall 2',
    scheduleText: 'Wed, Fri • 03:30 PM',
    studentCount: 6,
    avgAttendance: 90,
    credits: 3,
  },
];

const INITIAL_SCHEDULE: FacultyScheduleSlot[] = [
  {
    id: 'sch-1',
    startTime: '09:00 AM',
    endTime: '10:00 AM',
    subjectCode: 'CS501',
    subjectName: 'Database Management Systems',
    className: 'CSE Sem 5 - Sec A',
    room: 'LH-302',
    type: 'Lecture',
    status: 'completed',
  },
  {
    id: 'sch-2',
    startTime: '11:15 AM',
    endTime: '01:15 PM',
    subjectCode: 'CS502',
    subjectName: 'DBMS Lab (Query Optimization)',
    className: 'CSE Sem 5 - Sec B',
    room: 'Lab-204',
    type: 'Lab',
    status: 'ongoing',
  },
  {
    id: 'sch-3',
    startTime: '02:00 PM',
    endTime: '03:00 PM',
    subjectCode: 'CS304',
    subjectName: 'Data Structures & Algorithms',
    className: 'CSE Sem 3 - Sec A',
    room: 'LH-105',
    type: 'Lecture',
    status: 'upcoming',
  },
  {
    id: 'sch-4',
    startTime: '03:30 PM',
    endTime: '04:30 PM',
    subjectCode: 'CS701',
    subjectName: 'Distributed Cloud Systems',
    className: 'CSE Sem 7 - Elective',
    room: 'Seminar Hall 2',
    type: 'Tutorial',
    status: 'upcoming',
  },
];

const INITIAL_STUDENTS: FacultyStudentRecord[] = [
  {
    id: 'stu-1',
    userId: 'demo-student-1',
    enrollmentNo: '2024CSE001',
    studentId: 'NX-24-001',
    fullName: 'Piyush Sharma',
    email: 'piyush.sharma@nexora.edu',
    phone: '+91 98112 34001',
    dateOfBirth: '2004-05-14',
    gender: 'Male',
    permanentAddress: '42 Rajpur Road, Dehradun, Uttarakhand',
    currentAddress: 'Hostel Block B-204, NEXORA Campus',
    departmentId: 'dept-cse',
    courseId: 'course-btech-cse',
    academicYear: '2026-27',
    semester: 5,
    admissionYear: 2024,
    expectedGradYear: 2028,
    collegeName: 'NEXORA Institute of Technology',
    guardianName: 'Rakesh Sharma',
    guardianRelation: 'Father',
    guardianPhone: '+91 98112 34000',
    emergencyContact: '+91 98112 34000',
    cgpa: 9.12,
    totalCredits: 112,
    skills: ['PostgreSQL', 'TypeScript', 'React', 'System Design'],
    classIds: ['cls-cse-5a', 'cls-cse-5b'],
    attendancePercentage: 92,
    lastActive: '2026-11-27T09:10:00Z',
  },
  {
    id: 'stu-2',
    userId: 'u-stu-2',
    enrollmentNo: '2024CSE002',
    studentId: 'NX-24-002',
    fullName: 'Aarav Mehta',
    email: 'aarav.mehta@nexora.edu',
    phone: '+91 98112 34002',
    dateOfBirth: '2004-08-21',
    gender: 'Male',
    permanentAddress: '18 Satellite Road, Ahmedabad, Gujarat',
    currentAddress: 'Hostel Block A-112, NEXORA Campus',
    departmentId: 'dept-cse',
    courseId: 'course-btech-cse',
    academicYear: '2026-27',
    semester: 5,
    admissionYear: 2024,
    expectedGradYear: 2028,
    collegeName: 'NEXORA Institute of Technology',
    guardianName: 'Nitin Mehta',
    guardianRelation: 'Father',
    guardianPhone: '+91 98112 34099',
    emergencyContact: '+91 98112 34099',
    cgpa: 8.65,
    totalCredits: 112,
    skills: ['Python', 'SQL', 'Docker'],
    classIds: ['cls-cse-5a', 'cls-cse-5b'],
    attendancePercentage: 86,
    lastActive: '2026-11-27T08:45:00Z',
  },
  {
    id: 'stu-3',
    userId: 'u-stu-3',
    enrollmentNo: '2024CSE003',
    studentId: 'NX-24-003',
    fullName: 'Diya Nair',
    email: 'diya.nair@nexora.edu',
    phone: '+91 98112 34003',
    dateOfBirth: '2004-11-02',
    gender: 'Female',
    permanentAddress: '7 Marine Drive, Kochi, Kerala',
    currentAddress: 'Girls Hostel C-309, NEXORA Campus',
    departmentId: 'dept-cse',
    courseId: 'course-btech-cse',
    academicYear: '2026-27',
    semester: 5,
    admissionYear: 2024,
    expectedGradYear: 2028,
    collegeName: 'NEXORA Institute of Technology',
    guardianName: 'Suresh Nair',
    guardianRelation: 'Father',
    guardianPhone: '+91 98112 34098',
    emergencyContact: '+91 98112 34098',
    cgpa: 9.48,
    totalCredits: 112,
    skills: ['Java', 'Spring Boot', 'Oracle DB', 'GraphQL'],
    classIds: ['cls-cse-5a', 'cls-cse-5b'],
    attendancePercentage: 96,
    lastActive: '2026-11-27T09:15:00Z',
  },
  {
    id: 'stu-4',
    userId: 'u-stu-4',
    enrollmentNo: '2024CSE004',
    studentId: 'NX-24-004',
    fullName: 'Kabir Malhotra',
    email: 'kabir.malhotra@nexora.edu',
    phone: '+91 98112 34004',
    dateOfBirth: '2004-03-19',
    gender: 'Male',
    permanentAddress: '112 Sector 17, Chandigarh',
    currentAddress: 'Hostel Block B-118, NEXORA Campus',
    departmentId: 'dept-cse',
    courseId: 'course-btech-cse',
    academicYear: '2026-27',
    semester: 5,
    admissionYear: 2024,
    expectedGradYear: 2028,
    collegeName: 'NEXORA Institute of Technology',
    guardianName: 'Vikram Malhotra',
    guardianRelation: 'Father',
    guardianPhone: '+91 98112 34097',
    emergencyContact: '+91 98112 34097',
    cgpa: 7.42,
    totalCredits: 108,
    skills: ['C++', 'Linux', 'MongoDB'],
    classIds: ['cls-cse-5a', 'cls-cse-5b'],
    attendancePercentage: 72,
    lastActive: '2026-11-26T16:20:00Z',
  },
  {
    id: 'stu-5',
    userId: 'u-stu-5',
    enrollmentNo: '2024CSE005',
    studentId: 'NX-24-005',
    fullName: 'Sneha Kulkarni',
    email: 'sneha.kulkarni@nexora.edu',
    phone: '+91 98112 34005',
    dateOfBirth: '2004-09-28',
    gender: 'Female',
    permanentAddress: '24 Kothrud, Pune, Maharashtra',
    currentAddress: 'Girls Hostel C-214, NEXORA Campus',
    departmentId: 'dept-cse',
    courseId: 'course-btech-cse',
    academicYear: '2026-27',
    semester: 5,
    admissionYear: 2024,
    expectedGradYear: 2028,
    collegeName: 'NEXORA Institute of Technology',
    guardianName: 'Prakash Kulkarni',
    guardianRelation: 'Father',
    guardianPhone: '+91 98112 34096',
    emergencyContact: '+91 98112 34096',
    cgpa: 8.89,
    totalCredits: 112,
    skills: ['Python', 'TensorFlow', 'PostgreSQL'],
    classIds: ['cls-cse-5a', 'cls-cse-5b'],
    attendancePercentage: 90,
    lastActive: '2026-11-27T09:05:00Z',
  },
  {
    id: 'stu-6',
    userId: 'u-stu-6',
    enrollmentNo: '2024CSE006',
    studentId: 'NX-24-006',
    fullName: 'Rohan Deshmukh',
    email: 'rohan.deshmukh@nexora.edu',
    phone: '+91 98112 34006',
    dateOfBirth: '2004-01-11',
    gender: 'Male',
    permanentAddress: '9 Civil Lines, Nagpur, Maharashtra',
    currentAddress: 'Hostel Block A-305, NEXORA Campus',
    departmentId: 'dept-cse',
    courseId: 'course-btech-cse',
    academicYear: '2026-27',
    semester: 5,
    admissionYear: 2024,
    expectedGradYear: 2028,
    collegeName: 'NEXORA Institute of Technology',
    guardianName: 'Anil Deshmukh',
    guardianRelation: 'Father',
    guardianPhone: '+91 98112 34095',
    emergencyContact: '+91 98112 34095',
    cgpa: 8.15,
    totalCredits: 112,
    skills: ['Node.js', 'MySQL', 'Redis'],
    classIds: ['cls-cse-5a', 'cls-cse-5b'],
    attendancePercentage: 83,
    lastActive: '2026-11-26T18:12:00Z',
  },
  {
    id: 'stu-7',
    userId: 'u-stu-7',
    enrollmentNo: '2024CSE007',
    studentId: 'NX-24-007',
    fullName: 'Ishita Chatterjee',
    email: 'ishita.chatterjee@nexora.edu',
    phone: '+91 98112 34007',
    dateOfBirth: '2004-06-07',
    gender: 'Female',
    permanentAddress: '55 Salt Lake, Kolkata, West Bengal',
    currentAddress: 'Girls Hostel C-102, NEXORA Campus',
    departmentId: 'dept-cse',
    courseId: 'course-btech-cse',
    academicYear: '2026-27',
    semester: 5,
    admissionYear: 2024,
    expectedGradYear: 2028,
    collegeName: 'NEXORA Institute of Technology',
    guardianName: 'Subhash Chatterjee',
    guardianRelation: 'Father',
    guardianPhone: '+91 98112 34094',
    emergencyContact: '+91 98112 34094',
    cgpa: 9.04,
    totalCredits: 112,
    skills: ['React', 'Tailwind', 'SQLite'],
    classIds: ['cls-cse-5a', 'cls-cse-5b'],
    attendancePercentage: 94,
    lastActive: '2026-11-27T08:58:00Z',
  },
  {
    id: 'stu-8',
    userId: 'u-stu-8',
    enrollmentNo: '2024CSE008',
    studentId: 'NX-24-008',
    fullName: 'Vikramaditya Rao',
    email: 'vikram.rao@nexora.edu',
    phone: '+91 98112 34008',
    dateOfBirth: '2004-12-16',
    gender: 'Male',
    permanentAddress: '14 Banjara Hills, Hyderabad, Telangana',
    currentAddress: 'Hostel Block B-401, NEXORA Campus',
    departmentId: 'dept-cse',
    courseId: 'course-btech-cse',
    academicYear: '2026-27',
    semester: 5,
    admissionYear: 2024,
    expectedGradYear: 2028,
    collegeName: 'NEXORA Institute of Technology',
    guardianName: 'Srinivas Rao',
    guardianRelation: 'Father',
    guardianPhone: '+91 98112 34093',
    emergencyContact: '+91 98112 34093',
    cgpa: 7.91,
    totalCredits: 110,
    skills: ['Go', 'Kubernetes', 'PostgreSQL'],
    classIds: ['cls-cse-5a', 'cls-cse-5b'],
    attendancePercentage: 79,
    lastActive: '2026-11-25T14:40:00Z',
  },
  {
    id: 'stu-9',
    userId: 'u-stu-9',
    enrollmentNo: '2025CSE011',
    studentId: 'NX-25-011',
    fullName: 'Ananya Joshi',
    email: 'ananya.joshi@nexora.edu',
    phone: '+91 98112 34009',
    dateOfBirth: '2005-04-23',
    gender: 'Female',
    permanentAddress: '88 Malviya Nagar, Jaipur, Rajasthan',
    currentAddress: 'Girls Hostel D-115, NEXORA Campus',
    departmentId: 'dept-cse',
    courseId: 'course-btech-cse',
    academicYear: '2026-27',
    semester: 3,
    admissionYear: 2025,
    expectedGradYear: 2029,
    collegeName: 'NEXORA Institute of Technology',
    guardianName: 'Mahesh Joshi',
    guardianRelation: 'Father',
    guardianPhone: '+91 98112 34092',
    emergencyContact: '+91 98112 34092',
    cgpa: 8.76,
    totalCredits: 64,
    skills: ['C++', 'DSA', 'Python'],
    classIds: ['cls-cse-3a', 'cls-cse-5a'],
    attendancePercentage: 89,
    lastActive: '2026-11-27T07:50:00Z',
  },
  {
    id: 'stu-10',
    userId: 'u-stu-10',
    enrollmentNo: '2025CSE012',
    studentId: 'NX-25-012',
    fullName: 'Siddharth Iyer',
    email: 'siddharth.iyer@nexora.edu',
    phone: '+91 98112 34010',
    dateOfBirth: '2005-07-09',
    gender: 'Male',
    permanentAddress: '31 Adyar, Chennai, Tamil Nadu',
    currentAddress: 'Hostel Block A-210, NEXORA Campus',
    departmentId: 'dept-cse',
    courseId: 'course-btech-cse',
    academicYear: '2026-27',
    semester: 3,
    admissionYear: 2025,
    expectedGradYear: 2029,
    collegeName: 'NEXORA Institute of Technology',
    guardianName: 'Venkatesh Iyer',
    guardianRelation: 'Father',
    guardianPhone: '+91 98112 34091',
    emergencyContact: '+91 98112 34091',
    cgpa: 8.34,
    totalCredits: 64,
    skills: ['C', 'C++', 'Algorithms'],
    classIds: ['cls-cse-3a', 'cls-cse-5a'],
    attendancePercentage: 85,
    lastActive: '2026-11-26T20:15:00Z',
  },
  {
    id: 'stu-11',
    userId: 'u-stu-11',
    enrollmentNo: '2023CSE004',
    studentId: 'NX-23-004',
    fullName: 'Meera Krishnan',
    email: 'meera.krishnan@nexora.edu',
    phone: '+91 98112 34011',
    dateOfBirth: '2003-10-04',
    gender: 'Female',
    permanentAddress: '19 Indiranagar, Bengaluru, Karnataka',
    currentAddress: 'Girls Hostel B-405, NEXORA Campus',
    departmentId: 'dept-cse',
    courseId: 'course-btech-cse',
    academicYear: '2026-27',
    semester: 7,
    admissionYear: 2023,
    expectedGradYear: 2027,
    collegeName: 'NEXORA Institute of Technology',
    guardianName: 'Ramesh Krishnan',
    guardianRelation: 'Father',
    guardianPhone: '+91 98112 34090',
    emergencyContact: '+91 98112 34090',
    cgpa: 9.35,
    totalCredits: 158,
    skills: ['Go', 'Kafka', 'Kubernetes', 'AWS'],
    classIds: ['cls-cse-7a', 'cls-cse-3a'],
    attendancePercentage: 95,
    lastActive: '2026-11-27T09:20:00Z',
  },
  {
    id: 'stu-12',
    userId: 'u-stu-12',
    enrollmentNo: '2023CSE009',
    studentId: 'NX-23-009',
    fullName: 'Devansh Gupta',
    email: 'devansh.gupta@nexora.edu',
    phone: '+91 98112 34012',
    dateOfBirth: '2003-02-27',
    gender: 'Male',
    permanentAddress: '64 Gomti Nagar, Lucknow, Uttar Pradesh',
    currentAddress: 'Hostel Block D-312, NEXORA Campus',
    departmentId: 'dept-cse',
    courseId: 'course-btech-cse',
    academicYear: '2026-27',
    semester: 7,
    admissionYear: 2023,
    expectedGradYear: 2027,
    collegeName: 'NEXORA Institute of Technology',
    guardianName: 'Alok Gupta',
    guardianRelation: 'Father',
    guardianPhone: '+91 98112 34089',
    emergencyContact: '+91 98112 34089',
    cgpa: 8.52,
    totalCredits: 156,
    skills: ['Rust', 'gRPC', 'Distributed Systems'],
    classIds: ['cls-cse-7a', 'cls-cse-3a'],
    attendancePercentage: 87,
    lastActive: '2026-11-26T21:00:00Z',
  },
];

const INITIAL_ATTENDANCE_HISTORY: AttendanceSessionSummary[] = [
  {
    id: 'att-hist-1',
    date: '2026-11-26',
    classId: 'cls-cse-5a',
    className: 'B.Tech CSE Sem 5 - Sec A',
    subjectCode: 'CS501',
    subjectName: 'Database Management Systems',
    presentCount: 9,
    absentCount: 1,
    lateCount: 0,
    totalStudents: 10,
  },
  {
    id: 'att-hist-2',
    date: '2026-11-25',
    classId: 'cls-cse-5b',
    className: 'B.Tech CSE Sem 5 - Sec B',
    subjectCode: 'CS502',
    subjectName: 'DBMS Lab',
    presentCount: 7,
    absentCount: 0,
    lateCount: 1,
    totalStudents: 8,
  },
  {
    id: 'att-hist-3',
    date: '2026-11-24',
    classId: 'cls-cse-3a',
    className: 'B.Tech CSE Sem 3 - Sec A',
    subjectCode: 'CS304',
    subjectName: 'Data Structures & Algorithms',
    presentCount: 7,
    absentCount: 1,
    lateCount: 0,
    totalStudents: 8,
  },
  {
    id: 'att-hist-4',
    date: '2026-11-22',
    classId: 'cls-cse-7a',
    className: 'B.Tech CSE Sem 7 - Elective',
    subjectCode: 'CS701',
    subjectName: 'Distributed Cloud Systems',
    presentCount: 6,
    absentCount: 0,
    lateCount: 0,
    totalStudents: 6,
  },
];

const INITIAL_ASSIGNMENTS: Assignment[] = [
  {
    id: 'asg-1',
    title: 'B+ Tree Indexing & Query Cost Analysis',
    description:
      'Implement a B+ Tree insertion/lookup simulator and compare query execution plans for clustered vs non-clustered indexes on a 100k row dataset.',
    subjectId: 'sub-cs501',
    facultyId: 'fac-101',
    dueDate: '2026-12-02',
    totalMarks: 25,
    attachments: ['BPlusTree_Problem_Statement.pdf'],
    status: 'active',
    createdAt: '2026-11-18T10:00:00Z',
  },
  {
    id: 'asg-2',
    title: 'Normalization up to BCNF & Dependency Preservation',
    description:
      'Given 5 relational schemas with functional dependencies, decompose them into BCNF/3NF while proving lossless join and dependency preservation.',
    subjectId: 'sub-cs501',
    facultyId: 'fac-101',
    dueDate: '2026-11-29',
    totalMarks: 20,
    attachments: ['Schema_Decomposition_Sheet.pdf'],
    status: 'active',
    createdAt: '2026-11-12T09:30:00Z',
  },
  {
    id: 'asg-3',
    title: 'Graph Algorithms: Dijkstra & Bellman-Ford Lab',
    description:
      'Submit C++/Python implementations with time-complexity benchmarks on sparse and dense weighted directed graphs.',
    subjectId: 'sub-cs304',
    facultyId: 'fac-101',
    dueDate: '2026-12-05',
    totalMarks: 30,
    attachments: ['Graph_Lab_Starter.zip'],
    status: 'active',
    createdAt: '2026-11-20T14:00:00Z',
  },
  {
    id: 'asg-4',
    title: 'Raft Consensus Leader Election Simulation',
    description:
      'Design a 5-node Raft cluster simulation handling split votes, heartbeats, and network partitions.',
    subjectId: 'sub-cs701',
    facultyId: 'fac-101',
    dueDate: '2026-11-24',
    totalMarks: 40,
    attachments: ['Raft_Spec_Notes.pdf'],
    status: 'closed',
    createdAt: '2026-11-04T11:00:00Z',
  },
];

const INITIAL_SUBMISSIONS: Submission[] = [
  {
    id: 'subm-1',
    assignmentId: 'asg-1',
    studentId: 'stu-1',
    submittedAt: '2026-11-26T18:45:00Z',
    attachments: ['Piyush_BPlusTree_Report.pdf', 'bplus_sim.py'],
    status: 'submitted',
  },
  {
    id: 'subm-2',
    assignmentId: 'asg-1',
    studentId: 'stu-3',
    submittedAt: '2026-11-26T15:10:00Z',
    attachments: ['Diya_BPlusTree.pdf'],
    marks: 24,
    feedback: 'Excellent benchmark plots and clear explanation of leaf-node splits.',
    status: 'graded',
  },
  {
    id: 'subm-3',
    assignmentId: 'asg-1',
    studentId: 'stu-2',
    submittedAt: '2026-11-27T08:20:00Z',
    attachments: ['Aarav_DBMS_Asg1.pdf'],
    status: 'submitted',
  },
  {
    id: 'subm-4',
    assignmentId: 'asg-2',
    studentId: 'stu-4',
    submittedAt: '2026-11-26T23:55:00Z',
    attachments: ['Kabir_BCNF_Solutions.pdf'],
    status: 'late',
  },
  {
    id: 'subm-5',
    assignmentId: 'asg-2',
    studentId: 'stu-5',
    submittedAt: '2026-11-25T19:30:00Z',
    attachments: ['Sneha_Normalization.pdf'],
    status: 'submitted',
  },
  {
    id: 'subm-6',
    assignmentId: 'asg-3',
    studentId: 'stu-9',
    submittedAt: '2026-11-26T14:00:00Z',
    attachments: ['Ananya_Graph_Lab.zip'],
    status: 'submitted',
  },
  {
    id: 'subm-7',
    assignmentId: 'asg-4',
    studentId: 'stu-11',
    submittedAt: '2026-11-23T21:15:00Z',
    attachments: ['Meera_Raft_Sim.tar.gz'],
    marks: 38,
    feedback: 'Clean handling of term increments and randomized election timeouts.',
    status: 'graded',
  },
];

const INITIAL_RESOURCES: Resource[] = [
  {
    id: 'res-1',
    title: 'Unit 4: Transaction Management & Concurrency Control',
    description: 'Comprehensive slides covering 2PL, Timestamp Ordering, and MVCC with worked examples.',
    subjectId: 'sub-cs501',
    semester: 5,
    type: 'notes',
    fileUrl: 'CS501_Unit4_Concurrency_Control.pdf',
    fileType: 'PDF',
    fileSize: 3420000,
    uploadedBy: 'Dr. Anjali Verma',
    uploadedAt: '2026-11-24T10:15:00Z',
  },
  {
    id: 'res-2',
    title: 'SQL Query Tuning & EXPLAIN ANALYZE Cheatsheet',
    description: 'Practical lab guide for interpreting PostgreSQL query plans and index scans.',
    subjectId: 'sub-cs502',
    semester: 5,
    type: 'practical',
    fileUrl: 'CS502_Query_Tuning_Lab.pdf',
    fileType: 'PDF',
    fileSize: 1850000,
    uploadedBy: 'Dr. Anjali Verma',
    uploadedAt: '2026-11-21T14:30:00Z',
  },
  {
    id: 'res-3',
    title: 'Dynamic Programming & Greedy Paradigm Lecture Notes',
    description: 'Annotated lecture notes with 15 practice problems and recurrence derivations.',
    subjectId: 'sub-cs304',
    semester: 3,
    type: 'study_material',
    fileUrl: 'CS304_DP_Greedy_Notes.pdf',
    fileType: 'PDF',
    fileSize: 2740000,
    uploadedBy: 'Dr. Anjali Verma',
    uploadedAt: '2026-11-19T09:00:00Z',
  },
  {
    id: 'res-4',
    title: 'End-Semester Model Question Paper (2025-26)',
    description: 'Previous year question paper with marking scheme for CS501 DBMS.',
    subjectId: 'sub-cs501',
    semester: 5,
    type: 'question_paper',
    fileUrl: 'CS501_Previous_Year_QP.pdf',
    fileType: 'PDF',
    fileSize: 980000,
    uploadedBy: 'Dr. Anjali Verma',
    uploadedAt: '2026-11-15T16:45:00Z',
  },
  {
    id: 'res-5',
    title: 'CAP Theorem & Paxos/Raft Video Walkthrough',
    description: 'Recorded 45-minute seminar session on consensus protocols in distributed databases.',
    subjectId: 'sub-cs701',
    semester: 7,
    type: 'video',
    fileUrl: 'CS701_Consensus_Walkthrough.mp4',
    fileType: 'MP4',
    fileSize: 48200000,
    uploadedBy: 'Dr. Anjali Verma',
    uploadedAt: '2026-11-12T11:20:00Z',
  },
];

const INITIAL_EXAMS: Examination[] = [
  {
    id: 'exam-1',
    name: 'Mid-Semester Assessment II',
    type: 'internal',
    subjectId: 'sub-cs501',
    date: '2026-12-04',
    startTime: '10:00 AM',
    endTime: '11:30 AM',
    totalMarks: 50,
    venue: 'Exam Block - Hall A',
  },
  {
    id: 'exam-2',
    name: 'DBMS Practical Viva',
    type: 'practical',
    subjectId: 'sub-cs502',
    date: '2026-12-08',
    startTime: '02:00 PM',
    endTime: '05:00 PM',
    totalMarks: 50,
    venue: 'Lab-204',
  },
  {
    id: 'exam-3',
    name: 'DSA Internal Quiz III',
    type: 'internal',
    subjectId: 'sub-cs304',
    date: '2026-12-10',
    startTime: '09:30 AM',
    endTime: '10:30 AM',
    totalMarks: 30,
    venue: 'LH-105',
  },
  {
    id: 'exam-4',
    name: 'End-Semester Theory Exam',
    type: 'semester',
    subjectId: 'sub-cs701',
    date: '2026-12-15',
    startTime: '10:00 AM',
    endTime: '01:00 PM',
    totalMarks: 100,
    venue: 'Main Auditorium',
  },
];

const INITIAL_EXAM_RESULTS: ExamResult[] = [
  { id: 'res-m-1', examId: 'exam-1', studentId: 'stu-1', marksObtained: 46, grade: 'A+', status: 'pass' },
  { id: 'res-m-2', examId: 'exam-1', studentId: 'stu-2', marksObtained: 41, grade: 'A', status: 'pass' },
  { id: 'res-m-3', examId: 'exam-1', studentId: 'stu-3', marksObtained: 48, grade: 'A+', status: 'pass' },
  { id: 'res-m-4', examId: 'exam-1', studentId: 'stu-4', marksObtained: 28, grade: 'C', status: 'pass' },
  { id: 'res-m-5', examId: 'exam-1', studentId: 'stu-5', marksObtained: 43, grade: 'A', status: 'pass' },
  { id: 'res-m-6', examId: 'exam-1', studentId: 'stu-6', marksObtained: 37, grade: 'B+', status: 'pass' },
  { id: 'res-m-7', examId: 'exam-1', studentId: 'stu-7', marksObtained: 45, grade: 'A+', status: 'pass' },
  { id: 'res-m-8', examId: 'exam-1', studentId: 'stu-8', marksObtained: 34, grade: 'B', status: 'pass' },
];

const INITIAL_ACTIVITIES: FacultyActivity[] = [
  {
    id: 'act-1',
    title: 'Attendance Saved — CS501',
    description: 'Marked 9/10 present for B.Tech CSE Sem 5 - Sec A.',
    timestamp: 'Today, 09:58 AM',
    type: 'attendance',
  },
  {
    id: 'act-2',
    title: 'New Submission Received',
    description: 'Aarav Mehta submitted B+ Tree Indexing & Query Cost Analysis.',
    timestamp: 'Today, 08:20 AM',
    type: 'assignment',
  },
  {
    id: 'act-3',
    title: 'Study Material Uploaded',
    description: 'Published Unit 4: Transaction Management & Concurrency Control.',
    timestamp: '24 Nov, 10:15 AM',
    type: 'resource',
  },
  {
    id: 'act-4',
    title: 'Marks Updated — Mid-Sem II',
    description: 'Saved 8 internal assessment scores for CS501.',
    timestamp: '22 Nov, 04:40 PM',
    type: 'marks',
  },
];

export function calculateGrade(marks: number, maxMarks: number): string {
  if (maxMarks <= 0) return 'F';
  const pct = (marks / maxMarks) * 100;
  if (pct >= 90) return 'A+';
  if (pct >= 80) return 'A';
  if (pct >= 70) return 'B+';
  if (pct >= 60) return 'B';
  if (pct >= 50) return 'C';
  if (pct >= 40) return 'D';
  return 'F';
}

interface FacultyState {
  profile: Faculty;
  classes: FacultyClass[];
  schedule: FacultyScheduleSlot[];
  students: FacultyStudentRecord[];
  attendanceRecords: AttendanceRecord[];
  attendanceHistory: AttendanceSessionSummary[];
  assignments: Assignment[];
  submissions: Submission[];
  resources: Resource[];
  exams: Examination[];
  examResults: ExamResult[];
  activities: FacultyActivity[];

  saveAttendance: (
    classId: string,
    date: string,
    statuses: Record<string, 'present' | 'absent' | 'late'>
  ) => void;
  createAssignment: (
    payload: Omit<Assignment, 'id' | 'facultyId' | 'createdAt' | 'status'>
  ) => void;
  gradeSubmission: (submissionId: string, marks: number, feedback: string) => void;
  uploadResource: (
    payload: Omit<Resource, 'id' | 'uploadedBy' | 'uploadedAt'>
  ) => void;
  deleteResource: (resourceId: string) => void;
  saveMarks: (
    examId: string,
    entries: Array<{ studentId: string; marksObtained: number; absent?: boolean }>
  ) => void;
}

export const useFacultyStore = create<FacultyState>((set, get) => ({
  profile: INITIAL_FACULTY_PROFILE,
  classes: INITIAL_CLASSES,
  schedule: INITIAL_SCHEDULE,
  students: INITIAL_STUDENTS,
  attendanceRecords: [],
  attendanceHistory: INITIAL_ATTENDANCE_HISTORY,
  assignments: INITIAL_ASSIGNMENTS,
  submissions: INITIAL_SUBMISSIONS,
  resources: INITIAL_RESOURCES,
  exams: INITIAL_EXAMS,
  examResults: INITIAL_EXAM_RESULTS,
  activities: INITIAL_ACTIVITIES,

  saveAttendance: (classId, date, statuses) => {
    const cls = get().classes.find((c) => c.id === classId);
    if (!cls) return;

    const now = new Date().toISOString();
    const entries = Object.entries(statuses);
    const presentCount = entries.filter(([, s]) => s === 'present').length;
    const absentCount = entries.filter(([, s]) => s === 'absent').length;
    const lateCount = entries.filter(([, s]) => s === 'late').length;

    const newRecords: AttendanceRecord[] = entries.map(([studentId, status]) => ({
      id: `att-${date}-${classId}-${studentId}`,
      studentId,
      subjectId: cls.subjectId,
      date,
      status,
      markedBy: get().profile.id,
      markedAt: now,
    }));

    const summary: AttendanceSessionSummary = {
      id: `att-hist-${date}-${classId}`,
      date,
      classId,
      className: cls.name,
      subjectCode: cls.subjectCode,
      subjectName: cls.subjectName,
      presentCount,
      absentCount,
      lateCount,
      totalStudents: entries.length,
    };

    set((state) => {
      const filteredHistory = state.attendanceHistory.filter(
        (h) => !(h.classId === classId && h.date === date)
      );
      return {
        attendanceRecords: [
          ...state.attendanceRecords.filter(
            (r) => !(r.subjectId === cls.subjectId && r.date === date)
          ),
          ...newRecords,
        ],
        attendanceHistory: [summary, ...filteredHistory],
        activities: [
          {
            id: `act-${Date.now()}`,
            title: `Attendance Saved — ${cls.subjectCode}`,
            description: `Marked ${presentCount}/${entries.length} present (${lateCount} late) for ${cls.name}.`,
            timestamp: 'Just now',
            type: 'attendance',
          },
          ...state.activities,
        ],
      };
    });
  },

  createAssignment: (payload) => {
    const newAssignment: Assignment = {
      ...payload,
      id: `asg-${Date.now()}`,
      facultyId: get().profile.id,
      status: 'active',
      createdAt: new Date().toISOString(),
    };

    set((state) => ({
      assignments: [newAssignment, ...state.assignments],
      activities: [
        {
          id: `act-${Date.now()}`,
          title: 'Assignment Published',
          description: `Created "${payload.title}" (${payload.totalMarks} marks).`,
          timestamp: 'Just now',
          type: 'assignment',
        },
        ...state.activities,
      ],
    }));
  },

  gradeSubmission: (submissionId, marks, feedback) => {
    set((state) => {
      const target = state.submissions.find((s) => s.id === submissionId);
      const student = state.students.find((st) => st.id === target?.studentId);
      return {
        submissions: state.submissions.map((sub) =>
          sub.id === submissionId
            ? { ...sub, marks, feedback, status: 'graded' }
            : sub
        ),
        activities: [
          {
            id: `act-${Date.now()}`,
            title: 'Submission Graded',
            description: `Graded ${student?.fullName ?? 'student'} with ${marks} marks.`,
            timestamp: 'Just now',
            type: 'assignment',
          },
          ...state.activities,
        ],
      };
    });
  },

  uploadResource: (payload) => {
    const newResource: Resource = {
      ...payload,
      id: `res-${Date.now()}`,
      uploadedBy: get().profile.fullName,
      uploadedAt: new Date().toISOString(),
    };

    set((state) => ({
      resources: [newResource, ...state.resources],
      activities: [
        {
          id: `act-${Date.now()}`,
          title: 'Resource Uploaded',
          description: `Uploaded "${payload.title}".`,
          timestamp: 'Just now',
          type: 'resource',
        },
        ...state.activities,
      ],
    }));
  },

  deleteResource: (resourceId) => {
    set((state) => ({
      resources: state.resources.filter((r) => r.id !== resourceId),
    }));
  },

  saveMarks: (examId, entries) => {
    const exam = get().exams.find((e) => e.id === examId);
    if (!exam) return;

    const updatedResults: ExamResult[] = entries.map((entry) => {
      if (entry.absent) {
        return {
          id: `res-${examId}-${entry.studentId}`,
          examId,
          studentId: entry.studentId,
          marksObtained: 0,
          grade: 'AB',
          status: 'absent',
        };
      }
      const grade = calculateGrade(entry.marksObtained, exam.totalMarks);
      const passed = (entry.marksObtained / exam.totalMarks) * 100 >= 40;
      return {
        id: `res-${examId}-${entry.studentId}`,
        examId,
        studentId: entry.studentId,
        marksObtained: entry.marksObtained,
        grade,
        status: passed ? 'pass' : 'fail',
      };
    });

    set((state) => ({
      examResults: [
        ...state.examResults.filter((r) => r.examId !== examId),
        ...updatedResults,
      ],
      activities: [
        {
          id: `act-${Date.now()}`,
          title: `Marks Saved — ${exam.name}`,
          description: `Recorded marks for ${entries.length} students.`,
          timestamp: 'Just now',
          type: 'marks',
        },
        ...state.activities,
      ],
    }));
  },
}));
