import { Router, type Request, type Response, type NextFunction } from 'express';
import { desc, eq, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db, checkDatabaseConnection } from '../db';
import {
  faculty,
  departments,
  courses,
  subjects,
  students,
  attendance,
  assignments,
  submissions,
  resources,
  fees,
  payments,
  notices,
  examinations,
  results,
  auditLogs,
} from '../db/schema';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validation';
import authRouter from './auth';
import studentsRouter from './students';

const router = Router();

// ============================================================================
// Health Check
// ============================================================================

router.get('/health', async (_req: Request, res: Response) => {
  const dbHealthy = await checkDatabaseConnection();
  res.status(dbHealthy ? 200 : 503).json({
    success: dbHealthy,
    service: 'nexora-erp-api',
    status: dbHealthy ? 'healthy' : 'degraded',
    database: dbHealthy ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
  });
});

// ============================================================================
// Core Domain Routers
// ============================================================================

router.use('/auth', authRouter);
router.use('/students', studentsRouter);

// ============================================================================
// Faculty Router (/api/faculty)
// ============================================================================

const facultyRouter = Router();

facultyRouter.get(
  '/',
  authenticate,
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const rows = await db.select().from(faculty).orderBy(desc(faculty.createdAt));
      res.json({ success: true, data: rows });
    } catch (error) {
      next(error);
    }
  }
);

facultyRouter.get(
  '/:id',
  authenticate,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const row = await db.query.faculty.findFirst({
        where: eq(faculty.id, String(req.params.id)),
      });
      if (!row) {
        res.status(404).json({ success: false, message: 'Faculty member not found.' });
        return;
      }
      res.json({ success: true, data: row });
    } catch (error) {
      next(error);
    }
  }
);

router.use('/faculty', facultyRouter);

// ============================================================================
// Admin Router (/api/admin)
// ============================================================================

const adminRouter = Router();

adminRouter.get(
  '/stats',
  authenticate,
  authorize('admin', 'principal', 'hod'),
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const [
        [{ studentCount }],
        [{ facultyCount }],
        [{ departmentCount }],
        [{ courseCount }],
        recentActivities,
      ] = await Promise.all([
        db.select({ studentCount: sql<number>`cast(count(*) as integer)` }).from(students),
        db.select({ facultyCount: sql<number>`cast(count(*) as integer)` }).from(faculty),
        db.select({ departmentCount: sql<number>`cast(count(*) as integer)` }).from(departments),
        db.select({ courseCount: sql<number>`cast(count(*) as integer)` }).from(courses),
        db.select().from(auditLogs).orderBy(desc(auditLogs.timestamp)).limit(10),
      ]);

      res.json({
        success: true,
        data: {
          totalStudents: studentCount,
          totalFaculty: facultyCount,
          totalDepartments: departmentCount,
          totalCourses: courseCount,
          recentActivities,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

adminRouter.get(
  '/departments',
  authenticate,
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const rows = await db.select().from(departments);
      res.json({ success: true, data: rows });
    } catch (error) {
      next(error);
    }
  }
);

adminRouter.get(
  '/courses',
  authenticate,
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const rows = await db.select().from(courses);
      res.json({ success: true, data: rows });
    } catch (error) {
      next(error);
    }
  }
);

adminRouter.get(
  '/subjects',
  authenticate,
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const rows = await db.select().from(subjects);
      res.json({ success: true, data: rows });
    } catch (error) {
      next(error);
    }
  }
);

router.use('/admin', adminRouter);

// ============================================================================
// Attendance Router (/api/attendance)
// ============================================================================

const attendanceRouter = Router();

const markAttendanceSchema = z.object({
  studentId: z.string().uuid(),
  subjectId: z.string().uuid(),
  date: z.string().min(8),
  status: z.enum(['present', 'absent', 'late', 'excused']),
  remarks: z.string().optional(),
});

attendanceRouter.get(
  '/',
  authenticate,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const studentId = req.query.studentId as string | undefined;
      const rows = studentId
        ? await db.select().from(attendance).where(eq(attendance.studentId, studentId))
        : await db.select().from(attendance).orderBy(desc(attendance.markedAt)).limit(100);
      res.json({ success: true, data: rows });
    } catch (error) {
      next(error);
    }
  }
);

