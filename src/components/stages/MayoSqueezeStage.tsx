import { useState } from 'react';
import { Sparkles, Flame } from 'lucide-react';
import { sound } from '../../utils/sound';

interface MayoSqueezeStageProps {
  onPass: (clicks: number) => void;
  onLog: (msg: string, tone?: 'info' | 'warn' | 'ok') => void;
}

const PROGRESS_STEPS = [
  { pct: 0, text: 'В пачке остались легендарные последние 5%. Жмите на пачку!' },
  { pct: 22, text: 'Пошло дело! Оливье ждёт свою порцию.' },
  { pct: 48, text: 'Ещё чуть-чуть, пачка начинает подозрительно хрипеть...' },
  { pct: 74, text: 'Вышел только воздух! Типичная ловушка 31 декабря.' },
  { pct: 91, text: 'Скручивайте пачку в трубочку, как учила бабушка!' },
  { pct: 96, text: '96%... ИИ бы уже сдался и заказал доставку!' },
  { pct: 98.4, text: '98.4%... Пачка делает «ПФФФ», но капля уже на краю!' },
  { pct: 99.3, text: '99.3%... Включайте человеческое упрямство!' },
  { pct: 99.8, text: '99.8%... ПОСЛЕДНИЙ РЫВОК ДО БОЯ КУРАНТОВ!' },
  { pct: 100, text: 'ЧПОК! Финальная капля в тазу! Вы абсолютно точно живой человек!' },
];

export function MayoSqueezeStage({ onPass, onLog }: MayoSqueezeStageProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [squishAngle, setSquishAngle] = useState(0);
  const [dropActive, setDropActive] = useState(false);
  const [passed, setPassed] = useState(false);

  const current = PROGRESS_STEPS[Math.min(stepIdx, PROGRESS_STEPS.length - 1)];

  const handleSqueeze = () => {
    if (passed) return;

    const nextIdx = Math.min(stepIdx + 1, PROGRESS_STEPS.length - 1);
    setStepIdx(nextIdx);
    setSquishAngle((prev) => (prev === 0 ? -7 : prev > 0 ? -7 : 7));
    setDropActive(true);
    window.setTimeout(() => setDropActive(false), 180);

    if (nextIdx < PROGRESS_STEPS.length - 1) {
      sound.playSquish(0.85 + nextIdx * 0.08);
      if (nextIdx === 6) {
        onLog('Пачка на 98.4%: зафиксирован высокий уровень человеческого упрямства', 'info');
      }
      return;
    }

    // Final triumphant POP!
    setPassed(true);
    sound.playPop();
    window.setTimeout(() => sound.playChimes(), 140);
    onLog('Последняя капля майонеза добыта! Проверка пройдена на 100%', 'ok');
    window.setTimeout(() => {
      onPass(nextIdx);
    }, 1150);
  };

  return (
    <div>
      <div className="stage-badge">Этап 5 из 5 • Финальный босс</div>
      <h2 className="stage-title">Вытряхните последние 5% майонеза в оливье</h2>
      <p className="stage-desc">
        Ни одна нейросеть не поймёт, зачем 3 минуты давить пустую пачку. Быстро нажимайте на неё,
        пока финальная капля не окажется в салате!
      </p>

      <div className="mayo-stage">
        <button
          type="button"
          className="mayo-pouch-btn"
          onClick={handleSqueeze}
          disabled={passed}
          aria-label="Выдавить майонез"
        >
          <div
            className="mayo-pouch-visual"
            style={{
              transform: dropActive
                ? `scale(0.88, 1.07) rotate(${squishAngle}deg)`
                : `rotate(${squishAngle * 0.3}deg)`,
            }}
          >
            <div className="mayo-label">Провансаль</div>
            <div className="mayo-sub">«На Новый год»</div>
            <div style={{ fontSize: 28, marginTop: 4 }} aria-hidden="true">
              🥫
            </div>
          </div>
          <div className="mayo-cap" />
        </button>

        <div
          className="mayo-drop"
          style={{
            opacity: dropActive || passed ? 1 : 0.2,
            transform: dropActive ? 'translateY(8px) scale(1.2)' : 'translateY(0)',
          }}
          aria-hidden="true"
        >
          {passed ? '💥' : '💧'}
        </div>

        <div className="olivier-bowl" aria-hidden="true">
          🥗
        </div>

        <div className="mayo-bar-wrap">
          <div className="mayo-bar-labels">
            <span>Уровень заправки оливье</span>
            <span>{current.pct}%</span>
          </div>
          <div className="mayo-bar-track">
            <div className="mayo-bar-fill" style={{ width: `${current.pct}%` }} />
          </div>
        </div>
      </div>

      <div className={`feedback-banner ${passed ? 'ok' : 'info'}`}>
        {passed ? (
          <Sparkles size={18} style={{ flexShrink: 0, marginTop: 1 }} />
        ) : (
          <Flame size={18} style={{ flexShrink: 0, marginTop: 1 }} />
        )}
        <span>{current.text}</span>
      </div>
    </div>
  );
}
