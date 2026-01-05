export const ErrorMessages = {
  AUTH: {
    INVALID_CREDENTIALS: 'Invalid email or password',
    USER_ALREADY_EXISTS: 'User with this email already exists',
  },

  VALIDATION: {
    ENVIRONMENT_VALIDATION_FAILED: 'Environment validation failed',
    DATABASE_CONNECTION_FAILED: 'Failed to connect to database',
  },

  GENERAL: {
    INTERNAL_SERVER_ERROR: 'Internal server error',
    NOT_FOUND: 'Resource not found',
    UNAUTHORIZED: 'Unauthorized',
    FORBIDDEN: 'Forbidden',
  },
} as const;
