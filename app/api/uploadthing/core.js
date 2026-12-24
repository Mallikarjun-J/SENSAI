import { createUploadthing } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { auth } from "@clerk/nextjs/server";
import { uploadResumeLimiter, checkRateLimit, RateLimitError } from "@/lib/rate-limit";

const f = createUploadthing();

export const ourFileRouter = {
  resumeUploader: f({
    pdf: { maxFileSize: "4MB", maxFileCount: 1 },
  })
    .middleware(async () => {
      const { userId } = await auth();
      if (!userId) throw new UploadThingError("Unauthorized");

      try {
        await checkRateLimit(uploadResumeLimiter, userId, "resume upload");
      } catch (err) {
        if (err instanceof RateLimitError) {
          throw new UploadThingError(err.message);
        }
        throw new UploadThingError("Upload service temporarily unavailable");
      }

      return { userId };
    })
    .onUploadComplete(async ({ file }) => {
      return { url: file.ufsUrl ?? file.url, key: file.key };
    }),
};
