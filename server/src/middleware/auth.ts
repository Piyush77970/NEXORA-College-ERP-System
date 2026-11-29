import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import admin from 'firebase-admin';
import { eq } from 'drizzle-orm';
import { db } from '../db';
import { users } from '../db/schema';

export type UserRole =
  | 'student'
  | 'faculty'
  | 'admin'
  | 'hod'
  | 'principal'
  | 'accountant'
  | 'librarian'
  | 'placement_officer'
  | 'parent'
  | 'guest';

export interface AuthenticatedUser {
  id: string;
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  isOnboarded: boolean;
  termsAccepted: boolean;
  authProvider: 'jwt' | 'firebase';
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

interface JwtPayload {
  sub: string;
  uid: string;
  email: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

// Initialize Firebase Admin lazily if credentials are provided
let firebaseInitialized = false;

function ensureFirebaseAdmin(): boolean {
  if (firebaseInitialized) return true;
  if (admin.apps.length > 0) {
    firebaseInitialized = true;
    return true;
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (projectId && clientEmail && privateKey) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId,
        clientEmail,
        privateKey,
      }),
    });
    firebaseInitialized = true;
    return true;
  }

  return false;
}

function getJwtSecret(): string {
  return process.env.JWT_SECRET ?? 'nexora-dev-jwt-secret-change-in-production';
}

export function signAccessToken(payload: {
  id: string;
  uid: string;
  email: string;
  role: UserRole;
}): string {
  const expiresIn = (process.env.JWT_EXPIRES_IN ?? '7d') as jwt.SignOptions['expiresIn'];
  return jwt.sign(
    {
      sub: payload.id,
      uid: payload.uid,
      email: payload.email,
      role: payload.role,
    },
    getJwtSecret(),
    { expiresIn }
  );
}

/**
 * Verifies either a local JWT Bearer token or a Firebase ID token.
 * Attaches the resolved user record to `req.user`.
 */
export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        message: 'Authentication required. Missing Bearer token.',
      });
      return;
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      res.status(401).json({
        success: false,
        message: 'Authentication required. Empty token.',
      });
      return;
    }

    // 1. Try local JWT verification first
    try {
      const decoded = jwt.verify(token, getJwtSecret()) as JwtPayload;
      const dbUser = await db.query.users.findFirst({
        where: eq(users.id, decoded.sub),
      });

      if (!dbUser || !dbUser.isActive) {
        res.status(401).json({
          success: false,
          message: 'Account not found or inactive.',
        });
        return;
      }

      req.user = {
        id: dbUser.id,
        uid: dbUser.uid,
        email: dbUser.email,
        displayName: dbUser.displayName,
        role: dbUser.role as UserRole,
        isOnboarded: dbUser.isOnboarded,
        termsAccepted: dbUser.termsAccepted,
        authProvider: 'jwt',
      };
      next();
      return;
    } catch {
      // Fall through to Firebase token verification if configured
    }

    // 2. Try Firebase ID token verification
    if (ensureFirebaseAdmin()) {
      try {
        const decodedFirebase = await admin.auth().verifyIdToken(token);
        const dbUser = await db.query.users.findFirst({
          where: eq(users.uid, decodedFirebase.uid),
        });

        if (!dbUser) {
          res.status(401).json({
            success: false,
            message: 'Firebase user is not registered in NEXORA ERP.',
          });
          return;
        }

        if (!dbUser.isActive) {
          res.status(403).json({
            success: false,
            message: 'User account is deactivated.',
          });
          return;
        }

        req.user = {
          id: dbUser.id,
          uid: dbUser.uid,
          email: dbUser.email,
          displayName: dbUser.displayName,
          role: dbUser.role as UserRole,
          isOnboarded: dbUser.isOnboarded,
          termsAccepted: dbUser.termsAccepted,
          authProvider: 'firebase',
        };
        next();
        return;
      } catch {
        // Invalid Firebase token
      }
    }

    res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token.',
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Role-based authorization middleware.
 * Admin and Principal roles can be explicitly included or granted per route.
 */
export function authorize(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
      return;
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${allowedRoles.join(' or ')}.`,
      });
      return;
    }

    next();
  };
}
