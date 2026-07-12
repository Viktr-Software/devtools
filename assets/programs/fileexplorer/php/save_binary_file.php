<?php

declare(strict_types=1);

header("Content-Type: application/json; charset=utf-8");

$ROOT_FOLDER = $_SERVER["DOCUMENT_ROOT"] . "/assets/programs/fileexplorer/root";

function fail(string $message): void {
  echo json_encode(["success" => false, "message" => $message]);
  exit;
}

function normalizePath(string $path): string {
  $path = str_replace("\\", "/", $path);
  $path = preg_replace("#/+#", "/", $path);
  return trim($path, "/");
}

$path = normalizePath($_POST["path"] ?? "");
$data = $_POST["data"] ?? "";

if ($path === "" || $data === "") {
  fail("Invalid data");
}

if (str_contains($path, "..")) {
  fail("Invalid path");
}

$root     = realpath($ROOT_FOLDER);
$fullPath = realpath($ROOT_FOLDER . "/" . $path);

if (!$root || !$fullPath || !is_file($fullPath) || strpos($fullPath, $root) !== 0) {
  fail("File not found");
}

$ext = strtolower(pathinfo($fullPath, PATHINFO_EXTENSION));

if ($ext !== "xlsx") {
  fail("Only XLSX files are supported");
}

if (str_starts_with($data, "data:")) {
  $commaPos = strpos($data, ",");

  if ($commaPos === false) {
    fail("Invalid base64 data");
  }

  $data = substr($data, $commaPos + 1);
}

$binary = base64_decode($data, true);

if ($binary === false) {
  fail("Invalid base64");
}

if (strlen($binary) === 0) {
  fail("Empty file");
}

if (file_put_contents($fullPath, $binary, LOCK_EX) === false) {
  fail("Could not save file");
}

echo json_encode([
    "success" => true,
    "size"    => filesize($fullPath)
]);
