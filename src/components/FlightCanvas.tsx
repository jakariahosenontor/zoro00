import React, { useEffect, useRef } from 'react';

interface FlightCanvasProps {
  gameState: 'idle' | 'flying' | 'crashed' | 'betting';
  multiplierRef: React.MutableRefObject<number>;
  planeImgUrl?: string;
}

// Particle System - Jet Exhaust
class Particle {
  x: number = 0;
  y: number = 0;
  vx: number = 0;
  vy: number = 0;
  life: number = 1;
  maxLife: number = 1;
  size: number = 2;
  color: string = 'rgba(255,100,0,1)';
  active: boolean = false;

  spawn(x: number, y: number, vx: number, vy: number, maxLife: number, size: number, color: string) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.maxLife = maxLife;
    this.life = maxLife;
    this.size = size;
    this.color = color;
    this.active = true;
  }
  
  update(dt: number) {
    if (!this.active) return;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.life -= dt;
    if (this.life <= 0) this.active = false;
  }
}

// Atmospheric Speed lines mapped to screen mapping coordinates
class SpeedLine {
  x: number = 0;
  y: number = 0;
  length: number = 0;
  speed: number = 0;
  
  reset(w: number, h: number) {
    this.x = w + Math.random() * 200;
    this.y = Math.random() * h;
    this.length = 10 + Math.random() * 50;
    this.speed = 400 + Math.random() * 500;
  }
}

