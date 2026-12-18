import { Buffer } from "node:buffer";

import {
  PublishDeploymentCreateSchema,
  PublishDeploymentFileSchema,
  PublishDeploymentFilesBatchSchema,
  PublishDeploymentFinalizeSchema,
} from "@repo/contracts";
import { Hono } from "hono";
import { z } from "zod";

import { deploymentDao, projectDao } from "../lib/db";
import { syncProjectTenantEdgeConfig } from "../lib/edge-config";
import { logError, logWarn } from "../lib/logger";
import { prewarmProject } from "../lib/prewarm";
import { authorizeProjectRequest } from "../lib/project-auth";
import {
  finalizeDeploymentManifest,
  isPublishValidationError,
  uploadDeploymentFile,
  uploadDeploymentFiles,
} from "../lib/publish";
import {
  badGateway,
  badRequest,
  notFound,
  unauthorized,
} from "../lib/responses";
import { revalidateProject } from "../lib/revalidate";
import { validateJson, validateParams } from "../lib/validators";
import { mapDeployment } from "../mappers/records";

const projectIdParamsSchema = z.object({ projectId: z.string().uuid() });
const deploymentParamsSchema = projectIdParamsSchema.extend({
  deploymentId: z.string().uuid(),
});
const slugParamsSchema = z.object({ slug: z.string().min(1) });
const slugDeploymentParamsSchema = slugParamsSchema.extend({
  deploymentId: z.string().uuid(),
});

const canPromoteDeployment = (deployment: {
  manifestUrl?: string | null;
  status: string;
}) => Boolean(deployment.manifestUrl) && deployment.status === "successful";

const canFinalizeDeployment = (deployment: { status: string }) =>
  deployment.status === "building" || deployment.status === "queued";

const refreshPromotedProject = async (
  project: { id: string; slug: string },
  reason: "finalize" | "promotion"
) => {
  try {
    await syncProjectTenantEdgeConfig(project.id);
  } catch (error) {
    logError(
      `Tenant Edge Config sync failed after deployment ${reason} — docs may serve stale manifest URL until the next successful publish.`,
      error
    );
  }

  try {
    await revalidateProject(project.slug, project.id);
  } catch (error) {
    logError(
      `Docs revalidation failed after deployment ${reason} — ISR HTML will serve stale content until the 1h TTL expires.`,
      error
    );
  }

  try {
    await prewarmProject(project.id);
  } catch (error) {
    logWarn("Failed to prewarm docs project", error);
  }
};

export const deployments = new Hono();

deployments.get(
  "/:projectId/deployments",
  validateParams(projectIdParamsSchema),
  async (c) => {
    const { projectId } = c.req.valid("param");
    if (!(await authorizeProjectRequest(c, projectId))) {
      return unauthorized(c, "Invalid credentials.");
    }
    const records = await deploymentDao.listByProject(projectId);
    return c.json(records.map(mapDeployment), 200);
  }
);

deployments.patch(
  "/:projectId/deployments/:deploymentId",
  validateParams(deploymentParamsSchema),
  async (c) => {
    const { deploymentId, projectId } = c.req.valid("param");
    if (!(await authorizeProjectRequest(c, projectId))) {
      return unauthorized(c, "Invalid credentials.");
    }
    const deployment = await deploymentDao.getByProjectId(
      projectId,
      deploymentId
    );
    if (!deployment) {
      return notFound(c);
    }
    if (!canPromoteDeployment(deployment)) {
      return badRequest(
        c,
        "Only finalized successful deployments can be promoted."
      );
    }
    const project = await projectDao.getById(projectId);
    if (!project) {
      return notFound(c);
    }
    const record = await deploymentDao.update(deployment.id, {
      promotedAt: new Date(),
      status: "successful",
    });
    await refreshPromotedProject(project, "promotion");
    return c.json(mapDeployment(record), 200);
  }
);

deployments.post(
  "/slug/:slug/deployments",
  validateParams(slugParamsSchema),
  validateJson(PublishDeploymentCreateSchema),
  async (c) => {
    const { slug } = c.req.valid("param");
    const body = c.req.valid("json");
    const project = await projectDao.getBySlugUnique(slug);
    if (!project) {
      return notFound(c);
    }

    if (
      !(await authorizeProjectRequest(c, project.id, { allowApiKey: true }))
    ) {
      return unauthorized(c, "Invalid credentials.");
    }

    if (body.environment === "preview") {
      return badRequest(c, "Preview deployments are not supported.");
    }

    const record = await deploymentDao.create({
      branch: body.branch ?? "main",
      changes: body.changes ?? null,
      commitMessage: body.commitMessage ?? null,
      environment: "production",
      projectId: project.id,
      status: "building",
    });
    return c.json(mapDeployment(record), 201);
  }
);

