import { IsString, IsNotEmpty } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { ErrorMessages } from '../constants/error-messages';

export class EnvironmentVariables {
  @IsString()
  @IsNotEmpty()
  DATABASE_URL: string;

  @IsString()
  @IsNotEmpty()
  JWT_SECRET: string;

  @IsString()
  @IsNotEmpty()
  JWT_ACCESS_EXPIRES_IN: string;

  @IsString()
  @IsNotEmpty()
  JWT_REFRESH_EXPIRES_IN: string;
}

export function validateEnvironment(config: Record<string, unknown>) {
  const validatedConfig = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    const errorMessages = errors.map((error) => {
      const property = error.property;
      const constraints = Object.values(error.constraints || {}).join(', ');
      return `${property}: ${constraints}`;
    });

    throw new Error(
      `${ErrorMessages.VALIDATION.ENVIRONMENT_VALIDATION_FAILED}:\n${errorMessages.join('\n')}`,
    );
  }

  return validatedConfig;
}
