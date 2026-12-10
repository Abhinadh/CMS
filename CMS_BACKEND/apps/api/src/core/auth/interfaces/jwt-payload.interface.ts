export interface JwtPayload {
  tokenType: 'access';
  email: string;
  sub: string; // userId
  roles: string[];
  tokenVersion: number;
}
