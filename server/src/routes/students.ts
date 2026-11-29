import { Router, type Request, type Response, type NextFunction } from 'express';
import { and, desc, eq, ilike, or, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db';
import { students, departments, courses, enrollments, auditLogs } from '../db/schema';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validation';

const router = Router();

const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().optional(),
  departmentId: z.string().uuid().optional(),
  courseId: z.string().uuid().optional(),
  semester: z.coerce.number().int().min(1).max(12).optional(),
});

const idParamSchema = z.object({
  id: z.string().uuid('Invalid student ID'),
});

const createStudentSchema = z.object({
  userId: z.string().uuid(),
  enrollmentNo: z.string().min(3).max(50),
  studentId: z.string().min(3).max(50),
  fullName: z.string().min(2).max(150),
  email: z.string().email(),
  phone: z.string().min(7).max(30),
  dateOfBirth: z.string().min(4),
  gender: z.string().max(30).optional(),
  profilePhoto: z.string().url().optional(),
  permanentAddress: z.string().min(5),
  currentAddress: z.string().min(5),
  departmentId: z.string().uuid(),
  courseId: z.string().uuid(),
  branchId: z.string().max(80).optional(),
  academicYear: z.string().min(4).max(20),
  semester: z.number().int().min(1).max(12).default(1),
  admissionYear: z.number().int().min(1990).max(2100),
  expectedGradYear: z.number().int().min(1990).max(2100),
  collegeName: z.string().max(200).optional(),
  guardianName: z.string().min(2).max(150),
  guardianRelation: z.string().min(2).max(60),
  guardianPhone: z.string().min(7).max(30),
  guardianEmail: z.string().email().optional(),
  emergencyContact: z.string().min(7).max(30),
  scholarshipDetails: z.string().optional(),
  interests: z.array(z.string()).optional(),
  skills: z.array(z.string()).optional(),
  transportDetails: z.string().optional(),
  hostelDetails: z.string().optional(),
});

const updateStudentSchema = createStudentSchema.partial();

