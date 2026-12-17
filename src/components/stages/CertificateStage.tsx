import { useMemo, useState } from 'react';
import { Download, RotateCcw, Award } from 'lucide-react';
import { RunStats } from '../../types';
import { sound } from '../../utils/sound';

interface CertificateStageProps {
  stats: RunStats;
  onRestart: () => void;
}

function getDiagnosis(botAlerts: number): string {
  if (botAlerts <= 2) {
    return 'Эталонный хранитель оливье и мастер торга в 23:55';
  }
  if (botAlerts <= 5) {
    return 'Почётный продавец б/у гирлянд с лёгкой предновогодней суетой';
  }
  return 'Подозрительно похож на ChatGPT, но выжил благодаря кривой ёлке и майонезу';
}

export function CertificateStage({ stats, onRestart }: CertificateStageProps) {
  const [name, setName] = useState('Живой человек с Авито');
  const [downloading, setDownloading] = useState(false);

  const elapsedSec = useMemo(() => {
    const end = stats.finishedAt ?? Date.now();
    return Math.max(5, Math.round((end - stats.startedAt) / 1000));
  }, [stats.finishedAt, stats.startedAt]);

  const diagnosis = useMemo(() => getDiagnosis(stats.botAlerts), [stats.botAlerts]);

  const handleDownloadPng = async () => {
    sound.playClick();
    setDownloading(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 680;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Background
      const grad = ctx.createLinearGradient(0, 0, 1080, 680);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(1, '#eef6ff');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1080, 680);

      // Outer festive border
      ctx.strokeStyle = '#00aaff';
      ctx.lineWidth = 10;
      ctx.strokeRect(24, 24, 1032, 632);

      ctx.strokeStyle = '#d5e2f0';
      ctx.lineWidth = 2;
      ctx.strokeRect(42, 42, 996, 596);

      // Avito 4 dots logo
      const drawDot = (x: number, y: number, r: number, color: string) => {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      };
      drawDot(88, 92, 13, '#965eeb');
      drawDot(116, 94, 11, '#04e061');
      drawDot(86, 120, 14, '#00aaff');
      drawDot(116, 118, 12, '#ff4053');

      // Header text
      ctx.fillStyle = '#14171c';
      ctx.font = '800 30px Manrope, sans-serif';
      ctx.fillText('Авито Безопасность • Анти-ИИ 2027', 148, 104);

      ctx.fillStyle = '#667080';
      ctx.font = '600 18px Manrope, sans-serif';
      ctx.fillText('Официальный новогодний паспорт живого человека', 148, 132);

      // Stamp
      ctx.save();
      ctx.translate(900, 112);
      ctx.rotate(-0.08);
      ctx.strokeStyle = '#00b84c';
      ctx.lineWidth = 4;
      ctx.strokeRect(-115, -28, 230, 56);
      ctx.fillStyle = '#00b84c';
      ctx.font = '800 20px Manrope, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('НЕ РОБОТ • 100%', 0, 7);
      ctx.restore();
      ctx.textAlign = 'left';

      // Divider
      ctx.strokeStyle = '#cbd5e1';
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.moveTo(72, 166);
      ctx.lineTo(1008, 166);
      ctx.stroke();
      ctx.setLineDash([]);

      // Owner name
      ctx.fillStyle = '#667080';
      ctx.font = '700 16px Manrope, sans-serif';
      ctx.fillText('ВЫДАН ПОЛЬЗОВАТЕЛЮ:', 72, 214);

      ctx.fillStyle = '#14171c';
      ctx.font = '800 42px Manrope, sans-serif';
      ctx.fillText((name.trim() || 'Живой человек с Авито').slice(0, 32), 72, 266);

      // Diagnosis (wrapped)
      ctx.fillStyle = '#0088d6';
      ctx.font = '700 22px Manrope, sans-serif';
      const words = `Диагноз: ${diagnosis}`.split(' ');
      let line = '';
      let y = 316;
      for (const w of words) {
        const test = line ? `${line} ${w}` : w;
        if (ctx.measureText(test).width > 610) {
          ctx.fillText(line, 72, y);
          line = w;
          y += 30;
        } else {
          line = test;
        }
      }
      if (line) ctx.fillText(line, 72, y);

      // Stats boxes
      const statCards = [
        { label: 'Человечность', val: `${stats.humanityScore}%` },
        { label: 'Время прохождения', val: `${elapsedSec} сек` },
        { label: 'Подозрений на бота', val: `${stats.botAlerts}` },
      ];
      statCards.forEach((item, idx) => {
        const bx = 72 + idx * 204;
        const by = 438;
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#d5e2f0';
        ctx.lineWidth = 2;
        ctx.fillRect(bx, by, 188, 108);
        ctx.strokeRect(bx, by, 188, 108);

        ctx.fillStyle = '#14171c';
        ctx.font = '800 32px Manrope, sans-serif';
        ctx.fillText(item.val, bx + 18, by + 54);

        ctx.fillStyle = '#667080';
        ctx.font = '600 14px Manrope, sans-serif';
        ctx.fillText(item.label, bx + 18, by + 84);
      });

      // Drawn tree box on the right
      const tx = 724;
      const ty = 204;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#d5e2f0';
      ctx.lineWidth = 3;
      ctx.fillRect(tx, ty, 284, 342);
      ctx.strokeRect(tx, ty, 284, 342);

      if (stats.treeDataUrl) {
        await new Promise<void>((resolve) => {
          const img = new Image();
          img.onload = () => {
            ctx.drawImage(img, tx + 14, ty + 14, 256, 260);
            resolve();
          };
          img.onerror = () => resolve();
          img.src = stats.treeDataUrl!;
        });
      }

      ctx.fillStyle = '#667080';
      ctx.font = '700 15px Manrope, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Подпись: «Кривая ёлка»', tx + 142, ty + 308);
      ctx.fillText('(не подделывается Midjourney)', tx + 142, ty + 328);

      // Footer
      ctx.textAlign = 'left';
      ctx.fillStyle = '#667080';
      ctx.font = '600 15px Manrope, sans-serif';
      ctx.fillText(
        'Действителен до 1 января включительно • Проверено оливье, сервелатом и майонезом',
        72,
        604
      );

      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = 'avito-human-passport-2027.png';
      a.click();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div>
      <div className="stage-badge" style={{ background: '#ecfdf3', color: '#067647' }}>
        <Award size={13} />
        Проверка пройдена!
      </div>
      <h2 className="stage-title">Поздравляем, вы точно живой человек!</h2>
      <p className="stage-desc">
        Ни одна нейросеть не выдержала бы такого уровня новогоднего абсурда. Впишите имя и скачайте
        свой сертификат для друзей или жюри.
      </p>

      <input
        type="text"
        className="cert-name-input"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Ваше имя для сертификата"
        maxLength={32}
        aria-label="Ваше имя для сертификата"
      />

      <div className="cert-preview">
        <div className="cert-header">
          <div>
            <div style={{ fontSize: 15, fontWeight: 800 }}>Паспорт живого человека</div>
            <div style={{ fontSize: 11.5, color: 'var(--text-muted)', fontWeight: 600 }}>
              Авито Безопасность • Новогодний спецвыпуск
            </div>
          </div>
          <div className="cert-stamp">НЕ БОТ • 2027</div>
        </div>

        <div className="cert-grid">
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)' }}>
              ВЛАДЕЛЕЦ
            </div>
            <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>
              {name.trim() || 'Живой человек с Авито'}
            </div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--avito-blue-dark)' }}>
              {diagnosis}
            </div>
          </div>

          {stats.treeDataUrl && (
            <div className="cert-tree-box">
              <img src={stats.treeDataUrl} alt="Ваша кривая новогодняя ёлка" />
              <div className="cert-tree-caption">Ваша ёлка-подпись</div>
            </div>
          )}
        </div>

        <div className="cert-stats">
          <div className="cert-stat">
            <div className="cert-stat-val">{stats.humanityScore}%</div>
            <div className="cert-stat-lbl">Человечность</div>
          </div>
          <div className="cert-stat">
            <div className="cert-stat-val">{elapsedSec}с</div>
            <div className="cert-stat-lbl">Время</div>
          </div>
          <div className="cert-stat">
            <div className="cert-stat-val">{stats.botAlerts}</div>
            <div className="cert-stat-lbl">Сбоев на бота</div>
          </div>
        </div>
      </div>

      <div className="cert-actions">
        <button
          type="button"
          className="btn-primary btn-success"
          onClick={handleDownloadPng}
          disabled={downloading}
        >
          <Download size={17} />
          {downloading ? 'Генерируем PNG...' : 'Скачать сертификат (PNG)'}
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => {
            sound.playClick();
            onRestart();
          }}
        >
          <RotateCcw size={16} />
          Ещё раз
        </button>
      </div>
    </div>
  );
}
