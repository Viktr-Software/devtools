function requireMultipleSelectedTables() {
  if (selectedTables.length < 2) {

    Swal.fire({
      icon: "warning",
      title: "Select at least two tables."
    });
    return false;
  }

  return true;
}

function showTableDDL() {
  let tables = [];

  if (selectedTables.length > 0) {
    tables = selectedTables;
  } else {
    return;
  }

  const editorId = "ddlEditor_" + crypto.randomUUID().replaceAll("-", "");

  const ddl = tables.map(table => generateTableDDL(table)).join("\n\n\n");

  Swal.fire({
    title: tables.length === 1 ? `${tables[0].name} DDL` : `${tables.length} Tables DDL`,
    width: "1000px",
    background: "#1e1e1e",
    color: "#ffffff",
    showConfirmButton: false,
    html: `
      <div style="height:600px;text-align:left;">
        <div id="${editorId}" style="width:100%;height:540px;border:1px solid #444;"></div>

        <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:10px;">
          <button id="btnCopyDDL" class="swal2-confirm swal2-styled">Copy</button>
          <button id="btnCloseDDL" class="swal2-cancel swal2-styled">Close</button>
        </div>
      </div>`,
    didOpen: () => {

      const editor = ace.edit(editorId);

      editor.setTheme("ace/theme/monokai");
      editor.session.setMode("ace/mode/sql");

      editor.setReadOnly(true);

      editor.setOptions({
        fontSize: "13px",
        showPrintMargin: false
      });

      editor.setValue(ddl, -1);

      document.getElementById("btnCopyDDL").addEventListener("click", async () => {

        await navigator.clipboard.writeText(editor.getValue());

        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: "Copied to clipboard",
          showConfirmButton: false,
          timer: 1500
        });

      });

      document.getElementById("btnCloseDDL").addEventListener("click", () => {
        Swal.close();
      });

    }
  });

}

function generateTableDDL(table) {

  const definitions = [];

  for (const field of (table.fields || [])) {

    let sql = `  \`${field.name}\` ${field.type}`;
    if (field.length) {
      sql += `(${field.length})`;
    }

    sql += field.not_null ? " NOT NULL" : " NULL";

    if (field.default_value !== undefined && field.default_value !== null && field.default_value !== "") {
      const value = String(field.default_value).trim().toUpperCase();

      if (value === "CURRENT_TIMESTAMP" || value === "CURRENT_TIMESTAMP()") {
        sql += " DEFAULT CURRENT_TIMESTAMP";
      } else {
        sql += ` DEFAULT '${field.default_value}'`;
      }
    }

    if (field.auto_increment) {
      sql += " AUTO_INCREMENT";
    }

    if (field.comment) {
      sql += ` COMMENT '${field.comment.replaceAll("'", "''")}'`;
    }

    definitions.push(sql);
  }

  for (const index of (table.indexes || [])) {

    const fields = (index.fields || []).map(x => `\`${x}\``).join(", ");
    if (!fields) {
      continue;
    }

    switch ((index.type || "").toUpperCase()) {
      case "PRIMARY":
        definitions.push(`  PRIMARY KEY (${fields})`);
        break;
      case "UNIQUE":
        definitions.push(`  UNIQUE KEY \`${index.name}\` (${fields})`);
        break;
      case "FULLTEXT":
        definitions.push(`  FULLTEXT KEY \`${index.name}\` (${fields})`);
        break;
      case "SPATIAL":
        definitions.push(`  SPATIAL KEY \`${index.name}\` (${fields})`);
        break;
      default:
        definitions.push(`  KEY \`${index.name}\` (${fields})`);
        break;
    }
  }

  let ddl = `CREATE TABLE \`${table.name}\` (\n`;
  ddl += definitions.join(",\n");
  ddl += `\n)`;

  ddl += ` ENGINE=${table.engine || "InnoDB"}`;

  if (table.charset) {
    ddl += ` DEFAULT CHARSET=${table.charset}`;
  }

  if (table.collation) {
    ddl += ` COLLATE=${table.collation}`;
  }

  if (table.comment) {
    ddl += ` COMMENT='${table.comment.replaceAll("'", "''")}'`;
  }

  ddl += ";";

  return ddl;
}

function alignSelectedTablesToGrid() {

  if (selectedTables.length === 0) {
    return;
  }

  for (const table of selectedTables) {

    table.x = Math.round(table.x / 40) * 40;
    table.y = Math.round(table.y / 40) * 40;

    table.element.style.left = table.x + "px";
    table.element.style.top = table.y + "px";
  }

  redrawRelations();
}

