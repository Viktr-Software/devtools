<?php

require_once __DIR__ . '/../../config.php';
require_once __DIR__ . '/../../auth_guard.php';

$data = json_decode(file_get_contents('php://input'), true);

$id_entity   = $_SESSION['id_entity'];
$idFlowGraph = (int) ($data['id_flow_graph'] ?? 0);
$graphName   = trim($data['graph_name'] ?? '');
$description = trim($data['description'] ?? '');
$jsonData    = json_encode($data['json_data'], JSON_UNESCAPED_UNICODE);

$db = db();

if ($idFlowGraph > 0) {

  $stmt = $db->prepare("
    UPDATE flow_graphs
    SET
      json_data = ?
    WHERE id_flow_graph = ?
    AND id_entity = ?
  ");

  $stmt->bind_param("sii", $jsonData, $idFlowGraph, $id_entity);

  $stmt->execute();

  echo json_encode([
      'ok'            => true,
      'id_flow_graph' => $idFlowGraph
  ]);

  exit;
}

$stmt = $db->prepare("
  INSERT INTO flow_graphs (
    id_entity,
    graph_name,
    description,
    json_data
  )
  VALUES (
    ?, ?, ?, ?
  )
");

$stmt->bind_param("isss", $id_entity, $graphName, $description, $jsonData);

$stmt->execute();

echo json_encode([
    'ok'            => true,
    'id_flow_graph' => (int) $db->insert_id
]);
