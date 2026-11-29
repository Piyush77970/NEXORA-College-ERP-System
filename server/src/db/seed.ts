import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { db, pool } from './index';
import {
  roles,
  permissions,
  users,
  departments,
  courses,
  semesters,
  subjects,
  faculty,
  students,
  enrollments,
  notices,
  fees,
  libraryBooks,
  termsAcceptance,
  onboardingRecords,
} from './schema';

const ROLE_DEFINITIONS = [
  { name: 'Student', slug: 'student', description: 'Enrolled student with academic portal access', isSystem: true },
  { name: 'Faculty', slug: 'faculty', description: 'Teaching staff with course, attendance, and grading access', isSystem: true },
  { name: 'Administrator', slug: 'admin', description: 'Full system administrator', isSystem: true },
  { name: 'Head of Department', slug: 'hod', description: 'Department head with faculty and curriculum oversight', isSystem: true },
  { name: 'Principal', slug: 'principal', description: 'Institution executive oversight', isSystem: true },
  { name: 'Accountant', slug: 'accountant', description: 'Fee, payment, and financial records manager', isSystem: true },
  { name: 'Librarian', slug: 'librarian', description: 'Library catalog and issue/return manager', isSystem: true },
  { name: 'Placement Officer', slug: 'placement_officer', description: 'Campus placement and recruiter coordinator', isSystem: true },
  { name: 'Parent', slug: 'parent', description: 'Guardian with read-only student progress access', isSystem: true },
  { name: 'Guest', slug: 'guest', description: 'Limited preview access', isSystem: true },
] as const;

