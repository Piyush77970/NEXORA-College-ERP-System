import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  numeric,
  boolean,
  timestamp,
  jsonb,
  date,
  uniqueIndex,
  index,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// ============================================================================
// 1. RBAC: Roles, Permissions & Users
// ============================================================================

export const roles = pgTable(
  'roles',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    name: varchar('name', { length: 50 }).notNull(),
    slug: varchar('slug', { length: 50 }).notNull(),
    description: text('description'),
    isSystem: boolean('is_system').default(false).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex('roles_slug_idx').on(table.slug)]
);

export const permissions = pgTable(
  'permissions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    roleId: uuid('role_id')
      .notNull()
      .references(() => roles.id, { onDelete: 'cascade' }),
    resource: varchar('resource', { length: 80 }).notNull(),
    action: varchar('action', { length: 40 }).notNull(), // create, read, update, delete, manage
    description: text('description'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('permissions_role_resource_action_idx').on(
      table.roleId,
      table.resource,
      table.action
    ),
  ]
);

export const users = pgTable(
  'users',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    uid: varchar('uid', { length: 128 }).notNull(), // Firebase UID or internal UID
    email: varchar('email', { length: 255 }).notNull(),
    passwordHash: text('password_hash'),
    displayName: varchar('display_name', { length: 150 }).notNull(),
    photoURL: text('photo_url'),
    role: varchar('role', { length: 40 }).default('student').notNull(),
    roleId: uuid('role_id').references(() => roles.id, { onDelete: 'set null' }),
    isActive: boolean('is_active').default(true).notNull(),
    isOnboarded: boolean('is_onboarded').default(false).notNull(),
    termsAccepted: boolean('terms_accepted').default(false).notNull(),
    termsVersion: varchar('terms_version', { length: 20 }),
    lastLoginAt: timestamp('last_login_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('users_email_idx').on(table.email),
    uniqueIndex('users_uid_idx').on(table.uid),
    index('users_role_idx').on(table.role),
  ]
);

// ============================================================================
// 2. Academic Structure: Departments, Courses, Semesters, Subjects
// ============================================================================

export const departments = pgTable(
  'departments',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    name: varchar('name', { length: 150 }).notNull(),
    code: varchar('code', { length: 20 }).notNull(),
    hodId: uuid('hod_id'), // References faculty.id (kept loose to avoid circular FK)
    description: text('description'),
    establishedYear: integer('established_year'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex('departments_code_idx').on(table.code)]
);

export const courses = pgTable(
  'courses',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    name: varchar('name', { length: 180 }).notNull(),
    code: varchar('code', { length: 30 }).notNull(),
    departmentId: uuid('department_id')
      .notNull()
      .references(() => departments.id, { onDelete: 'restrict' }),
    duration: integer('duration').notNull(), // in years
    totalSemesters: integer('total_semesters').notNull(),
    totalCredits: integer('total_credits').notNull(),
    degreeType: varchar('degree_type', { length: 40 }).default('undergraduate').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('courses_code_idx').on(table.code),
    index('courses_department_idx').on(table.departmentId),
  ]
);

export const semesters = pgTable(
  'semesters',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    courseId: uuid('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'cascade' }),
    number: integer('number').notNull(),
    name: varchar('name', { length: 80 }).notNull(), // e.g., "Semester 1"
    academicYear: varchar('academic_year', { length: 20 }).notNull(), // e.g., "2025-2026"
    startDate: date('start_date'),
    endDate: date('end_date'),
    isActive: boolean('is_active').default(true).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('semesters_course_number_year_idx').on(
      table.courseId,
      table.number,
      table.academicYear
    ),
  ]
);

export const faculty = pgTable(
  'faculty',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    employeeId: varchar('employee_id', { length: 40 }).notNull(),
    fullName: varchar('full_name', { length: 150 }).notNull(),
    email: varchar('email', { length: 255 }).notNull(),
    phone: varchar('phone', { length: 30 }).notNull(),
    departmentId: uuid('department_id')
      .notNull()
      .references(() => departments.id, { onDelete: 'restrict' }),
    designation: varchar('designation', { length: 100 }).notNull(),
    qualification: varchar('qualification', { length: 150 }).notNull(),
    specialization: varchar('specialization', { length: 150 }),
    joiningDate: date('joining_date').notNull(),
    subjects: jsonb('subjects').$type<string[]>().default([]).notNull(),
    profilePhoto: text('profile_photo'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('faculty_employee_id_idx').on(table.employeeId),
    uniqueIndex('faculty_user_id_idx').on(table.userId),
    index('faculty_department_idx').on(table.departmentId),
  ]
);

