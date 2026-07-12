let searchingNodes = false;
let isPanning = false;
let panStartX = 0;
let panStartY = 0;
let selectedNode = null;
let selectedNodes = [];
let draggedNodes = [];
let CurrentGraphID = 0;
let CurrentGraphName = "";
let CurrentGraphDescription = "";
let isDraggingConnection = false;
let dragStarted = false;
let connectionStartX = 0;
let connectionStartY = 0;
let isBoxSelecting = false;
let suppressNextClick = false;
let selectionStartX = 0;
let selectionStartY = 0;
let selectionBox = null;
let tempConnection = null;
let connectionStartPort = null;
let selectedConnection = null;
let draggingNode = null;
let dragOffsetX = 0;
let dragOffsetY = 0;
let clipboardNodes = [];
let draggingWaypoint = null;
let waypointHoldTimer = null;
let waypointHoldConnection = null;
let waypointHoldMouseX = 0;
let waypointHoldMouseY = 0;
let holdIndicator = null;
let holdIndicatorShowTimer = null;
let NodesDefinitions = [];

const UndoStack = [];
const RedoStack = [];
const NODE_ICONS = {
  CONSTANTS: "square-root-variable text-danger",
  DATA: "table-columns text-pink",
  DATABASE: "database text-purple",
  FILE_SYSTEM: "folder-tree text-info",
  IO: "arrow-right-arrow-left text-cyan",
  LOGIC: "code-compare text-success",
  MATH: "calculator text-magenta",
  MATH_FUNCTIONS: "function text-primary",
  SCRIPT: "code text-dark",
  STRINGS: "font text-success",
  TOOLS: "screwdriver-wrench text-lime",
  VARIABLES: "box text-secondary",
  BUILD_CONDITIONS: "code-branch text-danger"
};
const NODE_COLORS = {
  CONSTANTS: "#a84c4c",
  DATA: "#a84c85",
  DATABASE: "#7758a8",
  FILE_SYSTEM: "#4678a8",
  IO: "#3b8f9d",
  LOGIC: "#3b8b5d",
  MATH: "#9d4666",
  MATH_FUNCTIONS: "#3d8692",
  SCRIPT: "#5f5f5f",
  STRINGS: "#0ab964",
  TOOLS: "#628840",
  VARIABLES: "#8a8a8a",
  BUILD_CONDITIONS: "#d9212d"
};
const PORT_COLORS = {
  execution: "#ffffff",
  boolean: "#ff4d4d",
  integer: "#2d9cff",
  decimal: "#34c759",
  string: "#ff9500",
  list: "#bf5af2",
  object: "#8e8e93",
  any: "#ff2d55",
  database: "#0F766E"
};
const DataTypes = {
  ANY: "any",
  STRING: "string",
  INTEGER: "integer",
  DECIMAL: "decimal",
  BOOLEAN: "boolean",
  OBJECT: "object",
  LIST: "list",
  DATABASE: "database",
  EXECUTION: "execution"
};
const FlowViewport = {
  x: 0,
  y: 0,
  zoom: 1
};
const FlowGraph = {
  nodes: [],
  connections: [],
  groups: []
};

const ConnectorTypes = {
  EXECUTION: "execution",
  DATA: "data"
};
const Directions = {
  INPUT: "input",
  OUTPUT: "output"
};
const NodeRegistry = Object.create(null);

function pushUndo() {
  UndoStack.push(JSON.stringify(exportGraph()));
  if (UndoStack.length > 100) {
    UndoStack.shift();
  }

  RedoStack.length = 0;
}