export default function FlightCanvas({ gameState, multiplierRef, planeImgUrl }: FlightCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let width = canvas.clientWidth;
    let height = canvas.clientHeight;
    
    // Scale for high DPI displays
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const planeImg = new Image();
    planeImg.src = planeImgUrl || "https://i.ibb.co.com/sctqSHM/IMG-20251109-060111.png";

    let particles: Particle[] = Array.from({ length: 150 }, () => new Particle());
    let speedLines: SpeedLine[] = Array.from({ length: 30 }, () => new SpeedLine());
    speedLines.forEach(l => l.reset(width, height));

    let lastTime = performance.now();
    let animationFrameId: number;

    // Crash Flyaway State variables
    let isFlewAway = false;
    let flyAwayTime = 0;
    let flyAwayScX = 0;
    let flyAwayScY = 0;
    let flyAwayAngle = 0;
    let flyAwayVelY = 0;
    let baseMultiplierOnCrash = 1;

    const render = (time: number) => {
      animationFrameId = requestAnimationFrame(render);
      const dt = Math.min((time - lastTime) / 1000, 0.1); // prevent massive jumps (delta time limit)
      lastTime = time;

      // Ensure crisp resolutions handling resizes seamlessly
      if (canvas.clientWidth !== width || canvas.clientHeight !== height) {
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.scale(dpr, dpr);
        speedLines.forEach(l => l.reset(width, height));
      }

      ctx.fillStyle = '#07080c';
      ctx.fillRect(0, 0, width, height);

      // Coordinate mapping from absolute multipliers
      const currentMult = multiplierRef.current;
      const multDiff = Math.max(0, currentMult - 1);
      
      const scaleX = width * 0.45; // reach half screen at ~2.0x
      const scaleY = height * 0.25;

      let worldX = multDiff * scaleX;
      let worldY = Math.pow(multDiff, 1.2) * scaleY; 

      // Infinite Scroll / Camera follow logic
      const startMarginX = width * 0.1;
      const startMarginY = height * 0.1;
      let camX = 0;
      let camY = 0;

      const maxScX = width * 0.45; 
      const maxScY = height * 0.6; // Highest vertical screen point for the plane to reach

      let scX = startMarginX + worldX;
      let scY = height - startMarginY - worldY;

      // Handle Pan-Right
      if (scX > maxScX) {
        camX = scX - maxScX;
        scX = maxScX;
      }
      
      // Handle Pan-Down (flying further up mapping)
      const targetScY = height - startMarginY - worldY;
      if (targetScY < height - maxScY) {
        camY = (height - maxScY) - targetScY;
        scY = height - maxScY;
      }

      if (gameState === 'crashed' && !isFlewAway) {
        isFlewAway = true;
        flyAwayTime = 0;
        flyAwayScX = scX;
        flyAwayScY = scY;
        baseMultiplierOnCrash = currentMult;
        
        const nextMult = currentMult + 0.05;
        const nDiff = Math.max(0, nextMult - 1);
        const nx = nDiff * scaleX;
        const ny = Math.pow(nDiff, 1.2) * scaleY;
        
        let dx = (startMarginX + nx - camX) - scX;
        let dy = (height - startMarginY - ny + camY) - scY;
        flyAwayAngle = Math.atan2(dy, dx);
        flyAwayVelY = 0;
      } else if (gameState === 'idle') {
         isFlewAway = false;
      }

      let drawX = scX;
      let drawY = scY;
      let drawAngle = 0;

      if (isFlewAway) {
         flyAwayTime += dt;
         flyAwayVelY -= 1500 * dt; // Pitch up acceleration trajectory
         flyAwayScX += Math.cos(flyAwayAngle) * 800 * dt;
         flyAwayScY += Math.sin(flyAwayAngle) * 800 * dt + flyAwayVelY * dt;
         
         drawX = flyAwayScX;
         drawY = flyAwayScY;
         // Pitch follows velocity
         drawAngle = Math.atan2(Math.sin(flyAwayAngle)*800 + flyAwayVelY, Math.cos(flyAwayAngle)*800);

         worldX = (baseMultiplierOnCrash - 1) * scaleX;
         worldY = Math.pow(baseMultiplierOnCrash - 1, 1.2) * scaleY;
      } else {
         const nextMult = currentMult + 0.05;
         const nDiff = Math.max(0, nextMult - 1);
         const nx = nDiff * scaleX;
         const ny = Math.pow(nDiff, 1.2) * scaleY;
         
         const px1 = startMarginX + worldX - camX;
         const py1 = height - startMarginY - worldY + camY;
         const px2 = startMarginX + nx - camX;
         const py2 = height - startMarginY - ny + camY;
         
         drawAngle = Math.atan2(py2 - py1, px2 - px1);
      }

      // --- Draw Grid System ---
      ctx.strokeStyle = 'rgba(255,255,255,0.03)';
      ctx.lineWidth = 1;
      const gridSize = 50;
      const offsetX = camX % gridSize;
      const offsetY = camY % gridSize;

      ctx.beginPath();
      for (let x = -offsetX; x < width; x += gridSize) {
        ctx.moveTo(x, 0); ctx.lineTo(x, height);
      }
      for (let y = offsetY; y < height; y += gridSize) {
        ctx.moveTo(0, y); ctx.lineTo(width, y);
      }
      ctx.stroke();

      // Atmospheric Speed Lines
      if (gameState === 'flying' || gameState === 'crashed') {
         ctx.fillStyle = 'rgba(255,255,255,0.08)';
         speedLines.forEach(l => {
           if (gameState === 'flying') {
              l.x -= l.speed * dt;
           }
           if (l.x + l.length < 0) {
              l.reset(width, height);
           }
           ctx.fillRect(l.x, l.y, l.length, 1.5);
         });
      }

      // --- Draw Glowing Trail ---
      if (!isFlewAway && gameState !== 'idle') {
        ctx.beginPath();
        const pathStartScX = startMarginX - camX;
        const pathStartScY = height - startMarginY + camY;
        ctx.moveTo(pathStartScX, pathStartScY);

        let pathEndScX = pathStartScX;
        const pSteps = 50;
        const mDiff = Math.max(0, currentMult - 1);
        for (let i = 1; i <= pSteps; i++) {
          const tM = (i / pSteps) * mDiff;
          const wX = tM * scaleX;
          const wY = Math.pow(tM, 1.2) * scaleY;
          const sX = startMarginX + wX - camX;
          const sY = height - startMarginY - wY + camY;
          ctx.lineTo(sX, sY);
          if (i === pSteps) pathEndScX = sX;
        }

        // ctx.shadowColor = 'rgba(239, 68, 68, 0.8)'; // Removed slow shadowBlur
        // ctx.shadowBlur = 12;
        
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.3)';
        ctx.lineWidth = 12;
        ctx.stroke(); // Draw under-glow
        
        ctx.strokeStyle = '#ef4444'; // Red-500 Glowing Flight Path
        ctx.lineWidth = 3.5;
        ctx.stroke(); // Draw solid line
        // ctx.shadowBlur = 0; 
        
        ctx.lineTo(pathEndScX, height);
        ctx.lineTo(pathStartScX, height);
        ctx.closePath();
        
        // Dynamic bottom gradient filling the chart gap
        const tallestY = height - startMarginY - Math.pow(mDiff, 1.2)*scaleY + camY;
        const grad = ctx.createLinearGradient(0, Math.min(height, tallestY), 0, height);
        grad.addColorStop(0, 'rgba(239, 68, 68, 0.35)');
        grad.addColorStop(1, 'rgba(239, 68, 68, 0.0)');
        ctx.fillStyle = grad;
        ctx.fill();
      }

      // --- Jet Particles Emission ---
      if (gameState === 'flying' && !isFlewAway) {
        const pCount = 3;
        for(let i=0; i<pCount; i++) {
           const p = particles.find(p => !p.active);
           if (p) {
              const ejectAngle = drawAngle + Math.PI + (Math.random() - 0.5) * 0.4;
              const vScale = 200 + Math.random() * 150;
              let vx = Math.cos(ejectAngle) * vScale;
              let vy = Math.sin(ejectAngle) * vScale;
              
              const tailX = drawX - Math.cos(drawAngle) * 35;
              const tailY = drawY - Math.sin(drawAngle) * 35;
              
              const colorRand = Math.random();
              const pColor = colorRand > 0.6 ? 'rgba(245, 158, 11, 1)' : colorRand > 0.3 ? 'rgba(239, 68, 68, 1)' : 'rgba(100, 100, 100, 0.6)';
              
              p.spawn(tailX, tailY, vx, vy, 0.4 + Math.random()*0.5, 4 + Math.random()*6, pColor);
           }
        }
      }

      // Render Active Particles
      particles.forEach(p => {
         if (p.active) {
            // Screen tracking diff: Apply background pan velocities indirectly creating drag visually
            p.x -= (camX - (camX - (worldX * dt))) * 0.5; // Pseudo drag formula
            p.update(dt);
            
            const lifeRatio = Math.max(0, p.life / p.maxLife);
            ctx.fillStyle = p.color.replace('1)', `${lifeRatio})`);
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * lifeRatio, 0, Math.PI * 2);
            ctx.fill();
         }
      });

      // --- Render Aviator Plane ---
      if (planeImg.complete) {
         ctx.save();
         ctx.translate(drawX, drawY);
         
         if (gameState === 'idle') {
           ctx.rotate(Math.sin(time/400)*0.06);   // Hovering idle prop animation
           ctx.translate(0, Math.sin(time/200)*2); 
         } else {
           ctx.rotate(drawAngle);
         }

         const pWidth = 85; 
         const pHeight = 85 * (planeImg.height / planeImg.width);
         // ctx.shadowColor = 'rgba(239, 68, 68, 0.4)';
         // ctx.shadowBlur = 10;
         ctx.drawImage(planeImg, -pWidth/2, -pHeight/2, pWidth, pHeight);
         ctx.restore();
      }
    };

    animationFrameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationFrameId);

  }, [gameState, planeImgUrl]);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full cursor-default" />;
}
