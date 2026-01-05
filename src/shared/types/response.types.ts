export class ApiResponseDto<T> {
  success: boolean;
  message: string | string[];
  data?: T;
  path: string;
  statusCode: number;
}
