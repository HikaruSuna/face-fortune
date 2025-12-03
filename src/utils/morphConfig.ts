export type MorphTheme = 'FUTURE_5_YEARS' | 'FUTURE_10_YEARS' | 'WORK_LUCK_UP' | 'LOVE_LUCK_MAX' | 'ANTI_GRAVITY';

export interface PartTransform {
    x?: number; // Offset in pixels (approx)
    y?: number;
    scale?: number;
    rotate?: number; // Degrees
}

export interface ThemeConfig {
    id: MorphTheme;
    title: string;
    description: string;
    transforms: {
        leftEye?: PartTransform;
        rightEye?: PartTransform;
        nose?: PartTransform;
        mouth?: PartTransform;
        leftEyebrow?: PartTransform;
        rightEyebrow?: PartTransform;
        faceShape?: PartTransform;
    };
}

export const MORPH_THEMES: Record<MorphTheme, ThemeConfig> = {
    'FUTURE_5_YEARS': {
        id: 'FUTURE_5_YEARS',
        title: '5年後のあなた',
        description: '少し重力を感じ始めた、落ち着きのある表情。',
        transforms: {
            leftEye: { y: 10, scale: 0.95 },
            rightEye: { y: 10, scale: 0.95 },
            nose: { y: 5, scale: 1.02 },
            mouth: { y: 15, scale: 1.0 },
            leftEyebrow: { y: 15, rotate: -5 },
            rightEyebrow: { y: 15, rotate: 5 },
            faceShape: { scale: 1.0 }
        }
    },
    'FUTURE_10_YEARS': {
        id: 'FUTURE_10_YEARS',
        title: '10年後のあなた',
        description: '重力と共に歩んだ、味わい深い顔立ち。',
        transforms: {
            leftEye: { y: 20, scale: 0.9, rotate: 2 },
            rightEye: { y: 20, scale: 0.9, rotate: -2 },
            nose: { y: 10, scale: 1.05 },
            mouth: { y: 25, scale: 0.98 },
            leftEyebrow: { y: 25, rotate: -8 },
            rightEyebrow: { y: 25, rotate: 8 },
            faceShape: { y: 10, scale: 1.02 } // Base face will be shown
        }
    },
    'WORK_LUCK_UP': {
        id: 'WORK_LUCK_UP',
        title: '仕事運UP顔',
        description: 'キリッとした目元で、成功を掴み取る自信に満ちた表情。',
        transforms: {
            leftEye: { y: -5, scale: 1.1 },
            rightEye: { y: -5, scale: 1.1 },
            leftEyebrow: { y: -10, rotate: 10 },
            rightEyebrow: { y: -10, rotate: -10 },
            mouth: { scale: 1.05 },
            nose: { scale: 1.0 }
        }
    },
    'LOVE_LUCK_MAX': {
        id: 'LOVE_LUCK_MAX',
        title: '恋愛運最強モード',
        description: '愛されオーラ全開。黄金比に近い甘いマスク。',
        transforms: {
            leftEye: { x: 5, y: 5, rotate: -5 },
            rightEye: { x: -5, y: 5, rotate: 5 },
            mouth: { y: -5, scale: 1.1, rotate: 0 },
            leftEyebrow: { y: 5, rotate: -5 },
            rightEyebrow: { y: 5, rotate: 5 },
            nose: { scale: 0.9 }
        }
    },
    'ANTI_GRAVITY': {
        id: 'ANTI_GRAVITY',
        title: '反重力スタイル',
        description: '物理法則を無視した、運気上昇間違いなしの究極形態。',
        transforms: {
            leftEye: { y: -20, scale: 1.05 },
            rightEye: { y: -20, scale: 1.05 },
            leftEyebrow: { y: -35, rotate: 15 },
            rightEyebrow: { y: -35, rotate: -15 },
            mouth: { y: -15, scale: 1.2, rotate: 0 },
            nose: { y: -10 },
            faceShape: { y: -5 }
        }
    }
};
