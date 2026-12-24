import { createUploadthing } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";
import { uploadResumeLimiter, checkRateLimit, RateLimitError } from "@/lib/rate-limit";

const f = createUploadthing();

export const ourFileRouter = {
  resumeUploader: f({
    pdf: { maxFileSize: "4MB", maxFileCount: 1, contentDisposition: "attachment" },
  })
    .middleware(async () => {
      const { userId } = await auth();
      if (!userId) {
        throw new UploadThingError({ code: "FORBIDDEN", message: "Unauthorized" });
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

      try {
        await checkRateLimit(uploadResumeLimiter, dbUser.id, "resume upload");
      } catch (err) {
        if (err instanceof RateLimitError) {
          throw new UploadThingError({ code: "BAD_REQUEST", message: err.message });
        }
        throw new UploadThingError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Upload service temporarily unavailable",
        });
      }

      return { userId, dbUserId: dbUser.id };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      const fileUrl = file?.ufsUrl ?? file?.url;
      if (!metadata?.dbUserId || !file?.key || !fileUrl) {
        throw new UploadThingError({
          code: "BAD_REQUEST",
          message: "Invalid upload metadata",
        });
      }

      const sizeBytes =
        typeof file.size === "number" && Number.isFinite(file.size) && file.size >= 0
          ? Math.floor(file.size)
          : null;

      // Bind UploadThing file key/URL to the uploading DB user (closes F-001).
      // `update: {}` ensures retries are idempotent without ever overwriting ownership.
      const saved = await prisma.uploadedFile.upsert({
        where: { key: file.key },
        create: {
          userId: metadata.dbUserId,
          key: file.key,
          url: fileUrl,
          sizeBytes,
        },
        update: {},
        select: { userId: true },
      });

      if (saved.userId !== metadata.dbUserId) {
        throw new UploadThingError({
          code: "FORBIDDEN",
          message: "Upload ownership conflict",
        });
      }

      return { url: fileUrl, key: file.key };
    }),
};
