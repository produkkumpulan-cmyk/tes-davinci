/**
 * Helper to generate synthetic test videos in-browser using HTML5 Canvas & MediaRecorder
 * for instant testing when the user doesn't have an immediate video file at hand.
 */

export function createSampleVideoBlob(): Promise<{ blob: Blob; url: string; file: File }> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 540;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      reject(new Error('Canvas context not available'));
      return;
    }

    const stream = canvas.captureStream(24); // 24 fps original cinematic rate
    
    // Optional synthetic audio beep/ambience oscillator
    try {
      const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const dest = audioCtx.createMediaStreamDestination();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.01, audioCtx.currentTime);
      osc.connect(gain);
      gain.connect(dest);
      osc.start();
      
      const audioTrack = dest.stream.getAudioTracks()[0];
      if (audioTrack) {
        stream.addTrack(audioTrack);
      }
    } catch {
      // Audio context might be restricted, proceed without audio
    }

    const mimeTypes = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4'];
    const chosenMime = mimeTypes.find(type => MediaRecorder.isTypeSupported(type)) || 'video/webm';
    
    const mediaRecorder = new MediaRecorder(stream, {
      mimeType: chosenMime,
      videoBitsPerSecond: 4000000,
    });

    const chunks: BlobPart[] = [];
    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    mediaRecorder.onstop = () => {
      const blob = new Blob(chunks, { type: chosenMime });
      const url = URL.createObjectURL(blob);
      const file = new File([blob], 'cinematic_sample_24fps.webm', { type: chosenMime });
      resolve({ blob, url, file });
    };

    mediaRecorder.start();

    const startTime = performance.now();
    const durationSeconds = 5.0; // 5.0 seconds test footage

    const renderLoop = () => {
      const now = performance.now();
      const elapsed = (now - startTime) / 1000;
      const t = elapsed;
      const frame = Math.round(elapsed * 24);

      if (elapsed >= durationSeconds) {
        if (mediaRecorder.state !== 'inactive') {
          mediaRecorder.stop();
        }
        return;
      }

      // Draw rich dynamic scene with warm tint and high-motion elements (to test 60fps smoothing & auto color correction)
      // Background gradient with warm golden-hour color cast
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, '#593214'); // warm undertone
      grad.addColorStop(0.5, '#78461a');
      grad.addColorStop(1, '#2c1809');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Sun/Light source with slight overexposure
      const sunX = canvas.width * 0.7 + Math.sin(t * 0.8) * 40;
      const sunY = 140 + Math.cos(t * 0.8) * 20;
      const sunGrad = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 220);
      sunGrad.addColorStop(0, 'rgba(255, 245, 200, 0.95)');
      sunGrad.addColorStop(0.3, 'rgba(255, 180, 80, 0.6)');
      sunGrad.addColorStop(1, 'rgba(100, 40, 10, 0)');
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 220, 0, Math.PI * 2);
      ctx.fill();

      // Mountain landscape silhouettes
      ctx.fillStyle = '#1e140c';
      ctx.beginPath();
      ctx.moveTo(0, canvas.height);
      ctx.lineTo(0, 360);
      ctx.lineTo(200, 240);
      ctx.lineTo(380, 320);
      ctx.lineTo(600, 190);
      ctx.lineTo(780, 280);
      ctx.lineTo(canvas.width, 210);
      ctx.lineTo(canvas.width, canvas.height);
      ctx.closePath();
      ctx.fill();

      // Moving High-Speed Element (Vehicle / Aircraft) for 60fps interpolation testing
      const moveX = ((frame * 12) % (canvas.width + 200)) - 100;
      const moveY = 320 + Math.sin(frame * 0.2) * 15;

      // Glow behind moving object
      ctx.fillStyle = 'rgba(56, 189, 248, 0.7)';
      ctx.beginPath();
      ctx.arc(moveX + 40, moveY + 15, 25, 0, Math.PI * 2);
      ctx.fill();

      // Moving object body
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.roundRect(moveX, moveY, 80, 30, 8);
      ctx.fill();

      // Rotor / Motion wheel
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(moveX + 40, moveY - 10, 30, 0, Math.PI * 2);
      ctx.stroke();

      // HUD & Overlay metrics
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('AUTOGRADE TEST FOOTAGE • 24.00 FPS', 32, 48);

      ctx.fillStyle = 'rgba(255, 220, 140, 0.7)';
      ctx.font = '14px monospace';
      ctx.fillText(`TIME: ${t.toFixed(2)}s | FRAME: ${frame + 1}/120 | RESOLUTION: 960x540`, 32, 74);
      ctx.fillText(`DETECTED COLOR CAST: WARM (+380K) | CONTRAST: FLAT-LOG`, 32, 94);

      // Grid guides
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(canvas.width / 2, 0);
      ctx.lineTo(canvas.width / 2, canvas.height);
      ctx.moveTo(0, canvas.height / 2);
      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.stroke();

      requestAnimationFrame(renderLoop);
    };

    renderLoop();
  });
}
