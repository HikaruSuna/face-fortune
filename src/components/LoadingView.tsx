import React from 'react';
import { motion } from 'framer-motion';
import type { FacePart } from '../utils/faceImageUtils';

interface LoadingViewProps {
    faceParts: FacePart[];
}

const LoadingView: React.FC<LoadingViewProps> = ({ faceParts }) => {
    return (
        <div className="flex flex-col items-center justify-center h-full w-full relative overflow-hidden bg-black">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-purple-900/20 via-black to-black z-0" />

            {/* Floating Parts */}
            {faceParts.map((part, index) => (
                <motion.img
                    key={part.id + index}
                    src={part.image}
                    alt={part.id}
                    className="absolute z-10 opacity-80"
                    style={{
                        left: part.x,
                        top: part.y,
                        width: part.width,
                        height: part.height,
                    }}
                    initial={{ x: 0, y: 0, rotate: 0 }}
                    animate={{
                        x: (Math.random() - 0.5) * 200,
                        y: (Math.random() - 0.5) * 200,
                        rotate: (Math.random() - 0.5) * 45,
                        scale: 0.8 + Math.random() * 0.4
                    }}
                    transition={{
                        duration: 4,
                        ease: "easeInOut",
                        repeat: Infinity,
                        repeatType: "reverse"
                    }}
                />
            ))}

            <div className="z-20 flex flex-col items-center">
                <h2 className="text-2xl font-bold text-white mb-2 tracking-wider animate-pulse">DECONSTRUCTING...</h2>
                <p className="text-blue-200 text-sm">運命を再構築中...</p>
            </div>

            {/* Particles */}
            {[...Array(10)].map((_, i) => (
                <motion.div
                    key={i}
                    className="absolute w-1 h-1 bg-white rounded-full opacity-20"
                    initial={{
                        x: Math.random() * window.innerWidth,
                        y: window.innerHeight
                    }}
                    animate={{
                        y: -100,
                        opacity: [0, 0.5, 0]
                    }}
                    transition={{
                        duration: 2 + Math.random() * 3,
                        repeat: Infinity,
                        delay: Math.random() * 2
                    }}
                />
            ))}
        </div>
    );
};

export default LoadingView;
