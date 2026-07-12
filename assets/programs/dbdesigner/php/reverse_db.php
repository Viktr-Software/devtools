<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

try {

  $host     = trim($_POST['host'] ?? '');
  $database = trim($_POST['database'] ?? '');
  $username = trim($_POST['username'] ?? '');
  $password = $_POST['password'] ?? '';
  $port     = (int) ($_POST['port'] ?? 3306);

  if (!$host || !$database || !$username) {
    throw new Exception('Missing connection settings');
  }

  $mysqli = new mysqli($host, $username, $password, $database, $port);

  if ($mysqli->connect_errno) {
    throw new Exception($mysqli->connect_error);
  }

  $mysqli->set_charset('utf8mb4');

  $tables    = [];
  $relations = [];

  $result = $mysqli->query("SHOW FULL TABLES WHERE Table_type='BASE TABLE'");

  while ($row = $result->fetch_row()) {

    $tableName = $row[0];

    $table = [
        'name'      => $tableName,
        'comment'   => '',
        'engine'    => 'InnoDB',
        'charset'   => 'utf8mb4',
        'collation' => 'utf8mb4_general_ci',
        'fields'    => [],
        'indexes'   => []
    ];

    $status = $mysqli->query("
            SHOW TABLE STATUS
            WHERE Name='" . $mysqli->real_escape_string($tableName) . "'
        ");

    if ($status && $statusRow = $status->fetch_assoc()) {

      $table['engine']  = $statusRow['Engine'] ?? 'InnoDB';
      $table['comment'] = $statusRow['Comment'] ?? '';

      if (!empty($statusRow['Collation'])) {

        $table['collation'] = $statusRow['Collation'];

        $parts = explode('_', $statusRow['Collation']);

        if (count($parts) >= 2) {
          $table['charset'] = $parts[0];
        }
      }
    }

    $columns = $mysqli->query("
            SHOW FULL COLUMNS
            FROM `{$tableName}`
        ");

    while ($column = $columns->fetch_assoc()) {

      $type = strtoupper($column['Type']);

      $baseType = $type;
      $length   = '';

      if (preg_match('/^([A-Z0-9]+)\((.*?)\)/i', $type, $matches)) {

        $baseType = strtoupper($matches[1]);
        $length   = $matches[2];
      }

      $table['fields'][] = [
          'name'           => $column['Field'],
          'type'           => $baseType,
          'length'         => $length,
          'not_null'       => strtoupper($column['Null']) === 'NO',
          'auto_increment' => stripos($column['Extra'], 'auto_increment') !== false,
          'pk'             => strtoupper($column['Key']) === 'PRI',
          'default_value'  => $column['Default'] ?? '',
          'comment'        => $column['Comment'] ?? ''
      ];
    }

    $indexes = [];

    $indexResult = $mysqli->query("
            SHOW INDEX
            FROM `{$tableName}`
        ");

    while ($index = $indexResult->fetch_assoc()) {

      $name = $index['Key_name'];

      if (!isset($indexes[$name])) {

        $indexes[$name] = [
            'name'   => $name,
            'type'   => 'INDEX',
            'fields' => []
        ];

        if ($name === 'PRIMARY') {
          $indexes[$name]['type'] = 'PRIMARY';
        }
        elseif ((int) $index['Non_unique'] === 0) {
          $indexes[$name]['type'] = 'UNIQUE';
        }
        elseif (strtoupper($index['Index_type']) === 'FULLTEXT') {
          $indexes[$name]['type'] = 'FULLTEXT';
        }
      }

      $indexes[$name]['fields'][] = $index['Column_name'];
    }

    $table['indexes'] = array_values($indexes);

    $tables[] = $table;
  }

  $stmt = $mysqli->prepare("
        SELECT
            TABLE_NAME,
            COLUMN_NAME,
            REFERENCED_TABLE_NAME,
            REFERENCED_COLUMN_NAME
        FROM information_schema.KEY_COLUMN_USAGE
        WHERE
            TABLE_SCHEMA = ?
            AND REFERENCED_TABLE_NAME IS NOT NULL
    ");

  $stmt->bind_param('s', $database);
  $stmt->execute();

  $result = $stmt->get_result();

  while ($row = $result->fetch_assoc()) {

    $relations[] = [
        'sourceTable' => $row['REFERENCED_TABLE_NAME'],
        'sourceField' => $row['REFERENCED_COLUMN_NAME'],
        'targetTable' => $row['TABLE_NAME'],
        'targetField' => $row['COLUMN_NAME']
    ];
  }

  echo json_encode([
      'success'   => true,
      'tables'    => $tables,
      'relations' => $relations
          ], JSON_UNESCAPED_UNICODE);
}
catch (Throwable $ex) {

  echo json_encode([
      'success' => false,
      'message' => $ex->getMessage()
          ], JSON_UNESCAPED_UNICODE);
}