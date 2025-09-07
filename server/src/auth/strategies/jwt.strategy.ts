import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UserService } from '../../users/services/user.service';
import { JwtPayload, JwtUser } from '../interfaces/jwt.interfaces';
import { Request } from 'express';

const fromAuthHeaderAsBearerTokenOrCookie = (req: Request) => {
  const authHeader = req.headers.authorization;
  let token: string | null = null;
  
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7); // Remove 'Bearer ' prefix
  }

  if (!token && req.cookies && req.cookies['auth_token']) {
    token = req.cookies['auth_token'];
  }

  return token;
};

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
      configService: ConfigService,
    private readonly userService: UserService,
  ) {
    super({
      jwtFromRequest: fromAuthHeaderAsBearerTokenOrCookie,
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET'),
    });
  }

  async validate(payload: JwtPayload): Promise<JwtUser | null> {
    const user = await this.userService.findById(payload.sub);
    
    if (!user) {
      return null;
    }

    const userId = user._id ? user._id.toString() : null;
    
    if (!userId) {
      return null;
    }

    return {
      id: userId,
      _id: userId,
      email: user.email,
      name: user.name,
      role: user.role,
    };
  }
} 
