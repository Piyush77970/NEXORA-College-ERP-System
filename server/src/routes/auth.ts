import { Router, type Request, type Response, type NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { eq, or, desc } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db';
import {
  users,
  roles,
  students,
  faculty,
  onboardingRecords,
  termsAcceptance,
  auditLogs,
} from '../db/schema';
import { authenticate, authorize, signAccessToken, type UserRole } from '../middleware/auth';
import { validate } from '../middleware/validation';

const router = Router();

const registerSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  displayName: z.string().min(2, 'Display name is required').max(150),
  termsAccepted: z.boolean().optional().default(false),
  termsVersion: z.string().max(20).optional(),
});

const adminCreateAccountSchema = z.object({
  loginId: z.string().trim().min(3, 'Login ID is required').max(128),
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  displayName: z.string().trim().min(2, 'Display name is required').max(150),
  role: z.enum([
    'student',
    'faculty',
    'admin',
    'hod',
    'principal',
    'accountant',
    'librarian',
    'placement_officer',
    'parent',
    'guest',
  ]),
  isOnboarded: z.boolean().optional().default(true),
});

const adminResetPasswordSchema = z.object({
  password: z.string().min(6, 'New password must be at least 6 characters'),
});

const adminToggleStatusSchema = z.object({
  isActive: z.boolean(),
});

const loginSchema = z.object({
  email: z.string().trim().min(1, 'Email or Login ID is required'),
  password: z.string().min(1, 'Password is required'),
});

const firebaseSyncSchema = z.object({
  uid: z.string().min(1, 'Firebase UID is required'),
  email: z.string().email('Valid email is required'),
  displayName: z.string().min(1).max(150).optional(),
  photoURL: z.string().url().optional().or(z.literal('')),
});

const acceptTermsSchema = z.object({
  version: z.string().min(1).max(20).default('1.0.0'),
});

const onboardingSchema = z.object({
  currentStep: z.number().int().min(1).max(10),
  completedSteps: z.array(z.number().int()).default([]),
  formData: z.record(z.unknown()).default({}),
  isCompleted: z.boolean().default(false),
});

