import type { NormalizedLandmark } from '@mediapipe/face_mesh';

// Key Landmark Indices
// const NOSE_TIP = 1; // Unused
const LEFT_EYE_TOP = 159;
const RIGHT_EYE_TOP = 386;
const LEFT_EYEBROW_UPPER = 105;
const RIGHT_EYEBROW_UPPER = 334;
const MOUTH_LEFT = 61;
const MOUTH_RIGHT = 291;
const MOUTH_TOP = 0;
const MOUTH_BOTTOM = 17;

export type GravityResult = 'HIGH_GRAVITY' | 'ZERO_GRAVITY' | 'ANTI_GRAVITY';

export interface GravityAnalysis {
    score: number;
    result: GravityResult;
    details: {
        eyebrowLift: number;
        mouthLift: number;
        eyeOpenness: number;
    };
}

export const calculateGravityScore = (landmarks: NormalizedLandmark[]): GravityAnalysis => {
    if (!landmarks || landmarks.length === 0) {
        return {
            score: 0,
            result: 'HIGH_GRAVITY',
            details: { eyebrowLift: 0, mouthLift: 0, eyeOpenness: 0 },
        };
    }

    // const nose = landmarks[NOSE_TIP]; // Unused

    // 1. Eyebrow Lift (Higher is better)
    // Compare eyebrow height relative to eye height
    const leftEyeY = landmarks[LEFT_EYE_TOP].y;
    const rightEyeY = landmarks[RIGHT_EYE_TOP].y;
    const leftEyebrowY = landmarks[LEFT_EYEBROW_UPPER].y;
    const rightEyebrowY = landmarks[RIGHT_EYEBROW_UPPER].y;

    // Smaller Y means higher up in screen coordinates
    const leftLift = leftEyeY - leftEyebrowY;
    const rightLift = rightEyeY - rightEyebrowY;
    const avgEyebrowLift = (leftLift + rightLift) / 2;

    // Normalize (heuristic values based on typical face proportions)
    const normalizedEyebrowScore = Math.min(Math.max((avgEyebrowLift - 0.03) * 20, 0), 1);

    // 2. Mouth Lift (Smile)
    // Compare mouth corners to mouth center/bottom
    const mouthLeftY = landmarks[MOUTH_LEFT].y;
    const mouthRightY = landmarks[MOUTH_RIGHT].y;
    const mouthCenterY = (landmarks[MOUTH_TOP].y + landmarks[MOUTH_BOTTOM].y) / 2;

    // If corners are higher (smaller Y) than center, it's a smile
    const mouthLiftVal = mouthCenterY - (mouthLeftY + mouthRightY) / 2;
    const normalizedMouthScore = Math.min(Math.max((mouthLiftVal + 0.01) * 15, 0), 1);

    // 3. Eye Openness (Wide eyes = Anti-Gravity)
    // Not implemented in detail for simplicity, but could be added.
    // For now, we'll focus on eyebrows and smile.

    // Total Score Calculation
    // Weighted average: Eyebrows 40%, Mouth 60%
    const totalScore = (normalizedEyebrowScore * 0.4) + (normalizedMouthScore * 0.6);

    let result: GravityResult = 'HIGH_GRAVITY';
    if (totalScore > 0.6) {
        result = 'ANTI_GRAVITY';
    } else if (totalScore > 0.3) {
        result = 'ZERO_GRAVITY';
    }

    return {
        score: totalScore,
        result,
        details: {
            eyebrowLift: normalizedEyebrowScore,
            mouthLift: normalizedMouthScore,
            eyeOpenness: 0,
        },
    };
};
