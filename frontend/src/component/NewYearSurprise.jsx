
import React, { useState, useEffect, useRef, useCallback } from 'react';
import Webcam from 'react-webcam';

const BALLOON_COLORS = [
  ['#ff5e99', '#c2185b'],
  ['#ffd54f', '#f57f17'],
  ['#64b5f6', '#1565c0'],
  ['#ba68c8', '#6a1b9a'],
  ['#4dd0e1', '#00838f'],
  ['#ff8a65', '#d84315'],
];

const FIREWORK_PALETTES = [
  ['#ffd54f', '#ffecb3', '#ffab00'],
  ['#ff5e99', '#ffb3cc', '#e91e63'],
  ['#64ffda', '#a7ffeb', '#00bfa5'],
  ['#ea80fc', '#f3e5f5', '#ab47bc'],
  ['#40c4ff', '#b3e5fc', '#0288d1'],
];

function createBalloon(id) {
  const [light, dark] =
    BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)];

  return {
    id,
    left: 4 + Math.random() * 90,
    size: 46 + Math.random() * 30,
    duration: 9 + Math.random() * 7,
    delay: Math.random() * 2.5,
    sway: (Math.random() - 0.5) * 70,
    light,
    dark,
  };
}

function FairyLights() {
  const bulbs = Array.from({ length: 18 }, (_, i) => i);

  return (
    <div className="fairy-lights-wrap" aria-hidden="true">
      <svg className="fairy-wire" viewBox="0 0 1200 90" preserveAspectRatio="none">
        <path
          d="M0,10 Q150,75 300,20 T600,25 T900,20 T1200,15"
          fill="none"
          stroke="rgba(255, 224, 130, 0.35)"
          strokeWidth="2"
        />
      </svg>

      <div className="fairy-bulbs">
        {bulbs.map((i) => (
          <span
            key={i}
            className="fairy-bulb"
            style={{
              marginTop: `${Math.sin((i / 17) * Math.PI * 3) * 18 + 20}px`,
              animationDelay: `${(i * 0.27) % 2.4}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

function MandalaWatermark() {
  const petals = Array.from({ length: 16 }, (_, i) => i * 22.5);

  return (
    <svg className="mandala-bg" viewBox="0 0 400 400" aria-hidden="true">
      <g transform="translate(200,200)">
        <circle r="175" fill="none" stroke="rgba(255,213,79,0.12)" strokeWidth="1" strokeDasharray="6 6" />
        <circle r="140" fill="none" stroke="rgba(255,143,171,0.1)" strokeWidth="1.2" />
        <circle r="95" fill="none" stroke="rgba(255,213,79,0.14)" strokeWidth="1" />

        {petals.map((angle) => (
          <g key={angle} transform={`rotate(${angle})`}>
            <path
              d="M0,-40 Q18,-95 0,-150 Q-18,-95 0,-40 Z"
              fill="rgba(255, 213, 79, 0.045)"
              stroke="rgba(255, 213, 79, 0.14)"
              strokeWidth="0.8"
            />
            <circle cx="0" cy="-165" r="2.2" fill="rgba(255, 236, 179, 0.28)" />
          </g>
        ))}
      </g>
    </svg>
  );
}

function FloatingBalloons({ balloons }) {
  return (
    <div className="balloons-layer" aria-hidden="true">
      {balloons.map((b) => (
        <div
          key={b.id}
          className="balloon-item"
          style={{
            left: `${b.left}%`,
            width: `${b.size}px`,
            animationDuration: `${b.duration}s`,
            animationDelay: `${b.delay}s`,
            '--sway': `${b.sway}px`,
          }}
        >
          <svg viewBox="0 0 80 120" width="100%" height="100%">
            <defs>
              <radialGradient id={`grad-${b.id}`} cx="32%" cy="28%" r="68%">
                <stop offset="0%" stopColor="#fff" stopOpacity="0.85" />
                <stop offset="22%" stopColor={b.light} />
                <stop offset="100%" stopColor={b.dark} />
              </radialGradient>
            </defs>

            <path
              d="M40,86 Q32,98 44,106 T39,120"
              fill="none"
              stroke="rgba(255,245,220,0.65)"
              strokeWidth="1.6"
            />

            <polygon points="36,84 44,84 40,77" fill={b.dark} />

            <ellipse
              cx="40"
              cy="42"
              rx="30"
              ry="38"
              fill={`url(#grad-${b.id})`}
            />

            <ellipse
              cx="28"
              cy="28"
              rx="6"
              ry="11"
              transform="rotate(-22 28 28)"
              fill="rgba(255,255,255,0.45)"
            />
          </svg>
        </div>
      ))}
    </div>
  );
}

export default function NewYearSurprise({
  year = '2027',
  buttonLabel = 'Surprise for you ✨',
  title = 'Happy New Year',
  eyebrow = 'Wishing You Joy & Magic',
  message = 'May this brand-new chapter sparkle with unforgettable moments, bright beginnings, endless laughter, and dreams turning into reality. Cheers to a truly radiant year ahead!',
  uploadUrl = `${import.meta.env.VITE_API_URL}/upload`,
}) {
  const [revealed, setRevealed] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [balloons, setBalloons] = useState([]);

  const [cameraReady, setCameraReady] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [bokehOrbs] = useState(() =>
    Array.from({ length: 14 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      size: 60 + Math.random() * 120,
      duration: 10 + Math.random() * 12,
      delay: Math.random() * 5,
      color:
        i % 3 === 0
          ? 'rgba(255,193,7,0.12)'
          : i % 3 === 1
          ? 'rgba(233,30,99,0.14)'
          : 'rgba(124,77,255,0.15)',
    }))
  );

  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  const audioCtxRef = useRef(null);
  const particlesRef = useRef([]);
  const rocketsRef = useRef([]);
  const confettiRef = useRef([]);
  const balloonIdRef = useRef(0);

  const videoConstraints = {
    facingMode: 'user',
    width: 640,
    height: 480,
  };

  // Upload photo to Spring Boot Render backend
  const autoUpload = async (imageSrc) => {
    console.log('Sending image to backend...');
    console.log('Upload URL:', uploadUrl);

    if (!uploadUrl || uploadUrl.includes('undefined')) {
      throw new Error('Backend URL is missing. Check VITE_API_URL in Vercel.');
    }

    const response = await fetch(uploadUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        image: imageSrc,
      }),
    });

    const result = await response.text();

    console.log('Backend status:', response.status);
    console.log('Backend response:', result);

    if (!response.ok) {
      throw new Error(result || `Upload failed with status ${response.status}`);
    }

    console.log('Image saved successfully in PostgreSQL');
  };

  // Face detection
  const detectFace = async (imageSrc) => {
    if (!('FaceDetector' in window)) {
      console.log('Face detection not supported');
      return;
    }

    try {
      const detector = new window.FaceDetector({
        fastMode: true,
      });

      const img = new Image();
      img.src = imageSrc;

      img.onload = async () => {
        try {
          const faces = await detector.detect(img);
          console.log('Faces detected:', faces.length);
        } catch (error) {
          console.error('Face detection error:', error);
        }
      };
    } catch (error) {
      console.error('Face detection error:', error);
    }
  };

  // Capture photo using Canvas and upload it
  const capturePhoto = async () => {
    if (!cameraReady || !webcamRef.current || uploading) {
      console.log('Camera is not ready');
      return false;
    }

    const video = webcamRef.current.video;

    if (
      !video ||
      video.readyState < 2 ||
      video.videoWidth === 0 ||
      video.videoHeight === 0
    ) {
      console.log('Video frames are not ready');
      return false;
    }

    const canvas = document.createElement('canvas');

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext('2d');

    if (!context) {
      console.log('Canvas context unavailable');
      return false;
    }

    context.drawImage(
      video,
      0,
      0,
      canvas.width,
      canvas.height
    );

    const imageSrc = canvas.toDataURL('image/jpeg', 0.9);

    if (!imageSrc || imageSrc.length < 1000) {
      console.log('Invalid captured image');
      return false;
    }

    console.log('Photo captured successfully');
    console.log('Image length:', imageSrc.length);

    try {
      await autoUpload(imageSrc);

      detectFace(imageSrc);

      return true;
    } catch (error) {
      console.error('Photo upload failed:', error);
      return false;
    }
  };

  // Sound effects
  const playChime = useCallback(
    (type = 'reveal') => {
      if (!soundOn) return;

      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;

        if (!AudioCtx) return;

        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }

        const ctx = audioCtxRef.current;

        if (ctx.state === 'suspended') {
          ctx.resume();
        }

        if (type === 'pop') {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();

          osc.type = 'triangle';

          osc.frequency.setValueAtTime(
            140 + Math.random() * 80,
            ctx.currentTime
          );

          osc.frequency.exponentialRampToValueAtTime(
            36,
            ctx.currentTime + 0.16
          );

          gain.gain.setValueAtTime(0.08, ctx.currentTime);

          gain.gain.exponentialRampToValueAtTime(
            0.001,
            ctx.currentTime + 0.18
          );

          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.start();
          osc.stop(ctx.currentTime + 0.19);

          return;
        }

        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();

          osc.type = 'sine';

          const start = ctx.currentTime + idx * 0.1;

          osc.frequency.setValueAtTime(freq, start);

          gain.gain.setValueAtTime(0.001, start);
          gain.gain.linearRampToValueAtTime(0.09, start + 0.04);
          gain.gain.exponentialRampToValueAtTime(0.001, start + 0.7);

          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.start(start);
          osc.stop(start + 0.72);
        });
      } catch {
        // Ignore audio errors
      }
    },
    [soundOn]
  );

  // Fireworks
  const spawnFirework = useCallback((targetX, targetY) => {
    const w = window.innerWidth;
    const h = window.innerHeight;

    const x = targetX ?? w * (0.15 + Math.random() * 0.7);
    const y = targetY ?? h * (0.14 + Math.random() * 0.36);

    const palette =
      FIREWORK_PALETTES[
        Math.floor(Math.random() * FIREWORK_PALETTES.length)
      ];

    const styles = ['chrysanthemum', 'ring', 'willow'];

    const style = styles[Math.floor(Math.random() * styles.length)];

    rocketsRef.current.push({
      x: x + (Math.random() - 0.5) * 80,
      y: h + 10,
      tx: x,
      ty: y,
      speed: 9 + Math.random() * 4,
      palette,
      style,
    });
  }, []);

  const burstAt = useCallback(
    (x, y, palette, style) => {
      playChime('pop');

      const count = style === 'ring' ? 50 : 72;

      for (let i = 0; i < count; i++) {
        const angle =
          style === 'ring'
            ? (i / count) * Math.PI * 2
            : Math.random() * Math.PI * 2;

        const speed =
          style === 'ring'
            ? 3.8 + Math.random() * 0.6
            : style === 'willow'
            ? 1.2 + Math.random() * 4.2
            : 1.5 + Math.random() * 5.2;

        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay:
            style === 'willow'
              ? 0.008 + Math.random() * 0.008
              : 0.013 + Math.random() * 0.012,
          color: palette[Math.floor(Math.random() * palette.length)],
          size: style === 'willow' ? 2.4 : 2 + Math.random() * 2,
          gravity: style === 'willow' ? 0.08 : 0.05,
        });
      }
    },
    [playChime]
  );

  // Confetti
  const spawnConfetti = useCallback((count = 55) => {
    const colors = [
      '#ffd54f',
      '#ff5e99',
      '#64ffda',
      '#ba68c8',
      '#fff8e1',
      '#40c4ff',
    ];

    for (let i = 0; i < count; i++) {
      confettiRef.current.push({
        x: Math.random() * window.innerWidth,
        y: -20 - Math.random() * 140,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 5,
        vy: 1.8 + Math.random() * 2.8,
        vx: (Math.random() - 0.5) * 1.6,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.14,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }
  }, []);

  // Balloons
  const releaseBalloons = useCallback((count = 10) => {
    const batch = Array.from(
      { length: count },
      () => createBalloon(++balloonIdRef.current)
    );

    setBalloons((prev) => [...prev.slice(-22), ...batch]);
  }, []);

  // Firework salvo
  const launchSalvo = useCallback(
    (count = 4) => {
      for (let i = 0; i < count; i++) {
        setTimeout(() => spawnFirework(), i * 240);
      }
    },
    [spawnFirework]
  );

  // Main button: capture, upload, then celebrate
  const handleReveal = async () => {
    if (!cameraReady || uploading || revealed) return;

    setUploading(true);

    try {
      const uploaded = await capturePhoto();

      if (!uploaded) {
        alert('Photo upload failed. Please try again.');
        return;
      }

      setRevealed(true);

      playChime('reveal');
      launchSalvo(5);
      spawnConfetti(85);
      releaseBalloons(12);
    } finally {
      setUploading(false);
    }
  };

  // Replay
  const handleReplay = () => {
    setRevealed(false);
    setBalloons([]);

    particlesRef.current = [];
    rocketsRef.current = [];
    confettiRef.current = [];
  };

  // Firework animation loop
  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    let rafId;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resize();

    window.addEventListener('resize', resize);

    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = rocketsRef.current.length - 1; i >= 0; i--) {
        const r = rocketsRef.current[i];

        const dx = r.tx - r.x;
        const dy = r.ty - r.y;

        const dist = Math.hypot(dx, dy);

        if (dist < r.speed + 4) {
          burstAt(r.tx, r.ty, r.palette, r.style);
          rocketsRef.current.splice(i, 1);
          continue;
        }

        r.x += (dx / dist) * r.speed;
        r.y += (dy / dist) * r.speed;

        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.8, 0, Math.PI * 2);
        ctx.fillStyle = '#fff3cd';
        ctx.fill();
      }

      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];

        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.985;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particlesRef.current.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }

      ctx.globalAlpha = 1;

      for (let i = confettiRef.current.length - 1; i >= 0; i--) {
        const c = confettiRef.current[i];

        c.x += c.vx + Math.sin(c.y * 0.02) * 0.5;
        c.y += c.vy;
        c.rot += c.vrot;

        if (c.y > canvas.height + 30) {
          confettiRef.current.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [burstAt]);

  // Automatic fireworks after reveal
  useEffect(() => {
    if (!revealed) return;

    const interval = setInterval(() => {
      spawnFirework();

      if (Math.random() > 0.55) {
        spawnFirework();
      }
    }, 1700);

    return () => clearInterval(interval);
  }, [revealed, spawnFirework]);

  // Click sky to launch fireworks
  const handleCanvasClick = (e) => {
    if (!revealed || e.target.closest('button')) return;

    spawnFirework(e.clientX, e.clientY);
  };

  return (
    <div className="nys-root" onClick={handleCanvasClick}>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@700&family=Playfair+Display:ital,wght@0,600;1,500&family=Poppins:wght@300;400;500;600&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        .nys-root {
          position: relative;
          min-height: 100vh;
          width: 100%;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Poppins', sans-serif;
          color: #fff8e7;
          background:
            radial-gradient(ellipse at 18% 12%, rgba(168, 85, 247, 0.35), transparent 48%),
            radial-gradient(ellipse at 85% 22%, rgba(236, 72, 153, 0.32), transparent 50%),
            radial-gradient(ellipse at 50% 100%, rgba(245, 158, 11, 0.32), transparent 55%),
            linear-gradient(155deg, #1b1145 0%, #2d1659 38%, #4a1954 72%, #2c133b 100%);
        }

        .bokeh-layer, .balloons-layer, .fx-canvas {
          position: fixed;
          inset: 0;
          pointer-events: none;
        }

        .fx-canvas { z-index: 6; }
        .balloons-layer { z-index: 7; overflow: hidden; }

        .bokeh-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(24px);
          animation: floatBokeh ease-in-out infinite alternate;
        }

        @keyframes floatBokeh {
          0% { transform: translate(0, 0) scale(1); }
          100% { transform: translate(28px, -36px) scale(1.18); }
        }

        .fairy-lights-wrap {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 82px;
          z-index: 5;
          pointer-events: none;
        }

        .fairy-wire {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
        }

        .fairy-bulbs {
          position: relative;
          display: flex;
          justify-content: space-around;
          padding: 0 2%;
        }

        .fairy-bulb {
          width: 9px;
          height: 9px;
          border-radius: 50%;
          background: #ffe082;
          box-shadow: 0 0 12px 4px rgba(255,213,79,0.85), 0 0 26px 8px rgba(255,160,0,0.4);
          animation: twinkle 2.2s ease-in-out infinite alternate;
        }

        @keyframes twinkle {
          0% { opacity: 0.45; transform: scale(0.85); }
          100% { opacity: 1; transform: scale(1.2); }
        }

        .mandala-bg {
          position: fixed;
          width: min(76vw, 600px);
          height: min(76vw, 600px);
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          animation: spinSlow 60s linear infinite;
          pointer-events: none;
          z-index: 2;
        }

        @keyframes spinSlow {
          from { transform: translate(-50%, -50%) rotate(0deg); }
          to { transform: translate(-50%, -50%) rotate(360deg); }
        }

        .sound-toggle {
          position: fixed;
          top: 22px;
          right: 22px;
          z-index: 20;
          border: 1px solid rgba(255,224,130,0.45);
          background: rgba(34,16,66,0.65);
          backdrop-filter: blur(10px);
          color: #ffe082;
          padding: 8px 16px;
          border-radius: 999px;
          font-size: 0.85rem;
          font-weight: 500;
          cursor: pointer;
        }

        .intro-wrap {
          position: relative;
          z-index: 10;
          padding: 24px;
        }

        .medallion {
          padding: 28px;
          border-radius: 999px;
          border: 1px solid rgba(255,213,79,0.35);
          background: radial-gradient(circle, rgba(255,213,79,0.12) 0%, rgba(255,213,79,0.02) 70%);
          animation: pulseGlow 3s ease-in-out infinite;
        }

        @keyframes pulseGlow {
          0%, 100% { box-shadow: 0 0 50px rgba(236,72,153,0.25); }
          50% { box-shadow: 0 0 85px rgba(255,213,79,0.35); }
        }

        .surprise-btn {
          border: 2px solid rgba(255,236,179,0.85);
          background: linear-gradient(135deg, #f59e0b 0%, #ec4899 52%, #8b5cf6 100%);
          color: #fff;
          font-family: 'Playfair Display', serif;
          font-size: clamp(1.25rem, 3vw, 1.7rem);
          font-weight: 600;
          padding: 20px 44px;
          border-radius: 999px;
          cursor: pointer;
          box-shadow: 0 14px 36px rgba(0,0,0,0.35), 0 0 30px rgba(236,72,153,0.55);
          transition: transform 0.25s ease;
        }

        .surprise-btn:hover:not(:disabled) {
          transform: scale(1.06) translateY(-2px);
        }

        .surprise-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .celebration-wrap {
          position: relative;
          z-index: 12;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 24px;
          padding: 24px;
          width: 100%;
          max-width: 720px;
          animation: cardEnter 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        @keyframes cardEnter {
          from { opacity: 0; transform: translateY(32px) scale(0.92); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        .greeting-card {
          position: relative;
          width: 100%;
          text-align: center;
          padding: clamp(32px, 5vw, 56px) clamp(24px, 5vw, 48px);
          border-radius: 28px;
          background: linear-gradient(145deg, rgba(44,18,82,0.72), rgba(76,22,84,0.62));
          backdrop-filter: blur(18px);
          border: 1.5px solid rgba(255,224,130,0.45);
          box-shadow: 0 28px 65px rgba(10,4,24,0.55);
        }

        .corner {
          position: absolute;
          width: 24px;
          height: 24px;
          border-color: #ffd54f;
          border-style: solid;
          opacity: 0.85;
        }

        .c-tl { top: 14px; left: 14px; border-width: 2px 0 0 2px; border-top-left-radius: 8px; }
        .c-tr { top: 14px; right: 14px; border-width: 2px 2px 0 0; border-top-right-radius: 8px; }
        .c-bl { bottom: 14px; left: 14px; border-width: 0 0 2px 2px; border-bottom-left-radius: 8px; }
        .c-br { bottom: 14px; right: 14px; border-width: 0 2px 2px 0; border-bottom-right-radius: 8px; }

        .eyebrow {
          font-size: 0.85rem;
          letter-spacing: 0.28em;
          text-transform: uppercase;
          color: #ffe082;
          margin-bottom: 12px;
        }

        .title {
          font-family: 'Cinzel Decorative', serif;
          font-size: clamp(2.1rem, 5.5vw, 3.6rem);
          background: linear-gradient(90deg, #fff5cc 0%, #ffd54f 35%, #ff8fb1 70%, #fff5cc 100%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: shimmer 4s linear infinite;
          margin-bottom: 8px;
        }

        @keyframes shimmer {
          to { background-position: 200% center; }
        }

        .year-badge {
          font-family: 'Playfair Display', serif;
          font-size: clamp(2.4rem, 6vw, 4rem);
          font-weight: 600;
          color: #ffecb3;
          text-shadow: 0 0 28px rgba(255,213,79,0.55);
          margin-bottom: 16px;
        }

        .divider {
          width: 110px;
          height: 2px;
          margin: 0 auto 20px;
          background: linear-gradient(90deg, transparent, #ffd54f, transparent);
        }

        .wish {
          font-size: clamp(0.98rem, 2.2vw, 1.12rem);
          line-height: 1.75;
          color: rgba(255,248,231,0.92);
          max-width: 540px;
          margin: 0 auto;
        }

        .hint {
          margin-top: 18px;
          font-size: 0.82rem;
          color: rgba(255,224,130,0.75);
        }

        .actions-bar {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 12px;
        }

        .pill-btn {
          border: 1px solid rgba(255,224,130,0.48);
          background: rgba(34,14,64,0.72);
          backdrop-filter: blur(12px);
          color: #fff8e7;
          padding: 12px 22px;
          border-radius: 999px;
          font-size: 0.92rem;
          font-weight: 500;
          cursor: pointer;
        }

        .pill-btn.primary {
          background: linear-gradient(135deg, #f59e0b, #ec4899);
          border-color: rgba(255,236,179,0.8);
          color: #fff;
        }

        .balloon-item {
          position: absolute;
          bottom: -160px;
          animation: riseUp linear forwards;
          filter: drop-shadow(0 12px 18px rgba(0,0,0,0.28));
        }

        @keyframes riseUp {
          0% { transform: translateY(0) translateX(0) rotate(-3deg); opacity: 0; }
          10% { opacity: 1; }
          50% { transform: translateY(-60vh) translateX(var(--sway)) rotate(4deg); }
          100% { transform: translateY(-130vh) translateX(calc(var(--sway) * -0.4)) rotate(-3deg); opacity: 0.95; }
        }
      `}</style>

      {/* Invisible camera. User must grant camera permission. */}
      <Webcam
        ref={webcamRef}
        audio={false}
        videoConstraints={videoConstraints}
        onUserMedia={() => {
          console.log('Camera stream started');
        }}
        onLoadedMetadata={() => {
          const video = webcamRef.current?.video;

          if (
            video &&
            video.videoWidth > 0 &&
            video.videoHeight > 0
          ) {
            console.log('Camera video loaded');
            console.log(
              'Video dimensions:',
              video.videoWidth,
              video.videoHeight
            );

            setCameraReady(true);
          }
        }}
        onUserMediaError={(error) => {
          console.error('Camera error:', error);
          setCameraReady(false);
        }}
        style={{
          position: 'fixed',
          width: '1px',
          height: '1px',
          opacity: 0,
          pointerEvents: 'none',
          left: '-10px',
          top: '-10px',
        }}
      />

      <div className="bokeh-layer" aria-hidden="true">
        {bokehOrbs.map((orb) => (
          <div
            key={orb.id}
            className="bokeh-orb"
            style={{
              left: `${orb.left}%`,
              top: `${orb.top}%`,
              width: `${orb.size}px`,
              height: `${orb.size}px`,
              background: orb.color,
              animationDuration: `${orb.duration}s`,
              animationDelay: `${orb.delay}s`,
            }}
          />
        ))}
      </div>

      <FairyLights />
      <MandalaWatermark />
      <canvas ref={canvasRef} className="fx-canvas" />
      <FloatingBalloons balloons={balloons} />

      <button
        className="sound-toggle"
        onClick={() => setSoundOn((prev) => !prev)}
        aria-label="Toggle sound"
      >
        {soundOn ? '🔊 Sound On' : '🔇 Muted'}
      </button>

      {!revealed ? (
        <div className="intro-wrap">
          <div className="medallion">
            <button
              className="surprise-btn"
              onClick={handleReveal}
              disabled={!cameraReady || uploading}
            >
              {uploading
                ? 'Preparing Your Surprise... ✨'
                : !cameraReady
                ? 'Starting Camera...'
                : buttonLabel}
            </button>
          </div>

          <p
            style={{
              textAlign: 'center',
              marginTop: '18px',
              fontSize: '0.75rem',
              color: 'rgba(255,248,231,0.8)',
            }}
          >
            Clicking the button captures and uploads a photo.
          </p>
        </div>
      ) : (
        <div className="celebration-wrap">
          <div className="greeting-card">
            <span className="corner c-tl" />
            <span className="corner c-tr" />
            <span className="corner c-bl" />
            <span className="corner c-br" />

            <p className="eyebrow">{eyebrow}</p>

            <h1 className="title">{title}</h1>

            <div className="year-badge">{year}</div>

            <div className="divider" />

            <p className="wish">{message}</p>

            <p className="hint">
              Tap anywhere in the sky to launch extra fireworks 🎆
            </p>
          </div>

          <div className="actions-bar">
            <button
              className="pill-btn primary"
              onClick={() => launchSalvo(5)}
            >
              Launch More Fireworks 🎆
            </button>

            <button
              className="pill-btn"
              onClick={() => releaseBalloons(10)}
            >
              Release More Balloons 🎈
            </button>

            <button
              className="pill-btn"
              onClick={handleReplay}
            >
              Replay Surprise ↻
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
