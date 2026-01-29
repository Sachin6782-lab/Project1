
import React, { useEffect, useRef, useState } from 'react';

interface Props {
  color: string;
  speed?: number;
}

const VitalWaveform: React.FC<Props> = ({ color, speed = 2 }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [points, setPoints] = useState<number[]>([]);
  const requestRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let offset = 0;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.lineJoin = 'round';

      const width = canvas.width;
      const height = canvas.height;
      const centerY = height / 2;

      for (let x = 0; x < width; x++) {
        // Generate a pseudo-ECG beat
        const t = (x + offset) * 0.1;
        let y = Math.sin(t) * 5;
        
        // QRS Complex simulation
        const p = (t % 15);
        if (p > 5 && p < 6) y -= 40; // R peak
        if (p > 4.8 && p < 5) y += 5; // Q
        if (p > 6 && p < 6.2) y += 5; // S
        
        if (x === 0) ctx.moveTo(x, centerY + y);
        else ctx.lineTo(x, centerY + y);
      }
      
      ctx.stroke();
      offset += speed;
      requestRef.current = requestAnimationFrame(animate);
    };

    animate();
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [color, speed]);

  return (
    <canvas 
      ref={canvasRef} 
      width={200} 
      height={80} 
      className="w-full h-full opacity-60"
    />
  );
};

export default VitalWaveform;