attendanceRouter.post(
  '/',
  authenticate,
  authorize('faculty', 'hod', 'admin', 'principal'),
  validate({ body: markAttendanceSchema }),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const payload = req.body as z.infer<typeof markAttendanceSchema>;
      const [record] = await db
        .insert(attendance)
        .values({
          ...payload,
          markedBy: req.user!.id,
        })
        .returning();

      res.status(201).json({ success: true, data: record });
    } catch (error) {
      next(error);
    }
  }
);

router.use('/attendance', attendanceRouter);

// ============================================================================
// Assignments Router (/api/assignments)
// ============================================================================

const assignmentsRouter = Router();

const createAssignmentSchema = z.object({
  title: z.string().min(2).max(200),
  description: z.string().min(2),
  subjectId: z.string().uuid(),
  facultyId: z.string().uuid(),
  dueDate: z.string().datetime(),
  totalMarks: z.number().int().min(1).max(1000),
  attachments: z.array(z.string()).optional(),
  status: z.enum(['active', 'closed', 'draft']).optional().default('active'),
});

const submitAssignmentSchema = z.object({
  studentId: z.string().uuid(),
  attachments: z.array(z.string()).default([]),
  notes: z.string().optional(),
});

assignmentsRouter.get(
  '/',
  authenticate,
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const rows = await db.select().from(assignments).orderBy(desc(assignments.createdAt));
      res.json({ success: true, data: rows });
    } catch (error) {
      next(error);
    }
  }
);

assignmentsRouter.post(
  '/',
  authenticate,
  authorize('faculty', 'hod', 'admin'),
  validate({ body: createAssignmentSchema }),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const payload = req.body as z.infer<typeof createAssignmentSchema>;
      const [created] = await db
        .insert(assignments)
        .values({
          ...payload,
          dueDate: new Date(payload.dueDate),
        })
        .returning();

      res.status(201).json({ success: true, data: created });
    } catch (error) {
      next(error);
    }
  }
);

assignmentsRouter.post(
  '/:id/submissions',
  authenticate,
  validate({ body: submitAssignmentSchema }),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const payload = req.body as z.infer<typeof submitAssignmentSchema>;
      const [created] = await db
        .insert(submissions)
        .values({
          assignmentId: String(req.params.id),
          studentId: payload.studentId,
          attachments: payload.attachments,
          notes: payload.notes,
          status: 'submitted',
        })
        .returning();

      res.status(201).json({ success: true, data: created });
    } catch (error) {
      next(error);
    }
  }
);

router.use('/assignments', assignmentsRouter);

// ============================================================================
// Resources Router (/api/resources)
// ============================================================================

const resourcesRouter = Router();

const createResourceSchema = z.object({
  title: z.string().min(2).max(200),
  description: z.string().optional(),
  subjectId: z.string().uuid(),
  semester: z.number().int().min(1).max(12),
  type: z.enum([
    'notes',
    'pdf',
    'assignment',
    'question_paper',
    'practical',
    'study_material',
    'video',
    'announcement',
  ]),
  fileUrl: z.string().optional(),
  fileType: z.string().optional(),
  fileSize: z.number().int().optional(),
});

resourcesRouter.get(
  '/',
  authenticate,
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const rows = await db.select().from(resources).orderBy(desc(resources.uploadedAt));
      res.json({ success: true, data: rows });
    } catch (error) {
      next(error);
    }
  }
);

resourcesRouter.post(
  '/',
  authenticate,
  authorize('faculty', 'hod', 'admin', 'librarian'),
  validate({ body: createResourceSchema }),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const payload = req.body as z.infer<typeof createResourceSchema>;
      const [created] = await db
        .insert(resources)
        .values({
          ...payload,
          uploadedBy: req.user!.id,
        })
        .returning();

      res.status(201).json({ success: true, data: created });
    } catch (error) {
      next(error);
    }
  }
);

router.use('/resources', resourcesRouter);

// ============================================================================
// Fees Router (/api/fees)
// ============================================================================

