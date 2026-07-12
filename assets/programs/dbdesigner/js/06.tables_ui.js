const relations = document.getElementById("relations");
//
function selectTableFromList(tableId) {
  const table = databaseModel.tables.find(x => x.id === tableId);

  if (!table) {
    return;
  }

  clearSelection();
  selectTableByObject(table);

  flyToTable(table);
}

function flyToTable(table) {
  const viewportWidth = viewportContainer.clientWidth;
  const viewportHeight = viewportContainer.clientHeight;

  const targetX = viewportWidth / 2 - ((table.x + table.element.offsetWidth / 2) * viewportZoom);
  const targetY = viewportHeight / 2 - ((table.y + table.element.offsetHeight / 2) * viewportZoom);

  const startX = viewportX;
  const startY = viewportY;

  const duration = 500;
  const startTime = performance.now();

  function animate(now) {
    const elapsed = now - startTime;
    const t = Math.min(elapsed / duration, 1);

    const ease = 1 - Math.pow(1 - t, 3);

    viewportX = startX + ((targetX - startX) * ease);
    viewportY = startY + ((targetY - startY) * ease);

    updateViewport();
    redrawRelations();

    if (t < 1) {
      requestAnimationFrame(animate);
    }
  }

  requestAnimationFrame(animate);
}

function refreshTablesList() {
  const container = document.getElementById("tablesList");

  container.innerHTML = "";

  for (const table of databaseModel.tables) {
    const zone = databaseModel.zones.find(x => x.id === table.zoneId);
    const color = zone?.color || "#355a58";

    const item = document.createElement("div");
    item.className = "table-list-item";
    item.dataset.id = table.id;
    item.innerHTML = `
            <span class="table-zone-color" style="background:${color}"></span>
            <span>${table.name}</span>`;

    item.addEventListener("click", () => {
      const tableElement = document.querySelector(`.db-table[data-id="${table.id}"]`);

      if (tableElement) {
        selectTable(tableElement);
        selectTableFromList(table.id);
      }
    });

    item.addEventListener("dblclick", () => {
      openTableEditor({
        mode: "edit",
        tableId: table.id
      });
    });

    container.appendChild(item);
  }
}

function deleteTable(tableId) {
  const table = databaseModel.tables.find(x =>
    x.id === tableId
  );

  if (!table) {
    return;
  }

  databaseModel.relations = databaseModel.relations.filter(x =>
    x.sourceTableId !== tableId && x.targetTableId !== tableId
  );

  table.element?.remove();

  databaseModel.tables = databaseModel.tables.filter(x =>
    x.id !== tableId
  );

  selectedTables = selectedTables.filter(x =>
    x.id !== tableId
  );

  redrawRelations();

  refreshTablesList();
}

function deleteSelectedTables() {
  for (const table of [...selectedTables]) {
    deleteTable(table.id);
  }

  selectedTables = [];
}

function createTable(name = "new_table", x = 100, y = 100) {
  const table = {
    id: crypto.randomUUID(),
    name,
    x,
    y,
    fields: []
  };

  databaseModel.tables.push(table);

  renderTable(table);

  refreshTablesList();
  redrawRelations();

  return table;
}

function renderTable(table) {
  const div = document.createElement("div");

  div.className = "db-table";
  div.dataset.id = table.id;

  div.style.left = table.x + "px";
  div.style.top = table.y + "px";

  div.innerHTML = `
    <div class="db-table-header">
      <span class="db-table-title">${table.name}</span>

      <button class="db-table-menu"></button>
    </div>
    <div class="db-table-fields"></div>`;

  document.getElementById("tables-layer").appendChild(div);

  table.element = div;

  renderTableFields(table);
}