deployments.post(
  // Register the static batch path before the single-file route.
  // Hono will otherwise resolve `/files/batch` against `/files` and return 404.
  "/slug/:slug/deployments/:deploymentId/files/batch",
  validateParams(slugDeploymentParamsSchema),
  validateJson(PublishDeploymentFilesBatchSchema),
  async (c) => {
    const { deploymentId, slug } = c.req.valid("param");
    const body = c.req.valid("json");
    const project = await projectDao.getBySlugUnique(slug);
    if (!project) {
      return notFound(c);
    }

    if (
      !(await authorizeProjectRequest(c, project.id, { allowApiKey: true }))
    ) {
      return unauthorized(c, "Invalid credentials.");
    }

    const deployment = await deploymentDao.getByProjectId(
      project.id,
      deploymentId
    );
    if (!deployment) {
      return notFound(c);
    }

    if (!["building", "queued"].includes(deployment.status)) {
      return badRequest(c, "Deployment is not accepting files.");
    }

    try {
      const records = await uploadDeploymentFiles(
        project.slug,
        deployment.id,
        body.files.map((file) => ({
          content: Buffer.from(file.contentBase64, "base64"),
          contentType: file.contentType,
          relativePath: file.path,
        }))
      );
      return c.json(records, 200);
    } catch (error) {
      logError("Failed to upload deployment files", error);
      if (isPublishValidationError(error)) {
        return badRequest(c, error.message);
      }
      return badGateway(c, "Unable to upload files.");
    }
  }
);

deployments.post(
  "/slug/:slug/deployments/:deploymentId/files",
  validateParams(slugDeploymentParamsSchema),
  validateJson(PublishDeploymentFileSchema),
  async (c) => {
    const { deploymentId, slug } = c.req.valid("param");
    const body = c.req.valid("json");
    const project = await projectDao.getBySlugUnique(slug);
    if (!project) {
      return notFound(c);
    }

    if (
      !(await authorizeProjectRequest(c, project.id, { allowApiKey: true }))
    ) {
      return unauthorized(c, "Invalid credentials.");
    }

    const deployment = await deploymentDao.getByProjectId(
      project.id,
      deploymentId
    );
    if (!deployment) {
      return notFound(c);
    }

    if (!["building", "queued"].includes(deployment.status)) {
      return badRequest(c, "Deployment is not accepting files.");
    }

    try {
      const content = Buffer.from(body.contentBase64, "base64");
      const record = await uploadDeploymentFile({
        content,
        contentType: body.contentType,
        deploymentId: deployment.id,
        projectSlug: project.slug,
        relativePath: body.path,
      });
      return c.json(record, 200);
    } catch (error) {
      logError("Failed to upload deployment file", error);
      if (isPublishValidationError(error)) {
        return badRequest(c, error.message);
      }
      return badGateway(c, "Unable to upload file.");
    }
  }
);

deployments.post(
  "/slug/:slug/deployments/:deploymentId/finalize",
  validateParams(slugDeploymentParamsSchema),
  validateJson(PublishDeploymentFinalizeSchema),
  async (c) => {
    const { deploymentId, slug } = c.req.valid("param");
    const body = c.req.valid("json");
    const project = await projectDao.getBySlugUnique(slug);
    if (!project) {
      return notFound(c);
    }

    if (
      !(await authorizeProjectRequest(c, project.id, { allowApiKey: true }))
    ) {
      return unauthorized(c, "Invalid credentials.");
    }

    const deployment = await deploymentDao.getByProjectId(
      project.id,
      deploymentId
    );
    if (!deployment) {
      return notFound(c);
    }
    if (!canFinalizeDeployment(deployment)) {
      return badRequest(
        c,
        "Only queued or building deployments can be finalized."
      );
    }

    try {
      const manifest = await finalizeDeploymentManifest({
        deploymentId: deployment.id,
        projectSlug: project.slug,
      });
      const shouldPromote = body.promote !== false;
      const updated = await deploymentDao.update(deployment.id, {
        fileCount: manifest.fileCount,
        manifestUrl: manifest.manifestUrl,
        promotedAt: shouldPromote ? new Date() : null,
        status: "successful",
      });

      if (shouldPromote) {
        await refreshPromotedProject(project, "finalize");
      }

      return c.json(
        { ...mapDeployment(updated), warnings: manifest.warnings },
        200
      );
    } catch (error) {
      await deploymentDao.update(deployment.id, { status: "failed" });
      logError("Failed to finalize deployment", error);
      if (isPublishValidationError(error)) {
        return badRequest(c, error.message);
      }
      return badGateway(c, "Unable to finalize deployment.");
    }
  }
);
