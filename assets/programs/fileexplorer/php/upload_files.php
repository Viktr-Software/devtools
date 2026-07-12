<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

$ROOT_FOLDER = realpath($_SERVER["DOCUMENT_ROOT"] . "/assets/programs/fileexplorer/root");

if (!$ROOT_FOLDER) {
  echo json_encode(["success" => false, "message" => "Root folder not found"]);
  exit;
}

$path = trim($_POST["path"] ?? "");

if ($path === "") {
  echo json_encode(["success" => false, "message" => "Invalid path"]);
  exit;
}

$targetFolder = realpath($ROOT_FOLDER . "/" . $path);

if (!$targetFolder || !is_dir($targetFolder) || strpos($targetFolder, $ROOT_FOLDER) !== 0) {
  echo json_encode(["success" => false, "message" => "Invalid target folder"]);
  exit;
}

if (!isset($_FILES["files"])) {
  echo json_encode(["success" => false, "message" => "No files uploaded"]);
  exit;
}

$uploaded = [];
$errors   = [];

function safeFileName(string $name): string {
  $name = basename($name);
  $name = preg_replace('/[^\w\-. ]+/u', '_', $name);
  $name = trim($name);

  if ($name === "" || $name === "." || $name === "..") {
    return "file_" . date("Ymd_His");
  }

  return $name;
}

function getAvailableFilePath(string $folder, string $fileName): string {
  $path = $folder . "/" . $fileName;

  if (!file_exists($path)) {
    return $path;
  }

  $info = pathinfo($fileName);
  $name = $info["filename"] ?? "file";
  $ext  = isset($info["extension"]) ? "." . $info["extension"] : "";

  $i = 1;

  do {
    $path = $folder . "/" . $name . "_" . $i . $ext;
    $i++;
  }
  while (file_exists($path));

  return $path;
}

$files = $_FILES["files"];

$count = is_array($files["name"]) ? count($files["name"]) : 0;

for ($i = 0; $i < $count; $i++) {
  if ($files["error"][$i] !== UPLOAD_ERR_OK) {
    $errors[] = $files["name"][$i] . " upload error " . $files["error"][$i];
    continue;
  }

  if (!is_uploaded_file($files["tmp_name"][$i])) {
    $errors[] = $files["name"][$i] . " invalid upload";
    continue;
  }

  $safeName   = safeFileName($files["name"][$i]);
  $targetPath = getAvailableFilePath($targetFolder, $safeName);

  if (!move_uploaded_file($files["tmp_name"][$i], $targetPath)) {
    $errors[] = $safeName . " could not be saved";
    continue;
  }

  $uploaded[] = basename($targetPath);
}

echo json_encode([
    "success"  => true,
    "uploaded" => $uploaded,
    "errors"   => $errors
]);
