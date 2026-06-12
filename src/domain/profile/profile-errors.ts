export class ProfileError extends Error {
  constructor(message = "Profile error") {
    super(message);
    this.name = "ProfileError";
  }
}

export class ProfileValidationError extends ProfileError {
  constructor(message = "Invalid profile payload") {
    super(message);
    this.name = "ProfileValidationError";
  }
}

export class ProfileNotFoundError extends ProfileError {
  constructor(message = "Candidate profile not found") {
    super(message);
    this.name = "ProfileNotFoundError";
  }
}

export class ProfileSessionExpiredError extends ProfileError {
  constructor(message = "Session expired, please login again") {
    super(message);
    this.name = "ProfileSessionExpiredError";
  }
}
