const viewportContainer = document.getElementById("viewport-container");
const viewport = document.getElementById("viewport");
const tablesLayer = document.getElementById("tables-layer");
const selectionBox = document.getElementById("selection-box");

let viewportX = 0;
let viewportY = 0;
let viewportZoom = 1;

let isPanning = false;
let panStartX = 0;
let panStartY = 0;

let isBoxSelecting = false;

let selectionStartX = 0;
let selectionStartY = 0;

let selectedTables = [];

let isDraggingTables = false;

let dragStartMouseX = 0;
let dragStartMouseY = 0;

let charsetsData = null;

let draggedTables = [];

let clipboardTables = [];

let selectedDataRow = null;

let selectedFieldRow = null;
let selectedIndexRow = null;

let selectedZoneId = null;

let relationDrag = null;
let temporaryRelation = null;

let selectedRelationId = null;

const databaseModel = {
  tables: [],
  zones: [],
  relations: []
};

let tableEditorContext = {
  mode: "new", // new | edit
  tableId: null,
  x: 0,
  y: 0
};

const TABLE_TEMPLATES = {
  generic_log: {
    fields: [
      {name: "id_log", type: "INT", pk: true, auto_increment: true, not_null: true},
      {name: "date_created", type: "DATETIME"},
      {name: "info", type: "TEXT"}
    ]
  },

  security_rules: {
    fields: [
      {name: "id_security_rule", type: "INT", pk: true, auto_increment: true, not_null: true},
      {name: "id_security_profile", type: "INT"},
      {name: "parent_name", type: "VARCHAR", length: "100"},
      {name: "child_html_id", type: "VARCHAR", length: "100"},
      {name: "allowed", type: "BOOLEAN"},
      {name: "readonly", type: "BOOLEAN"}
    ]
  },

  security_profile: {
    fields: [
      {name: "id_security_profile", type: "INT", pk: true, auto_increment: true, not_null: true},
      {name: "group_name", type: "VARCHAR", length: "45"}
    ]
  },

  child_menu: {
    fields: [
      {name: "id_child_menu", type: "INT", pk: true, auto_increment: true, not_null: true},
      {name: "parent_name", type: "VARCHAR", length: "100"},
      {name: "page_name", type: "VARCHAR", length: "100"},
      {name: "html_id", type: "VARCHAR", length: "100"},
      {name: "htaccess", type: "VARCHAR", length: "200"},
      {name: "active", type: "BOOLEAN"},
      {name: "icon", type: "VARCHAR", length: "100"}
    ]
  },

  parent_menu: {
    fields: [
      {name: "id_parent_menu", type: "INT", pk: true, auto_increment: true, not_null: true},
      {name: "title", type: "VARCHAR", length: "200"},
      {name: "parent_name", type: "VARCHAR", length: "200"},
      {name: "icon", type: "VARCHAR", length: "200"},
      {name: "item_order", type: "INT"},
      {name: "is_active", type: "BOOLEAN"},
      {name: "section", type: "VARCHAR", length: "100"},
      {name: "html_id", type: "VARCHAR", length: "100"},
      {name: "icon_section", type: "VARCHAR", length: "200"}
    ]
  },

  entity_used_pages: {
    fields: [
      {name: "id_entity_used_page", type: "INT", pk: true, auto_increment: true, not_null: true},
      {name: "date_created", type: "DATETIME"},
      {name: "id_entity", type: "INT"},
      {name: "html_id", type: "VARCHAR", length: "200"}
    ]
  },

  entities: {
    fields: [
      {name: "id_entity", type: "INT", pk: true, auto_increment: true, not_null: true},
      {name: "id_entity_security", type: "INT"},
      {name: "date_created", type: "DATETIME"},
      {name: "date_modified", type: "DATETIME"},
      {name: "name", type: "VARCHAR", length: "150"},
      {name: "username", type: "VARCHAR", length: "50"},
      {name: "email", type: "VARCHAR", length: "250"},
      {name: "password", type: "VARCHAR", length: "100"},
      {name: "is_active", type: "BOOLEAN"},
      {name: "login_token", type: "VARCHAR", length: "64"}
    ]
  }
};