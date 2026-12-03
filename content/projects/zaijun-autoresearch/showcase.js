(() => {
  const canvas = document.getElementById('loop-path');
  const context = canvas?.getContext('2d');

  function drawArrow(x, y, angle, color) {
    context.save();
    context.translate(x, y);
    context.rotate(angle);
    context.fillStyle = color;
    context.beginPath();
    context.moveTo(11, 0);
    context.lineTo(-6, 8);
    context.lineTo(-6, -8);
    context.closePath();
    context.fill();
    context.restore();
  }

  function drawLobe(mirror, color, fill) {
    context.save();
    if (mirror) {
      context.translate(1000, 0);
      context.scale(-1, 1);
    }
    context.beginPath();
    context.moveTo(500, 190);
    context.bezierCurveTo(399, 111, 340, 62, 250, 62);
    context.bezierCurveTo(70, 62, 70, 318, 250, 318);
    context.bezierCurveTo(340, 318, 399, 269, 500, 190);
    context.fillStyle = fill;
    context.fill();
    context.strokeStyle = color;
    context.lineWidth = 2.6;
    context.stroke();
    drawArrow(370.875, 96.375, -2.62, color);
    drawArrow(115, 190, Math.PI / 2, color);
    drawArrow(370.875, 283.625, -.52, color);
    context.restore();
  }

  function drawLoops() {
    const { width, height } = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);

    const styles = getComputedStyle(canvas);
    const research = styles.getPropertyValue('--research-color');
    const experiment = styles.getPropertyValue('--experiment-color');
    const background = styles.getPropertyValue('--background');

    context.setTransform(canvas.width / 1000, 0, 0, canvas.height / 380, 0, 0);
    drawLobe(false, research, `color-mix(in srgb, ${research} 10%, ${background})`);
    drawLobe(true, experiment, `color-mix(in srgb, ${experiment} 10%, ${background})`);
  }

  if (context) {
    new ResizeObserver(drawLoops).observe(canvas.parentElement);
    new MutationObserver(drawLoops).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'style', 'data-theme', 'data-hb-theme'],
    });
    drawLoops();
  }

  function openLinkedDetail() {
    const detail = document.getElementById(location.hash.slice(1));
    if (detail instanceof HTMLDetailsElement) detail.open = true;
  }

  window.addEventListener('hashchange', openLinkedDetail);
  openLinkedDetail();
})();
