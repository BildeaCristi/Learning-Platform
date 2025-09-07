import {Request} from 'express';
import {User} from '../../users/schemas/user.schema';

export interface JwtUser {
    id: string;
    email: string;
    name: string;
    role: string;
    _id: string;
}

export interface RequestWithUser extends Request {
    user: JwtUser;
} 
