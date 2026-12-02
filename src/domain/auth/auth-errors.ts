export class AuthError extends Error {
  constructor(message = "Authentication error") {
    super(message);
    this.name = "AuthError";
  }
}

export class UnauthorizedError extends AuthError {
  constructor(message = "Invalid credentials") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

export class ForbiddenError extends AuthError {
  constructor(message = "Access denied") {
    super(message);
    this.name = "ForbiddenError";
  }
}

export class ConflictError extends AuthError {
  readonly code?: string;

  constructor(message = "Account already exists", code?: string) {
    super(message);
    this.name = "ConflictError";
    this.code = code;
  }
}

export class InvalidTokenError extends AuthError {
  constructor(message = "Invalid or expired password reset token") {
    super(message);
    this.name = "InvalidTokenError";
  }
}

export class SessionExpiredError extends AuthError {
  constructor(message = "Session expired, please login again") {
    super(message);
    this.name = "SessionExpiredError";
  }
}

export class CsrfError extends AuthError {
  constructor(message = "Invalid state parameter") {
    super(message);
    this.name = "CsrfError";
  }
}
