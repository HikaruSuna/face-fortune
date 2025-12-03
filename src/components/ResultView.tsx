import React from 'react';
import { motion } from 'framer-motion';
import type { FacePart } from '../utils/faceImageUtils';
import { type MorphTheme, MORPH_THEMES } from '../utils/morphConfig';
import { RefreshCw, Share2 } from 'lucide-react';

interface ResultViewProps {
    faceParts: FacePart[];
    theme: MorphTheme;
    onRetry: () => void;
}

const ResultView: React.FC<ResultViewProps> = ({ faceParts, theme, onRetry }) => {
    const config = MORPH_THEMES[theme];

    // Calculate center of the screen to center the reconstructed face
    const screenCenterX = window.innerWidth / 2;
    const screenCenterY = window.innerHeight / 2;

    // Find the bounding box of the original face to calculate offsets
    const minX = Math.min(...faceParts.map(p => p.x));
    const minY = Math.min(...faceParts.map(p => p.y));
    const maxX = Math.max(...faceParts.map(p => p.x + p.width));
    const maxY = Math.max(...faceParts.map(p => p.y + p.height));
    const faceWidth = maxX - minX;
    const faceHeight = maxY - minY;
    const faceCenterX = minX + faceWidth / 2;
    const faceCenterY = minY + faceHeight / 2;

    const offsetX = screenCenterX - faceCenterX;
    const offsetY = screenCenterY - faceCenterY - 50; // Shift up slightly for text space

    return (
        <div className="flex flex-col items-center justify-center h-full w-full relative overflow-hidden bg-black">
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 to-black/90 z-0" />

            {/* Reconstructed Face */}
            <div className="relative w-full h-full z-10">
                {faceParts.map((part) => {
                    const is10Years = theme === 'FUTURE_10_YEARS';

                    // If 10 years and this is NOT faceShape, skip (because faceShape is the full face)
                    if (is10Years && part.id !== 'faceShape') return null;
                    // If NOT 10 years and this IS faceShape, skip (because we want floating parts)
                    if (!is10Years && part.id === 'faceShape') return null;

                    const transform = config.transforms[part.id as keyof typeof config.transforms] || {};
                    const tx = transform.x || 0;
                    const ty = transform.y || 0;
                    const scale = transform.scale || 1;
                    const rotate = transform.rotate || 0;

                    const zIndex = part.id === 'faceShape' ? 0 : 10;

                    return (
                        <motion.img
                            key={part.id}
                            src={part.image}
                            alt={part.id}
                            className="absolute origin-center"
                            style={{
                                left: part.x,
                                top: part.y,
                                width: part.width,
                                height: part.height,
                                zIndex: zIndex
                            }}
                            initial={{
                                x: (Math.random() - 0.5) * 500,
                                y: (Math.random() - 0.5) * 500,
                                opacity: 0,
                                scale: 0.5,
                                rotate: (Math.random() - 0.5) * 180
                            }}
                            animate={{
                                x: offsetX + tx,
                                y: offsetY + ty,
                                opacity: 1,
                                scale: scale,
                                rotate: rotate
                            }}
                            transition={{
                                type: "spring",
                                damping: 12,
                                stiffness: 50,
                                delay: 0.2
                            }}
                        />
                    );
                })}
            </div>

            {/* Text Overlay */}
            <motion.div
                className="absolute bottom-0 left-0 right-0 z-20 p-8 bg-gradient-to-t from-black via-black/80 to-transparent flex flex-col items-center text-center"
                initial={{ y: 100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 1, duration: 0.8 }}
            >
                <h1 className="text-3xl font-black mb-2 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-500">
                    {config.title}
                </h1>
                <p className="text-gray-300 mb-6 max-w-md">
                    {config.description}
                </p>

                <div className="flex gap-4">
                    <button
                        onClick={onRetry}
                        className="py-3 px-8 rounded-full bg-white text-black font-bold hover:bg-gray-200 transition-colors flex items-center gap-2"
                    >
                        <RefreshCw size={18} />
                        もう一度
                    </button>
                    <button className="p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors">
                        <Share2 size={18} />
                    </button>
                </div>
            </motion.div>
        </div>
    );
};

export default ResultView;
