import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { LettersService } from './letters.service';
import type { PortfolioLetter } from './portfolio-letter.entity';

export interface LetterRequest extends Request {
  letterRecord?: PortfolioLetter;
}

@Injectable()
export class LetterAccessGuard implements CanActivate {
  constructor(private readonly lettersService: LettersService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<LetterRequest>();
    const res = context.switchToHttp().getResponse<Response>();

    const authorization = req.headers.authorization || '';
    const [scheme, token] = authorization.split(' ');
    if (scheme !== 'Bearer' || !token) {
      throw new UnauthorizedException(
        'Akses tidak valid atau sudah kedaluwarsa.',
      );
    }

    const letter = await this.lettersService.authenticateRecipientToken(token);
    if (!letter) {
      throw new UnauthorizedException(
        'Akses tidak valid atau sudah kedaluwarsa.',
      );
    }

    res.setHeader(
      'Cache-Control',
      'no-store, no-cache, must-revalidate, private',
    );
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('X-Content-Type-Options', 'nosniff');

    req.letterRecord = letter;
    return true;
  }
}
