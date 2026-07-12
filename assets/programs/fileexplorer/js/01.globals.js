let viewportX = 0;
let viewportY = 0;
let viewportZoom = 1;

let isPanning = false;

let panStartX = 0;
let panStartY = 0;

let draggingWindow = null;

let dragOffsetX = 0;
let dragOffsetY = 0;

let selectedFolders = [];
let draggingFolders = null;
let folderDragStartX = 0;
let folderDragStartY = 0;

let isBoxSelecting = false;
let boxStartX = 0;
let boxStartY = 0;
let boxAppendSelection = false;
let boxBaseSelection = [];

let selectedFolderIcons = [];
let draggingFolderIcons = null;
let folderIconDragStartX = 0;
let folderIconDragStartY = 0;
let boxBaseIconSelection = [];

let boxCurrentX = 0;
let boxCurrentY = 0;

let ghostTarget = null;
let ghostVisible = false;

let ghostFolder = null;
let ghostFolderPath = "";

let topFolderZIndex = 100;

const openFolderWindows = [];

let resizingFolder = null;
let resizingFolderElement = null;
let resizingFolderStartMouse = null;
let resizingFolderStartWidth = 0;
let resizingFolderStartHeight = 0;
let selectedFolderItems = [];

let propertiesLoadTimer = null;
let propertiesLoadToken = 0;

let folderMoveHoverTimer = null;
let folderMoveHoverTarget = null;
let folderMovePromptOpen = false;
let folderMoveHoverDelay = 1000;

let selectedFileIcons = [];
let draggingFileIcons = null;
let fileIconDragStartX = 0;
let fileIconDragStartY = 0;

const openFileWindows = [];
let draggingFileWindow = null;

let draggingRecycleBin = null;
let lastWorldMousePosition = null;

const viewportContainer = document.getElementById("viewport-container");
const desktop = document.getElementById("desktop");
const selectionBox = document.getElementById("selection-box");

