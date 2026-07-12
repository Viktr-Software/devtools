document.addEventListener("mousedown", event => {

  if (event.button !== 0) {
    return;
  }

  const wrapper = document.getElementById("flow-viewport-wrapper");

  if (!wrapper.contains(event.target)) {
    return;
  }

  if (event.target.closest(".flow-node")) {
    return;
  }

  if (event.target.closest(".flow-port")) {
    return;
  }

  isBoxSelecting = true;
  suppressNextClick = false;

  const wrapperRect = wrapper.getBoundingClientRect();

  selectionStartX = event.clientX - wrapperRect.left;
  selectionStartY = event.clientY - wrapperRect.top;

  selectionBox = document.createElement("div");

  selectionBox.className = "selection-box";

  wrapper.appendChild(selectionBox);
});

document.addEventListener("mousemove", event => {

  if (!isBoxSelecting || !selectionBox) {
    return;
  }

  const wrapper = document.getElementById("flow-viewport-wrapper");
  const wrapperRect = wrapper.getBoundingClientRect();

  const currentX = event.clientX - wrapperRect.left;
  const currentY = event.clientY - wrapperRect.top;

  const left = Math.min(selectionStartX, currentX);
  const top = Math.min(selectionStartY, currentY);

  const width = Math.abs(currentX - selectionStartX);
  const height = Math.abs(currentY - selectionStartY);

  selectionBox.style.left = `${left}px`;
  selectionBox.style.top = `${top}px`;

  selectionBox.style.width = `${width}px`;
  selectionBox.style.height = `${height}px`;
});

document.addEventListener("mouseup", event => {

  if (!isBoxSelecting || !selectionBox) {
    return;
  }

  if (!event.shiftKey && !event.ctrlKey) {
    document.querySelectorAll(".flow-node").forEach(x => {
      x.classList.remove("selected");
    });
  }

  const selectionRect = selectionBox.getBoundingClientRect();

  document.querySelectorAll(".flow-node").forEach(node => {

    const nodeRect = node.getBoundingClientRect();

    const intersects = nodeRect.left <= selectionRect.right && nodeRect.right >= selectionRect.left && nodeRect.top <= selectionRect.bottom && nodeRect.bottom >= selectionRect.top;

    if (intersects) {
      if (event.ctrlKey) {
        node.classList.toggle("selected");
      } else {
        node.classList.add("selected");
      }
    }
  });

  selectionBox.remove();

  selectionBox = null;

  isBoxSelecting = false;

  if (selectionRect.width > 3 || selectionRect.height > 3) {
    suppressNextClick = true;
  }
});