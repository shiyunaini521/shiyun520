import { LIP_DATA, type ToneData } from "./lip-data";

export function generateShareCard(toneName: string, toneHex: string): string {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  canvas.width = 600;
  canvas.height = 800;

  // Background
  const grad = ctx.createLinearGradient(0, 0, 600, 800);
  grad.addColorStop(0, "#fce4ec");
  grad.addColorStop(1, "#e8d5f5");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 600, 800);

  // Title
  ctx.fillStyle = "#2d2d2d";
  ctx.font = "bold 28px Poppins, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("My Perfect Lip Colors 💋", 300, 60);

  // Skin tone swatch
  ctx.beginPath();
  ctx.arc(300, 140, 40, 0, Math.PI * 2);
  ctx.fillStyle = toneHex;
  ctx.fill();
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = "#2d2d2d";
  ctx.font = "bold 20px Poppins, sans-serif";
  ctx.fillText(toneName, 300, 210);

  const data: ToneData = LIP_DATA[toneName] || LIP_DATA["Fair Cool"];
  ctx.font = "14px Poppins, sans-serif";
  ctx.fillStyle = "#888";
  ctx.fillText(data.desc, 300, 235);

  // Lip colors
  const allColors = [...data.recommended, ...data.bold];
  const startY = 290;
  allColors.forEach((lip, i) => {
    const x = 80 + (i % 3) * 180;
    const y = startY + Math.floor(i / 3) * 140;
    ctx.beginPath();
    ctx.arc(x + 40, y + 30, 30, 0, Math.PI * 2);
    ctx.fillStyle = lip.color;
    ctx.fill();
    ctx.fillStyle = "#2d2d2d";
    ctx.font = "bold 13px Poppins, sans-serif";
    ctx.fillText(lip.name, x + 40, y + 80);
    ctx.font = "11px Poppins, sans-serif";
    ctx.fillStyle = "#999";
    ctx.fillText(lip.tag, x + 40, y + 98);
  });

  // Watermark
  ctx.fillStyle = "#ccc";
  ctx.font = "12px Poppins, sans-serif";
  ctx.fillText("findyourlipcolor.com", 300, 770);

  return canvas.toDataURL("image/png");
}