export const subjects = pgTable(
  'subjects',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    name: varchar('name', { length: 180 }).notNull(),
    code: varchar('code', { length: 30 }).notNull(),
    courseId: uuid('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'cascade' }),
    semesterId: uuid('semester_id').references(() => semesters.id, { onDelete: 'set null' }),
    semester: integer('semester').notNull(),
    credits: integer('credits').notNull(),
    type: varchar('type', { length: 30 }).default('theory').notNull(), // theory | practical | elective
    facultyId: uuid('faculty_id').references(() => faculty.id, { onDelete: 'set null' }),
    syllabusUrl: text('syllabus_url'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('subjects_code_idx').on(table.code),
    index('subjects_course_semester_idx').on(table.courseId, table.semester),
  ]
);

// ============================================================================
// 3. Students & Enrollments
// ============================================================================

export const students = pgTable(
  'students',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    enrollmentNo: varchar('enrollment_no', { length: 50 }).notNull(),
    studentId: varchar('student_id', { length: 50 }).notNull(),
    fullName: varchar('full_name', { length: 150 }).notNull(),
    email: varchar('email', { length: 255 }).notNull(),
    phone: varchar('phone', { length: 30 }).notNull(),
    dateOfBirth: date('date_of_birth').notNull(),
    gender: varchar('gender', { length: 30 }),
    profilePhoto: text('profile_photo'),
    permanentAddress: text('permanent_address').notNull(),
    currentAddress: text('current_address').notNull(),
    departmentId: uuid('department_id')
      .notNull()
      .references(() => departments.id, { onDelete: 'restrict' }),
    courseId: uuid('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'restrict' }),
    branchId: varchar('branch_id', { length: 80 }),
    academicYear: varchar('academic_year', { length: 20 }).notNull(),
    semester: integer('semester').default(1).notNull(),
    admissionYear: integer('admission_year').notNull(),
    expectedGradYear: integer('expected_grad_year').notNull(),
    collegeName: varchar('college_name', { length: 200 }).default('NEXORA Institute of Technology').notNull(),
    guardianName: varchar('guardian_name', { length: 150 }).notNull(),
    guardianRelation: varchar('guardian_relation', { length: 60 }).notNull(),
    guardianPhone: varchar('guardian_phone', { length: 30 }).notNull(),
    guardianEmail: varchar('guardian_email', { length: 255 }),
    emergencyContact: varchar('emergency_contact', { length: 30 }).notNull(),
    scholarshipDetails: text('scholarship_details'),
    interests: jsonb('interests').$type<string[]>().default([]),
    skills: jsonb('skills').$type<string[]>().default([]),
    transportDetails: text('transport_details'),
    hostelDetails: text('hostel_details'),
    cgpa: numeric('cgpa', { precision: 4, scale: 2 }).default('0.00'),
    totalCredits: integer('total_credits').default(0),
    status: varchar('status', { length: 30 }).default('active').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('students_enrollment_no_idx').on(table.enrollmentNo),
    uniqueIndex('students_student_id_idx').on(table.studentId),
    uniqueIndex('students_user_id_idx').on(table.userId),
    index('students_department_course_idx').on(table.departmentId, table.courseId),
  ]
);

export const enrollments = pgTable(
  'enrollments',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    studentId: uuid('student_id')
      .notNull()
      .references(() => students.id, { onDelete: 'cascade' }),
    subjectId: uuid('subject_id')
      .notNull()
      .references(() => subjects.id, { onDelete: 'cascade' }),
    semesterId: uuid('semester_id').references(() => semesters.id, { onDelete: 'set null' }),
    academicYear: varchar('academic_year', { length: 20 }).notNull(),
    semester: integer('semester').notNull(),
    status: varchar('status', { length: 30 }).default('enrolled').notNull(), // enrolled | completed | dropped
    enrolledAt: timestamp('enrolled_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('enrollments_student_subject_year_idx').on(
      table.studentId,
      table.subjectId,
      table.academicYear
    ),
  ]
);

// ============================================================================
// 4. Academics: Attendance, Assignments, Submissions, Resources, Timetables
// ============================================================================