const feesRouter = Router();

const recordPaymentSchema = z.object({
  amount: z.number().positive(),
  method: z.enum(['online', 'cash', 'cheque', 'upi']),
  transactionId: z.string().optional(),
  receipt: z.string().optional(),
});

feesRouter.get(
  '/',
  authenticate,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const studentId = req.query.studentId as string | undefined;
      const rows = studentId
        ? await db.query.fees.findMany({
            where: eq(fees.studentId, studentId),
            with: { payments: true },
          })
        : await db.query.fees.findMany({
            with: { payments: true },
            limit: 100,
          });
      res.json({ success: true, data: rows });
    } catch (error) {
      next(error);
    }
  }
);

feesRouter.post(
  '/:id/payments',
  authenticate,
  authorize('admin', 'accountant', 'student', 'parent'),
  validate({ body: recordPaymentSchema }),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const feeId = String(req.params.id);
      const payload = req.body as z.infer<typeof recordPaymentSchema>;

      const feeRecord = await db.query.fees.findFirst({ where: eq(fees.id, feeId) });
      if (!feeRecord) {
        res.status(404).json({ success: false, message: 'Fee record not found.' });
        return;
      }

      const [payment] = await db
        .insert(payments)
        .values({
          feeId,
          amount: payload.amount.toFixed(2),
          method: payload.method,
          transactionId: payload.transactionId,
          receipt: payload.receipt,
          recordedBy: req.user!.id,
        })
        .returning();

      const newPaid = Number(feeRecord.paidAmount) + payload.amount;
      const total = Number(feeRecord.totalAmount);
      const nextStatus = newPaid >= total ? 'paid' : newPaid > 0 ? 'partial' : 'pending';

      await db
        .update(fees)
        .set({
          paidAmount: newPaid.toFixed(2),
          status: nextStatus,
          updatedAt: new Date(),
        })
        .where(eq(fees.id, feeId));

      res.status(201).json({ success: true, data: payment });
    } catch (error) {
      next(error);
    }
  }
);

router.use('/fees', feesRouter);

// ============================================================================
// Notices Router (/api/notices)
// ============================================================================

const noticesRouter = Router();

const createNoticeSchema = z.object({
  title: z.string().min(3).max(220),
  content: z.string().min(5),
  category: z.enum(['general', 'examination', 'department', 'placement', 'event', 'urgent']),
  departmentId: z.string().uuid().optional(),
  expiresAt: z.string().datetime().optional(),
  attachments: z.array(z.string()).optional(),
  isImportant: z.boolean().optional().default(false),
});

noticesRouter.get(
  '/',
  authenticate,
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const rows = await db.select().from(notices).orderBy(desc(notices.publishedAt));
      res.json({ success: true, data: rows });
    } catch (error) {
      next(error);
    }
  }
);

noticesRouter.post(
  '/',
  authenticate,
  authorize('admin', 'principal', 'hod', 'faculty', 'placement_officer'),
  validate({ body: createNoticeSchema }),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const payload = req.body as z.infer<typeof createNoticeSchema>;
      const [created] = await db
        .insert(notices)
        .values({
          ...payload,
          expiresAt: payload.expiresAt ? new Date(payload.expiresAt) : null,
          publishedBy: req.user!.id,
        })
        .returning();

      res.status(201).json({ success: true, data: created });
    } catch (error) {
      next(error);
    }
  }
);

router.use('/notices', noticesRouter);

// ============================================================================
// Examinations Router (/api/examinations)
// ============================================================================

const examinationsRouter = Router();

examinationsRouter.get(
  '/',
  authenticate,
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const rows = await db.select().from(examinations).orderBy(desc(examinations.date));
      res.json({ success: true, data: rows });
    } catch (error) {
      next(error);
    }
  }
);

examinationsRouter.get(
  '/:id/results',
  authenticate,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const rows = await db
        .select()
        .from(results)
        .where(eq(results.examId, String(req.params.id)));
      res.json({ success: true, data: rows });
    } catch (error) {
      next(error);
    }
  }
);

router.use('/examinations', examinationsRouter);

export default router;
