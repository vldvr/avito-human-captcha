import { useState } from 'react';
import { Check, AlertTriangle, ShieldCheck } from 'lucide-react';
import { sound } from '../../utils/sound';

interface CheckboxStageProps {
  onPass: () => void;
  onBotAlert: (msg: string) => void;
  onLog: (msg: string, tone?: 'info' | 'warn' | 'ok') => void;
}

const POSITIONS = [
  { left: '50%', top: '50%' },
  { left: '28%', top: '28%' },
  { left: '70%', top: '72%' },
  { left: '50%', top: '52%' },
];

const DODGE_MESSAGES = [
  'Подозрительно ровный клик по центру пикселя. Вы точно не Selenium?',
  'Слишком уверенное движение курсора! 31 декабря живые люди суетятся и промахиваются.',
];

export function CheckboxStage({ onPass, onBotAlert, onLog }: CheckboxStageProps) {
  const [dodges, setDodges] = useState(0);
  const [checked, setChecked] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'warn' | 'ok' | 'info' } | null>(
    null
  );

  const handleAttempt = () => {
    if (checked) return;

    if (dodges < 2) {
      sound.playDodge();
      const msg = DODGE_MESSAGES[dodges];
      setDodges((d) => d + 1);
      setFeedback({ text: msg, tone: 'warn' });
      onBotAlert(msg);
      return;
    }

    sound.playHumanSuccess();
    setChecked(true);
    const okMsg = 'Ладно, координация заметно хромает. Похоже на человека — переходим к проверке!';
    setFeedback({ text: okMsg, tone: 'ok' });
    onLog('Чекбокс взят с 3-й попытки: обнаружена здоровая человеческая неуклюжесть', 'ok');
    window.setTimeout(() => {
      onPass();
    }, 950);
  };

  const pos = POSITIONS[Math.min(dodges, POSITIONS.length - 1)];

  return (
    <div>
      <div className="stage-badge">Этап 1 из 5 • Проверка моторики</div>
      <h2 className="stage-title">Подтвердите, что вы не нейросеть</h2>
      <p className="stage-desc">
        Нажмите на галочку ниже. Система Авито Безопасности анализирует вашу новогоднюю суету и
        подозрительную точность кликов.
      </p>

      <div className="checkbox-arena">
        <button
          type="button"
          className="checkbox-widget"
          style={{
            left: pos.left,
            top: pos.top,
            transform: 'translate(-50%, -50%)',
          }}
          onClick={handleAttempt}
        >
          <span className={`fake-box ${checked ? 'checked' : ''}`}>
            {checked && <Check size={16} strokeWidth={3} />}
          </span>
          <span className="checkbox-label">Я не робот (честно)</span>
          <span className="checkbox-mini-brand">
            Авито
            <br />
            Анти-ИИ
          </span>
        </button>
      </div>

      {feedback && (
        <div className={`feedback-banner ${feedback.tone}`}>
          {feedback.tone === 'warn' ? (
            <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          ) : (
            <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          )}
          <span>{feedback.text}</span>
        </div>
      )}
    </div>
  );
}
