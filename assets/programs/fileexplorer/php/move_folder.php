<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

$ROOT_FOLDER = realpath($_SERVER["DOCUMENT_ROOT"] . "/assets/programs/fileexplorer/root");

function jsonOut(array $data): void {
  echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
  exit;
}

function normalizeSlash(string $path): string {
  return trim(str_replace("\\", "/", $path));
}

function isInsideRoot(string $path, string $root): bool {
  $path = rtrim(str_replace("\\", "/", $path), "/");
  $root = rtrim(str_replace("\\", "/", $root), "/");
  return $path === $root || str_starts_with($path, $root . "/");
}

function toExplorerPath(string $path, string $root): string {
  $path = rtrim(str_replace("\\", "/", $path), "/");
  $root = rtrim(str_replace("\\", "/", $root), "/");

  if ($path === $root) {
    return "";
  }

  if (str_starts_with($path, $root . "/")) {
    return substr($path, strlen($root) + 1);
  }

  jsonOut(["success" => false, "message" => "Internal path mapping failed."]);
}

function resolveExplorerPath(string $path, string $root): string|false {
  $path = normalizeSlash($path);

  $path = preg_replace('#^/+#', '', $path);
  $root = rtrim(str_replace("\\", "/", $root), "/");

  if ($path === "") {
    return $root;
  }

  $candidates = [];

  if (str_starts_with($path, $root)) {
    $candidates[] = $path;
  }

  $documentRoot = rtrim(str_replace("\\", "/", $_SERVER["DOCUMENT_ROOT"]), "/");

  if (str_starts_with($path, $documentRoot)) {
    $candidates[] = $path;
  }

  $rootName = basename($root);

  if (str_starts_with($path, $rootName . "/") || $path === $rootName) {
    $relative     = preg_replace('#^' . preg_quote($rootName, '#') . '/?#', '', $path);
    $candidates[] = $root . "/" . $relative;
  }

  if (str_starts_with($path, "assets/programs/fileexplorer/root")) {
    $relative     = preg_replace('#^assets/programs/fileexplorer/root/?#', '', $path);
    $candidates[] = $root . "/" . $relative;
  }

  $candidates[] = $root . "/" . $path;

  foreach ($candidates as $candidate) {
    $real = realpath($candidate);

    if ($real !== false && isInsideRoot($real, $root)) {
      return str_replace("\\", "/", $real);
    }
  }

  return false;
}

if (!$ROOT_FOLDER) {
  jsonOut(["success" => false, "message" => "Root folder not found."]);
}

$ROOT_FOLDER = str_replace("\\", "/", $ROOT_FOLDER);

$sources = json_decode($_POST["sources"] ?? "[]", true);
$target  = $_POST["target"] ?? "";

if (!is_array($sources) || count($sources) === 0) {
  jsonOut(["success" => false, "message" => "No source folders received."]);
}

$targetReal = resolveExplorerPath($target, $ROOT_FOLDER);

if (!$targetReal || !is_dir($targetReal)) {
  jsonOut(["success" => false, "message" => "Target folder not found: " . $target]);
}

$moved   = [];
$parents = [];

foreach ($sources as $source) {
  $sourceReal = resolveExplorerPath((string) $source, $ROOT_FOLDER);

  if (!$sourceReal || !is_dir($sourceReal)) {
    jsonOut(["success" => false, "message" => "Source folder not found: " . (string) $source]);
  }

  if ($sourceReal === $targetReal || str_starts_with($targetReal, rtrim($sourceReal, "/") . "/")) {
    jsonOut(["success" => false, "message" => "Cannot move a folder into itself or into one of its own subfolders."]);
  }

  $name        = basename($sourceReal);
  $destination = rtrim($targetReal, "/") . "/" . $name;

  if (file_exists($destination)) {
    jsonOut(["success" => false, "message" => "A folder named \"$name\" already exists in target."]);
  }

  $parent = dirname($sourceReal);

  if (!rename($sourceReal, $destination)) {
    jsonOut(["success" => false, "message" => "Could not move \"$name\"."]);
  }

  $moved[] = [
      "name"     => $name,
      "old_path" => toExplorerPath($sourceReal, $ROOT_FOLDER),
      "new_path" => toExplorerPath($destination, $ROOT_FOLDER)
  ];

  $parents[] = toExplorerPath($parent, $ROOT_FOLDER);
}

jsonOut([
    "success" => true,
    "moved"   => $moved,
    "parents" => array_values(array_unique($parents)),
    "target"  => toExplorerPath($targetReal, $ROOT_FOLDER)
]);
