const SAFE_BRANCH_PATTERN = /^(?:develop|(?:feature|bugfix|hotfix|chore)\/[A-Za-z0-9][A-Za-z0-9._-]*)$/;
const CONTROL_CHARACTER_PATTERN = /[\u0000-\u001f\u007f]/;

export function validateCleanupBranch({
  branchName,
  repositoryFullName,
  headRepositoryFullName,
  baseRepositoryFullName,
}) {
  if (!branchName || typeof branchName !== "string") {
    throw new Error("Cleanup branch is empty.");
  }

  if (
    CONTROL_CHARACTER_PATTERN.test(branchName) ||
    /\s|https?:\/\/|\$\(|`|;|&&|\|\||[<>]/.test(branchName)
  ) {
    throw new Error("Cleanup branch contains unsafe characters.");
  }

  if (
    branchName.length > 255 ||
    branchName.includes("..") ||
    branchName.includes("@{") ||
    branchName.startsWith(".") ||
    branchName.endsWith(".") ||
    branchName.endsWith("/")
  ) {
    throw new Error("Cleanup branch is not a valid Git branch name.");
  }

  if (!SAFE_BRANCH_PATTERN.test(branchName)) {
    throw new Error("Cleanup branch does not match the approved branch format.");
  }

  if (
    !repositoryFullName ||
    headRepositoryFullName !== repositoryFullName ||
    baseRepositoryFullName !== repositoryFullName
  ) {
    throw new Error("Cleanup is allowed only for branches in the official repository.");
  }

  return branchName;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  validateCleanupBranch({
    baseRepositoryFullName: process.env.CLEANUP_BASE_REPOSITORY,
    branchName: process.env.CLEANUP_BRANCH,
    headRepositoryFullName: process.env.CLEANUP_HEAD_REPOSITORY,
    repositoryFullName: process.env.GITHUB_REPOSITORY,
  });
  console.log("Cleanup branch validated.");
}
