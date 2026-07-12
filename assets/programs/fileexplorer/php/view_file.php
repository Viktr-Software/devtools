<?php

declare(strict_types=1);

$ROOT_FOLDER = $_SERVER["DOCUMENT_ROOT"] . "/assets/programs/fileexplorer/root";

$path = trim($_GET["path"] ?? "");

if ($path === "") {
  http_response_code(400);
  exit;
}

$path = str_replace("\\", "/", $path);
$path = preg_replace("#/+#", "/", $path);
$path = trim($path, "/");

if (str_contains($path, "..")) {
  http_response_code(403);
  exit;
}

$file = realpath($ROOT_FOLDER . "/" . $path);
$root = realpath($ROOT_FOLDER);

if (!$file || !$root || !is_file($file) || !str_starts_with($file, $root)) {
  http_response_code(404);
  exit;
}

$size      = filesize($file);
$extension = strtolower(pathinfo($file, PATHINFO_EXTENSION));

$mimeTypes = [
    "png"  => "image/png",
    "jpg"  => "image/jpeg",
    "jpeg" => "image/jpeg",
    "gif"  => "image/gif",
    "webp" => "image/webp",
    "bmp"  => "image/bmp",
    "svg"  => "image/svg+xml",
    "pdf"  => "application/pdf",
    "mp3"  => "audio/mpeg",
    "wav"  => "audio/wav",
    "ogg"  => "audio/ogg",
    "oga"  => "audio/ogg",
    "m4a"  => "audio/mp4",
    "aac"  => "audio/aac",
    "flac" => "audio/flac",
    "webm" => "audio/webm",
    "mp4"  => "video/mp4",
    "webm" => "video/webm",
    "ogv"  => "video/ogg",
    "mov"  => "video/quicktime",
    "m4v"  => "video/x-m4v"
];

$mime = $mimeTypes[$extension] ?? "application/octet-stream";

header("Content-Type: " . $mime);
header("Accept-Ranges: bytes");
header("Content-Disposition: inline; filename=\"" . basename($file) . "\"");
header("Cache-Control: no-store, no-cache, must-revalidate, max-age=0");
header("Pragma: no-cache");

$start = 0;
$end   = $size - 1;

if (isset($_SERVER["HTTP_RANGE"]) && preg_match("/bytes=(\d*)-(\d*)/", $_SERVER["HTTP_RANGE"], $matches)) {
  if ($matches[1] !== "") {
    $start = (int) $matches[1];
  }

  if ($matches[2] !== "") {
    $end = (int) $matches[2];
  }

  if ($start > $end || $start >= $size) {
    http_response_code(416);
    header("Content-Range: bytes */" . $size);
    exit;
  }

  $end    = min($end, $size - 1);
  $length = $end - $start + 1;

  http_response_code(206);
  header("Content-Range: bytes " . $start . "-" . $end . "/" . $size);
  header("Content-Length: " . $length);
}
else {
  $length = $size;
  header("Content-Length: " . $size);
}

$handle = fopen($file, "rb");

if (!$handle) {
  http_response_code(500);
  exit;
}

fseek($handle, $start);

$bufferSize = 8192;
$bytesLeft  = $length;

while ($bytesLeft > 0 && !feof($handle)) {
  $read      = min($bufferSize, $bytesLeft);
  echo fread($handle, $read);
  flush();
  $bytesLeft -= $read;
}

fclose($handle);
exit;