export const attendance = pgTable(
  'attendance',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    studentId: uuid('student_id')
      .notNull()
      .references(() => students.id, { onDelete: 'cascade' }),
    subjectId: uuid('subject_id')
      .notNull()
      .references(() => subjects.id, { onDelete: 'cascade' }),
    date: date('date').notNull(),
    status: varchar('status', { length: 20 }).notNull(), // present | absent | late | excused
    remarks: text('remarks'),
    markedBy: uuid('marked_by')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    markedAt: timestamp('marked_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('attendance_student_subject_date_idx').on(
      table.studentId,
      table.subjectId,
      table.date
    ),
    index('attendance_date_idx').on(table.date),
  ]
);

export const assignments = pgTable(
  'assignments',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    title: varchar('title', { length: 200 }).notNull(),
    description: text('description').notNull(),
    subjectId: uuid('subject_id')
      .notNull()
      .references(() => subjects.id, { onDelete: 'cascade' }),
    facultyId: uuid('faculty_id')
      .notNull()
      .references(() => faculty.id, { onDelete: 'cascade' }),
    dueDate: timestamp('due_date', { withTimezone: true }).notNull(),
    totalMarks: integer('total_marks').notNull(),
    attachments: jsonb('attachments').$type<string[]>().default([]),
    status: varchar('status', { length: 20 }).default('active').notNull(), // active | closed | draft
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('assignments_subject_idx').on(table.subjectId)]
);

export const submissions = pgTable(
  'submissions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    assignmentId: uuid('assignment_id')
      .notNull()
      .references(() => assignments.id, { onDelete: 'cascade' }),
    studentId: uuid('student_id')
      .notNull()
      .references(() => students.id, { onDelete: 'cascade' }),
    submittedAt: timestamp('submitted_at', { withTimezone: true }).defaultNow().notNull(),
    attachments: jsonb('attachments').$type<string[]>().default([]).notNull(),
    notes: text('notes'),
    marks: integer('marks'),
    feedback: text('feedback'),
    gradedBy: uuid('graded_by').references(() => faculty.id, { onDelete: 'set null' }),
    gradedAt: timestamp('graded_at', { withTimezone: true }),
    status: varchar('status', { length: 20 }).default('submitted').notNull(), // submitted | graded | late | pending
  },
  (table) => [
    uniqueIndex('submissions_assignment_student_idx').on(table.assignmentId, table.studentId),
  ]
);