// GET /api/students/me - Current logged-in student's profile
router.get(
  '/me',
  authenticate,
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const student = await db.query.students.findFirst({
        where: eq(students.userId, req.user!.id),
        with: {
          department: true,
          course: true,
          enrollments: true,
        },
      });

      if (!student) {
        res.status(404).json({
          success: false,
          message: 'Student profile not found for this account.',
        });
        return;
      }

      res.json({ success: true, data: student });
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/students - Paginated list of students
router.get(
  '/',
  authenticate,
  authorize('admin', 'principal', 'hod', 'faculty', 'accountant', 'librarian', 'placement_officer'),
  validate({ query: listQuerySchema }),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { page, limit, q, departmentId, courseId, semester } =
        req.query as unknown as z.infer<typeof listQuerySchema>;

      const conditions = [];
      if (departmentId) conditions.push(eq(students.departmentId, departmentId));
      if (courseId) conditions.push(eq(students.courseId, courseId));
      if (semester) conditions.push(eq(students.semester, semester));
      if (q) {
        const pattern = `%${q}%`;
        conditions.push(
          or(
            ilike(students.fullName, pattern),
            ilike(students.enrollmentNo, pattern),
            ilike(students.studentId, pattern),
            ilike(students.email, pattern)
          )
        );
      }

      const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
      const offset = (page - 1) * limit;

      const [rows, [{ count }]] = await Promise.all([
        db
          .select()
          .from(students)
          .where(whereClause)
          .orderBy(desc(students.createdAt))
          .limit(limit)
          .offset(offset),
        db
          .select({ count: sql<number>`cast(count(*) as integer)` })
          .from(students)
          .where(whereClause),
      ]);

      res.json({
        success: true,
        data: rows,
        pagination: {
          page,
          limit,
          total: count,
          totalPages: Math.ceil(count / limit),
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/students/:id - Get single student
router.get(
  '/:id',
  authenticate,
  validate({ params: idParamSchema }),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = String(req.params.id);
      const student = await db.query.students.findFirst({
        where: eq(students.id, id),
        with: {
          department: true,
          course: true,
          enrollments: true,
        },
      });

      if (!student) {
        res.status(404).json({ success: false, message: 'Student not found.' });
        return;
      }

      // Students can only view their own profile
      if (req.user!.role === 'student' && student.userId !== req.user!.id) {
        res.status(403).json({ success: false, message: 'Access denied.' });
        return;
      }

      res.json({ success: true, data: student });
    } catch (error) {
      next(error);
    }
  }
);

// POST /api/students - Create student profile
router.post(
  '/',
  authenticate,
  authorize('admin', 'principal', 'hod'),
  validate({ body: createStudentSchema }),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const payload = req.body as z.infer<typeof createStudentSchema>;

      const [dept, course] = await Promise.all([
        db.query.departments.findFirst({ where: eq(departments.id, payload.departmentId) }),
        db.query.courses.findFirst({ where: eq(courses.id, payload.courseId) }),
      ]);

      if (!dept || !course) {
        res.status(400).json({
          success: false,
          message: 'Invalid departmentId or courseId.',
        });
        return;
      }

      const [created] = await db.insert(students).values(payload).returning();

      await db.insert(auditLogs).values({
        userId: req.user!.id,
        action: 'STUDENT_CREATED',
        entity: 'students',
        entityId: created.id,
        details: `Created student ${created.enrollmentNo}`,
        ipAddress: req.ip ?? null,
      });

      res.status(201).json({
        success: true,
        message: 'Student created successfully.',
        data: created,
      });
    } catch (error) {
      next(error);
    }
  }
);

// PATCH /api/students/:id - Update student profile
router.patch(
  '/:id',
  authenticate,
  validate({ params: idParamSchema, body: updateStudentSchema }),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = String(req.params.id);
      const existing = await db.query.students.findFirst({
        where: eq(students.id, id),
      });

      if (!existing) {
        res.status(404).json({ success: false, message: 'Student not found.' });
        return;
      }

      const isStaff = ['admin', 'principal', 'hod'].includes(req.user!.role);
      const isSelf = existing.userId === req.user!.id;

      if (!isStaff && !isSelf) {
        res.status(403).json({ success: false, message: 'Access denied.' });
        return;
      }

      const updates = req.body as z.infer<typeof updateStudentSchema>;

      // Restrict self-edits to personal/non-academic fields
      const allowedUpdates = isStaff
        ? updates
        : {
            phone: updates.phone,
            currentAddress: updates.currentAddress,
            profilePhoto: updates.profilePhoto,
            interests: updates.interests,
            skills: updates.skills,
            emergencyContact: updates.emergencyContact,
          };

      const [updated] = await db
        .update(students)
        .set({ ...allowedUpdates, updatedAt: new Date() })
        .where(eq(students.id, id))
        .returning();

      res.json({
        success: true,
        message: 'Student updated successfully.',
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }
);

// DELETE /api/students/:id - Delete student profile
router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  validate({ params: idParamSchema }),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = String(req.params.id);
      const [deleted] = await db
        .delete(students)
        .where(eq(students.id, id))
        .returning();

      if (!deleted) {
        res.status(404).json({ success: false, message: 'Student not found.' });
        return;
      }

      await db.insert(auditLogs).values({
        userId: req.user!.id,
        action: 'STUDENT_DELETED',
        entity: 'students',
        entityId: deleted.id,
        details: `Deleted student ${deleted.enrollmentNo}`,
        ipAddress: req.ip ?? null,
      });

      res.json({
        success: true,
        message: 'Student deleted successfully.',
      });
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/students/:id/enrollments
router.get(
  '/:id/enrollments',
  authenticate,
  validate({ params: idParamSchema }),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = String(req.params.id);
      const rows = await db
        .select()
        .from(enrollments)
        .where(eq(enrollments.studentId, id));

      res.json({ success: true, data: rows });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
