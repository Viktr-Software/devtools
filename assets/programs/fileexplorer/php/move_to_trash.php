<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

$ROOT_FOLDER = realpath($_SERVER["DOCUMENT_ROOT"] . "/assets/programs/fileexplorer/root");

if (!$ROOT_FOLDER) {
  echo json_encode(["success" => false, "message" => "Root folder not found"]);
  exit;
}

$TRASH_FOLDER = $ROOT_FOLDER . "/.trash";

if (!is_dir($TRASH_FOLDER)) {
  mkdir($TRASH_FOLDER, 0777, true);
}

$path = trim($_POST["path"] ?? "");

if ($path === "") {
  echo json_encode(["success" => false, "message" => "Invalid path"]);
  exit;
}

$source = realpath($ROOT_FOLDER . "/" . $path);

if (!$source || strpos($source, $ROOT_FOLDER) !== 0 || $source === $ROOT_FOLDER || strpos($source, $TRASH_FOLDER) === 0) {
  echo json_encode(["success" => false, "message" => "Invalid source"]);
  exit;
}

$name      = basename($source);
$trashName = date("Ymd_His") . "_" . bin2hex(random_bytes(4)) . "_" . $name;
$target    = $TRASH_FOLDER . "/" . $trashName;

$meta = [
    "original_path" => str_replace($ROOT_FOLDER . "/", "", $source),
    "trash_name"    => $trashName,
    "name"          => $name,
    "deleted_at"    => date("Y-m-d H:i:s"),
    "type"          => is_dir($source) ? "folder" : "file"
];

if (!rename($source, $target)) {
  echo json_encode(["success" => false, "message" => "Could not move to recycle bin"]);
  exit;
}

file_put_contents($target . ".trash.json", json_encode($meta, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));

echo json_encode([
    "success" => true,
    "message" => "Moved to recycle bin",
    "item"    => $meta
]);
