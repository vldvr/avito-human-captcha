import { useRef, useState } from 'react';
import { Check, AlertTriangle, Sparkles } from 'lucide-react';
import { sound } from '../../utils/sound';

interface NewYearGridStageProps {
  onPass: () => void;
  onBotAlert: (msg: string) => void;
  onLog: (msg: string, tone?: 'info' | 'warn' | 'ok') => void;
}

interface Tile {
  id: string;
  emoji: string;
  name: string;
  sub: string;
  isNewYear: boolean;
  wrongMsg?: string;
  isCat?: boolean;
}

const TILES: Tile[] = [
  { id: 'olivier', emoji: '🥗', name: 'Таз оливье', sub: 'под плёнкой', isNewYear: true },
  {
    id: 'grechka',
    emoji: '🥣',
    name: 'Вчерашняя гречка',
    sub: 'в кастрюле',
    isNewYear: false,
    wrongMsg: 'Гречку можно есть хоть в июле. Бот не знает священных традиций!',
  },
  { id: 'tangerine', emoji: '🍊', name: 'Сетка мандаринов', sub: 'спрятана на балконе', isNewYear: true },
  {
    id: 'cat',
    emoji: '🐈',
    name: 'Кот Барсик',
    sub: 'смотрит на ёлку',
    isNewYear: false,
    isCat: true,
    wrongMsg: 'МЯУ! Кота не трогай вообще, он сейчас и так ёлку уронит!',
  },
  { id: 'peas', emoji: '🥫', name: 'Горошек зелёный', sub: '«не открывать!»', isNewYear: true },
  {
    id: 'sofa',
    emoji: '🛋️',
    name: 'Диван б/у с Авито',
    sub: '5 этаж без лифта',
    isNewYear: false,
    wrongMsg: 'Диван с Авито — это не на Новый год, это испытание на всю жизнь.',
  },
  { id: 'champagne', emoji: '🍾', name: 'Игристое', sub: 'охлаждается', isNewYear: true },
  {
    id: 'cheese',
    emoji: '🧀',
    name: 'Надкусанный сыр',
    sub: 'с краю отрезано',
    isNewYear: false,
    wrongMsg: 'Раз уже надкусано — значит, это на сейчас, а не на Новый год!',
  },
  { id: 'sausage', emoji: '🥩', name: 'Палка сервелата', sub: 'в глубине полки', isNewYear: true },
];

const CORRECT_IDS = new Set(TILES.filter((t) => t.isNewYear).map((t) => t.id));

export function NewYearGridStage({ onPass, onBotAlert, onLog }: NewYearGridStageProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [wrongId, setWrongId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'warn' | 'ok' | 'info' } | null>(
    null
  );
  const [passed, setPassed] = useState(false);
  const mountedAt = useRef(Date.now());

  const toggleTile = (tile: Tile) => {
    if (passed) return;
    setWrongId(null);

    if (tile.isCat) {
      sound.playMeow();
    } else {
      sound.playClick();
    }

    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(tile.id)) {
        next.delete(tile.id);
      } else {
        next.add(tile.id);
      }
      return next;
    });
  };

  const handleVerify = () => {
    if (passed) return;

    // Check wrong picks first
    for (const id of selected) {
      if (!CORRECT_IDS.has(id)) {
        const tile = TILES.find((t) => t.id === id);
        setWrongId(id);
        if (tile?.isCat) {
          sound.playMeow();
        } else {
          sound.playBotError();
        }
        const msg = tile?.wrongMsg || 'Это не трогают только боты!';
        setFeedback({ text: msg, tone: 'warn' });
        onBotAlert(msg);
        return;
      }
    }

    // Check missing picks
    if (selected.size < CORRECT_IDS.size) {
      sound.playBotError();
      const missing = CORRECT_IDS.size - selected.size;
      const msg = `Вы забыли ещё ${missing} священных продуктов! ИИ всегда недооценивает новогодний холодильник.`;
      setFeedback({ text: msg, tone: 'warn' });
      onBotAlert(msg);
      return;
    }

    // Check suspiciously fast completion (< 1.5s)
    if (Date.now() - mountedAt.current < 1500) {
      sound.playBotError();
      const msg = 'Слишком быстро! Живой человек хотя бы секунду полюбовался бы на сервелат. Попробуйте ещё раз.';
      setFeedback({ text: msg, tone: 'warn' });
      onBotAlert(msg);
      mountedAt.current = Date.now() - 2000;
      return;
    }

    sound.playHumanSuccess();
    setPassed(true);
    const okMsg = 'Точно! Вы с детства знаете, что нельзя трогать до 31 декабря.';
    setFeedback({ text: okMsg, tone: 'ok' });
    onLog('Культурный код холодильника подтверждён (5/5)', 'ok');
    window.setTimeout(() => {
      onPass();
    }, 950);
  };

  return (
    <div>
      <div className="stage-badge">Этап 2 из 5 • Культурный код</div>
      <h2 className="stage-title">Выберите всё, за что скажут: «Не трогай, это на Новый год!»</h2>
      <p className="stage-desc">
        Нейросети путают священный горошек с обычной гречкой. Отметьте все неприкосновенные
        продукты в холодильнике.
      </p>

      <div className="ny-grid">
        {TILES.map((tile) => {
          const isSelected = selected.has(tile.id);
          const isWrong = wrongId === tile.id;
          return (
            <button
              key={tile.id}
              type="button"
              className={`ny-tile ${isSelected ? 'selected' : ''} ${isWrong ? 'wrong' : ''}`}
              onClick={() => toggleTile(tile)}
            >
              {isSelected && (
                <span className="tile-check">
                  <Check size={12} strokeWidth={3} />
                </span>
              )}
              <span className="ny-emoji" aria-hidden="true">
                {tile.emoji}
              </span>
              <span className="ny-name">{tile.name}</span>
              <span className="ny-sub">{tile.sub}</span>
            </button>
          );
        })}
      </div>

      <button type="button" className="btn-primary" onClick={handleVerify} disabled={passed}>
        Подтвердить выбор ({selected.size})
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