function alignSelectedTablesLeft() {

  if (!requireMultipleSelectedTables()) {
    return;
  }

  const x = selectedTables[0].x;

  for (const table of selectedTables) {

    table.x = x;
    table.element.style.left = table.x + "px";
  }

  redrawRelations();
}

function alignSelectedTablesRight() {
  if (!requireMultipleSelectedTables()) {
    return;
  }

  const right = selectedTables[0].x + selectedTables[0].element.offsetWidth;

  for (const table of selectedTables) {
    table.x = right - table.element.offsetWidth;
    table.element.style.left = table.x + "px";
  }

  redrawRelations();
}

function alignSelectedTablesTop() {

  if (!requireMultipleSelectedTables()) {
    return;
  }

  const y = selectedTables[0].y;

  for (const table of selectedTables) {
    table.y = y;
    table.element.style.top = table.y + "px";
  }

  redrawRelations();
}

function alignSelectedTablesBottom() {

  if (!requireMultipleSelectedTables()) {
    return;
  }

  const bottom = selectedTables[0].y + selectedTables[0].element.offsetHeight;

  for (const table of selectedTables) {

    table.y = bottom - table.element.offsetHeight;
    table.element.style.top = table.y + "px";
  }

  redrawRelations();
}

function removeTableFromZone() {

  if (selectedTables.length === 0) {
    return;
  }

  for (const table of selectedTables) {
    table.zoneId = null;
    updateTableZone(table);
  }

  refreshTablesList();
}

function updateTableZone(table) {

  const zone = databaseModel.zones.find(x =>
    x.id === table.zoneId
  );

  const header = table.element.querySelector(".db-table-header");

  if (!zone) {

    header.style.background = "";

    return;
  }

  header.style.background = zone.background;
  header.style.color = zone.text;
}

function assignTableToZone(zoneId) {

  if (selectedTables.length === 0) {
    return;
  }

  for (const table of selectedTables) {
    table.zoneId = zoneId;
    updateTableZone(table);
  }

  refreshTablesList();
}

document.getElementById("tableContextMenu").addEventListener("mousedown", e => {

  const item = e.target.closest(".menu-item");

  if (!item) {
    return;
  }

  const tableId = document.getElementById("tableContextMenu").dataset.tableId;

  const table = databaseModel.tables.find(x =>
    x.id === tableId
  );

  if (!table) {
    return;
  }

  switch (item.dataset.action) {

    case "edit":
    {
      openTableEditor({
        mode: "edit",
        tableId
      });

      break;
    }
    case "ddl":
    {
      showTableDDL();
      break;
    }
    case "assign_zone":
      assignTableToZone(item.dataset.zoneId);

      break;

    case "remove_zone":
      removeTableFromZone();

      break;

    case "align_grid":
    {
      alignSelectedTablesToGrid();

      break;
    }
    case "align_top":
    {
      alignSelectedTablesTop();
      break;
    }
    case "align_bottom":
    {
      alignSelectedTablesBottom();
      break;
    }
    case "align_left":
    {
      alignSelectedTablesLeft();
      break;
    }
    case "align_right":
    {
      alignSelectedTablesRight();
      break;
    }
  }

  redrawRelations();
  hideTableMenu();
});

viewportContainer.addEventListener("mousedown", e => {
  switch (e.button) {
    case 0:
    {
      if (e.target.closest(".db-context-menu")) {
        return;
      }

      const btnMenu = e.target.closest(".db-table-menu");

      if (btnMenu) {

        e.stopPropagation();

        const tableElement = btnMenu.closest(".db-table");

        if (!tableElement.classList.contains("selected")) {
          selectTable(tableElement);
        }

        const table = databaseModel.tables.find(x =>
          x.id === tableElement.dataset.id
        );

        showTableMenu(table, e.clientX, e.clientY);

        return;
      }

      const headerElement = e.target.closest(".db-table-header");

      if (headerElement) {

        const tableElement = headerElement.closest(".db-table");

        if (e.ctrlKey) {

          if (tableElement.classList.contains("selected")) {
            unselectTable(tableElement);
          } else {
            selectTable(tableElement, true);
          }

          return;
        }

        if (!tableElement.classList.contains("selected")) {
          selectTable(tableElement);
        }

        isDraggingTables = true;

        dragStartMouseX = e.clientX;
        dragStartMouseY = e.clientY;

        draggedTables = selectedTables.map(x => ({
            table: x,
            startX: x.x,
            startY: x.y
          }));

        return;
      }

      const tableElement = e.target.closest(".db-table");

      if (tableElement) {

        if (e.ctrlKey) {

          if (tableElement.classList.contains("selected")) {
            unselectTable(tableElement);
          } else {
            selectTable(tableElement, true);
          }

        } else {

          if (!tableElement.classList.contains("selected")) {
            selectTable(tableElement);
          }

        }

        return;
      }

      isBoxSelecting = true;

      const rect = viewportContainer.getBoundingClientRect();

      selectionStartX = e.clientX - rect.left;
      selectionStartY = e.clientY - rect.top;

      selectionBox.style.left = selectionStartX + "px";
      selectionBox.style.top = selectionStartY + "px";

      selectionBox.style.width = "0px";
      selectionBox.style.height = "0px";

      selectionBox.style.display = "block";

      if (!e.target.closest("#tableContextMenu")) {
        hideTableMenu();
      }

      break;
    }
    case 1:
      e.preventDefault();

      isPanning = true;

      panStartX = e.clientX - viewportX;
      panStartY = e.clientY - viewportY;

      break;
    case 2:
      break;
  }
});

