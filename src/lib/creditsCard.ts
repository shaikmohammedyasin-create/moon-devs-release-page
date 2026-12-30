import type { ReleaseData } from '@/src/data/release';

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Generates and downloads a sharp monochrome 1080×1350 cinema poster / credits card PNG.
 */
export function downloadCreditsCardPng(release: ReleaseData): void {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background
  ctx.fillStyle = '#08080A';
  ctx.fillRect(0, 0, W, H);

  // Subtle top matte gradient
  const grad = ctx.createRadialGradient(W * 0.5, 180, 40, W * 0.5, 220, 640);
  grad.addColorStop(0, 'rgba(245, 245, 247, 0.08)');
  grad.addColorStop(1, 'rgba(8, 8, 10, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Outer cinema hairline frame
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, W - 96, H - 96);

  // Studio header
  ctx.fillStyle = '#8E8E93';
  ctx.font = '500 20px "JetBrains Mono", "SFMono-Regular", Consolas, monospace';
  ctx.textBaseline = 'top';
  ctx.fillText(release.studio.toUpperCase(), 88, 92);

  ctx.textAlign = 'right';
  ctx.fillText(`[ ${release.releaseMonthYear} ]`, W - 88, 92);
  ctx.textAlign = 'left';

  // Rule
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(88, 142);
  ctx.lineTo(W - 88, 142);
  ctx.stroke();

  // Giant title
  ctx.fillStyle = '#F5F5F7';
  ctx.font = '700 116px "Stack Sans Headline", "Arial Narrow", Arial, sans-serif';
  ctx.fillText(release.title, 84, 210);

  // Format line
  ctx.fillStyle = '#8E8E93';
  ctx.font = '500 22px "JetBrains Mono", "SFMono-Regular", Consolas, monospace';
  ctx.fillText(
    `${release.format.toUpperCase()}  ·  ${release.runtime}  ·  ${release.aspect.toUpperCase()}`,
    88,
    348
  );

  // Logline
  ctx.fillStyle = '#F5F5F7';
  ctx.font = '400 32px "Stack Sans Text", Arial, sans-serif';
  const loglineLines = wrapText(ctx, release.logline, W - 176);
  let y = 428;
  for (const line of loglineLines) {
    ctx.fillText(line, 88, y);
    y += 46;
  }

  // Credits ledger
  y = Math.max(y + 52, 620);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.beginPath();
  ctx.moveTo(88, y);
  ctx.lineTo(W - 88, y);
  ctx.stroke();

  y += 28;
  for (const credit of release.credits) {
    ctx.fillStyle = '#8E8E93';
    ctx.font = '500 17px "JetBrains Mono", "SFMono-Regular", Consolas, monospace';
    ctx.fillText(`[ ${credit.category} ]`, 88, y + 6);

    ctx.fillStyle = '#F5F5F7';
    ctx.font = '500 26px "Stack Sans Text", Arial, sans-serif';
    ctx.fillText(credit.name, 420, y);

    ctx.fillStyle = '#8E8E93';
    ctx.font = '400 19px "Stack Sans Text", Arial, sans-serif';
    ctx.fillText(credit.role, 420, y + 32);

    y += 74;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.beginPath();
    ctx.moveTo(88, y - 10);
    ctx.lineTo(W - 88, y - 10);
    ctx.stroke();
  }

  // AI Pipeline summary
  y += 24;
  ctx.fillStyle = '#8E8E93';
  ctx.font = '500 17px "JetBrains Mono", "SFMono-Regular", Consolas, monospace';
  ctx.fillText('[ AI PIPELINE ]', 88, y);
  y += 34;

  const pipelineText = release.aiPipeline
    .map((group) => `${group.category}: ${group.tools.join(', ')}`)
    .join('  /  ');
  ctx.fillStyle = '#D1D1D6';
  ctx.font = '400 18px "JetBrains Mono", "SFMono-Regular", Consolas, monospace';
  const pipeLines = wrapText(ctx, pipelineText, W - 176);
  for (const line of pipeLines.slice(0, 3)) {
    ctx.fillText(line, 88, y);
    y += 28;
  }

  // Footer mark
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.beginPath();
  ctx.moveTo(88, H - 122);
  ctx.lineTo(W - 88, H - 122);
  ctx.stroke();

  ctx.fillStyle = '#F5F5F7';
  ctx.font = '600 22px "Stack Sans Headline", Arial, sans-serif';
  ctx.fillText(release.studio.toUpperCase(), 88, H - 96);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#8E8E93';
  ctx.font = '500 18px "JetBrains Mono", "SFMono-Regular", Consolas, monospace';
  ctx.fillText(release.canonicalUrl.replace(/^https?:\/\//, ''), W - 88, H - 94);

  // Subtle 35mm grain noise
  for (let i = 0; i < 6000; i++) {
    const gx = Math.random() * W;
    const gy = Math.random() * H;
    const alpha = Math.random() * 0.05;
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.fillRect(gx, gy, 1.5, 1.5);
  }

  const link = document.createElement('a');
  link.download = `${release.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-credits-card.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Downloads a clean plain-text or JSON press sheet for journalists and reviewers.
 */
export function downloadPressSheet(release: ReleaseData, format: 'txt' | 'json'): void {
  const slug = release.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  let content = '';
  let mime = 'text/plain;charset=utf-8';

  if (format === 'json') {
    mime = 'application/json;charset=utf-8';
    content = JSON.stringify(
      {
        studio: release.studio,
        title: release.title,
        format: release.format,
        releaseDate: release.releaseDate,
        runtime: release.runtime,
        aspect: release.aspect,
        audioFormat: release.audioFormat,
        logline: release.logline,
        credits: release.credits,
        aiPipeline: release.aiPipeline,
        scoreCues: release.score.cues.map(({ number, title, subtitle, durationSec, keyLabel }) => ({
          number,
          title,
          subtitle,
          durationSec,
          keyLabel,
        })),
        pressContact: release.pressContact.email,
        url: release.canonicalUrl,
      },
      null,
      2
    );
  } else {
    const creditLines = release.credits.map((c) => `- ${c.category} / ${c.role}: ${c.name}`).join('\n');
    const cueLines = release.score.cues
      .map((c) => `  ${c.number}. ${c.title} (${c.keyLabel}, 01:00)`)
      .join('\n');
    const pipeLines = release.aiPipeline.map((p) => `- ${p.category}: ${p.tools.join(', ')}`).join('\n');

    content = [
      `${release.studio.toUpperCase()} — PRESS SHEET`,
      `${release.title}`,
      `${release.format}`,
      `Release: ${release.releaseDate} | Runtime: ${release.runtime} | Aspect: ${release.aspect} | Audio: ${release.audioFormat}`,
      '',
      'LOGLINE',
      release.logline,
      '',
      'ORIGINAL SCORE CUES',
      cueLines,
      '',
      'CREDITS',
      creditLines,
      '',
      'HOW IT WAS MADE (AI PIPELINE)',
      pipeLines,
      '',
      `Press Contact: ${release.pressContact.email}`,
      `Release URL: ${release.canonicalUrl}`,
    ].join('\n');
  }

  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${slug}-press-sheet.${format}`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
