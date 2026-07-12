function updateViewport() {

  viewport.style.transform = `translate(${viewportX}px,${viewportY}px) scale(${viewportZoom})`;

  const smallGrid = 40 * viewportZoom;
  const bigGrid = 200 * viewportZoom;

  viewportContainer.style.backgroundSize = `${smallGrid}px ${smallGrid}px, ${smallGrid}px ${smallGrid}px, ${bigGrid}px ${bigGrid}px, ${bigGrid}px ${bigGrid}px`;
  viewportContainer.style.backgroundPosition = `${viewportX}px ${viewportY}px, ${viewportX}px ${viewportY}px, ${viewportX}px ${viewportY}px, ${viewportX}px ${viewportY}px`;
}