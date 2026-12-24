import { createUploadthing } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";
import { uploadResumeLimiter, checkRateLimit, RateLimitError } from "@/lib/rate-limit";
import { assertTrustedUploadThingUrl } from "@/lib/server/safe-fetch";

const MAX_RESUME_BYTES = 4 * 1024 * 1024;
const f = createUploadthing();

export const ourFileRouter = {
  resumeUploader: f({
    pdf: { maxFileSize: "4MB", maxFileCount: 1, contentDisposition: "attachment" },
  })
    .middleware(async () => {
      let userId;
      try {
        ({ userId } = await auth());
      } catch {
        throw new UploadThingError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Upload service temporarily unavailable",
        });
      }
      if (!userId) {
        throw new UploadThingError({ code: "FORBIDDEN", message: "Unauthorized" });
      }

      try {
        await checkRateLimit(uploadResumeLimiter, userId, "resume upload");
      } catch (err) {
        if (err instanceof RateLimitError) {
          throw new UploadThingError({ code: "BAD_REQUEST", message: err.message });
        }
        throw new UploadThingError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Upload service temporarily unavailable",
        });
      }

      let dbUser;
      try {
        dbUser = await prisma.user.findUnique({
          where: { clerkUserId: userId },
          select: { id: true },
        });
      } catch {
        throw new UploadThingError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Upload service temporarily unavailable",
        });
      }
      if (!dbUser) {
        throw new UploadThingError({ code: "FORBIDDEN", message: "User not found" });
      }

      return { dbUserId: dbUser.id };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      const fileUrl = file?.ufsUrl ?? file?.url;
      if (!metadata?.dbUserId || !file?.key || !fileUrl) {
        throw new UploadThingError({
          code: "BAD_REQUEST",
          message: "Invalid upload metadata",
        });
      }

      let trustedFileUrl;
      try {
        trustedFileUrl = assertTrustedUploadThingUrl(fileUrl);
      } catch {
        throw new UploadThingError({
          code: "BAD_REQUEST",
          message: "Invalid upload URL",
        });
      }

      if (
        typeof file.size !== "number" ||
        !Number.isFinite(file.size) ||
        file.size <= 0 ||
        file.size > MAX_RESUME_BYTES
      ) {
        throw new UploadThingError({
          code: "BAD_REQUEST",
          message: "Uploaded file size is out of allowed bounds",
        });
      }
      const sizeBytes = Math.floor(file.size);
      if (sizeBytes <= 0) {
        throw new UploadThingError({
          code: "BAD_REQUEST",
          message: "Uploaded file size is out of allowed bounds",
        });
      }

      // Bind UploadThing file key/URL to the uploading DB user (closes F-001).
      // `update: {}` ensures retries are idempotent without ever overwriting ownership.
      let saved;
      try {
        saved = await prisma.uploadedFile.upsert({
          where: { key: file.key },
          create: {
            userId: metadata.dbUserId,
            key: file.key,
            url: trustedFileUrl,
            sizeBytes,
          },
          update: {},
          select: { userId: true },
        });
      } catch (err) {
        if (err?.code === "P2002") {
          try {
            saved = await prisma.uploadedFile.findUnique({
              where: { key: file.key },
              select: { userId: true },
            });
          } catch {
            throw new UploadThingError({
              code: "INTERNAL_SERVER_ERROR",
              message: "Upload service temporarily unavailable",
            });
          }
          if (!saved) {
            throw new UploadThingError({
              code: "INTERNAL_SERVER_ERROR",
              message: "Upload service temporarily unavailable",
            });
          }
        } else {
          throw new UploadThingError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Upload service temporarily unavailable",
          });
        }
      }

      if (saved.userId !== metadata.dbUserId) {
        throw new UploadThingError({
          code: "FORBIDDEN",
          message: "Upload ownership conflict",
        });
      }

      return { url: trustedFileUrl, key: file.key };
    }),
};