export const resources = pgTable(
  'resources',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    title: varchar('title', { length: 200 }).notNull(),
    description: text('description'),
    subjectId: uuid('subject_id')
      .notNull()
      .references(() => subjects.id, { onDelete: 'cascade' }),
    semester: integer('semester').notNull(),
    type: varchar('type', { length: 40 }).notNull(), // notes | pdf | assignment | question_paper | practical | study_material | video | announcement
    fileUrl: text('file_url'),
    fileType: varchar('file_type', { length: 80 }),
    fileSize: integer('file_size'),
    uploadedBy: uuid('uploaded_by')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    uploadedAt: timestamp('uploaded_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('resources_subject_semester_idx').on(table.subjectId, table.semester)]
);

export const timetables = pgTable(
  'timetables',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    courseId: uuid('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'cascade' }),
    semester: integer('semester').notNull(),
    dayOfWeek: integer('day_of_week').notNull(), // 0 = Sunday .. 6 = Saturday
    startTime: varchar('start_time', { length: 10 }).notNull(), // HH:mm
    endTime: varchar('end_time', { length: 10 }).notNull(),
    subjectId: uuid('subject_id')
      .notNull()
      .references(() => subjects.id, { onDelete: 'cascade' }),
    facultyId: uuid('faculty_id')
      .notNull()
      .references(() => faculty.id, { onDelete: 'cascade' }),
    room: varchar('room', { length: 50 }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('timetables_course_sem_day_idx').on(table.courseId, table.semester, table.dayOfWeek)]
);

// ============================================================================
// 5. Examinations & Results
// ============================================================================

export const examinations = pgTable(
  'examinations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    name: varchar('name', { length: 180 }).notNull(),
    type: varchar('type', { length: 30 }).notNull(), // internal | semester | practical | viva
    subjectId: uuid('subject_id')
      .notNull()
      .references(() => subjects.id, { onDelete: 'cascade' }),
    date: date('date').notNull(),
    startTime: varchar('start_time', { length: 10 }).notNull(),
    endTime: varchar('end_time', { length: 10 }).notNull(),
    totalMarks: integer('total_marks').notNull(),
    passingMarks: integer('passing_marks').default(40).notNull(),
    venue: varchar('venue', { length: 120 }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('examinations_subject_date_idx').on(table.subjectId, table.date)]
);

export const results = pgTable(
  'results',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    examId: uuid('exam_id')
      .notNull()
      .references(() => examinations.id, { onDelete: 'cascade' }),
    studentId: uuid('student_id')
      .notNull()
      .references(() => students.id, { onDelete: 'cascade' }),
    marksObtained: numeric('marks_obtained', { precision: 6, scale: 2 }).notNull(),
    grade: varchar('grade', { length: 10 }),
    status: varchar('status', { length: 20 }).notNull(), // pass | fail | absent | withheld
    remarks: text('remarks'),
    publishedAt: timestamp('published_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex('results_exam_student_idx').on(table.examId, table.studentId)]
);

// ============================================================================
// 6. Finance: Fees & Payments
// ============================================================================

export const fees = pgTable(
  'fees',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    studentId: uuid('student_id')
      .notNull()
      .references(() => students.id, { onDelete: 'cascade' }),
    academicYear: varchar('academic_year', { length: 20 }).notNull(),
    semester: integer('semester').notNull(),
    description: varchar('description', { length: 200 }).default('Tuition & Academic Fee').notNull(),
    totalAmount: numeric('total_amount', { precision: 12, scale: 2 }).notNull(),
    paidAmount: numeric('paid_amount', { precision: 12, scale: 2 }).default('0.00').notNull(),
    dueDate: date('due_date').notNull(),
    status: varchar('status', { length: 20 }).default('pending').notNull(), // paid | partial | pending | overdue
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('fees_student_status_idx').on(table.studentId, table.status)]
);

export const payments = pgTable(
  'payments',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    feeId: uuid('fee_id')
      .notNull()
      .references(() => fees.id, { onDelete: 'cascade' }),
    amount: numeric('amount', { precision: 12, scale: 2 }).notNull(),
    method: varchar('method', { length: 30 }).notNull(), // online | cash | cheque | upi
    transactionId: varchar('transaction_id', { length: 120 }),
    paidAt: timestamp('paid_at', { withTimezone: true }).defaultNow().notNull(),
    receipt: text('receipt'),
    recordedBy: uuid('recorded_by').references(() => users.id, { onDelete: 'set null' }),
  },
  (table) => [index('payments_fee_idx').on(table.feeId)]
);

// ============================================================================
// 7. Communication: Notices & Notifications
// ============================================================================

export const notices = pgTable(
  'notices',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    title: varchar('title', { length: 220 }).notNull(),
    content: text('content').notNull(),
    category: varchar('category', { length: 40 }).notNull(), // general | examination | department | placement | event | urgent
    departmentId: uuid('department_id').references(() => departments.id, { onDelete: 'set null' }),
    publishedBy: uuid('published_by')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    publishedAt: timestamp('published_at', { withTimezone: true }).defaultNow().notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }),
    attachments: jsonb('attachments').$type<string[]>().default([]),
    isImportant: boolean('is_important').default(false).notNull(),
  },
  (table) => [index('notices_category_published_idx').on(table.category, table.publishedAt)]
);

export const notifications = pgTable(
  'notifications',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    title: varchar('title', { length: 200 }).notNull(),
    message: text('message').notNull(),
    type: varchar('type', { length: 30 }).notNull(), // assignment | attendance | exam | fee | notice | resource | general
    read: boolean('read').default(false).notNull(),
    link: text('link'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('notifications_user_read_idx').on(table.userId, table.read)]
);

// ============================================================================
// 8. Library Management
// ============================================================================

export const libraryBooks = pgTable(
  'library_books',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    isbn: varchar('isbn', { length: 30 }).notNull(),
    title: varchar('title', { length: 250 }).notNull(),
    author: varchar('author', { length: 200 }).notNull(),
    publisher: varchar('publisher', { length: 150 }),
    category: varchar('category', { length: 80 }).notNull(),
    departmentId: uuid('department_id').references(() => departments.id, { onDelete: 'set null' }),
    totalCopies: integer('total_copies').default(1).notNull(),
    availableCopies: integer('available_copies').default(1).notNull(),
    shelfLocation: varchar('shelf_location', { length: 50 }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex('library_books_isbn_idx').on(table.isbn)]
);

