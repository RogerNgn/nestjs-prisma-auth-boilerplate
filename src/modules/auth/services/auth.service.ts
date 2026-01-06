import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { TokenService } from './token.service';
import { RegisterDto } from '../dto/register.dto';
import { LoginDto } from '../dto/login.dto';
import { ErrorMessages } from '../../../shared/constants/error-messages';
import * as bcrypt from 'bcrypt';
import { AuthTokens } from 'src/shared/types';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  constructor(
    private readonly prisma: PrismaService,
    private readonly tokenService: TokenService,
  ) {}

  async logout(userId: string): Promise<void> {
    await this.tokenService.revokeRefreshToken(userId);
  }

  async login(loginDto: LoginDto): Promise<AuthTokens> {
    const { email, password } = loginDto;

    const userAuth = await this.prisma.userAuth.findUnique({
      where: { email },
      include: {
        user: {
          include: {
            userProfile: true,
          },
        },
      },
    });

    if (!userAuth) {
      this.logger.error(`User with email ${email} not found`);
      throw new UnauthorizedException(ErrorMessages.AUTH.INVALID_CREDENTIALS);
    }

    const isPasswordValid = await bcrypt.compare(password, userAuth.password);

    if (!isPasswordValid) {
      this.logger.error(`Invalid password for user ${email}`);
      throw new UnauthorizedException(ErrorMessages.AUTH.INVALID_CREDENTIALS);
    }

    const userProfile = await this.prisma.userProfile.findUnique({
      where: { id: userAuth.id },
    });

    return await this.tokenService.generateTokensPair(
      userAuth.id,
      email,
      userProfile?.firstName || '',
      userProfile?.lastName || '',
    );
  }

  async register(registerDto: RegisterDto): Promise<AuthTokens> {
    const { email, password, firstName, lastName } = registerDto;

    const existingUser = await this.prisma.userAuth.findUnique({
      where: { email },
    });

    if (existingUser) {
      this.logger.error(`User with email ${email} already exists`);
      throw new ConflictException(ErrorMessages.AUTH.USER_ALREADY_EXISTS);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await this.prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {},
      });

      await tx.userAuth.create({
        data: {
          id: newUser.id,
          email,
          password: hashedPassword,
        },
      });

      await tx.userProfile.create({
        data: {
          id: newUser.id,
          firstName,
          lastName,
        },
      });

      return newUser;
    });

    return await this.tokenService.generateTokensPair(
      user.id,
      email,
      firstName,
      lastName,
    );
  }
}
