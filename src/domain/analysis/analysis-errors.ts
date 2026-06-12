export class AnalysisError extends Error {
  constructor(message = "Analysis error") {
    super(message);
    this.name = "AnalysisError";
  }
}

export class AnalysisSessionExpiredError extends AnalysisError {
  constructor(message = "Session expired, please login again") {
    super(message);
    this.name = "AnalysisSessionExpiredError";
  }
}

export class AnalysisNotReadyError extends AnalysisError {
  constructor(message = "Candidate profile is not indexed yet") {
    super(message);
    this.name = "AnalysisNotReadyError";
  }
}

