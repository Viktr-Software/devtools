document.querySelector(".tabs-header").addEventListener("click", event => {

  const button = event.target.closest(".tab-button");

  if (!button) {
    return;
  }

  document.querySelectorAll(".tab-button").forEach(x => {
    x.classList.remove("active");
  });

  document.querySelectorAll(".tab-content").forEach(x => {
    x.classList.remove("active");
  });

  button.classList.add("active");

  switch (button.dataset.tab) {
    case "tables":
      document.getElementById("tables-tab").classList.add("active");
      break;

    case "zones":
      document.getElementById("zones-tab").classList.add("active");
      break;
  }
});

document.getElementById("tables-tab").addEventListener("click", event => {
  const button = event.target.closest("button");

  if (!button) {
    return;
  }

  switch (button.id) {
    case "btnAddTable":
      const centerX = (-viewportX + viewportContainer.clientWidth / 2) / viewportZoom;
      const centerY = (-viewportY + viewportContainer.clientHeight / 2) / viewportZoom;

      openTableEditor({
        mode: "new",
        x: centerX,
        y: centerY
      });

      break;
  }

});