function renderTableFields(table) {

  const container = table.element.querySelector(".db-table-fields");

  container.innerHTML = "";

  for (const field of table.fields) {

    const row = document.createElement("div");
    row.className = "db-field";

    row.innerHTML = `
      <span class="db-field-left">
        <span class="db-field-flag pk ${field.pk ? "active" : ""}"></span>
      </span>

      <span class="db-field-text">${field.name} : ${field.type}</span>

      <span class="db-field-right">
        <span class="db-field-flag ai ${field.auto_increment ? "active" : ""}"></span>
        <span class="db-field-flag nn ${field.not_null ? "active" : ""}"></span>
        <span class="db-field-flag comment ${field.comment ? "active" : ""}"></span>
      </span>`;

    const pk = row.querySelector(".db-field-flag.pk");
    const comment = row.querySelector(".db-field-flag.comment");

    pk.classList.add("relation-input");
    comment.classList.add("relation-output");

    pk.dataset.tableId = table.id;
    comment.dataset.tableId = table.id;

    pk.dataset.fieldName = field.name;
    comment.dataset.fieldName = field.name;

    pk.dataset.fieldType = field.type;
    comment.dataset.fieldType = field.type;

    pk.dataset.pk = field.pk ? "1" : "0";
    comment.dataset.pk = field.pk ? "1" : "0";

    container.appendChild(row);
  }
}

function ensureTemporaryRelation() {
  if (temporaryRelation) {
    return temporaryRelation;
  }

  temporaryRelation = document.createElementNS("http://www.w3.org/2000/svg", "path");
  temporaryRelation.setAttribute("fill", "none");
  temporaryRelation.setAttribute("stroke", "#00ffff");
  temporaryRelation.setAttribute("stroke-width", "3");

  relations.appendChild(temporaryRelation);

  return temporaryRelation;
}

function getConnectorCenter(connector) {
  const svgRect = relations.getBoundingClientRect();
  const rect = connector.getBoundingClientRect();

  return {
    x: rect.left + rect.width / 2 - svgRect.left,
    y: rect.top + rect.height / 2 - svgRect.top
  };
}

function drawTemporaryRelation(mouseX, mouseY) {
  if (!relationDrag) {
    return;
  }

  const start = getConnectorCenter(relationDrag.sourceElement);
  const svgRect = relations.getBoundingClientRect();

  const endX = mouseX - svgRect.left;
  const endY = mouseY - svgRect.top;

  const offset = Math.max(100, Math.abs(endX - start.x) * 0.5);
  const d = `M ${start.x} ${start.y} C ${start.x + offset} ${start.y}, ${endX - offset} ${endY}, ${endX} ${endY}`;

  ensureTemporaryRelation().setAttribute("d", d);
}

function clearTemporaryRelation() {
  if (!temporaryRelation) {
    return;
  }

  temporaryRelation.remove();
  temporaryRelation = null;
}

function redrawRelations() {
  relations.innerHTML = "";

  const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");

  relations.appendChild(defs);

  for (const relation of databaseModel.relations) {
    drawRelation(relation, defs);
  }

}

