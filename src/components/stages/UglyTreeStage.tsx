import { useEffect, useRef, useState } from 'react';
import { Eraser, AlertTriangle, Sparkles } from 'lucide-react';
import { sound } from '../../utils/sound';

interface UglyTreeStageProps {
  onPass: (dataUrl: string, critique: string) => void;
  onBotAlert: (msg: string) => void;
  onLog: (msg: string, tone?: 'info' | 'warn' | 'ok') => void;
}

interface Point {
  x: number;
  y: number;
}

const COLORS = [
  { hex: '#00b84c', name: 'Ёлочный' },
  { hex: '#ff4053', name: 'Шарик' },
  { hex: '#f59e0b', name: 'Звезда' },
  { hex: '#00aaff', name: 'Мишура' },
];

const CRITIQUES = [
  'Идеальная человеческая кривизна! Midjourney бы заплакал от зависти.',
  'Чувствуется спешка, оливье на столе и лёгкая дрожь руки. 100% не ИИ!',
  'Эксперты Третьяковки и Авито Безопасности в шоке: бот так криво не сможет.',
];

export function UglyTreeStage({ onPass, onBotAlert, onLog }: UglyTreeStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokesRef = useRef<Point[][]>([]);
  const drawingRef = useRef(false);

  const [color, setColor] = useState(COLORS[0].hex);
  const [strokeCount, setStrokeCount] = useState(0);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'warn' | 'ok' | 'info' } | null>(
    null
  );
  const [passed, setPassed] = useState(false);

  const setupCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(300, Math.floor(rect.width * dpr));
    canvas.height = Math.max(200, Math.floor(rect.height * dpr));
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.scale(dpr, dpr);
      ctx.fillStyle = '#fcfdff';
      ctx.fillRect(0, 0, rect.width, rect.height);
    }
  };

  useEffect(() => {
    setupCanvas();
  }, []);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>): Point => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (passed) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getPoint(e);
    strokesRef.current.push([pt]);

    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.beginPath();
      ctx.fillStyle = color;
      ctx.arc(pt.x, pt.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || passed) return;
    const pt = getPoint(e);
    const currentStroke = strokesRef.current[strokesRef.current.length - 1];
    const prev = currentStroke[currentStroke.length - 1];
    currentStroke.push(pt);

    const ctx = canvasRef.current?.getContext('2d');
    if (ctx && prev) {
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
    }
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    setStrokeCount(strokesRef.current.length);
  };

  const handleClear = () => {
    if (passed) return;
    sound.playClick();
    strokesRef.current = [];
    setStrokeCount(0);
    setFeedback(null);
    setupCanvas();
  };

  const handleEvaluate = () => {
    if (passed) return;
    const strokes = strokesRef.current;
    const allPoints = strokes.flat();

    if (allPoints.length < 18) {
      sound.playBotError();
      const msg = 'Это не ёлка, это одинокая иголка! Дорисуйте ветки и хотя бы пару кривых шариков.';
      setFeedback({ text: msg, tone: 'warn' });
      onBotAlert(msg);
      return;
    }

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    let totalLength = 0;

    for (const s of strokes) {
      for (let i = 0; i < s.length; i++) {
        const p = s[i];
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
        if (i > 0) {
          totalLength += Math.hypot(p.x - s[i - 1].x, p.y - s[i - 1].y);
        }
      }
    }

    const width = maxX - minX;
    const height = maxY - minY;

    if (width < 45 || height < 55 || totalLength < 140) {
      sound.playBotError();
      const msg = 'Слишком скромная микро-ёлка! Нарисуйте покрупнее, не стесняйтесь.';
      setFeedback({ text: msg, tone: 'warn' });
      onBotAlert(msg);
      return;
    }

    // Check if it's just 1 ultra-straight robotic line
    if (strokes.length === 1) {
      const first = strokes[0][0];
      const last = strokes[0][strokes[0].length - 1];
      const directDist = Math.hypot(last.x - first.x, last.y - first.y);
      if (directDist > 0 && totalLength / directDist < 1.35) {
        sound.playBotError();
        const msg =
          'Подозрительно ровная линия! Вы случайно не векторный бот? Добавьте кривых веток!';
        setFeedback({ text: msg, tone: 'warn' });
        onBotAlert(msg);
        return;
      }
    }

    sound.playHumanSuccess();
    setPassed(true);
    const crookedness = Math.min(99, Math.max(84, 82 + strokes.length * 3 + Math.floor(Math.random() * 7)));
    const critique = `${CRITIQUES[strokes.length % CRITIQUES.length]} (Кривизна: ${crookedness}%)`;
    setFeedback({ text: critique, tone: 'ok' });
    onLog(`Арт-экспертиза: кривизна ${crookedness}%, нейросеть исключена`, 'ok');

    const dataUrl = canvasRef.current?.toDataURL('image/png') || '';
    window.setTimeout(() => {
      onPass(dataUrl, critique);
    }, 1150);
  };

  return (
    <div>
      <div className="stage-badge">Этап 4 из 5 • Анти-Midjourney тест</div>
      <h2 className="stage-title">Нарисуйте кривую новогоднюю ёлку</h2>
      <p className="stage-desc">
        Нейросети рисуют слишком красиво и симметрично. Нарисуйте ёлку от руки — чем искреннее и
        кривее, тем выше доверие!
      </p>

      <div className="canvas-toolbar">
        <div className="color-swatches">
          {COLORS.map((c) => (
            <button
              key={c.hex}
              type="button"
              title={c.name}
              aria-label={c.name}
              className={`swatch ${color === c.hex ? 'active' : ''}`}
              style={{ background: c.hex }}
              onClick={() => {
                sound.playClick();
                setColor(c.hex);
              }}
            />
          ))}
        </div>
        <button type="button" className="btn-secondary" onClick={handleClear} disabled={passed}>
          <Eraser size={15} />
          Стереть
        </button>
      </div>

      <div className="canvas-wrap">
        <canvas
          ref={canvasRef}
          className="draw-canvas"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        />
      </div>

      <button type="button" className="btn-primary" onClick={handleEvaluate} disabled={passed}>
        Отправить на экспертизу кривизны {strokeCount > 0 ? `(${strokeCount} штр.)` : ''}
      </button>

      {feedback && (
        <div className={`feedback-banner ${feedback.tone}`}>
          {feedback.tone === 'warn' ? (
            <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          ) : (
            <Sparkles size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          )}
          <span>{feedback.text}</span>
        </div>
      )}
    </div>
  );
}