document.addEventListener("mousemove", e => {

  if (isDraggingTables) {

    const deltaX = (e.clientX - dragStartMouseX) / viewportZoom;
    const deltaY = (e.clientY - dragStartMouseY) / viewportZoom;

    for (const item of draggedTables) {

      item.table.x = item.startX + deltaX;
      item.table.y = item.startY + deltaY;

      item.table.element.style.left = item.table.x + "px";
      item.table.element.style.top = item.table.y + "px";
    }

    redrawRelations();

    return;
  }

  if (isBoxSelecting) {
    const rect = viewportContainer.getBoundingClientRect();

    const currentX = e.clientX - rect.left;
    const currentY = e.clientY - rect.top;

    const left = Math.min(selectionStartX, currentX);
    const top = Math.min(selectionStartY, currentY);

    const width = Math.abs(currentX - selectionStartX);
    const height = Math.abs(currentY - selectionStartY);

    selectionBox.style.left = left + "px";
    selectionBox.style.top = top + "px";

    selectionBox.style.width = width + "px";
    selectionBox.style.height = height + "px";

    return;
  }

  if (isPanning) {
    viewportX = e.clientX - panStartX;
    viewportY = e.clientY - panStartY;

    updateViewport();
    redrawRelations();

    return;
  }
});

document.addEventListener("mouseup", () => {
  isPanning = false;

  isDraggingTables = false;
  draggedTables = [];

  if (isBoxSelecting) {
    isBoxSelecting = false;

    clearSelection();

    const selectionRect = selectionBox.getBoundingClientRect();

    document.querySelectorAll(".db-table").forEach(tableElement => {

      const tableRect = tableElement.getBoundingClientRect();

      const intersects = tableRect.left <= selectionRect.right && tableRect.right >= selectionRect.left && tableRect.top <= selectionRect.bottom && tableRect.bottom >= selectionRect.top;

      if (!intersects) {
        return;
      }

      selectTable(tableElement, true);
    });

    selectionBox.style.display = "none";

    return;
  }
});

viewportContainer.addEventListener("wheel", e => {

  e.preventDefault();

  const rect = viewportContainer.getBoundingClientRect();

  const mouseX = e.clientX - rect.left;
  const mouseY = e.clientY - rect.top;

  const worldX = (mouseX - viewportX) / viewportZoom;
  const worldY = (mouseY - viewportY) / viewportZoom;

  viewportZoom += e.deltaY > 0 ? -0.1 : 0.1;

  if (viewportZoom < 0.2) {
    viewportZoom = 0.2;
  }

  if (viewportZoom > 3) {
    viewportZoom = 3;
  }

  viewportX = mouseX - worldX * viewportZoom;
  viewportY = mouseY - worldY * viewportZoom;

  updateViewport();
  redrawRelations();

}, {passive: false});

viewportContainer.addEventListener("dblclick", e => {

  const header = e.target.closest(".db-table-header");

  if (header) {
    const tableElement = header.closest(".db-table");

    console.log({
      mode: "edit",
      tableId: tableElement.dataset.id
    });

    openTableEditor({
      mode: "edit",
      tableId: tableElement.dataset.id
    });

    return;
  } else {
    if (e.target.closest(".db-table") || e.target.closest("#tableContextMenu")) {
      return;
    }

    const rect = viewportContainer.getBoundingClientRect();

    const x = (e.clientX - rect.left - viewportX) / viewportZoom;
    const y = (e.clientY - rect.top - viewportY) / viewportZoom;

    openTableEditor({
      mode: "new",
      x,
      y
    });
  }
});