function sanitizeUser(user: typeof users.$inferSelect) {
  return {
    id: user.id,
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
    role: user.role as UserRole,
    isOnboarded: user.isOnboarded,
    termsAccepted: user.termsAccepted,
    termsVersion: user.termsVersion,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

// POST /api/auth/register (Public registration always assigns lowest-privilege 'student' role)
router.post(
  '/register',
  validate({ body: registerSchema }),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { email, password, displayName, termsAccepted, termsVersion } = req.body as z.infer<
        typeof registerSchema
      >;
      const role: UserRole = 'student';

      const existing = await db.query.users.findFirst({
        where: eq(users.email, email.toLowerCase()),
      });

      if (existing) {
        res.status(409).json({
          success: false,
          message: 'An account with this email already exists.',
        });
        return;
      }

      const roleRecord = await db.query.roles.findFirst({
        where: eq(roles.slug, role),
      });

      const passwordHash = await bcrypt.hash(password, 10);
      const uid = `nexora-${uuidv4()}`;

      const [createdUser] = await db
        .insert(users)
        .values({
          uid,
          email: email.toLowerCase(),
          passwordHash,
          displayName,
          role,
          roleId: roleRecord?.id ?? null,
          isActive: true,
          isOnboarded: false,
          termsAccepted,
          termsVersion: termsAccepted ? (termsVersion ?? '1.0.0') : null,
        })
        .returning();

      await db.insert(onboardingRecords).values({
        userId: createdUser.id,
        currentStep: 1,
        completedSteps: [],
        formData: {},
        isCompleted: false,
      });

      if (termsAccepted) {
        await db.insert(termsAcceptance).values({
          userId: createdUser.id,
          version: termsVersion ?? '1.0.0',
          ipAddress: req.ip ?? null,
          userAgent: req.get('user-agent') ?? null,
        });
      }

      await db.insert(auditLogs).values({
        userId: createdUser.id,
        action: 'USER_REGISTERED',
        entity: 'users',
        entityId: createdUser.id,
        details: `Registered with role ${role}`,
        ipAddress: req.ip ?? null,
      });

      const token = signAccessToken({
        id: createdUser.id,
        uid: createdUser.uid,
        email: createdUser.email,
        role: createdUser.role as UserRole,
      });

      res.status(201).json({
        success: true,
        message: 'Account registered successfully.',
        data: {
          user: sanitizeUser(createdUser),
          token,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

// POST /api/auth/login
router.post(
  '/login',
  validate({ body: loginSchema }),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { email, password } = req.body as z.infer<typeof loginSchema>;

      const identifier = email.trim();
      const user = await db.query.users.findFirst({
        where: or(
          eq(users.email, identifier.toLowerCase()),
          eq(users.uid, identifier.toUpperCase()),
          eq(users.uid, identifier),
        ),
      });

      if (!user || !user.passwordHash) {
        res.status(401).json({
          success: false,
          message: 'Invalid email or password.',
        });
        return;
      }

      if (!user.isActive) {
        res.status(403).json({
          success: false,
          message: 'Your account has been deactivated. Contact administration.',
        });
        return;
      }

      const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
      if (!isPasswordValid) {
        res.status(401).json({
          success: false,
          message: 'Invalid email or password.',
        });
        return;
      }

      const [updatedUser] = await db
        .update(users)
        .set({ lastLoginAt: new Date(), updatedAt: new Date() })
        .where(eq(users.id, user.id))
        .returning();

      await db.insert(auditLogs).values({
        userId: user.id,
        action: 'USER_LOGIN',
        entity: 'users',
        entityId: user.id,
        ipAddress: req.ip ?? null,
      });

      const token = signAccessToken({
        id: updatedUser.id,
        uid: updatedUser.uid,
        email: updatedUser.email,
        role: updatedUser.role as UserRole,
      });

      res.json({
        success: true,
        message: 'Login successful.',
        data: {
          user: sanitizeUser(updatedUser),
          token,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

// POST /api/auth/firebase
router.post(
  '/firebase',
  validate({ body: firebaseSyncSchema }),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { uid, email, displayName, photoURL } = req.body as z.infer<typeof firebaseSyncSchema>;

      let user = await db.query.users.findFirst({
        where: eq(users.uid, uid),
      });

      if (!user) {
        user = await db.query.users.findFirst({
          where: eq(users.email, email.toLowerCase()),
        });
      }

      if (!user) {
        const studentRole = await db.query.roles.findFirst({
          where: eq(roles.slug, 'student'),
        });

        [user] = await db
          .insert(users)
          .values({
            uid,
            email: email.toLowerCase(),
            displayName: displayName || email.split('@')[0],
            photoURL: photoURL || null,
            role: 'student',
            roleId: studentRole?.id ?? null,
            isActive: true,
            isOnboarded: false,
            termsAccepted: false,
            lastLoginAt: new Date(),
          })
          .returning();

        await db.insert(onboardingRecords).values({
          userId: user.id,
          currentStep: 1,
          completedSteps: [],
          formData: {},
          isCompleted: false,
        });
      } else {
        [user] = await db
          .update(users)
          .set({
            uid,
            photoURL: photoURL || user.photoURL,
            lastLoginAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(users.id, user.id))
          .returning();
      }

      const token = signAccessToken({
        id: user.id,
        uid: user.uid,
        email: user.email,
        role: user.role as UserRole,
      });

      res.json({
        success: true,
        data: {
          user: sanitizeUser(user),
          token,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/auth/me
router.get(
  '/me',
  authenticate,
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = await db.query.users.findFirst({
        where: eq(users.id, req.user!.id),
      });

      if (!user) {
        res.status(404).json({ success: false, message: 'User not found.' });
        return;
      }

      const [studentProfile, facultyProfile, onboarding] = await Promise.all([
        db.query.students.findFirst({ where: eq(students.userId, user.id) }),
        db.query.faculty.findFirst({ where: eq(faculty.userId, user.id) }),
        db.query.onboardingRecords.findFirst({ where: eq(onboardingRecords.userId, user.id) }),
      ]);

      res.json({
        success: true,
        data: {
          user: sanitizeUser(user),
          studentProfile: studentProfile ?? null,
          facultyProfile: facultyProfile ?? null,
          onboarding: onboarding ?? null,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

// POST /api/auth/accept-terms
router.post(
  '/accept-terms',
  authenticate,
  validate({ body: acceptTermsSchema }),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { version } = req.body as z.infer<typeof acceptTermsSchema>;
      const userId = req.user!.id;

      await db.insert(termsAcceptance).values({
        userId,
        version,
        ipAddress: req.ip ?? null,
        userAgent: req.get('user-agent') ?? null,
      });

      const [updatedUser] = await db
        .update(users)
        .set({
          termsAccepted: true,
          termsVersion: version,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId))
        .returning();

      res.json({
        success: true,
        message: 'Terms accepted.',
        data: { user: sanitizeUser(updatedUser) },
      });
    } catch (error) {
      next(error);
    }
  }
);

// POST /api/auth/onboarding
router.post(
  '/onboarding',
  authenticate,
  validate({ body: onboardingSchema }),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { currentStep, completedSteps, formData, isCompleted } = req.body as z.infer<
        typeof onboardingSchema
      >;
      const userId = req.user!.id;

      const existing = await db.query.onboardingRecords.findFirst({
        where: eq(onboardingRecords.userId, userId),
      });

      let record;
      if (existing) {
        [record] = await db
          .update(onboardingRecords)
          .set({
            currentStep,
            completedSteps,
            formData,
            isCompleted,
            completedAt: isCompleted ? new Date() : existing.completedAt,
            updatedAt: new Date(),
          })
          .where(eq(onboardingRecords.userId, userId))
          .returning();
      } else {
        [record] = await db
          .insert(onboardingRecords)
          .values({
            userId,
            currentStep,
            completedSteps,
            formData,
            isCompleted,
            completedAt: isCompleted ? new Date() : null,
          })
          .returning();
      }

      if (isCompleted) {
        await db
          .update(users)
          .set({ isOnboarded: true, updatedAt: new Date() })
          .where(eq(users.id, userId));
      }

      res.json({
        success: true,
        message: isCompleted ? 'Onboarding completed.' : 'Onboarding progress saved.',
        data: { onboarding: record },
      });
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/auth/admin/accounts — List all provisioned user accounts (Admin only)
router.get(
  '/admin/accounts',
  authenticate,
  authorize('admin', 'principal'),
  async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const list = await db
        .select()
        .from(users)
        .orderBy(desc(users.createdAt));

      res.json({
        success: true,
        data: {
          accounts: list.map((u) => ({
            ...sanitizeUser(u),
            isActive: u.isActive,
          })),
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

// POST /api/auth/admin/accounts — Provision Login ID & Password for Student, Staff/Faculty, Parent, or Admin
router.post(
  '/admin/accounts',
  authenticate,
  authorize('admin', 'principal'),
  validate({ body: adminCreateAccountSchema }),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { loginId, email, password, displayName, role, isOnboarded } = req.body as z.infer<
        typeof adminCreateAccountSchema
      >;

      const normalizedLoginId = loginId.trim().toUpperCase();
      const normalizedEmail = email.trim().toLowerCase();

      const existing = await db.query.users.findFirst({
        where: or(eq(users.email, normalizedEmail), eq(users.uid, normalizedLoginId)),
      });

      if (existing) {
        res.status(409).json({
          success: false,
          message: 'An account with this Login ID or email already exists.',
        });
        return;
      }

      const roleRecord = await db.query.roles.findFirst({
        where: eq(roles.slug, role),
      });

      const passwordHash = await bcrypt.hash(password, 10);

      const [createdUser] = await db
        .insert(users)
        .values({
          uid: normalizedLoginId,
          email: normalizedEmail,
          passwordHash,
          displayName: displayName.trim(),
          role,
          roleId: roleRecord?.id ?? null,
          isActive: true,
          isOnboarded: isOnboarded ?? role !== 'student',
          termsAccepted: true,
          termsVersion: '1.0.0',
        })
        .returning();

      await db.insert(auditLogs).values({
        userId: req.user!.id,
        action: 'ADMIN_CREATED_ACCOUNT',
        entity: 'users',
        entityId: createdUser.id,
        details: `Created ${role} login (${normalizedLoginId})`,
        ipAddress: req.ip ?? null,
      });

      res.status(201).json({
        success: true,
        message: `${role} account created successfully.`,
        data: { user: sanitizeUser(createdUser) },
      });
    } catch (error) {
      next(error);
    }
  }
);

// PATCH /api/auth/admin/accounts/:id/reset-password — Reset user password (Admin only)
router.patch(
  '/admin/accounts/:id/reset-password',
  authenticate,
  authorize('admin', 'principal'),
  validate({ body: adminResetPasswordSchema }),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = String(req.params.id);
      const { password } = req.body as z.infer<typeof adminResetPasswordSchema>;
      const passwordHash = await bcrypt.hash(password, 10);

      const [updated] = await db
        .update(users)
        .set({ passwordHash, updatedAt: new Date() })
        .where(eq(users.id, id))
        .returning();

      if (!updated) {
        res.status(404).json({ success: false, message: 'User account not found.' });
        return;
      }

      await db.insert(auditLogs).values({
        userId: req.user!.id,
        action: 'ADMIN_RESET_PASSWORD',
        entity: 'users',
        entityId: updated.id,
        details: `Reset password for ${updated.uid}`,
        ipAddress: req.ip ?? null,
      });

      res.json({
        success: true,
        message: 'Password updated successfully.',
        data: { user: sanitizeUser(updated) },
      });
    } catch (error) {
      next(error);
    }
  }
);

// PATCH /api/auth/admin/accounts/:id/status — Enable/Disable account (Admin only)
router.patch(
  '/admin/accounts/:id/status',
  authenticate,
  authorize('admin', 'principal'),
  validate({ body: adminToggleStatusSchema }),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = String(req.params.id);
      const { isActive } = req.body as z.infer<typeof adminToggleStatusSchema>;

      const [updated] = await db
        .update(users)
        .set({ isActive, updatedAt: new Date() })
        .where(eq(users.id, id))
        .returning();

      if (!updated) {
        res.status(404).json({ success: false, message: 'User account not found.' });
        return;
      }

      res.json({
        success: true,
        message: isActive ? 'Account enabled.' : 'Account disabled.',
        data: { user: sanitizeUser(updated), isActive: updated.isActive },
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
