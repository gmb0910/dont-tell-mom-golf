import type { tally } from '../../game/smash';

// Draw at a fixed resolution so a phone and a desktop produce the same card.
export async function savePoster(
  day: string,
  room: string,
  { points, bill, count, bonus }: ReturnType<typeof tally>,
) {
  const art = new Image();
  art.src = '/house.webp';
  await Promise.all([
    art.decode(),
    document.fonts.load('100px Bangers'),
    document.fonts.load('100px "Luckiest Guy"'),
  ]);
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d')!;
  const ink = '#061d2a',
    gold = '#ffcf28',
    mint = '#48e6c7',
    paper = '#fffbea';
  ctx.fillStyle = ink;
  ctx.fillRect(0, 0, 1080, 1350);
  const w = (art.width * 780) / art.height;
  ctx.drawImage(art, 1080 - w, 0, w, 780);
  ctx.fillStyle = gold;
  ctx.beginPath();
  ctx.moveTo(0, 780);
  ctx.lineTo(1080, 685);
  ctx.lineTo(1080, 780);
  ctx.fill();
  ctx.save();
  ctx.translate(540, 765);
  ctx.rotate(-0.087);
  ctx.fillStyle = '#083d48';
  ctx.fillRect(-600, -14, 1200, 680);
  ctx.fillStyle = '#ffffff0e';
  for (let i = 0; i < 36; i++) {
    ctx.rotate(Math.PI / 18);
    ctx.beginPath();
    ctx.moveTo(0, 200);
    ctx.lineTo(960, 200);
    ctx.lineTo(960, 260);
    ctx.fill();
  }
  ctx.restore();
  function text(
    content: string,
    x: number,
    y: number,
    size: number,
    color: string,
    font = 'Bangers',
    angle = -0.06,
  ) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.textAlign = 'center';
    ctx.font = size + 'px "' + font + '"';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = ink;
    ctx.lineWidth = size * 0.12;
    ctx.strokeText(content, 0, 6, 990);
    ctx.strokeText(content, 0, 0, 990);
    ctx.fillStyle = color;
    ctx.fillText(content, 0, 0, 990);
    ctx.restore();
  }
  text("DON'T TELL", 245, 104, 79, paper, 'Luckiest Guy');
  text('MOM', 243, 245, 174, gold, 'Luckiest Guy');
  text('GOLF', 245, 338, 112, paper, 'Luckiest Guy');
  text('Daily Smash  /  ' + room + '  /  ' + day, 540, 790, 66, mint);
  text(points.toLocaleString() + ' PTS', 540, 1018, 217, gold, 'Luckiest Guy');
  text(
    '$' +
      bill.toLocaleString() +
      ' DAMAGE   +   ' +
      count +
      (count === 1 ? ' TRICK' : ' TRICKS') +
      (bonus ? '   +   CUP BONUS' : ''),
    540,
    1125,
    67,
    paper,
  );
  text('Can you beat me in one swing?', 540, 1275, 83, gold, 'Bangers', 0);
  const link = document.createElement('a');
  link.download = 'daily-smash-' + day + '.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
}
