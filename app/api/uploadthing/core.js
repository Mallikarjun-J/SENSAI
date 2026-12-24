import { createUploadthing } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";
import { uploadResumeLimiter, checkRateLimit, RateLimitError } from "@/lib/rate-limit";

const f = createUploadthing();

export const ourFileRouter = {
  resumeUploader: f({
    pdf: { maxFileSize: "4MB", maxFileCount: 1 },
  })
    .middleware(async () => {
      const { userId } = await auth();
      if (!userId) throw new UploadThingError("Unauthorized");

      const dbUser = await prisma.user.findUnique({
        where: { clerkUserId: userId },
        select: { id: true },
      });
      if (!dbUser) throw new UploadThingError("User not found");

      try {
        await checkRateLimit(uploadResumeLimiter, dbUser.id, "resume upload");
      } catch (err) {
        if (err instanceof RateLimitError) {
          throw new UploadThingError(err.message);
        }
        throw new UploadThingError("Upload service temporarily unavailable");
      }

      return { userId, dbUserId: dbUser.id };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      const fileUrl = file?.ufsUrl ?? file?.url;
      if (!metadata?.dbUserId || !file?.key || !fileUrl) {
        throw new UploadThingError("Invalid upload metadata");
      }

      // Bind UploadThing file key/URL to the uploading DB user (closes F-001).
      // `update: {}` ensures retries are idempotent without ever overwriting ownership.
      const saved = await prisma.uploadedFile.upsert({
        where: { key: file.key },
        create: {
          userId: metadata.dbUserId,
          key: file.key,
          url: fileUrl,
          sizeBytes: typeof file.size === "number" ? Math.floor(file.size) : null,
        },
        update: {},
        select: { userId: true },
      });

      if (saved.userId !== metadata.dbUserId) {
        throw new UploadThingError("Upload ownership conflict");
      }

      return { url: fileUrl, key: file.key };
    }),
};
