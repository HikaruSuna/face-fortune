import type { NormalizedLandmark } from '@mediapipe/face_mesh';

export interface FacePart {
    id: string;
    image: string; // Data URL
    x: number; // Original X position on canvas
    y: number; // Original Y position on canvas
    width: number;
    height: number;
    centerX: number;
    centerY: number;
}

// Landmark indices for parts (approximate bounding box points)
const LANDMARKS = {
    leftEye: [33, 133, 159, 145], // Corners and top/bottom
    rightEye: [362, 263, 386, 374],
    nose: [1, 2, 98, 327, 195, 5], // Tip, top, sides
    mouth: [61, 291, 0, 17], // Corners, top, bottom
    leftEyebrow: [70, 53, 46, 105, 107],
    rightEyebrow: [336, 300, 276, 334, 296],
    faceShape: [10, 152, 234, 454] // Top, bottom, left, right (for full face context)
};

export const extractFaceParts = async (
    videoElement: HTMLVideoElement,
    landmarks: NormalizedLandmark[]
): Promise<FacePart[]> => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return [];

    const width = videoElement.videoWidth;
    const height = videoElement.videoHeight;
    canvas.width = width;
    canvas.height = height;

    // Draw the full video frame to canvas first
    ctx.drawImage(videoElement, 0, 0, width, height);

    const parts: FacePart[] = [];

    // Helper to get bounding box from landmarks
    const getBoundingBox = (indices: number[], padding = 20) => {
        let minX = width, minY = height, maxX = 0, maxY = 0;
        indices.forEach(idx => {
            const lm = landmarks[idx];
            const x = lm.x * width;
            const y = lm.y * height;
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
        });

        // Add padding
        minX = Math.max(0, minX - padding);
        minY = Math.max(0, minY - padding);
        maxX = Math.min(width, maxX + padding);
        maxY = Math.min(height, maxY + padding);

        return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
    };

    // Extract each part
    for (const [key, indices] of Object.entries(LANDMARKS)) {
        // Enable faceShape extraction
        const padding = key === 'faceShape' ? 0 : (key.includes('Eyebrow') ? 15 : 25);
        const box = getBoundingBox(indices, padding);

        // Create a temporary canvas for the part
        const partCanvas = document.createElement('canvas');
        partCanvas.width = box.w;
        partCanvas.height = box.h;
        const partCtx = partCanvas.getContext('2d');

        if (partCtx) {
            // Draw just the part from the main canvas
            partCtx.drawImage(
                canvas,
                box.x, box.y, box.w, box.h, // Source
                0, 0, box.w, box.h // Destination
            );

            parts.push({
                id: key,
                image: partCanvas.toDataURL('image/png'),
                x: box.x,
                y: box.y,
                width: box.w,
                height: box.h,
                centerX: box.x + box.w / 2,
                centerY: box.y + box.h / 2
            });
        }
    }

    return parts;
};
