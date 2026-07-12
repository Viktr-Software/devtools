<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

$ROOT_FOLDER = realpath($_SERVER["DOCUMENT_ROOT"] . "/assets/programs/fileexplorer/root");

function jsonResponse(bool $success, string $message, array $extra = []): void {
  echo json_encode(array_merge(["success" => $success, "message" => $message], $extra), JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
  exit;
}

function normalizeRelativePath(string $path): string {
  $path = str_replace("\\", "/", $path);
  $path = preg_replace("#/+#", "/", $path);
  return trim($path, "/");
}

function formatBytes(int $bytes): string {
  if ($bytes < 1024) {
    return $bytes . " B";
  }

  $units = ["KB", "MB", "GB", "TB"];
  $value = $bytes / 1024;

  foreach ($units as $unit) {
    if ($value < 1024) {
      return number_format($value, 2) . " " . $unit;
    }

    $value /= 1024;
  }

  return number_format($value, 2) . " PB";
}

function getSafeFullPath(string $root, string $relativePath): string|false {
  $relativePath = normalizeRelativePath($relativePath);
  $fullPath     = realpath($root . DIRECTORY_SEPARATOR . $relativePath);

  if ($fullPath === false) {
    return false;
  }

  if ($fullPath !== $root && !str_starts_with($fullPath, $root . DIRECTORY_SEPARATOR)) {
    return false;
  }

  return $fullPath;
}

function scanFolderStats(string $folder): array {
  $stats = [
      "folders" => 0,
      "files"   => 0,
      "bytes"   => 0
  ];

  $items = @scandir($folder);

  if ($items === false) {
    return $stats;
  }

  foreach ($items as $item) {
    if ($item === "." || $item === "..") {
      continue;
    }

    $path = $folder . DIRECTORY_SEPARATOR . $item;

    if (is_dir($path)) {
      $stats["folders"]++;

      $sub = scanFolderStats($path);

      $stats["folders"] += $sub["folders"];
      $stats["files"]   += $sub["files"];
      $stats["bytes"]   += $sub["bytes"];
    }
    else {
      $stats["files"]++;
      $stats["bytes"] += @filesize($path) ?: 0;
    }
  }

  return $stats;
}

function getFolderProperties(string $root, string $relativePath, string $fullPath): array {
  $stats = scanFolderStats($fullPath);

  return [
      "kind"     => "folder",
      "name"     => basename($fullPath),
      "path"     => normalizeRelativePath($relativePath),
      "created"  => date("Y-m-d H:i:s", @filectime($fullPath) ?: time()),
      "modified" => date("Y-m-d H:i:s", @filemtime($fullPath) ?: time()),
      "folders"  => $stats["folders"],
      "files"    => $stats["files"],
      "bytes"    => $stats["bytes"],
      "size"     => formatBytes($stats["bytes"])
  ];
}

function getFileProperties(string $root, string $relativePath, string $fullPath): array {
  $bytes = @filesize($fullPath) ?: 0;

  return [
      "kind"      => "file",
      "name"      => basename($fullPath),
      "path"      => normalizeRelativePath($relativePath),
      "extension" => strtolower(pathinfo($fullPath, PATHINFO_EXTENSION)),
      "mime"      => function_exists("mime_content_type") ? (@mime_content_type($fullPath) ?: "unknown") : "unknown",
      "created"   => date("Y-m-d H:i:s", @filectime($fullPath) ?: time()),
      "modified"  => date("Y-m-d H:i:s", @filemtime($fullPath) ?: time()),
      "bytes"     => $bytes,
      "size"      => formatBytes($bytes)
  ];
}

if ($ROOT_FOLDER === false || !is_dir($ROOT_FOLDER)) {
  jsonResponse(false, "Root folder not found");
}

$rawItems = $_POST["items"] ?? "";

if ($rawItems === "") {
  jsonResponse(false, "No items selected");
}

$items = json_decode($rawItems, true);

if (!is_array($items) || count($items) === 0) {
  jsonResponse(false, "Invalid selected items");
}

$properties = [];
$summary    = [
    "items"   => 0,
    "folders" => 0,
    "files"   => 0,
    "bytes"   => 0
];

foreach ($items as $item) {
  $relativePath = normalizeRelativePath((string) ($item["path"] ?? ""));

  if ($relativePath === "") {
    continue;
  }

  $fullPath = getSafeFullPath($ROOT_FOLDER, $relativePath);

  if ($fullPath === false) {
    continue;
  }

  if (is_dir($fullPath)) {
    $props = getFolderProperties($ROOT_FOLDER, $relativePath, $fullPath);

    $summary["items"]++;
    $summary["folders"]++;
    $summary["folders"] += $props["folders"];
    $summary["files"]   += $props["files"];
    $summary["bytes"]   += $props["bytes"];

    $properties[] = $props;
  }
  else {
    $props = getFileProperties($ROOT_FOLDER, $relativePath, $fullPath);

    $summary["items"]++;
    $summary["files"]++;
    $summary["bytes"] += $props["bytes"];

    $properties[] = $props;
  }
}

if (count($properties) === 0) {
  jsonResponse(false, "No valid items found");
}

$summary["size"] = formatBytes($summary["bytes"]);

jsonResponse(true, "Properties loaded", [
    "mode"    => count($properties) === 1 ? "single" : "multiple",
    "summary" => $summary,
    "items"   => $properties
]);
