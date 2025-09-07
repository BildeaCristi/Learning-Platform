import { UserRole } from '../../common/utils/constants';

export interface JwtPayload {
  sub: string;
  email: string;
  iat?: number;
  exp?: number;
}

export interface JwtUser {
  id: string;
  _id: string;
  email: string;
  name: string;
  role: UserRole;
} 
