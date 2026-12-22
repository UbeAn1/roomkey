// inventory.js — the two items the room gives up (brass key, folded note), their vector icons
// and the six-slot satchel bar along the bottom HUD.
import { FONTS, INVENTORY, PALETTE } from './config.js';
import { fillRR, strokeRR } from './paint.js';

export const ITEMS = {
  key: { id: 'key', name: 'BRASS KEY', short: 'BRASS KEY', desc: 'A small brass key pulled from the chandelier crystals. It must fit the door\'s keyhole.' },
  note: { id: 'note', name: 'FOLDED NOTE', short: 'FOLDED NOTE', desc: 'A note from the dial lock\'s hidden compartment: "A key sleeps in the chandelier. Make the ceiling the floor."' },
};

export function inventorySlotRect(index) {
  const { x, y, w, h, gap, count } = INVENTORY;
  if (index < 0 || index >= count) return null;
  return { x: x + index * (w + gap), y, w, h };
}

/** Draws the key or note icon centred at (x, y); scale 1 fits about 34px. */
export function drawItemIcon(ctx, id, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (id === 'key') {
    ctx.rotate(-0.55);
    const g = ctx.createLinearGradient(-18, -8, 18, 8);
    g.addColorStop(0, PALETTE.brassBright);
    g.addColorStop(0.5, PALETTE.brass);
    g.addColorStop(1, PALETTE.brassDark);
    ctx.strokeStyle = g;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-11, 0, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(19, 0);
    ctx.moveTo(9, 0);
    ctx.lineTo(9, 7);
    ctx.moveTo(15, 0);
    ctx.lineTo(15, 6);
    ctx.stroke();
  } else if (id === 'note') {
    ctx.rotate(-0.08);
    ctx.fillStyle = '#e9dab4';
    ctx.beginPath();
    ctx.moveTo(-16, -12);
    ctx.lineTo(14, -14);
    ctx.lineTo(17, 12);
    ctx.lineTo(-13, 14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a6f43';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#c9b489';
    ctx.beginPath();
    ctx.moveTo(5, -13.5);
    ctx.lineTo(14, -14);
    ctx.lineTo(15, -5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(70,50,25,0.6)';
    for (let i = 0; i < 3; i += 1) { ctx.beginPath(); ctx.moveTo(-10, -6 + i * 5); ctx.lineTo(8, -7 + i * 5); ctx.stroke(); }
    ctx.fillStyle = '#8f2a2a';
    ctx.beginPath();
    ctx.arc(1, 7, 3.4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = PALETTE.muted;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/** Draws the six satchel slots (clicks are resolved from inventorySlotRect). */
export function drawInventory(ctx, state, hover, time) {
  const { x, y, w, h, gap, count } = INVENTORY;
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const sx = x + i * (w + gap);
    fillRR(ctx, sx, y, w, h, 7, 'rgba(4, 13, 12, 0.85)');
    strokeRR(ctx, sx + 0.5, y + 0.5, w - 1, h - 1, 7, 'rgba(201,154,78,0.55)', 1.2);
    strokeRR(ctx, sx + 3.5, y + 3.5, w - 7, h - 7, 4, 'rgba(201,154,78,0.16)', 1);
    ctx.fillStyle = 'rgba(143,169,161,0.55)';
    ctx.font = `9px ${FONTS.mono}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(String(i + 1), sx + 5, y + 4);
    const itemId = state.inventory[i];
    if (!itemId) {
      ctx.strokeStyle = 'rgba(143,169,161,0.18)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(sx + w / 2 - 6, y + 28);
      ctx.lineTo(sx + w / 2 + 6, y + 28);
      ctx.moveTo(sx + w / 2, y + 22);
      ctx.lineTo(sx + w / 2, y + 34);
      ctx.stroke();
      continue;
    }
    const item = ITEMS[itemId];
    const selected = state.selected === itemId;
    if (selected) strokeRR(ctx, sx + 1.5, y + 1.5, w - 3, h - 3, 6, `rgba(255, 222, 150, ${0.55 + Math.sin(time * 4) * 0.2})`, 2.4);
    drawItemIcon(ctx, itemId, sx + w / 2, y + 23, 0.92);
    ctx.fillStyle = selected ? PALETTE.goldBright : PALETTE.cream;
    ctx.font = `bold 7.5px ${FONTS.mono}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(item.short, sx + w / 2, y + h - 6);
  }
  ctx.font = `bold 10px ${FONTS.mono}`;
  ctx.fillStyle = PALETTE.gold;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('SATCHEL', x + 1, y - 8);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `9px ${FONTS.mono}`;
  ctx.fillText(`${state.inventory.length}/6`, x + 62, y - 8);
  ctx.restore();
}

export const itemDescription = (itemId) => (ITEMS[itemId] ? ITEMS[itemId].desc : '');