async function seed(): Promise<void> {
  console.log('Starting NEXORA ERP database seed...');

  // 1. Seed Roles
  const roleMap = new Map<string, string>();
  for (const roleDef of ROLE_DEFINITIONS) {
    const existing = await db.query.roles.findFirst({
      where: eq(roles.slug, roleDef.slug),
    });

    if (existing) {
      roleMap.set(roleDef.slug, existing.id);
    } else {
      const [inserted] = await db
        .insert(roles)
        .values({
          name: roleDef.name,
          slug: roleDef.slug,
          description: roleDef.description,
          isSystem: roleDef.isSystem,
        })
        .returning();
      roleMap.set(roleDef.slug, inserted.id);
    }
  }
  console.log(`Seeded ${roleMap.size} roles.`);

  // 2. Seed Permissions for core roles
  const adminRoleId = roleMap.get('admin')!;
  const facultyRoleId = roleMap.get('faculty')!;
  const studentRoleId = roleMap.get('student')!;

  const permissionSeeds = [
    { roleId: adminRoleId, resource: '*', action: 'manage', description: 'Full administrative access' },
    { roleId: facultyRoleId, resource: 'attendance', action: 'manage', description: 'Mark and edit attendance' },
    { roleId: facultyRoleId, resource: 'assignments', action: 'manage', description: 'Create and grade assignments' },
    { roleId: facultyRoleId, resource: 'resources', action: 'manage', description: 'Upload and manage study resources' },
    { roleId: facultyRoleId, resource: 'students', action: 'read', description: 'View student profiles' },
    { roleId: studentRoleId, resource: 'students', action: 'read', description: 'View own student profile' },
    { roleId: studentRoleId, resource: 'assignments', action: 'read', description: 'View assignments' },
    { roleId: studentRoleId, resource: 'submissions', action: 'create', description: 'Submit assignments' },
  ];

  for (const perm of permissionSeeds) {
    await db
      .insert(permissions)
      .values(perm)
      .onConflictDoNothing();
  }

  // 3. Seed Departments
  const deptData = [
    {
      name: 'Computer Science & Engineering',
      code: 'CSE',
      description: 'Department of Computer Science, AI, and Software Engineering',
      establishedYear: 2012,
    },
    {
      name: 'Electronics & Communication Engineering',
      code: 'ECE',
      description: 'Department of Embedded Systems, VLSI, and Telecommunications',
      establishedYear: 2012,
    },
    {
      name: 'Mechanical Engineering',
      code: 'ME',
      description: 'Department of Robotics, Thermal, and Manufacturing Engineering',
      establishedYear: 2014,
    },
  ];

  const deptMap = new Map<string, string>();
  for (const d of deptData) {
    const existing = await db.query.departments.findFirst({
      where: eq(departments.code, d.code),
    });
    if (existing) {
      deptMap.set(d.code, existing.id);
    } else {
      const [inserted] = await db.insert(departments).values(d).returning();
      deptMap.set(d.code, inserted.id);
    }
  }
  const cseDeptId = deptMap.get('CSE')!;

  // 4. Seed Courses
  let cseCourse = await db.query.courses.findFirst({
    where: eq(courses.code, 'BTECH-CSE'),
  });
  if (!cseCourse) {
    [cseCourse] = await db
      .insert(courses)
      .values({
        name: 'Bachelor of Technology in Computer Science',
        code: 'BTECH-CSE',
        departmentId: cseDeptId,
        duration: 4,
        totalSemesters: 8,
        totalCredits: 160,
        degreeType: 'undergraduate',
      })
      .returning();
  }

  // 5. Seed Semester
  let sem4 = await db.query.semesters.findFirst({
    where: eq(semesters.name, 'Semester 4'),
  });
  if (!sem4) {
    [sem4] = await db
      .insert(semesters)
      .values({
        courseId: cseCourse.id,
        number: 4,
        name: 'Semester 4',
        academicYear: '2025-2026',
        startDate: '2026-01-15',
        endDate: '2026-05-30',
        isActive: true,
      })
      .returning();
  }

  // 6. Seed Users (Admin, Faculty, Student)
  const defaultPasswordHash = await bcrypt.hash('Nexora@2026', 10);

  const ensureUser = async (payload: {
    uid: string;
    email: string;
    displayName: string;
    role: string;
    roleId: string;
  }) => {
    const existing = await db.query.users.findFirst({
      where: eq(users.email, payload.email),
    });
    if (existing) return existing;

    const [created] = await db
      .insert(users)
      .values({
        uid: payload.uid,
        email: payload.email,
        passwordHash: defaultPasswordHash,
        displayName: payload.displayName,
        role: payload.role,
        roleId: payload.roleId,
        isActive: true,
        isOnboarded: true,
        termsAccepted: true,
        termsVersion: '1.0.0',
      })
      .returning();

    await db.insert(termsAcceptance).values({
      userId: created.id,
      version: '1.0.0',
      ipAddress: '127.0.0.1',
    });

    await db.insert(onboardingRecords).values({
      userId: created.id,
      currentStep: 4,
      completedSteps: [1, 2, 3, 4],
      isCompleted: true,
      completedAt: new Date(),
    });

    return created;
  };

  const adminUser = await ensureUser({
    uid: 'seed-admin-001',
    email: 'admin@nexora.edu',
    displayName: 'Dr. Vikram Mehta',
    role: 'admin',
    roleId: adminRoleId,
  });

  const facultyUser = await ensureUser({
    uid: 'seed-faculty-001',
    email: 'ananya.sharma@nexora.edu',
    displayName: 'Prof. Ananya Sharma',
    role: 'faculty',
    roleId: facultyRoleId,
  });

  const studentUser = await ensureUser({
    uid: 'seed-student-001',
    email: 'aarav.patel@nexora.edu',
    displayName: 'Aarav Patel',
    role: 'student',
    roleId: studentRoleId,
  });

  // 7. Seed Faculty Profile
  let facultyProfile = await db.query.faculty.findFirst({
    where: eq(faculty.userId, facultyUser.id),
  });
  if (!facultyProfile) {
    [facultyProfile] = await db
      .insert(faculty)
      .values({
        userId: facultyUser.id,
        employeeId: 'FAC-CSE-001',
        fullName: 'Prof. Ananya Sharma',
        email: facultyUser.email,
        phone: '+91-9876543210',
        departmentId: cseDeptId,
        designation: 'Associate Professor',
        qualification: 'Ph.D. in Computer Science',
        specialization: 'Distributed Systems & Machine Learning',
        joiningDate: '2019-07-01',
        subjects: ['CS401', 'CS402'],
      })
      .returning();
  }

  // 8. Seed Subjects
  const subjectSeeds = [
    {
      name: 'Design & Analysis of Algorithms',
      code: 'CS401',
      courseId: cseCourse.id,
      semesterId: sem4.id,
      semester: 4,
      credits: 4,
      type: 'theory',
      facultyId: facultyProfile.id,
    },
    {
      name: 'Database Management Systems',
      code: 'CS402',
      courseId: cseCourse.id,
      semesterId: sem4.id,
      semester: 4,
      credits: 4,
      type: 'theory',
      facultyId: facultyProfile.id,
    },
  ];

  const subjectIds: string[] = [];
  for (const subj of subjectSeeds) {
    const existing = await db.query.subjects.findFirst({
      where: eq(subjects.code, subj.code),
    });
    if (existing) {
      subjectIds.push(existing.id);
    } else {
      const [inserted] = await db.insert(subjects).values(subj).returning();
      subjectIds.push(inserted.id);
    }
  }

  // 9. Seed Student Profile
  let studentProfile = await db.query.students.findFirst({
    where: eq(students.userId, studentUser.id),
  });
  if (!studentProfile) {
    [studentProfile] = await db
      .insert(students)
      .values({
        userId: studentUser.id,
        enrollmentNo: 'NEX2024CSE001',
        studentId: 'STU-2024-001',
        fullName: 'Aarav Patel',
        email: studentUser.email,
        phone: '+91-9123456780',
        dateOfBirth: '2005-04-12',
        gender: 'Male',
        permanentAddress: '42 Green Park, Ahmedabad, Gujarat 380015',
        currentAddress: 'Hostel Block B, Room 204, NEXORA Campus',
        departmentId: cseDeptId,
        courseId: cseCourse.id,
        branchId: 'CSE-CORE',
        academicYear: '2025-2026',
        semester: 4,
        admissionYear: 2024,
        expectedGradYear: 2028,
        collegeName: 'NEXORA Institute of Technology',
        guardianName: 'Rajesh Patel',
        guardianRelation: 'Father',
        guardianPhone: '+91-9825012345',
        guardianEmail: 'rajesh.patel@example.com',
        emergencyContact: '+91-9825012345',
        interests: ['AI/ML', 'Full-Stack Development'],
        skills: ['TypeScript', 'React', 'Python', 'PostgreSQL'],
        cgpa: '8.92',
        totalCredits: 76,
      })
      .returning();
  }

  // 10. Seed Enrollments
  for (const subjectId of subjectIds) {
    await db
      .insert(enrollments)
      .values({
        studentId: studentProfile.id,
        subjectId,
        semesterId: sem4.id,
        academicYear: '2025-2026',
        semester: 4,
        status: 'enrolled',
      })
      .onConflictDoNothing();
  }

  // 11. Seed Fee Record
  const existingFee = await db.query.fees.findFirst({
    where: eq(fees.studentId, studentProfile.id),
  });
  if (!existingFee) {
    await db.insert(fees).values({
      studentId: studentProfile.id,
      academicYear: '2025-2026',
      semester: 4,
      description: 'Semester 4 Tuition & Lab Fee',
      totalAmount: '65000.00',
      paidAmount: '40000.00',
      dueDate: '2026-03-31',
      status: 'partial',
    });
  }

  // 12. Seed Notice
  const existingNotice = await db.query.notices.findFirst({
    where: eq(notices.title, 'Welcome to Spring Semester 2026'),
  });
  if (!existingNotice) {
    await db.insert(notices).values({
      title: 'Welcome to Spring Semester 2026',
      content:
        'Classes for Semester 4 commence on January 15, 2026. Please verify your timetable and subject enrollments in the NEXORA portal.',
      category: 'general',
      departmentId: cseDeptId,
      publishedBy: adminUser.id,
      isImportant: true,
    });
  }

  // 13. Seed Library Book
  await db
    .insert(libraryBooks)
    .values({
      isbn: '978-0262046305',
      title: 'Introduction to Algorithms (4th Edition)',
      author: 'Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest, Clifford Stein',
      publisher: 'MIT Press',
      category: 'Computer Science',
      departmentId: cseDeptId,
      totalCopies: 10,
      availableCopies: 8,
      shelfLocation: 'CS-A-102',
    })
    .onConflictDoNothing();

  console.log('NEXORA ERP database seed completed successfully.');
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
