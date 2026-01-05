// export interface JwtPayload {
//   sub: string;
//   email?: string;
//   type: 'access' | 'refresh';
//   iat?: number;
//   exp?: number;
// }

export interface TokenPayload {
  sub: string;
  email: string;
  firstName: string;
  lastName: string;
  type: 'access' | 'refresh';
}
