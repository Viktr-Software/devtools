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

function resolveExplorerPath(string $path, string $root): string|false {
  $path = normalizeSlash($path);
  $path = preg_replace('#^/+#', '', $path);
  $root = rtrim(str_replace("\\", "/", $root), "/");

  if ($path === "") {
    return false;
  }

  $candidate = $root . "/" . $path;
  $real      = realpath($candidate);

  if ($real === false) {
    return false;
  }

  $real = str_replace("\\", "/", $real);

  if (!isInsideRoot($real, $root)) {
    return false;
  }

  return $real;
}

function isTextFile(string $path): bool {
  $extension = strtolower(pathinfo($path, PATHINFO_EXTENSION));

  $allowed = ["txt", "json", "php", "html", "htm", "css", "js", "ts", "xml", "yaml", "yml", "md", "sql", "ini", "env", "csv", "log", "vb", "cs", "py", "sh", "bat", "ps1"];

  return in_array($extension, $allowed, true);
}

if (!$ROOT_FOLDER) {
  jsonOut(["success" => false, "message" => "Root folder not found."]);
}

$ROOT_FOLDER = str_replace("\\", "/", $ROOT_FOLDER);

$path = $_POST["path"] ?? "";
$file = resolveExplorerPath($path, $ROOT_FOLDER);

if (!$file || !is_file($file)) {
  jsonOut(["success" => false, "message" => "File not found."]);
}

if (!isTextFile($file)) {
  jsonOut(["success" => false, "message" => "This file is not editable as text."]);
}

$size = filesize($file);

if ($size !== false && $size > 1024 * 1024 * 2) {
  jsonOut(["success" => false, "message" => "File is too large to edit."]);
}

$content = file_get_contents($file);

if ($content === false) {
  jsonOut(["success" => false, "message" => "Cannot read file."]);
}

jsonOut([
    "success" => true,
    "content" => $content
]);
