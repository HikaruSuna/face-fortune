import React, { useRef, useEffect, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import { FaceMesh, type Results } from '@mediapipe/face_mesh';
import { Camera } from '@mediapipe/camera_utils';
import { extractFaceParts, type FacePart } from '../utils/faceImageUtils';
import { motion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';

interface CameraViewProps {
    onCapture: (parts: FacePart[]) => void;
}

const CameraView: React.FC<CameraViewProps> = ({ onCapture }) => {
    const webcamRef = useRef<Webcam>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isCameraReady, setIsCameraReady] = useState(false);
    const [currentLandmarks, setCurrentLandmarks] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);
    const [faceMesh, setFaceMesh] = useState<FaceMesh | null>(null);

    const onResults = useCallback((results: Results) => {
        if (!canvasRef.current || !webcamRef.current?.video || !results.multiFaceLandmarks) return;

        const canvasCtx = canvasRef.current.getContext('2d');
        if (!canvasCtx) return;

        const videoWidth = webcamRef.current.video.videoWidth;
        const videoHeight = webcamRef.current.video.videoHeight;

        canvasRef.current.width = videoWidth;
        canvasRef.current.height = videoHeight;

        canvasCtx.save();
        canvasCtx.clearRect(0, 0, videoWidth, videoHeight);

        if (results.multiFaceLandmarks.length > 0) {
            const landmarks = results.multiFaceLandmarks[0];
            setCurrentLandmarks(landmarks);

            // Draw subtle mesh
            canvasCtx.strokeStyle = 'rgba(168, 85, 247, 0.3)'; // Purple
            canvasCtx.lineWidth = 1;

            // Just drawing points for simplicity and performance
            for (const landmark of landmarks) {
                const x = landmark.x * videoWidth;
                const y = landmark.y * videoHeight;
                canvasCtx.beginPath();
                canvasCtx.arc(x, y, 1, 0, 2 * Math.PI);
                canvasCtx.stroke();
            }
        } else {
            setCurrentLandmarks(null);
        }

        canvasCtx.restore();
    }, []);

    useEffect(() => {
        const mesh = new FaceMesh({
            locateFile: (file) => {
                return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
            }
        });

        mesh.setOptions({
            maxNumFaces: 1,
            refineLandmarks: true,
            minDetectionConfidence: 0.5,
            minTrackingConfidence: 0.5
        });

        mesh.onResults(onResults);
        setFaceMesh(mesh);
    }, [onResults]);

    const handleUserMedia = useCallback(() => {
        if (webcamRef.current && webcamRef.current.video && faceMesh) {
            const camera = new Camera(webcamRef.current.video, {
                onFrame: async () => {
                    if (webcamRef.current?.video && faceMesh) {
                        await faceMesh.send({ image: webcamRef.current.video });
                    }
                },
                width: 640,
                height: 480
            });
            camera.start()
                .then(() => setIsCameraReady(true))
                .catch(err => {
                    console.error("Camera start error:", err);
                    setError("Failed to start face tracking.");
                });
        }
    }, [faceMesh]);

    const handleCapture = async () => {
        if (currentLandmarks && webcamRef.current?.video) {
            try {
                const parts = await extractFaceParts(webcamRef.current.video, currentLandmarks);
                onCapture(parts);
            } catch (e) {
                console.error("Failed to extract parts", e);
                setError("Failed to capture face parts. Try again.");
            }
        } else {
            setError("No face detected! Please look at the camera.");
            setTimeout(() => setError(null), 3000);
        }
    };

    return (
        <div className="relative w-full h-full flex flex-col items-center justify-center bg-black">
            {/* Video Feed */}
            <Webcam
                ref={webcamRef}
                audio={false}
                mirrored={true}
                className="absolute inset-0 w-full h-full object-cover opacity-80"
                onUserMedia={handleUserMedia}
                onUserMediaError={() => setError("Camera permission denied")}
            />

            {/* Overlay Canvas */}
            <canvas
                ref={canvasRef}
                className="absolute inset-0 w-full h-full object-cover pointer-events-none transform scale-x-[-1]" // Mirror canvas to match mirrored video
            />

            {/* UI Overlays */}
            <div className="absolute inset-0 pointer-events-none">
                {/* Scan lines or HUD */}
                <div className="w-full h-full border-[20px] border-black/30 relative">
                    <div className="absolute top-4 left-4 text-white/50 font-mono text-xs">SYSTEM: ONLINE</div>
                    <div className="absolute top-4 right-4 text-white/50 font-mono text-xs">GRAVITY: DETECTING</div>

                    {/* Face Guide Box */}
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-80 border border-white/20 rounded-3xl">
                        <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-white/50 rounded-tl-lg" />
                        <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-white/50 rounded-tr-lg" />
                        <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-white/50 rounded-bl-lg" />
                        <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-white/50 rounded-br-lg" />
                    </div>
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="absolute top-20 bg-red-500/80 text-white px-4 py-2 rounded-lg flex items-center gap-2 backdrop-blur-sm z-50">
                    <AlertCircle size={18} />
                    {error}
                </div>
            )}

            {/* Controls */}
            <div className="absolute bottom-10 z-20 flex flex-col items-center gap-4 w-full px-6">
                <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={handleCapture}
                    disabled={!isCameraReady}
                    className={`
            w-20 h-20 rounded-full border-4 border-white flex items-center justify-center
            ${isCameraReady ? 'bg-white/20 hover:bg-white/30 cursor-pointer' : 'bg-gray-500/20 border-gray-500 cursor-not-allowed'}
            backdrop-blur-sm transition-all shadow-[0_0_20px_rgba(255,255,255,0.3)]
          `}
                >
                    <div className="w-16 h-16 bg-white rounded-full" />
                </motion.button>
                <div className="text-white/60 text-sm font-medium tracking-widest uppercase">
                    {isCameraReady ? 'タップして分解' : '初期化中...'}
                </div>
            </div>
        </div>
    );
};

export default CameraView;
