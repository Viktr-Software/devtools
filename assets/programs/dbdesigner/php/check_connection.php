<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

try {

  $host     = trim($_POST['host'] ?? '');
  $database = trim($_POST['database'] ?? '');
  $username = trim($_POST['username'] ?? '');
  $password = $_POST['password'] ?? '';
  $port     = (int) ($_POST['port'] ?? 3306);

  if ($host === '') {
    throw new Exception('Host is required');
  }

  if ($database === '') {
    throw new Exception('Catalog is required');
  }

  if ($username === '') {
    throw new Exception('Username is required');
  }

  mysqli_report(MYSQLI_REPORT_OFF);

  $mysqli = @new mysqli($host, $username, $password, $database, $port);

  if ($mysqli->connect_errno) {

    echo json_encode([
        'success'  => false,
        'message'  => $mysqli->connect_error,
        'errno'    => $mysqli->connect_errno,
        'host'     => $host,
        'port'     => $port,
        'database' => $database,
        'username' => $username
    ]);

    exit;
  }

  $version       = $mysqli->server_info;
  $hostInfo      = $mysqli->host_info;
  $serverInfo    = $mysqli->server_info;
  $serverVersion = $mysqli->server_version;
  $characterSet  = $mysqli->character_set_name();

  $result = $mysqli->query("SELECT DATABASE() AS database_name");

  $database_name = '';

  if ($result && ($row = $result->fetch_assoc())) {
    $database_name = $row['database_name'] ?? '';
  }

  $mysqli->close();

  echo json_encode([
      'success'        => true,
      'message'        => 'Connection successful',
      'database'       => $database_name,
      'host'           => $host,
      'port'           => $port,
      'username'       => $username,
      'host_info'      => $hostInfo,
      'server_info'    => $serverInfo,
      'server_version' => $serverVersion,
      'character_set'  => $characterSet
  ]);
}
catch (Throwable $ex) {

  echo json_encode([
      'success'   => false,
      'message'   => $ex->getMessage(),
      'exception' => get_class($ex),
      'file'      => basename($ex->getFile()),
      'line'      => $ex->getLine()
  ]);
}