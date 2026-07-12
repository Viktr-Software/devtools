<?php

declare(strict_types=1);

header("Content-Type: application/json; charset=utf-8");

$ROOT_FOLDER = $_SERVER["DOCUMENT_ROOT"] . "/assets/programs/fileexplorer/root";

$path  = trim($_POST["path"] ?? "");
$image = trim($_POST["image"] ?? "");

if ($path === "" || $image === "") {
  echo json_encode(["success" => false, "message" => "Invalid request"]);
  exit;
}

$path = str_replace("\\", "/", $path);
$path = preg_replace("#/+#", "/", $path);
$path = trim($path, "/");

if (str_contains($path, "..")) {
  echo json_encode(["success" => false, "message" => "Invalid path"]);
  exit;
}

$rootPath = realpath($ROOT_FOLDER);
$fullPath = realpath($ROOT_FOLDER . "/" . $path);

if ($rootPath === false || $fullPath === false || !is_file($fullPath) || strpos($fullPath, $rootPath) !== 0) {
  echo json_encode(["success" => false, "message" => "File not found"]);
  exit;
}

$extension = strtolower(pathinfo($fullPath, PATHINFO_EXTENSION));

$allowed = ["png", "jpg", "jpeg", "webp"];

if (!in_array($extension, $allowed, true)) {
  echo json_encode(["success" => false, "message" => "This image type cannot be saved"]);
  exit;
}

if (!preg_match("#^data:image/(png|jpeg|webp);base64,#", $image, $matches)) {
  echo json_encode(["success" => false, "message" => "Invalid image data"]);
  exit;
}

$data   = preg_replace("#^data:image/(png|jpeg|webp);base64,#", "", $image);
$binary = base64_decode($data, true);

if ($binary === false) {
  echo json_encode(["success" => false, "message" => "Invalid base64"]);
  exit;
}

if (file_put_contents($fullPath, $binary) === false) {
  echo json_encode(["success" => false, "message" => "Cannot save file"]);
  exit;
}

echo json_encode([
    "success" => true,
    "message" => "Image saved",
    "path"    => $path
]);
