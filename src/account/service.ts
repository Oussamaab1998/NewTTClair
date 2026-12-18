/**
 * Every call the app makes to the account server (D95). The app only talks
 * to this interface: a fake server (fakeService.ts) for tests and the
 * simulator now, Firebase (Authentication, Firestore, Cloud Functions) when
 * the owner's project is ready. Each call may fail with `offline`.
 */
import type { StudentClass } from '../app/screens/chapters/chapters';
import type { Opening } from './openings';
import type {
  Access,
  AuthResult,
  CodeCheck,
  Identifier,
  RedeemResult,
  Session,
} from './types';

export interface AccountService {
  /** The server's open exercises for a class (null: none set, the app uses its default). */
  openExercises(cls: StudentClass): Promise<string[] | null>;
  /**
   * The owner's openings for his class (a track id, null without a class)
   * and his kind, on now or soon (null: offline, the kept list stays).
   * Optional: a server without openings never opens anything more.
   */
  openings?(track: string | null): Promise<Opening[] | null>;
  /** Is this code good (exists, unused, not expired)? It is not used yet. */
  checkCode(code: string, deviceId: string): Promise<CodeCheck>;
  /** A new account, signed in on this phone (the active one). */
  createAccount(input: {
    identifier: Identifier;
    password: string;
    parentsAgree: boolean;
    cls: StudentClass | null;
    deviceId: string;
  }): Promise<AuthResult>;
  /** Ties a good code to the signed-in account, once; its access comes back. */
  redeemCode(code: string, deviceId: string): Promise<RedeemResult>;
  /**
   * Signs in on this phone. When the account is active on another phone
   * and `takeOver` is false: `other_device`; with `takeOver`, this phone
   * becomes the active one and the other is signed out.
   */
  signIn(input: {
    identifier: Identifier;
    password: string;
    deviceId: string;
    takeOver: boolean;
  }): Promise<AuthResult & { cls?: StudentClass | null }>;
  signOut(): Promise<void>;
  /** Deletes the signed-in account (a used code stays used). */
  deleteAccount(): Promise<{ ok: boolean }>;
  /**
   * On launch and when the app comes back: the account's access, and
   * whether this phone is still the active one (null: signed out or offline).
   */
  refresh(
    deviceId: string,
  ): Promise<{ access: Access; active: boolean } | null>;
  /** E-mail accounts: the server sends a reset e-mail (phone accounts: the team resets it). */
  resetPassword(email: string): Promise<{ ok: boolean }>;
  /** The class kept with the account. */
  saveClass(cls: StudentClass): Promise<void>;
  /** The signed-in account, as the server knows it (null: signed out). */
  current(): Session | null;
}
