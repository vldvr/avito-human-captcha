import { useMemo, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { LogEntry, RunStats, StageId } from './types';
import { sound } from './utils/sound';
import { CheckboxStage } from './components/stages/CheckboxStage';
import { NewYearGridStage } from './components/stages/NewYearGridStage';
import { AvitoHaggleStage } from './components/stages/AvitoHaggleStage';
import { UglyTreeStage } from './components/stages/UglyTreeStage';
import { MayoSqueezeStage } from './components/stages/MayoSqueezeStage';
import { CertificateStage } from './components/stages/CertificateStage';

const STAGES: StageId[] = [
  'checkbox',
  'newyear-grid',
  'avito-haggle',
  'ugly-tree',
  'mayo-squeeze',
  'certificate',
];

function createInitialStats(): RunStats {
  return {
    startedAt: Date.now(),
    botAlerts: 0,
    humanityScore: 42,
    treeDataUrl: null,
    treeCritique: '',
    haggleReply: '',
    mayoClicks: 0,
  };
}

function nowStamp(): string {
  const d = new Date();
  return d.toTimeString().slice(0, 8);
}

export default function App() {
  const [stageIndex, setStageIndex] = useState(0);
  const [stats, setStats] = useState<RunStats>(() => createInitialStats());
  const [soundOn, setSoundOn] = useState(true);
  const [shaking, setShaking] = useState(false);
  const [lastLog, setLastLog] = useState<LogEntry>({
    id: 1,
    time: nowStamp(),
    text: 'Инициализация анти-ИИ сканера. Ищем признаки живого человека...',
    tone: 'info',
  });

  const snowflakes = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        left: `${(i * 19 + 7) % 98}%`,
        size: 11 + (i % 4) * 4,
        duration: `${10 + (i % 7) * 2.4}s`,
        delay: `-${(i * 1.7) % 12}s`,
      })),
    []
  );

  const stage = STAGES[stageIndex];

  const pushLog = (text: string, tone: 'info' | 'warn' | 'ok' = 'info') => {
    setLastLog({ id: Date.now(), time: nowStamp(), text, tone });
  };

  const triggerShake = () => {
    setShaking(false);
    window.requestAnimationFrame(() => {
      setShaking(true);
      window.setTimeout(() => setShaking(false), 380);
    });
  };

  const handleBotAlert = (msg: string) => {
    triggerShake();
    setStats((prev) => ({
      ...prev,
      botAlerts: prev.botAlerts + 1,
      humanityScore: Math.max(12, prev.humanityScore - 4),
    }));
    pushLog(`Антибот: ${msg}`, 'warn');
  };

  const advanceStage = (bonusHumanity: number) => {
    setStats((prev) => ({
      ...prev,
      humanityScore: Math.min(100, prev.humanityScore + bonusHumanity),
    }));
    setStageIndex((idx) => Math.min(idx + 1, STAGES.length - 1));
  };

  const toggleSound = () => {
    const next = !soundOn;
    sound.enabled = next;
    setSoundOn(next);
    if (next) sound.playClick();
  };

  const handleRestart = () => {
    setStageIndex(0);
    setStats(createInitialStats());
    pushLog('Новая сессия проверки. Постарайтесь не вести себя как ChatGPT.', 'info');
  };

  return (
    <div className="page-shell">
      <div className="snow-layer" aria-hidden="true">
        {snowflakes.map((f) => (
          <span
            key={f.id}
            className="snowflake"
            style={{
              left: f.left,
              fontSize: f.size,
              animationDuration: f.duration,
              animationDelay: f.delay,
            }}
          >
            ❄
          </span>
        ))}
      </div>

      <header className="top-bar">
        <div className="brand-lockup">
          <div className="avito-dots" aria-hidden="true">
            <span className="avito-dot d1" />
            <span className="avito-dot d2" />
            <span className="avito-dot d3" />
            <span className="avito-dot d4" />
          </div>
          <div className="brand-text">
            <span className="brand-title">Авито Безопасность</span>
            <span className="brand-sub">Новогодняя Анти-ИИ Капча</span>
          </div>
        </div>

        <div className="top-controls">
          <div className="humanity-pill" title="Текущий индекс человечности">
            <span className={`humanity-dot ${stats.humanityScore < 40 ? 'low' : ''}`} />
            Человек: {stats.humanityScore}%
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={toggleSound}
            aria-label={soundOn ? 'Выключить звук' : 'Включить звук'}
            title={soundOn ? 'Выключить звук' : 'Включить звук'}
          >
            {soundOn ? <Volume2 size={17} /> : <VolumeX size={17} />}
          </button>
        </div>
      </header>

      <main className={`captcha-card ${shaking ? 'shake' : ''}`}>
        {stage !== 'certificate' && (
          <div className="stage-progress" aria-label="Прогресс проверки">
            {[0, 1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className={`progress-seg ${
                  idx < stageIndex ? 'done' : idx === stageIndex ? 'active' : ''
                }`}
              />
            ))}
          </div>
        )}

        <div className="card-body">
          {stage === 'checkbox' && (
            <CheckboxStage
              onPass={() => advanceStage(14)}
              onBotAlert={handleBotAlert}
              onLog={pushLog}
            />
          )}

          {stage === 'newyear-grid' && (
            <NewYearGridStage
              onPass={() => advanceStage(16)}
              onBotAlert={handleBotAlert}
              onLog={pushLog}
            />
          )}

          {stage === 'avito-haggle' && (
            <AvitoHaggleStage
              onPass={(reply) => {
                setStats((prev) => ({ ...prev, haggleReply: reply }));
                advanceStage(14);
              }}
              onBotAlert={handleBotAlert}
              onLog={pushLog}
            />
          )}

          {stage === 'ugly-tree' && (
            <UglyTreeStage
              onPass={(dataUrl, critique) => {
                setStats((prev) => ({
                  ...prev,
                  treeDataUrl: dataUrl,
                  treeCritique: critique,
                }));
                advanceStage(12);
              }}
              onBotAlert={handleBotAlert}
              onLog={pushLog}
            />
          )}

          {stage === 'mayo-squeeze' && (
            <MayoSqueezeStage
              onPass={(clicks) => {
                setStats((prev) => ({
                  ...prev,
                  mayoClicks: clicks,
                  finishedAt: Date.now(),
                  humanityScore: Math.max(94, Math.min(100, prev.humanityScore + 12)),
                }));
                setStageIndex(5);
              }}
              onLog={pushLog}
            />
          )}

          {stage === 'certificate' && (
            <CertificateStage stats={stats} onRestart={handleRestart} />
          )}
        </div>

        <footer className="telemetry-bar" aria-live="polite">
          <span className={`telemetry-msg ${lastLog.tone}`}>
            [{lastLog.time}] {lastLog.text}
          </span>
          <span className="telemetry-tag">ANTI-AI v2027</span>
        </footer>
      </main>

      <p className="footer-note">
        Конкурсный проект-шутка для новогоднего челленджа Авито • Ни один кот и бот не пострадал
      </p>
    </div>
  );
}