export const libraryIssues = pgTable(
  'library_issues',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    bookId: uuid('book_id')
      .notNull()
      .references(() => libraryBooks.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    issuedBy: uuid('issued_by').references(() => users.id, { onDelete: 'set null' }),
    issueDate: date('issue_date').notNull(),
    dueDate: date('due_date').notNull(),
    returnDate: date('return_date'),
    fineAmount: numeric('fine_amount', { precision: 8, scale: 2 }).default('0.00').notNull(),
    status: varchar('status', { length: 20 }).default('issued').notNull(), // issued | returned | overdue | lost
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('library_issues_user_status_idx').on(table.userId, table.status)]
);

// ============================================================================
// 9. Onboarding, Terms Acceptance & Audit Logs
// ============================================================================

export const onboardingRecords = pgTable(
  'onboarding_records',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    currentStep: integer('current_step').default(1).notNull(),
    completedSteps: jsonb('completed_steps').$type<number[]>().default([]).notNull(),
    formData: jsonb('form_data').$type<Record<string, unknown>>().default({}).notNull(),
    isCompleted: boolean('is_completed').default(false).notNull(),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex('onboarding_records_user_idx').on(table.userId)]
);

export const termsAcceptance = pgTable(
  'terms_acceptance',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    version: varchar('version', { length: 20 }).notNull(),
    acceptedAt: timestamp('accepted_at', { withTimezone: true }).defaultNow().notNull(),
    ipAddress: varchar('ip_address', { length: 64 }),
    userAgent: text('user_agent'),
  },
  (table) => [index('terms_acceptance_user_version_idx').on(table.userId, table.version)]
);

export const auditLogs = pgTable(
  'audit_logs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
    action: varchar('action', { length: 80 }).notNull(),
    entity: varchar('entity', { length: 80 }).notNull(),
    entityId: varchar('entity_id', { length: 120 }).notNull(),
    details: text('details'),
    ipAddress: varchar('ip_address', { length: 64 }),
    timestamp: timestamp('timestamp', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('audit_logs_entity_idx').on(table.entity, table.entityId),
    index('audit_logs_user_idx').on(table.userId),
  ]
);

// ============================================================================
// Relations
// ============================================================================

export const rolesRelations = relations(roles, ({ many }) => ({
  permissions: many(permissions),
  users: many(users),
}));

export const permissionsRelations = relations(permissions, ({ one }) => ({
  role: one(roles, { fields: [permissions.roleId], references: [roles.id] }),
}));

export const usersRelations = relations(users, ({ one, many }) => ({
  roleRef: one(roles, { fields: [users.roleId], references: [roles.id] }),
  studentProfile: one(students, { fields: [users.id], references: [students.userId] }),
  facultyProfile: one(faculty, { fields: [users.id], references: [faculty.userId] }),
  notifications: many(notifications),
  onboardingRecord: one(onboardingRecords, {
    fields: [users.id],
    references: [onboardingRecords.userId],
  }),
  termsAcceptances: many(termsAcceptance),
}));

export const departmentsRelations = relations(departments, ({ many }) => ({
  courses: many(courses),
  facultyMembers: many(faculty),
  students: many(students),
}));

export const coursesRelations = relations(courses, ({ one, many }) => ({
  department: one(departments, { fields: [courses.departmentId], references: [departments.id] }),
  semesters: many(semesters),
  subjects: many(subjects),
  students: many(students),
}));

export const studentsRelations = relations(students, ({ one, many }) => ({
  user: one(users, { fields: [students.userId], references: [users.id] }),
  department: one(departments, { fields: [students.departmentId], references: [departments.id] }),
  course: one(courses, { fields: [students.courseId], references: [courses.id] }),
  enrollments: many(enrollments),
  attendanceRecords: many(attendance),
  submissions: many(submissions),
  results: many(results),
  fees: many(fees),
}));

export const facultyRelations = relations(faculty, ({ one, many }) => ({
  user: one(users, { fields: [faculty.userId], references: [users.id] }),
  department: one(departments, { fields: [faculty.departmentId], references: [departments.id] }),
  subjectsTaught: many(subjects),
  assignments: many(assignments),
}));

export const feesRelations = relations(fees, ({ one, many }) => ({
  student: one(students, { fields: [fees.studentId], references: [students.id] }),
  payments: many(payments),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  fee: one(fees, { fields: [payments.feeId], references: [fees.id] }),
}));

// Export inferred types
export type UserRow = typeof users.$inferSelect;
export type NewUserRow = typeof users.$inferInsert;
export type StudentRow = typeof students.$inferSelect;
export type NewStudentRow = typeof students.$inferInsert;
export type FacultyRow = typeof faculty.$inferSelect;
export type NewFacultyRow = typeof faculty.$inferInsert;
