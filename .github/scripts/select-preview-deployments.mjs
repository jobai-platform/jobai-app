export function selectPreviewDeployments({
  deployments,
  expectedBranch,
  expectedProjectId,
}) {
  if (!Array.isArray(deployments) || !expectedBranch || !expectedProjectId) {
    return [];
  }

  return deployments.filter((deployment) => {
    if (!deployment || deployment.projectId !== expectedProjectId || deployment.target !== "preview") {
      return false;
    }

    const metadataBranch = deployment.meta?.githubCommitRef ?? deployment.gitSource?.ref;
    return metadataBranch === expectedBranch;
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [inputPath, projectId, branchName, outputPath] = process.argv.slice(2);
  if (!inputPath || !projectId || !branchName || !outputPath) {
    throw new Error("Usage: select-preview-deployments.mjs input projectId branch output");
  }

  const { writeFile } = await import("node:fs/promises");
  const { readFile } = await import("node:fs/promises");
  const input = JSON.parse(await readFile(inputPath, "utf8"));
  const selected = selectPreviewDeployments({
    deployments: input.deployments,
    expectedBranch: branchName,
    expectedProjectId: projectId,
  });
  await writeFile(outputPath, JSON.stringify({ deployments: selected }, null, 2));
}
