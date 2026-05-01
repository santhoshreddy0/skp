import { useRef, useState } from "react";
import { videoResumeAPI } from "@app/lib/api/endpoints/videoResume";

type InputMode = "audio" | "video";

const MIN_PART_SIZE = 5 * 1024 * 1024; // 5 MB
const MAX_RETRIES = 3;
const RETRY_BASE_MS = 1000;

export function useS3StreamingUpload() {
  // All upload state as refs — no re-renders during upload
  const uploadIdRef = useRef<string | null>(null);
  const s3KeyRef = useRef<string | null>(null);
  const sessionIdRef = useRef<string | null>(null);
  const modeRef = useRef<InputMode>("audio");
  const partNumberRef = useRef<number>(1);
  const presignedUrlRef = useRef<string | null>(null);
  const bufferRef = useRef<Blob[]>([]);
  const bufferSizeRef = useRef<number>(0);
  const completedPartsRef = useRef<{ part_number: number; etag: string }[]>([]);
  const uploadChainRef = useRef<Promise<void>>(Promise.resolve());
  const totalBytesRef = useRef<number>(0);
  const uploadedBytesRef = useRef<number>(0);
  const isInitiatedRef = useRef<boolean>(false);

  // React state for UI feedback only
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const updateProgress = () => {
    if (totalBytesRef.current === 0) return;
    const pct = Math.min(
      99,
      Math.round((uploadedBytesRef.current / totalBytesRef.current) * 100),
    );
    setUploadProgress(pct);
  };

  const putPart = async (
    blob: Blob,
    partNumber: number,
    url: string | null,
  ): Promise<void> => {
    if (!url) {
      throw new Error(`[S3Upload] Part ${partNumber}: no presigned URL`);
    }
    const startTime = Date.now();
    let lastError: unknown;

    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      try {
        const res = await fetch(url, {
          method: "PUT",
          body: blob,
          headers: {
            "Content-Type": blob.type || "application/octet-stream",
          },
        });

        if (!res.ok) {
          throw new Error(`HTTP ${res.status} ${res.statusText}`);
        }

        const etag = res.headers.get("ETag") ?? res.headers.get("etag") ?? "";
        completedPartsRef.current.push({ part_number: partNumber, etag });
        uploadedBytesRef.current += blob.size;
        updateProgress();

        const elapsed = Date.now() - startTime;
        console.log(
          `[S3Upload] Part ${partNumber}: ✓ ETag=${etag}, took=${elapsed}ms`,
        );
        return;
      } catch (err) {
        lastError = err;
        if (attempt < MAX_RETRIES - 1) {
          const wait = RETRY_BASE_MS * Math.pow(2, attempt);
          console.warn(
            `[S3Upload] Part ${partNumber}: retry ${attempt + 1}/${MAX_RETRIES} (error: ${err})`,
          );
          await new Promise((r) => setTimeout(r, wait));
        }
      }
    }

    const msg = `Part ${partNumber} failed after ${MAX_RETRIES} retries: ${lastError}`;
    setUploadError(msg);
    throw new Error(`[S3Upload] ${msg}`);
  };

  const initiate = async (
    sessionId: string,
    userId: string,
    mode: InputMode,
  ): Promise<void> => {
    if (isInitiatedRef.current) return;

    const res = await videoResumeAPI.initiateUpload(sessionId, userId, mode);
    uploadIdRef.current = res.upload_id;
    s3KeyRef.current = res.s3_key;
    sessionIdRef.current = sessionId;
    modeRef.current = mode;
    partNumberRef.current = res.part_number ?? 1;
    presignedUrlRef.current = res.presigned_url;
    isInitiatedRef.current = true;

    console.log(
      `[S3Upload] Initiated: upload_id=${res.upload_id}, s3_key=${res.s3_key}, mode=${mode}`,
    );
  };

  const chunkCountRef = useRef<number>(0);

  const pushChunk = (blob: Blob): void => {
    if (!isInitiatedRef.current) return;

    bufferRef.current.push(blob);
    bufferSizeRef.current += blob.size;
    totalBytesRef.current += blob.size;
    chunkCountRef.current++;

    // Log only the first chunk to confirm data is flowing
    if (chunkCountRef.current === 1) {
      console.log(`[S3Upload] First chunk received: ${blob.size}B`);
    }

    if (bufferSizeRef.current >= MIN_PART_SIZE) {
      const partBlob = new Blob(bufferRef.current);
      const partNum = partNumberRef.current++;
      const url = presignedUrlRef.current;

      // Clear buffer immediately
      bufferRef.current = [];
      bufferSizeRef.current = 0;

      console.log(
        `[S3Upload] Part ${partNum}: queuing ${(partBlob.size / 1024 / 1024).toFixed(1)}MB PUT`,
      );

      // Pre-fetch next presigned URL in background (non-blocking)
      const nextPartNum = partNumberRef.current;
      if (uploadIdRef.current && s3KeyRef.current && sessionIdRef.current) {
        videoResumeAPI
          .getPresignedUrl(
            sessionIdRef.current,
            uploadIdRef.current,
            s3KeyRef.current,
            nextPartNum,
          )
          .then((res) => {
            presignedUrlRef.current = res.presigned_url;
          })
          .catch((err) => {
            console.warn(`[S3Upload] Pre-fetch presign failed: ${err}`);
          });
      }

      // Serialize PUTs via chain
      uploadChainRef.current = uploadChainRef.current.then(() =>
        putPart(partBlob, partNum, url),
      );

      // Slow upload warning
      const pending =
        partNumberRef.current - 1 - completedPartsRef.current.length;
      if (pending > 2) {
        console.warn(
          `[S3Upload] ⚠ Slow upload: ~${pending} parts queued, buffer=${bufferSizeRef.current}B`,
        );
      }
    }
  };

  const finalize = async (): Promise<void> => {
    if (!isInitiatedRef.current) return;

    console.log(
      `[S3Upload] Finalize: awaiting in-flight uploads... (${completedPartsRef.current.length} done so far)`,
    );

    // Drain all queued PUTs
    await uploadChainRef.current;

    // Flush remaining buffer as final part (< 5 MB is fine as last part)
    if (bufferRef.current.length > 0) {
      const partBlob = new Blob(bufferRef.current);
      const partNum = partNumberRef.current++;
      bufferRef.current = [];
      bufferSizeRef.current = 0;

      // If presigned URL hasn't been pre-fetched yet, fetch it now
      if (
        !presignedUrlRef.current &&
        uploadIdRef.current &&
        s3KeyRef.current &&
        sessionIdRef.current
      ) {
        const res = await videoResumeAPI.getPresignedUrl(
          sessionIdRef.current,
          uploadIdRef.current,
          s3KeyRef.current,
          partNum,
        );
        presignedUrlRef.current = res.presigned_url;
      }

      console.log(
        `[S3Upload] Finalize: flushing final part ${(partBlob.size / 1024).toFixed(0)}KB as part ${partNum}`,
      );
      await putPart(partBlob, partNum, presignedUrlRef.current);
    }

    const parts = [...completedPartsRef.current].sort(
      (a, b) => a.part_number - b.part_number,
    );

    console.log(
      `[S3Upload] Complete: calling completeUpload with ${parts.length} parts`,
    );

    await videoResumeAPI.completeUpload(
      sessionIdRef.current!,
      uploadIdRef.current!,
      s3KeyRef.current!,
      modeRef.current,
      parts,
    );

    console.log(`[S3Upload] ✓ Upload complete: s3_key=${s3KeyRef.current}`);
    setUploadProgress(100);
  };

  const reset = (): void => {
    uploadIdRef.current = null;
    s3KeyRef.current = null;
    sessionIdRef.current = null;
    partNumberRef.current = 1;
    presignedUrlRef.current = null;
    bufferRef.current = [];
    bufferSizeRef.current = 0;
    completedPartsRef.current = [];
    uploadChainRef.current = Promise.resolve();
    totalBytesRef.current = 0;
    uploadedBytesRef.current = 0;
    isInitiatedRef.current = false;
    chunkCountRef.current = 0;
    setUploadProgress(0);
    setUploadError(null);
  };

  return { initiate, pushChunk, finalize, reset, uploadProgress, uploadError };
}
