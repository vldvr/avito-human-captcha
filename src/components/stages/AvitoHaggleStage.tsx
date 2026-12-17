import { useState } from 'react';
import { AlertTriangle, MessageCircleHeart } from 'lucide-react';
import { sound } from '../../utils/sound';

interface AvitoHaggleStageProps {
  onPass: (chosenReply: string) => void;
  onBotAlert: (msg: string) => void;
  onLog: (msg: string, tone?: 'info' | 'warn' | 'ok') => void;
}

interface ReplyOption {
  id: string;
  text: string;
  isHuman: boolean;
  feedback: string;
}

const REPLIES: ReplyOption[] = [
  {
    id: 'chatgpt-polite',
    text: 'Здравствуйте! Благодарю за интерес к моему объявлению. К сожалению, я не готов снизить цену до 200 ₽, но с радостью предложу вам скидку 10%.',
    isHuman: false,
    feedback: 'ТРЕВОГА: Обнаружен ChatGPT! Ни один живой человек 31 декабря в 23:55 так вежливо не отвечает.',
  },
  {
    id: 'llm-refusal',
    text: 'Как языковая модель, я не продаю гирлянды, но желаю вашему сыну чудесного праздника и крепкого здоровья!',
    isHuman: false,
    feedback: 'Попался, нейросеть! Даже перекупы так не палятся.',
  },
  {
    id: 'human-photo',
    text: 'Брат, за 200₽ могу только сфоткать её в темноте и скинуть в мессенджер. Самовывоз, бронь не держу 🙄',
    isHuman: true,
    feedback: '100% живой продавец Авито! Идеальный баланс иронии и жизненного опыта.',
  },
  {
    id: 'human-classic',
    text: 'Нет, 1500 без торга, я уже режу оливье. Приедешь за 200 — подарю только пустую коробку.',
    isHuman: true,
    feedback: 'Индекс человечности +30%! Чувствуется искренняя предновогодняя усталость.',
  },
];

export function AvitoHaggleStage({ onPass, onBotAlert, onLog }: AvitoHaggleStageProps) {
  const [picked, setPicked] = useState<ReplyOption | null>(null);
  const [passed, setPassed] = useState(false);

  const handlePick = (opt: ReplyOption) => {
    if (passed) return;
    setPicked(opt);

    if (!opt.isHuman) {
      sound.playBotError();
      onBotAlert(opt.feedback);
      return;
    }

    sound.playHumanSuccess();
    setPassed(true);
    onLog('Авито-торг пройден: вежливость ChatGPT не обнаружена', 'ok');
    window.setTimeout(() => {
      onPass(opt.text);
    }, 1050);
  };

  return (
    <div>
      <div className="stage-badge">Этап 3 из 5 • Тест Тьюринга на Авито</div>
      <h2 className="stage-title">Ответьте покупателю 31 декабря в 23:55</h2>
      <p className="stage-desc">
        Боты всегда отвечают слишком вежливо и структурно. Выберите ответ, который написал бы
        настоящий человек.
      </p>

      <div className="avito-listing-bar">
        <div className="listing-thumb" aria-hidden="true">
          ✨
        </div>
        <div className="listing-info">
          <div className="listing-title">Гирлянда б/у 3м, почти не мигает</div>
          <div className="listing-price">1 500 ₽</div>
        </div>
      </div>

      <div className="chat-box">
        <div className="chat-meta">
          <span>Дмитрий • на Авито со вчера</span>
          <span>23:55</span>
        </div>
        <div className="chat-bubble-in">
          Брат, заберу за 200₽ прям щас, у меня у сына др и я еду с другого конца города, скинь
          адрес и вынеси к шлагбауму пж
        </div>
      </div>

      <div className="reply-options">
        {REPLIES.map((opt) => {
          const isSelected = picked?.id === opt.id;
          const cls = isSelected ? (opt.isHuman ? 'good' : 'bad') : '';
          return (
            <button
              key={opt.id}
              type="button"
              className={`reply-btn ${cls}`}
              onClick={() => handlePick(opt)}
              disabled={passed}
            >
              {opt.text}
            </button>
          );
        })}
      </div>

      {picked && (
        <div className={`feedback-banner ${picked.isHuman ? 'ok' : 'warn'}`}>
          {picked.isHuman ? (
            <MessageCircleHeart size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          ) : (
            <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          )}
          <span>{picked.feedback}</span>
        </div>
      )}
    </div>
  );
}
