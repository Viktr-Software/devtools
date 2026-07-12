function hideTableMenu() {
  document.getElementById("tableContextMenu").style.display = "none";
}

function showTableMenu(table, x, y) {
  const menu = document.getElementById("tableContextMenu");

  menu.dataset.tableId = table.id;

  menu.innerHTML = buildTableMenu(table);

  menu.style.left = x + "px";
  menu.style.top = y + "px";
  menu.style.display = "block";
}

function buildTableMenu(table) {

  return `
    <div class="menu-item" data-action="edit">
      <i class="fa-duotone fa-pencil"></i> Edit Table
    </div>

    <div class="menu-item" data-action="ddl">
      <i class="fa-duotone fa-database"></i> Show DDL
    </div>

    <div class="menu-separator"></div>

    <div class="menu-item has-submenu">
      <span><i class="fa-duotone fa-solid fa-objects-align-center-horizontal"></i> Alignment</span>
      <i class="fa-solid fa-chevron-right menu-arrow"></i>

      <div class="submenu">
        <div class="menu-item" data-action="align_grid"><i class="fa-duotone fa-thin fa-table-cells"></i> Align To Grid</div>
        <div class="menu-item" data-action="align_top"><i class="fa-duotone fa-solid fa-objects-align-top"></i> Align Top</div>
        <div class="menu-item" data-action="align_bottom"><i class="fa-duotone fa-solid fa-objects-align-bottom"></i> Align Bottom</div>
        <div class="menu-item" data-action="align_left"><i class="fa-duotone fa-solid fa-objects-align-left"></i> Align Left</div>
        <div class="menu-item" data-action="align_right"><i class="fa-duotone fa-solid fa-objects-align-right"></i> Align Right</div>
      </div>
    </div>

    <div class="menu-separator"></div>

    <div class="menu-item has-submenu">
      <span><i class="fa-duotone fa-solid fa-draw-polygon"></i> Zones</span>
      <i class="fa-solid fa-chevron-right menu-arrow"></i>

      <div class="submenu">
        <div class="menu-item" data-action="remove_zone">Remove From Zone</div>

        ${databaseModel.zones.map(zone => `
          <div class="menu-item" data-action="assign_zone" data-zone-id="${zone.id}">
            <span class="zone-color" style="background:${zone.background}"></span>
            ${zone.name}
          </div>`).join("")}
      </div>
    </div>`;
}