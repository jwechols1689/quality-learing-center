// CSS confetti burst — no external libraries

export function burstConfetti(x?: number, y?: number) {
  if (typeof document === "undefined") return;

  const colors = [
    "#f5c518", // gold
    "#e8a020", // amber
    "#ffffff", // white
    "#4ade80", // green
    "#60a5fa", // blue
    "#f472b6", // pink
    "#a78bfa", // purple
  ];

  const centerX = x ?? window.innerWidth / 2;
  const centerY = y ?? window.innerHeight / 3;
  const count = 60;

  for (let i = 0; i < count; i++) {
    const el = document.createElement("div");
    const color = colors[Math.floor(Math.random() * colors.length)];
    const size = Math.random() * 10 + 6;
    const angle = (Math.random() * 360 * Math.PI) / 180;
    const velocity = Math.random() * 200 + 100;
    const dx = Math.cos(angle) * velocity;
    const dy = Math.sin(angle) * velocity - 150;

    el.style.cssText = `
      position: fixed;
      left: ${centerX}px;
      top: ${centerY}px;
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      border-radius: ${Math.random() > 0.5 ? "50%" : "2px"};
      pointer-events: none;
      z-index: 9999;
      transform-origin: center;
    `;

    document.body.appendChild(el);

    const keyframes = [
      {
        transform: `translate(0, 0) rotate(0deg)`,
        opacity: 1,
      },
      {
        transform: `translate(${dx}px, ${dy}px) rotate(${
          Math.random() * 720
        }deg)`,
        opacity: 0,
      },
    ];

    const animation = el.animate(keyframes, {
      duration: 1000 + Math.random() * 500,
      easing: "cubic-bezier(0.25, 0.46, 0.45, 0.94)",
      fill: "forwards",
    });

    animation.onfinish = () => {
      el.remove();
    };
  }
}

export function smallConfetti() {
  burstConfetti(
    window.innerWidth / 2 + (Math.random() - 0.5) * 200,
    window.innerHeight / 2
  );
}
