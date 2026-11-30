import React, { useRef, useState, useEffect, useCallback } from 'react';
import type {
  Mission,
  VisionAnalysisResult,
  MissionValidationResult,
  InferenceEngine,
  DetectedObject,
} from '../types';
import { SAMPLE_PROPS, type SampleProp } from '../data/sampleProps';
import {
  initLocalModel,
  analyzeLocally,
  getLocalModelStatus,
  type LocalModelStatus,
} from '../services/localVisionService';
import {
  Camera,
  Upload,
  AlertCircle,
  ShieldCheck,
  SwitchCamera,
  Play,
  Pause,
  Package,
  Cpu,
  Cloud,
  RotateCcw,
  CheckCircle2,
} from 'lucide-react';

interface CameraCaptureProps {
  onImageReady: (base64Image: string) => void;
  onSubmit: (base64Image: string, isAuto: boolean) => Promise<void> | void;
  isAnalyzing: boolean;
  disabled?: boolean;
  lastVisionResult?: VisionAnalysisResult | null;
  lastValidationResult?: MissionValidationResult | null;
  targetPrompt: string;
  currentMission: Mission;
  hintUsed: boolean;
  engine: InferenceEngine;
  onToggleEngine: (engine: InferenceEngine) => void;
  onLocalResult: (result: {
    vision: VisionAnalysisResult;
    validation: MissionValidationResult;
  }) => void;
}

interface VideoDevice {
  deviceId: string;
  label: string;
}

