<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

$ROOT_FOLDER = realpath($_SERVER["DOCUMENT_ROOT"] . "/assets/programs/fileexplorer/root");

function jsonResponse(bool $success, string $message, array $extra = []): void {
  echo json_encode(array_merge([
      "success" => $success,
      "message" => $message
                  ], $extra), JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
  exit;
}

function normalizeRelativePath(string $path): string {
  $path = str_replace("\\", "/", $path);
  $path = preg_replace("#/+#", "/", $path);
  return trim($path, "/");
}

function sanitizeFolderName(string $name): string {
  $name = trim($name);
  $name = str_replace(["\\", "/", ":", "*", "?", "\"", "<", ">", "|"], "", $name);
  return trim($name);
}

if ($ROOT_FOLDER === false || !is_dir($ROOT_FOLDER)) {
  jsonResponse(false, "Root folder not found");
}

$path = normalizeRelativePath($_POST["path"] ?? "");
$name = sanitizeFolderName($_POST["name"] ?? "");

if ($name === "") {
  jsonResponse(false, "Folder name is required");
}

$parentFolder = realpath($ROOT_FOLDER . DIRECTORY_SEPARATOR . $path);

if ($parentFolder === false || !is_dir($parentFolder)) {
  jsonResponse(false, "Parent folder not found");
}

if (!str_starts_with($parentFolder, $ROOT_FOLDER)) {
  jsonResponse(false, "Invalid parent folder");
}

$newFolder = $parentFolder . DIRECTORY_SEPARATOR . $name;

if (file_exists($newFolder)) {
  jsonResponse(false, "Folder already exists");
}

if (!mkdir($newFolder, 0775, false)) {
  jsonResponse(false, "Could not create folder");
}

$newPath = normalizeRelativePath(($path !== "" ? $path . "/" : "") . $name);

jsonResponse(true, "Folder created", [
    "name" => $name,
    "path" => $newPath
]);
