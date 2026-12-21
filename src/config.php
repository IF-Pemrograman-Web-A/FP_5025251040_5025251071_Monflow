<?php
require_once __DIR__ . '/env_loader.php';

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

$host = $_ENV['DB_HOST'] ?? 'localhost';
$dbname = $_ENV['DB_NAME'] ?? 'monflow_db';
$username = $_ENV['DB_USER'] ?? 'root';
$password = $_ENV['DB_PASS'] ?? '';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
    ]);
} catch (PDOException $e) {
    sendJson(['status' => 'error', 'message' => 'Koneksi database gagal. Periksa file .env Anda.'], 500);
}

function sendJson($data, $code = 200) {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data);
    exit;
}

function requireAuth() {
    if (!isset($_SESSION['user_id'])) {
        sendJson(['status' => 'error', 'message' => 'Unauthorized. Silakan login terlebih dahulu.'], 401);
    }
    return (int)$_SESSION['user_id'];
}