export const CameraCapture: React.FC<CameraCaptureProps> = ({
  onImageReady,
  onSubmit,
  isAnalyzing,
  disabled = false,
  lastVisionResult,
  lastValidationResult,
  targetPrompt,
  currentMission,
  hintUsed,
  engine,
  onToggleEngine,
  onLocalResult,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [isStarting, setIsStarting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorType, setErrorType] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'webcam' | 'upload' | 'samples'>('webcam');
  const [availableDevices, setAvailableDevices] = useState<VideoDevice[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');

  // Local model status
  const [localStatus, setLocalStatus] = useState<LocalModelStatus>(getLocalModelStatus());
  const [localLiveObject, setLocalLiveObject] = useState<DetectedObject | null>(null);

  // Scan on Demand & Freeze Frame state
  const [isFrozen, setIsFrozen] = useState<boolean>(false);
  const [frozenFrame, setFrozenFrame] = useState<string | null>(null);
  const [isShutterActive, setIsShutterActive] = useState<boolean>(false);
  const [lastScanTimestamp, setLastScanTimestamp] = useState<string>('--:--:--');

  // Optional hands-free auto-scan toggle (OFF by default for deliberate Scan on Demand)
  const [autoDetectEnabled, setAutoDetectEnabled] = useState<boolean>(false);
  const [countdown, setCountdown] = useState<number>(3);

  // Initialize local TensorFlow.js model when in local mode
  useEffect(() => {
    if (engine === 'local') {
      setLocalStatus(getLocalModelStatus());
      initLocalModel((status) => {
        setLocalStatus(status);
      }).catch((err) => {
        console.warn('Local neural model initialization note:', err);
      });
    }
  }, [engine]);

  // Stop camera tracks cleanly
  const stopCameraStream = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch (e) {
          console.warn('Track stop warning:', e);
        }
      });
      setStream(null);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  }, [stream]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, [stopCameraStream]);

  // Bind video element to media stream
  useEffect(() => {
    if (videoRef.current) {
      if (stream) {
        videoRef.current.muted = true;
        videoRef.current.setAttribute('playsinline', 'true');
        videoRef.current.setAttribute('muted', 'true');
        videoRef.current.srcObject = stream;
        videoRef.current
          .play()
          .then(() => setIsCameraActive(true))
          .catch((err) => {
            console.warn('Video play warning:', err);
            setIsCameraActive(true);
          });
      } else {
        videoRef.current.srcObject = null;
      }
    }
  }, [stream]);

  // Enumerate cameras
  const refreshDevices = useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevs = devices
        .filter((d) => d.kind === 'videoinput')
        .map((d, index) => ({
          deviceId: d.deviceId,
          label: d.label || `Camera ${index + 1}`,
        }));
      setAvailableDevices(videoDevs);
    } catch (e) {
      console.warn('Enumerate devices warning:', e);
    }
  }, []);

  // Start Camera with multi-stage fallback constraints
  const startCamera = async (deviceIdToUse?: string) => {
    setErrorMessage(null);
    setErrorType(null);
    setIsStarting(true);
    stopCameraStream();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setIsStarting(false);
      setErrorType('unsupported');
      setErrorMessage(
        window.isSecureContext === false
          ? 'Webcam requires http://localhost or HTTPS. Please open http://localhost:5173.'
          : 'Webcam API is not supported in this browser environment.'
      );
      return;
    }

    const deviceId = deviceIdToUse || selectedDeviceId;

    try {
      let mediaStream: MediaStream;
      try {
        const constraints: MediaStreamConstraints = {
          audio: false,
          video: deviceId
            ? { deviceId: { exact: deviceId } }
            : {
                facingMode: { ideal: 'user' },
                width: { ideal: 1280 },
                height: { ideal: 720 },
              },
        };
        mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      } catch (e1) {
        try {
          mediaStream = await navigator.mediaDevices.getUserMedia({
            audio: false,
            video: { facingMode: 'user' },
          });
        } catch (e2) {
          mediaStream = await navigator.mediaDevices.getUserMedia({
            audio: false,
            video: true,
          });
        }
      }

      setStream(mediaStream);
      setIsCameraActive(true);
      refreshDevices();
    } catch (err: any) {
      console.error('Camera initialization failed:', err);
      setIsCameraActive(false);

      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setErrorType('permission');
        setErrorMessage(
          'Camera access blocked by browser. Click the lock/camera icon in your address bar to Allow.'
        );
      } else if (err.name === 'NotFoundError') {
        setErrorType('notfound');
        setErrorMessage(
          'No camera hardware detected. You can use the "PRESET PROPS" or "FILE UPLOAD" tab.'
        );
      } else if (err.name === 'NotReadableError') {
        setErrorType('inuse');
        setErrorMessage('Camera is currently in use by another app (Zoom, FaceTime). Close other apps.');
      } else {
        setErrorType('unknown');
        setErrorMessage(`Camera hardware error: ${err.message || 'unknown'}.`);
      }
    } finally {
      setIsStarting(false);
    }
  };

  // Helper: Grab single snapshot from current video frame
  const grabFrameBase64 = useCallback((): string | null => {
    if (!videoRef.current || !canvasRef.current) return null;
    const video = videoRef.current;
    if (video.videoWidth === 0 || video.videoHeight === 0) return null;

    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.88);
  }, []);

  // Clear overlay canvas
  const clearOverlayCanvas = useCallback(() => {
    if (overlayCanvasRef.current) {
      const ctx = overlayCanvasRef.current.getContext('2d');
      ctx?.clearRect(0, 0, overlayCanvasRef.current.width, overlayCanvasRef.current.height);
    }
  }, []);

  // Unfreeze frame and return to live video viewfinder
  const handleUnfreeze = useCallback(() => {
    setIsFrozen(false);
    setFrozenFrame(null);
    setLocalLiveObject(null);
    clearOverlayCanvas();
  }, [clearOverlayCanvas]);

  // Reset freeze frame whenever current mission changes
  useEffect(() => {
    handleUnfreeze();
  }, [currentMission.id, handleUnfreeze]);

  // PRIMARY ACTION: Scan on Demand + Freeze Frame
  const handleScanOnDemand = useCallback(async () => {
    if (isAnalyzing || disabled || !isCameraActive || activeTab !== 'webcam') return;

    // 1. Trigger tactical optical shutter flash
    setIsShutterActive(true);
    setTimeout(() => setIsShutterActive(false), 160);

    // 2. Grab current frame
    const frame = grabFrameBase64();
    if (!frame) return;

    // 3. Freeze frame immediately
    setFrozenFrame(frame);
    setIsFrozen(true);
    const timeStr = new Date().toLocaleTimeString();
    setLastScanTimestamp(timeStr);

    // 4. Perform evaluation on the captured frame
    if (engine === 'local') {
      if (canvasRef.current) {
        try {
          const result = await analyzeLocally(canvasRef.current, currentMission, hintUsed);

          // Draw bounding boxes directly on top of the frozen image
          const overlay = overlayCanvasRef.current;
          if (overlay && canvasRef.current) {
            overlay.width = canvasRef.current.width;
            overlay.height = canvasRef.current.height;
            const ctx = overlay.getContext('2d');
            if (ctx) {
              ctx.clearRect(0, 0, overlay.width, overlay.height);

              result.boundingBoxes.forEach((b) => {
                // High contrast TEGAS styling for detection boxes
                ctx.strokeStyle = b.isMatch ? '#00A8B5' : '#FFD100';
                ctx.lineWidth = 4;
                ctx.strokeRect(b.x, b.y, b.width, b.height);

                const tag = `[${b.label.toUpperCase()} ${b.score}%]`;
                ctx.font = 'bold 13px monospace';
                const textWidth = ctx.measureText(tag).width;

                ctx.fillStyle = b.isMatch ? '#00A8B5' : '#FFD100';
                ctx.fillRect(b.x, Math.max(0, b.y - 24), textWidth + 10, 24);

                ctx.fillStyle = '#0A0A0A';
                ctx.fillText(tag, b.x + 5, Math.max(16, b.y - 7));
              });
            }
          }

          onLocalResult({ vision: result.vision, validation: result.validation });
          if (result.vision.detected_objects[0]) {
            setLocalLiveObject(result.vision.detected_objects[0]);
          }
        } catch (e) {
          console.warn('Local scan error on frozen frame:', e);
        }
      }
    } else {
      // Cloud Multimodal API
      onImageReady(frame);
      await onSubmit(frame, false);
    }
  }, [
    isAnalyzing,
    disabled,
    isCameraActive,
    activeTab,
    grabFrameBase64,
    engine,
    currentMission,
    hintUsed,
    onLocalResult,
    onImageReady,
    onSubmit,
  ]);

  // Spacebar hotkey listener for physical kiosk interaction
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeTab !== 'webcam' || !isCameraActive) return;
      if (e.code === 'Space' && (e.target as HTMLElement)?.tagName !== 'INPUT') {
        e.preventDefault();
        if (isFrozen) {
          handleUnfreeze();
        } else {
          handleScanOnDemand();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, isCameraActive, isFrozen, handleScanOnDemand, handleUnfreeze]);

  // Optional Auto-Scan countdown (Cloud Mode only when enabled and not frozen)
  useEffect(() => {
    if (
      engine !== 'cloud' ||
      !isCameraActive ||
      activeTab !== 'webcam' ||
      !autoDetectEnabled ||
      isFrozen ||
      lastValidationResult?.isSuccess ||
      isAnalyzing
    ) {
      return;
    }

    const countdownInterval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          handleScanOnDemand();
          return 3;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(countdownInterval);
  }, [
    engine,
    isCameraActive,
    activeTab,
    autoDetectEnabled,
    isFrozen,
    lastValidationResult?.isSuccess,
    isAnalyzing,
    handleScanOnDemand,
  ]);

  // Optional Local Mode live bounding box overlay (only when autoDetectEnabled and not frozen)
  useEffect(() => {
    if (
      engine !== 'local' ||
      !isCameraActive ||
      activeTab !== 'webcam' ||
      !autoDetectEnabled ||
      isFrozen ||
      lastValidationResult?.isSuccess ||
      isAnalyzing
    ) {
      if (!isFrozen) {
        clearOverlayCanvas();
      }
      return;
    }

    let isMounted = true;
    let inProgress = false;

    const intervalId = setInterval(async () => {
      if (inProgress || !videoRef.current || videoRef.current.videoWidth === 0) return;
      inProgress = true;

      try {
        const result = await analyzeLocally(videoRef.current, currentMission, hintUsed);
        if (!isMounted) return;

        const overlay = overlayCanvasRef.current;
        if (overlay && videoRef.current) {
          if (overlay.width !== videoRef.current.videoWidth) {
            overlay.width = videoRef.current.videoWidth;
            overlay.height = videoRef.current.videoHeight;
          }
          const ctx = overlay.getContext('2d');
          if (ctx) {
            ctx.clearRect(0, 0, overlay.width, overlay.height);

            result.boundingBoxes.forEach((b) => {
              ctx.strokeStyle = b.isMatch ? '#00A8B5' : '#FFD100';
              ctx.lineWidth = 3;
              ctx.strokeRect(b.x, b.y, b.width, b.height);

              const tag = `[${b.label.toUpperCase()} ${b.score}%]`;
              ctx.font = 'bold 12px monospace';
              const textWidth = ctx.measureText(tag).width;

              ctx.fillStyle = b.isMatch ? '#00A8B5' : '#FFD100';
              ctx.fillRect(b.x, Math.max(0, b.y - 20), textWidth + 8, 20);

              ctx.fillStyle = '#0A0A0A';
              ctx.fillText(tag, b.x + 4, Math.max(14, b.y - 5));
            });
          }
        }

        // When a match is found in auto-scan mode, automatically freeze frame!
        if (result.validation.isSuccess) {
          const snapshot = grabFrameBase64();
          if (snapshot) {
            setFrozenFrame(snapshot);
            setIsFrozen(true);
          }
          onLocalResult({ vision: result.vision, validation: result.validation });
        } else if (result.vision.detected_objects[0]) {
          setLocalLiveObject(result.vision.detected_objects[0]);
        }
      } catch (e) {
        console.warn('Local frame inference error:', e);
      } finally {
        inProgress = false;
      }
    }, 320);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, [
    engine,
    isCameraActive,
    activeTab,
    autoDetectEnabled,
    isFrozen,
    lastValidationResult?.isSuccess,
    isAnalyzing,
    currentMission,
    hintUsed,
    onLocalResult,
    grabFrameBase64,
    clearOverlayCanvas,
  ]);

  // Handle uploaded file
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setErrorMessage('Accepted image formats: JPEG, PNG, or WebP.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage('Image size exceeds 10MB limit.');
      return;
    }

    setErrorMessage(null);
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      onImageReady(dataUrl);
      setFrozenFrame(dataUrl);
      setIsFrozen(true);
      setLastScanTimestamp(new Date().toLocaleTimeString());

      if (engine === 'local') {
        const img = new Image();
        img.onload = async () => {
          const res = await analyzeLocally(img, currentMission, hintUsed);
          onLocalResult({ vision: res.vision, validation: res.validation });
        };
        img.src = dataUrl;
      } else {
        onSubmit(dataUrl, false);
      }
    };
    reader.readAsDataURL(file);
  };

  // Handle preset sample prop test
  const handleSelectSampleProp = (prop: SampleProp) => {
    if (isAnalyzing || disabled) return;
    setErrorMessage(null);
    const base64 = prop.generateBase64();
    onImageReady(base64);
    setFrozenFrame(base64);
    setIsFrozen(true);
    setLastScanTimestamp(new Date().toLocaleTimeString());

    if (engine === 'local') {
      const img = new Image();
      img.onload = async () => {
        const res = await analyzeLocally(img, currentMission, hintUsed);
        onLocalResult({ vision: res.vision, validation: res.validation });
      };
      img.src = base64;
    } else {
      onSubmit(base64, false);
    }
  };

  const detectedPrimary =
    engine === 'local' ? localLiveObject || lastVisionResult?.detected_objects?.[0] : lastVisionResult?.detected_objects?.[0];

  return (
    <div className="w-full flex flex-col items-center">
      {/* Hidden processing canvas */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Top Source Tabs & Engine Switcher */}
      <div className="w-full flex flex-wrap items-center justify-between border-b-2 border-[#0A0A0A] pb-3 mb-4 gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setActiveTab('webcam');
              if (!isCameraActive) startCamera();
            }}
            className={`px-3 md:px-4 py-2 font-mono text-xs uppercase tracking-wider font-bold transition-none border-2 border-[#0A0A0A] cursor-pointer ${
              activeTab === 'webcam'
                ? 'bg-[#0A0A0A] text-white shadow-[2px_2px_0px_#0A0A0A]'
                : 'bg-white text-[#0A0A0A] hover:bg-slate-100 shadow-[2px_2px_0px_#0A0A0A]'
            }`}
          >
            LIVE WEBCAM
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('samples');
              stopCameraStream();
            }}
            className={`px-3 md:px-4 py-2 font-mono text-xs uppercase tracking-wider font-bold transition-none border-2 border-[#0A0A0A] cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'samples'
                ? 'bg-[#0A0A0A] text-white shadow-[2px_2px_0px_#0A0A0A]'
                : 'bg-white text-[#0A0A0A] hover:bg-slate-100 shadow-[2px_2px_0px_#0A0A0A]'
            }`}
          >
            <Package className="w-3.5 h-3.5 text-[#E31B23]" />
            <span>PRESET PROPS</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('upload');
              stopCameraStream();
            }}
            className={`px-3 md:px-4 py-2 font-mono text-xs uppercase tracking-wider font-bold transition-none border-2 border-[#0A0A0A] cursor-pointer ${
              activeTab === 'upload'
                ? 'bg-[#0A0A0A] text-white shadow-[2px_2px_0px_#0A0A0A]'
                : 'bg-white text-[#0A0A0A] hover:bg-slate-100 shadow-[2px_2px_0px_#0A0A0A]'
            }`}
          >
            FILE UPLOAD
          </button>

          <button
            type="button"
            onClick={() => onToggleEngine(engine === 'local' ? 'cloud' : 'local')}
            title="Toggle between Local Edge Model and Cloud API"
            className={`px-3 md:px-4 py-2 font-mono text-xs uppercase tracking-wider font-black transition-none border-2 border-[#0A0A0A] cursor-pointer flex items-center gap-1.5 shadow-[2px_2px_0px_#0A0A0A] ${
              engine === 'local'
                ? 'bg-[#00A8B5] text-white hover:bg-[#00939e]'
                : 'bg-[#E31B23] text-white hover:bg-[#c9151c]'
            }`}
          >
            {engine === 'local' ? (
              <Cpu className="w-3.5 h-3.5 text-white" />
            ) : (
              <Cloud className="w-3.5 h-3.5 text-white" />
            )}
            <span>{engine === 'local' ? 'ENGINE: LOCAL ⚡' : 'ENGINE: CLOUD ☁'}</span>
          </button>
        </div>

        {/* Diagnostic indicator */}
        <div className="font-mono text-xs font-bold text-slate-600 flex items-center gap-2">
          <span className="w-2 h-2 bg-[#00A8B5]" />
          <span>STATUS: {isFrozen ? 'FRAME FROZEN' : isCameraActive ? 'LIVE PREVIEW' : 'STANDBY'}</span>
        </div>
      </div>

      {/* Main Viewport Container */}
      <div className="relative w-full aspect-[16/10] bg-[#0A0A0A] border-4 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] flex flex-col justify-between overflow-hidden">
        {/* TEGAS Tri-Color Corner Brackets */}
        <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-[#E31B23] z-30 pointer-events-none" />
        <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-[#FFD100] z-30 pointer-events-none" />
        <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-[#00A8B5] z-30 pointer-events-none" />
        <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-white z-30 pointer-events-none" />

        {/* Video feed element (always mounted when active) */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Frozen Frame Image overlay when captured */}
        {isFrozen && frozenFrame && (
          <img
            src={frozenFrame}
            alt="Captured Still Frame"
            className="absolute inset-0 w-full h-full object-cover z-10"
          />
        )}

        {/* Camera Shutter Flash visual feedback */}
        {isShutterActive && (
          <div className="absolute inset-0 bg-white z-40 pointer-events-none transition-opacity duration-150" />
        )}

        {/* Real-time / Frozen Bounding Box Canvas Overlay */}
        <canvas
          ref={overlayCanvasRef}
          className={`absolute inset-0 w-full h-full pointer-events-none z-20 ${
            isCameraActive && activeTab === 'webcam' ? 'block' : 'hidden'
          }`}
        />

        {/* Viewport UI Layer */}
        {isCameraActive && activeTab === 'webcam' ? (
          <>
            {/* Top Telemetry Header Bar */}
            <div className="relative z-30 w-full bg-white/95 text-[#0A0A0A] border-b-2 border-[#0A0A0A] px-3 py-1.5 flex items-center justify-between text-[11px] font-mono">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5 text-[#E31B23] font-bold">
                  <span className={`w-2.5 h-2.5 ${isFrozen ? 'bg-[#FFD100]' : 'bg-[#E31B23]'}`} />
                  {isFrozen ? '[CAMERA: FROZEN FRAME]' : '[CAMERA: LIVE STREAM]'}
                </span>
                <span className="text-slate-600 font-bold hidden sm:inline">
                  {isFrozen ? `CAPTURED AT ${lastScanTimestamp}` : '1280x720 30FPS'}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="hidden sm:inline font-bold">TARGET: "{targetPrompt}"</span>
                <span className={engine === 'local' ? 'text-[#00A8B5] font-black' : 'text-[#E31B23] font-black'}>
                  {engine === 'local'
                    ? `EDGE MODEL: ${localStatus.toUpperCase()}`
                    : `API: ROOTSYS`}
                </span>
              </div>
            </div>

            {/* Central Optical Focus Reticle & Scanning Banner */}
            <div className="absolute inset-12 md:inset-16 border-2 border-dashed border-white/60 pointer-events-none z-30 flex flex-col justify-between p-2">
              <div className="text-[10px] font-mono text-white font-bold tracking-wider bg-[#0A0A0A]/85 px-2 py-0.5 inline-block self-start border border-white/30">
                {isFrozen
                  ? 'TEGAS_STILL_FRAME // SCAN EVALUATED'
                  : 'TEGAS_FOCUS_ZONE // ALIGN OBJECT IN VIEW & SCAN'}
              </div>

              {isAnalyzing && (
                <div className="self-center bg-[#FFD100] border-2 border-[#0A0A0A] text-[#0A0A0A] px-5 py-2.5 font-mono text-xs md:text-sm font-black uppercase tracking-wider shadow-[3px_3px_0px_#0A0A0A]">
                  AI EVALUATING CAPTURED FRAME...
                </div>
              )}
            </div>

            {/* Bottom Telemetry Readout */}
            <div className="relative z-30 w-full bg-white/95 border-t-2 border-[#0A0A0A] p-3 font-mono text-xs text-[#0A0A0A]">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                <div>
                  <div className="text-slate-500 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                    {engine === 'local'
                      ? 'LOCAL EDGE DETECTION (<25MS):'
                      : 'CLOUD VLM VISION ANALYSIS:'}
                  </div>
                  {detectedPrimary ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-white font-black text-sm uppercase bg-[#0A0A0A] px-2 py-0.5 border border-[#0A0A0A]">
                        OBJECT: {detectedPrimary.label}
                      </span>
                      {detectedPrimary.visible_features?.slice(0, 2).map((feat, idx) => (
                        <span key={idx} className="text-slate-800 text-[11px] bg-slate-100 px-1.5 py-0.5 border border-slate-300 font-medium">
                          • {feat}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div className="text-slate-600 font-sans italic text-xs">
                      {isFrozen
                        ? 'Frame captured. Review the AI prediction below or tap Unfreeze to scan again.'
                        : 'Hold an object inside the focus area, then tap "SCAN OBJECT NOW".'}
                    </div>
                  )}
                </div>

                {/* Match Status Badge */}
                <div className="shrink-0">
                  {lastValidationResult?.isSuccess ? (
                    <span className="bg-[#00A8B5] text-white px-3 py-1 font-black text-xs uppercase tracking-wider border-2 border-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A]">
                      ✓ MATCH CONFIRMED (+{lastValidationResult.scoreAwarded} PTS)
                    </span>
                  ) : isFrozen && lastValidationResult && !lastValidationResult.isInconclusive ? (
                    <span className="bg-[#FFF1F2] border-2 border-[#E31B23] text-[#E31B23] px-3 py-1 text-xs font-bold uppercase">
                      DIFFERENT OBJECT - TRY ANOTHER
                    </span>
                  ) : isFrozen ? (
                    <span className="bg-[#FFD100] border-2 border-[#0A0A0A] text-[#0A0A0A] px-3 py-1 text-xs font-bold uppercase">
                      FRAME FROZEN
                    </span>
                  ) : autoDetectEnabled ? (
                    <span className="bg-[#F8FAFC] border-2 border-[#0A0A0A] text-[#0A0A0A] px-3 py-1 text-xs font-bold">
                      {engine === 'local' ? 'AUTO-RADAR ACTIVE' : `AUTO-SCAN IN ${countdown}S`}
                    </span>
                  ) : (
                    <span className="bg-[#F8FAFC] border-2 border-[#0A0A0A] text-[#0A0A0A] px-3 py-1 text-xs font-bold">
                      SCAN ON DEMAND READY
                    </span>
                  )}
                </div>
              </div>
            </div>
          </>
        ) : activeTab === 'webcam' ? (
          /* Camera Inactive State */
          <div className="relative z-10 w-full h-full bg-[#F8FAFC] flex flex-col items-center justify-center p-6 text-center font-sans text-[#0A0A0A]">
            <div className="w-16 h-16 bg-[#FFD100] border-2 border-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A] flex items-center justify-center mb-4 text-[#0A0A0A]">
              <Camera className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-black text-[#0A0A0A] mb-1 uppercase tracking-tight font-mono">
              OPTICAL SENSOR STANDBY
            </h3>
            <p className="text-xs text-slate-600 max-w-sm mb-6 leading-relaxed">
              Activate the camera stream to enable computer vision recognition.
              {engine === 'local'
                ? ' Running in Local Mode for instant zero-latency detection directly on your device.'
                : ' Running in Cloud Mode with deep VLM reasoning.'}
            </p>
            <button
              type="button"
              onClick={() => startCamera()}
              disabled={disabled || isStarting}
              className="px-8 py-3.5 bg-[#E31B23] hover:bg-[#c9151c] text-white font-mono font-black text-sm tracking-wider uppercase border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] cursor-pointer disabled:opacity-50 active:translate-x-0.5 active:translate-y-0.5 transition-none"
            >
              {isStarting ? 'INITIALIZING HARDWARE...' : 'ACTIVATE CAMERA FEED'}
            </button>
          </div>
        ) : activeTab === 'samples' ? (
          /* Preset Props Grid State */
          <div className="relative z-10 w-full h-full bg-[#F4F6F9] p-4 flex flex-col justify-between overflow-y-auto font-sans text-[#0A0A0A]">
            <div>
              <div className="flex items-center justify-between border-b-2 border-[#0A0A0A] pb-2 mb-3">
                <div className="flex items-center gap-1.5 text-xs text-[#E31B23] font-black uppercase font-mono">
                  <Package className="w-4 h-4" />
                  <span>PRESET STEM LAB PROBES (RAPID TESTING)</span>
                </div>
                <span className="text-[10px] font-mono text-slate-600 font-bold">1-CLICK EVALUATION</span>
              </div>
              <p className="text-xs text-slate-600 mb-3">
                Select an everyday probe below to test against current mission criteria without needing a physical webcam:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {SAMPLE_PROPS.map((prop) => (
                  <div
                    key={prop.id}
                    className="p-3 bg-white border-2 border-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A] flex flex-col justify-between text-left"
                  >
                    <div>
                      <div className="text-[10px] text-[#E31B23] font-mono font-black uppercase tracking-wider mb-0.5">
                        [{prop.category}]
                      </div>
                      <div className="text-xs font-black text-[#0A0A0A] mb-1 uppercase">
                        {prop.name}
                      </div>
                      <p className="text-[11px] text-slate-600 line-clamp-2 mb-3">
                        {prop.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSelectSampleProp(prop)}
                      disabled={isAnalyzing || disabled}
                      className="w-full py-2 px-2 bg-[#0A0A0A] hover:bg-[#E31B23] text-white text-[11px] font-mono font-bold uppercase cursor-pointer disabled:opacity-50 transition-none"
                    >
                      {isAnalyzing ? 'ANALYZING...' : `TEST PROBE (${engine.toUpperCase()})`}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="text-[10px] font-mono text-slate-500 text-center pt-2 border-t border-slate-300 mt-2 font-bold">
              Probes evaluate immediately via {engine === 'local' ? 'Local Edge Model' : 'Cloud Vision API'}.
            </div>
          </div>
        ) : (
          /* Upload State */
          <div className="relative z-10 w-full h-full bg-[#F8FAFC] flex flex-col items-center justify-center p-6 text-center font-sans text-[#0A0A0A]">
            <div className="w-16 h-16 bg-[#00A8B5] text-white border-2 border-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A] flex items-center justify-center mb-4">
              <Upload className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-black text-[#0A0A0A] mb-1 uppercase tracking-tight font-mono">
              IMAGE FILE INGESTION
            </h3>
            <p className="text-xs text-slate-600 max-w-sm mb-6 leading-relaxed">
              Upload an everyday object photo (JPEG, PNG, WebP up to 10MB) to evaluate against the
              current mission.
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={disabled || isAnalyzing}
              className="px-8 py-3.5 bg-[#0A0A0A] hover:bg-[#E31B23] text-white font-mono font-black text-sm tracking-wider uppercase border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] cursor-pointer transition-none active:translate-x-0.5 active:translate-y-0.5"
            >
              SELECT IMAGE FILE
            </button>
          </div>
        )}
      </div>

      {/* PRIMARY KIOSK CONTROLS: SCAN ON DEMAND & FREEZE FRAME BAR */}
      {isCameraActive && activeTab === 'webcam' && (
        <div className="w-full mt-3">
          {!isFrozen ? (
            /* LIVE STATE: Large Tactile "SCAN OBJECT NOW" Button */
            <div className="flex flex-col sm:flex-row items-stretch gap-2.5">
              <button
                type="button"
                onClick={handleScanOnDemand}
                disabled={isAnalyzing || isStarting}
                className="flex-1 py-4 px-6 bg-[#E31B23] hover:bg-[#c9151c] text-white font-mono font-black text-sm md:text-base tracking-wider uppercase border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] flex items-center justify-center gap-3 cursor-pointer disabled:opacity-50 active:translate-x-0.5 active:translate-y-0.5 transition-none"
              >
                <Camera className="w-5 h-5 text-[#FFD100]" />
                <span>📸 SCAN OBJECT NOW</span>
                <span className="text-[11px] bg-[#0A0A0A] text-[#FFD100] px-2 py-0.5 border border-[#FFD100] font-normal hidden sm:inline">
                  SPACEBAR
                </span>
              </button>

              <button
                type="button"
                onClick={() => setAutoDetectEnabled(!autoDetectEnabled)}
                className={`px-4 py-3 font-mono text-xs uppercase font-black border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] flex items-center justify-center gap-2 cursor-pointer transition-none ${
                  autoDetectEnabled
                    ? 'bg-[#FFD100] text-[#0A0A0A]'
                    : 'bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                {autoDetectEnabled ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>AUTO-RADAR: ON</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>AUTO-RADAR: OFF (ON DEMAND)</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            /* FROZEN STATE: Unfreeze / Retake / Scan Again Controls */
            <div className="flex flex-col sm:flex-row items-stretch gap-2.5 font-mono">
              <div className="flex-1 p-3 bg-white border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {lastValidationResult?.isSuccess ? (
                    <CheckCircle2 className="w-5 h-5 text-[#00A8B5] shrink-0" />
                  ) : (
                    <span className="w-3 h-3 bg-[#E31B23] border border-[#0A0A0A] shrink-0" />
                  )}
                  <span className="font-black text-xs uppercase text-[#0A0A0A]">
                    {lastValidationResult?.isSuccess
                      ? `MATCH CONFIRMED! (+${lastValidationResult.scoreAwarded} PTS)`
                      : isAnalyzing
                      ? 'AI EVALUATING CAPTURED FRAME...'
                      : 'FRAME FROZEN // REVIEW EVALUATION BELOW'}
                  </span>
                </div>
                <span className="text-[10px] text-slate-500 font-bold hidden sm:inline">
                  AT {lastScanTimestamp}
                </span>
              </div>

              <button
                type="button"
                onClick={handleUnfreeze}
                disabled={isAnalyzing}
                className="py-3 px-6 bg-[#0A0A0A] hover:bg-[#E31B23] text-white font-mono font-black text-xs md:text-sm tracking-wider uppercase border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transition-none active:translate-x-0.5 active:translate-y-0.5"
              >
                <RotateCcw className="w-4 h-4 text-[#FFD100]" />
                <span>🔄 UNFREEZE & SCAN AGAIN</span>
                <span className="text-[10px] text-slate-300 font-normal hidden sm:inline">(SPACE)</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Multi-Device Selector Bar */}
      {isCameraActive && availableDevices.length > 1 && (
        <div className="w-full mt-3 bg-white border-2 border-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A] px-3 py-2 flex items-center justify-between text-xs font-mono">
          <div className="flex items-center gap-1.5 text-[#0A0A0A] font-bold">
            <SwitchCamera className="w-3.5 h-3.5 text-[#E31B23]" />
            <span>INPUT DEVICE:</span>
          </div>
          <select
            value={selectedDeviceId}
            onChange={(e) => {
              setSelectedDeviceId(e.target.value);
              startCamera(e.target.value);
            }}
            className="bg-[#F8FAFC] border border-[#0A0A0A] text-[#0A0A0A] px-2 py-1 text-xs focus:outline-none"
          >
            {availableDevices.map((d) => (
              <option key={d.deviceId} value={d.deviceId}>
                {d.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Diagnostic Alert Box */}
      {errorMessage && (
        <div className="w-full mt-3 p-3 bg-rose-50 border-2 border-[#E31B23] text-[#E31B23] text-xs font-mono flex items-start justify-between gap-3 shadow-[2px_2px_0px_#E31B23]">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-[#E31B23] shrink-0 mt-0.5" />
            <div>
              <div className="font-bold uppercase">
                [HARDWARE NOTICE{errorType ? `: ${errorType.toUpperCase()}` : ''}]
              </div>
              <div className="text-slate-800">{errorMessage}</div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => startCamera()}
              className="px-3 py-1 bg-[#E31B23] text-white font-bold uppercase cursor-pointer"
            >
              RETRY
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('samples');
                stopCameraStream();
              }}
              className="px-3 py-1 bg-[#0A0A0A] text-white font-bold uppercase cursor-pointer"
            >
              USE PROBES
            </button>
          </div>
        </div>
      )}

      {/* Privacy Guarantee Note */}
      <div className="w-full mt-3 flex items-center justify-between text-[11px] font-mono text-slate-500 border-t border-slate-300 pt-2 font-medium">
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#00A8B5]" />
          <span>DATA PRIVACY: IN-MEMORY EPHEMERAL INFERENCE // NO STORAGE</span>
        </span>
        <span className="font-bold text-[#0A0A0A]">TEGAS SARAWAK STEM</span>
      </div>
    </div>
  );
};