function drawRelation(relation, defs) {

  const source = document.querySelector(`.relation-output[data-table-id="${relation.sourceTableId}"][data-field-name="${relation.sourceField}"]`);
  const target = document.querySelector(`.relation-input[data-table-id="${relation.targetTableId}"][data-field-name="${relation.targetField}"]`);

  if (!source || !target) {
    return;
  }

  const sourceTable = databaseModel.tables.find(x =>
    x.id === relation.sourceTableId
  );

  const targetTable = databaseModel.tables.find(x =>
    x.id === relation.targetTableId
  );

  const sourceZone = databaseModel.zones.find(x =>
    x.id === sourceTable?.zoneId
  );

  const targetZone = databaseModel.zones.find(x =>
    x.id === targetTable?.zoneId
  );

  const sourceColor = sourceZone?.background || "#355a58";
  const targetColor = targetZone?.background || "#355a58";

  const start = getConnectorCenter(source);
  const end = getConnectorCenter(target);

  const gradientId = `relation_gradient_${relation.id}`;

  const gradient = document.createElementNS("http://www.w3.org/2000/svg", "linearGradient");

  gradient.id = gradientId;

  gradient.setAttribute("gradientUnits", "userSpaceOnUse");
  gradient.setAttribute("x1", start.x);
  gradient.setAttribute("y1", start.y);
  gradient.setAttribute("x2", end.x);
  gradient.setAttribute("y2", end.y);

  const stop1 = document.createElementNS("http://www.w3.org/2000/svg", "stop");

  stop1.setAttribute("offset", "0%");
  stop1.setAttribute("stop-color", sourceColor);

  const stop2 = document.createElementNS("http://www.w3.org/2000/svg", "stop");

  stop2.setAttribute("offset", "100%");
  stop2.setAttribute("stop-color", targetColor);

  gradient.appendChild(stop1);
  gradient.appendChild(stop2);

  defs.appendChild(gradient);

  const offset = Math.max(100, Math.abs(end.x - start.x) * 0.5);
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");

  path.setAttribute("d", `M ${start.x} ${start.y} C ${start.x + offset} ${start.y}, ${end.x - offset} ${end.y}, ${end.x} ${end.y}`);

  path.setAttribute("fill", "none");
  path.setAttribute("stroke", `url(#${gradientId})`);

  if (relation.id === selectedRelationId) {
    path.setAttribute("stroke-width", "8");
    path.style.filter = "drop-shadow(0 0 3px #4fc3f7)";
  } else {
    path.setAttribute("stroke-width", "5");
  }

  relation.path = path;

  relations.appendChild(path);
}

function findRelationAt(mouseX, mouseY) {
  for (const relation of databaseModel.relations) {
    const path = relation.path;
    if (!path) {
      continue;
    }

    const length = path.getTotalLength();

    for (let i = 0; i <= length; i += 5) {

      const point = path.getPointAtLength(i);
      const distance = Math.hypot(mouseX - point.x, mouseY - point.y);

      if (distance <= 10) {
        return relation;
      }
    }
  }

  return null;
}

document.addEventListener("mousedown", e => {
  const output = e.target.closest(".relation-output");

  if (!output) {
    return;
  }

  relationDrag = {
    sourceTableId: output.dataset.tableId,
    sourceField: output.dataset.fieldName,
    sourceType: output.dataset.fieldType,
    sourceElement: output
  };

  e.stopPropagation();
});

document.addEventListener("mousemove", e => {
  if (!relationDrag) {
    return;
  }

  drawTemporaryRelation(e.clientX, e.clientY);
});

document.addEventListener("mouseup", async e => {
  if (!relationDrag) {
    return;
  }

  const input = e.target.closest(".relation-input");

  if (!input) {

    clearTemporaryRelation();
    relationDrag = null;

    return;
  }

  const sourceTableId = relationDrag.sourceTableId;
  const sourceField = relationDrag.sourceField;

  const targetTableId = input.dataset.tableId;
  const targetField = input.dataset.fieldName;

  if (sourceTableId === targetTableId) {
    clearTemporaryRelation();
    relationDrag = null;

    return;
  }

  if (input.dataset.pk === "1") {
    clearTemporaryRelation();
    relationDrag = null;

    return;
  }

  if (relationDrag.sourceType !== input.dataset.fieldType) {

    const result = await Swal.fire({
      title: "Different Data Types",
      text: "Continue anyway?",
      icon: "warning",
      showCancelButton: true
    });

    if (!result.isConfirmed) {

      clearTemporaryRelation();
      relationDrag = null;

      return;
    }
  }

  databaseModel.relations.push({
    id: crypto.randomUUID(),
    sourceTableId,
    sourceField,
    targetTableId,
    targetField
  });

  clearTemporaryRelation();

  relationDrag = null;

  redrawRelations();
});

viewportContainer.addEventListener("click", e => {
  const rect = relations.getBoundingClientRect();

  const mouseX = e.clientX - rect.left;
  const mouseY = e.clientY - rect.top;

  const relation = findRelationAt(mouseX, mouseY);

  if (!relation) {
    selectedRelationId = null;
    redrawRelations();
    return;
  }

  selectedRelationId = relation.id;

  redrawRelations();
});