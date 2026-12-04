export interface FacebookAuthRecord {
  userId: string;
  longLivedUserToken: string;
  expiresAt: Date | null;
}

export interface FacebookAuthRepository {
  upsert(userId: string, longLivedUserToken: string, expiresAt: Date | null): Promise<void>;
  findByUserId(userId: string): Promise<FacebookAuthRecord | null>;
}

export const FACEBOOK_AUTH_REPOSITORY = Symbol('FacebookAuthRepository');
