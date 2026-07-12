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

function deleteFolderRecursive(string $folder): bool {
  if (!is_dir($folder)) {
    return false;
  }

  $items = @scandir($folder);

  if ($items === false) {
    return false;
  }

  foreach ($items as $item) {
    if ($item === "." || $item === "..") {
      continue;
    }

    $path = $folder . DIRECTORY_SEPARATOR . $item;

    if (is_dir($path)) {
      if (!deleteFolderRecursive($path)) {
        return false;
      }
    }
    else {
      if (!@unlink($path)) {
        return false;
      }
    }
  }

  return @rmdir($folder);
}

if ($ROOT_FOLDER === false || !is_dir($ROOT_FOLDER)) {
  jsonResponse(false, "Root folder not found");
}

$path = normalizeRelativePath($_POST["path"] ?? "");

if ($path === "") {
  jsonResponse(false, "Cannot delete root folder");
}

$folder = realpath($ROOT_FOLDER . DIRECTORY_SEPARATOR . $path);

if ($folder === false || !is_dir($folder)) {
  jsonResponse(false, "Folder not found");
}

if (!str_starts_with($folder, $ROOT_FOLDER . DIRECTORY_SEPARATOR)) {
  jsonResponse(false, "Invalid folder");
}

$parentPath = normalizeRelativePath(dirname($path) === "." ? "" : dirname($path));

if (!deleteFolderRecursive($folder)) {
  jsonResponse(false, "Could not delete folder");
}

jsonResponse(true, "Folder deleted", [
    "path"        => $path,
    "parent_path" => $parentPath
]);
