import { UserRole } from '../types';

export interface DecodedJWT {
  sub: string;
  role: UserRole;
  name: string;
  nipOrNis: string;
  iat: number;
  exp: number;
  iss: string;
  permissions: string[];
}

export const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  ADMIN_TU: [
    'kegiatan_pagi:read',
    'kegiatan_pagi:create',
    'kegiatan_pagi:update',
    'kegiatan_pagi:delete',
    'pembagian_kelas:read',
    'pembagian_kelas:create',
    'pembagian_kelas:update',
    'pembagian_kelas:delete',
    'event_sekolah:read',
    'event_sekolah:create',
    'event_sekolah:update',
    'event_sekolah:delete',
    'export:excel',
    'system:configure',
  ],
  STAF_KURIKULUM: [
    'kegiatan_pagi:read',
    'kegiatan_pagi:update',
    'pembagian_kelas:read',
    'pembagian_kelas:create',
    'pembagian_kelas:update',
    'event_sekolah:read',
    'event_sekolah:create',
    'event_sekolah:update',
    'export:excel',
  ],
  GURU: [
    'kegiatan_pagi:read',
    'pembagian_kelas:read',
    'pembagian_kelas:update_notes',
    'event_sekolah:read',
    'export:excel',
  ],
  SISWA: [
    'kegiatan_pagi:read',
    'pembagian_kelas:read',
    'event_sekolah:read',
    'export:excel',
  ],
};

/**
 * Generate a mock signed JWT token structure for demonstration
 */
export const generateDemoJWT = (
  userId: string,
  name: string,
  nipOrNis: string,
  role: UserRole
): { token: string; payload: DecodedJWT } => {
  const header = {
    alg: 'HS256',
    typ: 'JWT',
  };

  const now = Math.floor(Date.now() / 1000);
  const payload: DecodedJWT = {
    sub: userId,
    name,
    nipOrNis,
    role,
    iat: now,
    exp: now + 3600 * 8, // 8 hours validity
    iss: 'auth.sekolah-terpadu.sch.id',
    permissions: ROLE_PERMISSIONS[role] || [],
  };

  const base64UrlEncode = (obj: unknown) => {
    return btoa(unescape(encodeURIComponent(JSON.stringify(obj))))
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');
  };

  const headerB64 = base64UrlEncode(header);
  const payloadB64 = base64UrlEncode(payload);
  const signature = 'HMACSHA256_VERIFIED_SIGNATURE_KEY_5432';

  const token = `${headerB64}.${payloadB64}.${signature}`;
  return { token, payload };
};

export const canUser = (role: UserRole, permission: string): boolean => {
  const perms = ROLE_PERMISSIONS[role] || [];
  return perms.includes(permission);
};
