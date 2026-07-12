function hslToHex(h, s, l) {
  s /= 100;
  l /= 100;

  const a = s * Math.min(l, 1 - l);

  const f = n => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);

    return Math.round(255 * color).toString(16).padStart(2, "0");
  };

  return `#${f(0)}${f(8)}${f(4)}`;
}

function generateZoneColors(text) {
  let hash = 0;

  for (let i = 0; i < text.length; i++) {
    hash = ((hash << 5) - hash) + text.charCodeAt(i);
  }

  const hue = Math.abs(hash) % 360;

  const background = hslToHex(hue, 55, 35);

  return {
    background,
    text: getContrastColor(background)
  };
}

function getContrastColor(hex) {
  const r = parseInt(hex.substr(1, 2), 16);
  const g = parseInt(hex.substr(3, 2), 16);
  const b = parseInt(hex.substr(5, 2), 16);

  const brightness = (r * 299 + g * 587 + b * 114) / 1000;

  return brightness > 128 ? "#000000" : "#FFFFFF";
}

function refreshZonesList() {
  const container = document.getElementById("zonesList");

  container.innerHTML = "";

  for (const zone of databaseModel.zones) {

    const div = document.createElement("div");
    div.className = "zone-list-item";
    div.dataset.id = zone.id;

    div.innerHTML = `
            <span class="zone-list-color" style="background:${zone.background};"></span>
            <span style="color:${zone.text};">${zone.name}</span>`;

    div.addEventListener("click", () => {
      document.querySelectorAll(".zone-list-item").forEach(x =>
        x.classList.remove("selected")
      );

      div.classList.add("selected");

      selectedZoneId = zone.id;
    });

    container.appendChild(div);
  }
}

function deleteZone(zoneId) {
  databaseModel.zones = databaseModel.zones.filter(x =>
    x.id !== zoneId
  );

  databaseModel.tables.forEach(table => {
    if (table.zoneId === zoneId) {
      table.zoneId = null;
    }
  });

  selectedZoneId = null;

  refreshZonesList();
  redrawRelations();

  databaseModel.tables.forEach(table => {
    applyTableZone(table);
  });
}

function applyTableZone(table) {
  const header = table.element.querySelector(".db-table-header");

  const zone = databaseModel.zones.find(x =>
    x.id === table.zoneId
  );

  if (!zone) {
    header.style.background = "";

    return;
  }

  header.style.background = zone.background;
  header.style.color = zone.text;
}

document.getElementById("btnAddZone").addEventListener("click", async () => {

  const result = await Swal.fire({
    title: "New Zone",
    width: 500,
    background: "#1e1e1e",
    color: "#ffffff",
    html: `
      <div class="mb-3 text-start">
        <label class="form-label">Name</label>
        <input id="swalZoneName" class="form-control" value="NewZone">
      </div>

      <div class="row">
        <div class="col">
          <label class="form-label">Background</label>
          <input id="swalZoneBackground" type="color" class="form-control form-control-color w-100">
        </div>

        <div class="col">
          <label class="form-label">Text</label>
          <input id="swalZoneText" type="color" class="form-control form-control-color w-100">
        </div>
      </div>

      <div id="zonePreview" style="margin-top:15px; height:40px; border-radius:6px; display:flex; align-items:center; padding:0 12px; font-weight:600; text-align: center">Example Zone</div>`,
    didOpen: () => {
      const txtName = document.getElementById("swalZoneName");
      const txtBackground = document.getElementById("swalZoneBackground");
      const txtText = document.getElementById("swalZoneText");
      const preview = document.getElementById("zonePreview");

      function updatePreview() {
        preview.textContent = txtName.value.trim() || "Example Zone";
        preview.style.backgroundColor = txtBackground.value;
        preview.style.color = txtText.value;
      }

      txtName.addEventListener("input", () => {
        const colors = generateZoneColors(txtName.value);
        txtBackground.value = colors.background;
        txtText.value = colors.text;
        updatePreview();
      });

      txtBackground.addEventListener("input", updatePreview);
      txtText.addEventListener("input", updatePreview);
      txtName.dispatchEvent(new Event("input"));
    },
    preConfirm: () => ({
        name: document.getElementById("swalZoneName").value.trim(),
        background: document.getElementById("swalZoneBackground").value,
        text: document.getElementById("swalZoneText").value
      }),
    showCancelButton: true,
    confirmButtonText: "Create"
  });

  if (!result.isConfirmed || !result.value.name) {
    return;
  }

  databaseModel.zones.push({
    id: crypto.randomUUID(),
    name: result.value.name,
    background: result.value.background,
    text: result.value.text
  });

  refreshZonesList();
  redrawRelations();
});

document.getElementById("btnDeleteZone").addEventListener("click", async () => {
  if (!selectedZoneId) {
    return;
  }

  const zone = databaseModel.zones.find(x =>
    x.id === selectedZoneId
  );

  if (!zone) {
    return;
  }

  const result = await Swal.fire({
    title: "Delete Zone",
    text: `Delete zone '${zone.name}'?`,
    icon: "warning",
    background: "#1e1e1e",
    color: "#ffffff",
    showCancelButton: true,
    confirmButtonText: "Delete"
  });

  if (!result.isConfirmed) {
    return;
  }

  deleteZone(selectedZoneId);
});