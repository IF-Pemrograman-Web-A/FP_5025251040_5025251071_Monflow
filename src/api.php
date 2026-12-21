<?php
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

// Tangani Preflight Request dari browser
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Pastikan config.php ada sebelum di-load agar tidak memicu Fatal Error 500
$configPath = __DIR__ . '/config.php';
if (!file_exists($configPath)) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "File config.php tidak ditemukan di server"]);
    exit();
}
require_once $configPath;

if (!isset($pdo) || !$pdo) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database connection failed"]);
    exit();
}

$method   = $_SERVER['REQUEST_METHOD'];
$resource = $_GET['resource'] ?? '';
$id       = isset($_GET['id']) ? intval($_GET['id']) : null;
$input    = json_decode(file_get_contents("php://input"), true);

// AUTH (Register, Login, Logout, Session Check)
if ($resource === 'auth') {
    $action = $_GET['action'] ?? '';

    switch ($action) {
        case 'register':
            if ($method !== 'POST') sendJson(["status" => "error", "message" => "Method $method Not Allowed"], 405);
            $name  = trim($input['name'] ?? '');
            $email = trim($input['email'] ?? '');
            $pass  = $input['password'] ?? '';

            if (!$name || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($pass) < 6) {
                sendJson(["status" => "error", "message" => "Bad Request: Nama, email valid, dan password min. 6 karakter wajib diisi"], 400);
            }

            $check = $pdo->prepare("SELECT id FROM users WHERE email = ?");
            $check->execute([$email]);
            if ($check->fetch()) {
                sendJson(["status" => "error", "message" => "Email sudah terdaftar"], 409);
            }

            $stmt = $pdo->prepare("INSERT INTO users (name, email, password) VALUES (?, ?, ?)");
            $stmt->execute([$name, $email, password_hash($pass, PASSWORD_DEFAULT)]);
            $uid = (int)$pdo->lastInsertId();

            // Buat 3 dompet bawaan (Tunai, Bank, E-Wallet) & 2 kategori dasar
            $pdo->prepare("INSERT INTO wallets (user_id, name, type, balance) VALUES 
                (?, 'Uang Tunai', 'tunai', 0),
                (?, 'Rekening Bank', 'bank', 0),
                (?, 'E-Wallet', 'e-wallet', 0)")->execute([$uid, $uid, $uid]);

            $pdo->prepare("INSERT INTO categories (user_id, name, type, color) VALUES 
                (?, 'Uang Saku', 'income', '#059669'),
                (?, 'Makan', 'expense', '#E11D48')")->execute([$uid, $uid]);

            $_SESSION['user_id'] = $uid;
            sendJson(["status" => "success", "message" => "User registered", "user" => ["id" => $uid, "name" => $name, "email" => $email]], 201);
            break;

        case 'login':
            if ($method !== 'POST') sendJson(["status" => "error", "message" => "Method $method Not Allowed"], 405);
            $email = trim($input['email'] ?? '');
            $pass  = $input['password'] ?? '';

            $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
            $stmt->execute([$email]);
            $user = $stmt->fetch();

            if (!$user || !password_verify($pass, $user['password'])) {
                sendJson(["status" => "error", "message" => "Unauthorized: Email atau password salah"], 401);
            }

            $_SESSION['user_id'] = (int)$user['id'];
            sendJson(["status" => "success", "user" => ["id" => $user['id'], "name" => $user['name'], "email" => $user['email']]]);
            break;

        case 'logout':
            session_destroy();
            sendJson(["status" => "success", "message" => "Logged out"]);
            break;

        case 'me':
            if (!isset($_SESSION['user_id'])) {
                sendJson(["status" => "success", "authenticated" => false]);
            }
            $stmt = $pdo->prepare("SELECT id, name, email FROM users WHERE id = ?");
            $stmt->execute([$_SESSION['user_id']]);
            sendJson(["status" => "success", "authenticated" => true, "user" => $stmt->fetch()]);
            break;

        default:
            sendJson(["status" => "error", "message" => "Unknown auth action"], 400);
    }
}

// Semua resource di bawah ini wajib login (isolasi data per user)
$userId = requireAuth();

//  WALLETS (CRUD Dompet)
if ($resource === 'wallets') {
    switch ($method) {
        case 'GET':
            if ($id !== null) {
                $stmt = $pdo->prepare("SELECT * FROM wallets WHERE id = ? AND user_id = ?");
                $stmt->execute([$id, $userId]);
                $row = $stmt->fetch();
                if (!$row) sendJson(["status" => "error", "message" => "Wallet with ID $id not found"], 404);
                sendJson(["status" => "success", "data" => $row]);
            } else {
                $stmt = $pdo->prepare("SELECT * FROM wallets WHERE user_id = ? ORDER BY id ASC");
                $stmt->execute([$userId]);
                sendJson(["status" => "success", "data" => $stmt->fetchAll()]);
            }
            break;

        case 'POST':
            if (!is_array($input) || empty(trim($input['name'] ?? ''))) {
                sendJson(["status" => "error", "message" => "Bad Request: 'name' is required"], 400);
            }
            $name    = trim($input['name']);
            $type    = in_array($input['type'] ?? '', ['tunai', 'bank', 'e-wallet']) ? $input['type'] : 'tunai';
            $balance = floatval($input['balance'] ?? 0);

            $stmt = $pdo->prepare("INSERT INTO wallets (user_id, name, type, balance) VALUES (?, ?, ?, ?)");
            $stmt->execute([$userId, $name, $type, $balance]);
            sendJson(["status" => "success", "message" => "Wallet created", "id" => (int)$pdo->lastInsertId()], 201);
            break;

        case 'PUT':
        case 'PATCH':
            if ($id === null) sendJson(["status" => "error", "message" => "Bad Request: 'id' is required"], 400);
            $stmt = $pdo->prepare("UPDATE wallets SET name = ?, type = ?, balance = ? WHERE id = ? AND user_id = ?");
            $stmt->execute([trim($input['name']), $input['type'], floatval($input['balance']), $id, $userId]);
            sendJson(["status" => "success", "message" => "Wallet updated"]);
            break;

        case 'DELETE':
            if ($id === null) sendJson(["status" => "error", "message" => "Bad Request: 'id' is required"], 400);
            $stmt = $pdo->prepare("DELETE FROM wallets WHERE id = ? AND user_id = ?");
            $stmt->execute([$id, $userId]);
            sendJson(["status" => "success", "message" => "Wallet deleted"]);
            break;

        default:
            sendJson(["status" => "error", "message" => "Method $method Not Allowed"], 405);
    }
}

// CATEGORIES (CRUD Kategori)
if ($resource === 'categories') {
    switch ($method) {
        case 'GET':
            $stmt = $pdo->prepare("SELECT * FROM categories WHERE user_id = ? ORDER BY type ASC, name ASC");
            $stmt->execute([$userId]);
            sendJson(["status" => "success", "data" => $stmt->fetchAll()]);
            break;

        case 'POST':
            if (!is_array($input) || empty(trim($input['name'] ?? ''))) {
                sendJson(["status" => "error", "message" => "Bad Request: 'name' is required"], 400);
            }
            $name  = trim($input['name']);
            $type  = in_array($input['type'] ?? '', ['income', 'expense']) ? $input['type'] : 'expense';
            $color = $input['color'] ?? '#3B5BDB';

            $stmt = $pdo->prepare("INSERT INTO categories (user_id, name, type, color) VALUES (?, ?, ?, ?)");
            $stmt->execute([$userId, $name, $type, $color]);
            sendJson(["status" => "success", "message" => "Category created", "id" => (int)$pdo->lastInsertId()], 201);
            break;

        case 'PUT':
        case 'PATCH':
            if ($id === null) sendJson(["status" => "error", "message" => "Bad Request: 'id' is required"], 400);
            $stmt = $pdo->prepare("UPDATE categories SET name = ?, type = ?, color = ? WHERE id = ? AND user_id = ?");
            $stmt->execute([trim($input['name']), $input['type'], $input['color'], $id, $userId]);
            sendJson(["status" => "success", "message" => "Category updated"]);
            break;

        case 'DELETE':
            if ($id === null) sendJson(["status" => "error", "message" => "Bad Request: 'id' is required"], 400);
            $cek = $pdo->prepare("SELECT COUNT(*) FROM transactions WHERE category_id = ? AND user_id = ?");
			$cek->execute([$id, $userId]);
			if ($cek->fetchColumn() > 0) sendJson(["status" => "error", "message" => "Kategori masih dipakai transaksi"], 409);
            $stmt = $pdo->prepare("DELETE FROM categories WHERE id = ? AND user_id = ?");
            $stmt->execute([$id, $userId]);
            sendJson(["status" => "success", "message" => "Category deleted"]);
            break;

        default:
            sendJson(["status" => "error", "message" => "Method $method Not Allowed"], 405);
    }
}

// TRANSACTIONS (CRUD Transaksi + Upload Struk)
if ($resource === 'transactions') {
    switch ($method) {
        case 'GET':
            $where  = ["t.user_id = ?"];
            $params = [$userId];

            if (!empty($_GET['wallet_id']))  { $where[] = "t.wallet_id = ?";        $params[] = intval($_GET['wallet_id']); }
            if (!empty($_GET['start_date'])) { $where[] = "t.transaction_date >= ?"; $params[] = $_GET['start_date']; }
            if (!empty($_GET['end_date']))   { $where[] = "t.transaction_date <= ?"; $params[] = $_GET['end_date']; }
            if (!empty($_GET['search'])) {
                $where[]  = "(t.description LIKE ? OR c.name LIKE ?)";
                $params[] = '%' . $_GET['search'] . '%';
                $params[] = '%' . $_GET['search'] . '%';
            }

            $sql = "SELECT t.*, w.name AS wallet_name, c.name AS category_name, c.color AS category_color
                    FROM transactions t
                    JOIN wallets w ON t.wallet_id = w.id
                    JOIN categories c ON t.category_id = c.id
                    WHERE " . implode(" AND ", $where) . "
                    ORDER BY t.transaction_date DESC, t.id DESC";
            $stmt = $pdo->prepare($sql);
            $stmt->execute($params);
            sendJson(["status" => "success", "data" => $stmt->fetchAll()]);
            break;

        case 'POST':
            $override   = $_POST['_method'] ?? 'POST';
            $walletId   = intval($_POST['wallet_id'] ?? 0);
            $categoryId = intval($_POST['category_id'] ?? 0);
            $type       = in_array($_POST['type'] ?? '', ['income', 'expense']) ? $_POST['type'] : 'expense';
            $amount     = floatval($_POST['amount'] ?? 0);
            $desc       = trim($_POST['description'] ?? '');
            $date       = $_POST['transaction_date'] ?? date('Y-m-d');

            if (!$walletId || !$categoryId || $amount <= 0) {
                sendJson(["status" => "error", "message" => "Bad Request: Dompet, kategori, dan nominal > 0 wajib diisi"], 400);
            }

            $receiptPath = null;
            if (isset($_FILES['receipt_image']) && $_FILES['receipt_image']['error'] !== UPLOAD_ERR_NO_FILE) {
                if ($_FILES['receipt_image']['error'] !== UPLOAD_ERR_OK) {
                    sendJson(["status" => "error", "message" => "Gagal mengunggah foto struk"], 400);
                }
                if ($_FILES['receipt_image']['size'] > 2 * 1024 * 1024) {
                    sendJson(["status" => "error", "message" => "Ukuran foto struk maksimal 2 MB"], 400);
                }
                $finfo = new finfo(FILEINFO_MIME_TYPE);
                $mime  = $finfo->file($_FILES['receipt_image']['tmp_name']);
                $allowedMimes = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
                if (!isset($allowedMimes[$mime])) {
                    sendJson(["status" => "error", "message" => "Format file harus JPG, PNG, atau WEBP"], 400);
                }

                $uploadDir = __DIR__ . '/uploads/';
                if (!is_dir($uploadDir)) mkdir($uploadDir, 0755, true);
                $filename = 'struk_' . $userId . '_' . uniqid() . '.' . $allowedMimes[$mime];
                if (move_uploaded_file($_FILES['receipt_image']['tmp_name'], $uploadDir . $filename)) {
                    $receiptPath = 'uploads/' . $filename;
                }
            }

            $pdo->beginTransaction();
            try {
                if ($override === 'PUT' && $id !== null) {
                    $oldStmt = $pdo->prepare("SELECT * FROM transactions WHERE id = ? AND user_id = ?");
                    $oldStmt->execute([$id, $userId]);
                    $old = $oldStmt->fetch();
                    if (!$old) {
                        $pdo->rollBack();
                        sendJson(["status" => "error", "message" => "Transaction with ID $id not found"], 404);
                    }

                    $revert = ($old['type'] === 'income') ? -$old['amount'] : $old['amount'];
                    $pdo->prepare("UPDATE wallets SET balance = balance + ? WHERE id = ? AND user_id = ?")->execute([$revert, $old['wallet_id'], $userId]);

                    $finalImg = $receiptPath ?? $old['receipt_image'];
                    if ($receiptPath && $old['receipt_image'] && file_exists(__DIR__ . '/' . $old['receipt_image'])) {
                        unlink(__DIR__ . '/' . $old['receipt_image']);
                    }

                    $pdo->prepare("UPDATE transactions SET wallet_id=?, category_id=?, type=?, amount=?, description=?, receipt_image=?, transaction_date=? WHERE id=? AND user_id=?")
                        ->execute([$walletId, $categoryId, $type, $amount, $desc, $finalImg, $date, $id, $userId]);
                } else {
                    $pdo->prepare("INSERT INTO transactions (user_id, wallet_id, category_id, type, amount, description, receipt_image, transaction_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
                        ->execute([$userId, $walletId, $categoryId, $type, $amount, $desc, $receiptPath, $date]);
                    $id = (int)$pdo->lastInsertId();
                }

                $delta = ($type === 'income') ? $amount : -$amount;
                $pdo->prepare("UPDATE wallets SET balance = balance + ? WHERE id = ? AND user_id = ?")->execute([$delta, $walletId, $userId]);
                $pdo->commit();

                sendJson(["status" => "success", "message" => "Transaction saved", "id" => $id], 201);
            } catch (Exception $e) {
                $pdo->rollBack();
                sendJson(["status" => "error", "message" => $e->getMessage()], 500);
            }
            break;

        case 'DELETE':
            if ($id === null) sendJson(["status" => "error", "message" => "Bad Request: 'id' is required"], 400);
            $pdo->beginTransaction();
            try {
                $stmt = $pdo->prepare("SELECT * FROM transactions WHERE id = ? AND user_id = ?");
                $stmt->execute([$id, $userId]);
                $trx = $stmt->fetch();
                if (!$trx) {
                    $pdo->rollBack();
                    sendJson(["status" => "error", "message" => "Transaction with ID $id not found"], 404);
                }

                $revert = ($trx['type'] === 'income') ? -$trx['amount'] : $trx['amount'];
                $pdo->prepare("UPDATE wallets SET balance = balance + ? WHERE id = ? AND user_id = ?")->execute([$revert, $trx['wallet_id'], $userId]);
                if ($trx['receipt_image'] && file_exists(__DIR__ . '/' . $trx['receipt_image'])) {
                    unlink(__DIR__ . '/' . $trx['receipt_image']);
                }
                $pdo->prepare("DELETE FROM transactions WHERE id = ? AND user_id = ?")->execute([$id, $userId]);
                $pdo->commit();

                sendJson(["status" => "success", "message" => "Transaction deleted"]);
            } catch (Exception $e) {
                $pdo->rollBack();
                sendJson(["status" => "error", "message" => $e->getMessage()], 500);
            }
            break;

        default:
            sendJson(["status" => "error", "message" => "Method $method Not Allowed"], 405);
    }
}

// SUMMARY (Kartu Angka & Data Grafik)
if ($resource === 'summary') {
    if ($method !== 'GET') sendJson(["status" => "error", "message" => "Method $method Not Allowed"], 405);

    $where  = ["user_id = ?"];
    $params = [$userId];
    if (!empty($_GET['wallet_id']))  { $where[] = "wallet_id = ?";        $params[] = intval($_GET['wallet_id']); }
    if (!empty($_GET['start_date'])) { $where[] = "transaction_date >= ?"; $params[] = $_GET['start_date']; }
    if (!empty($_GET['end_date']))   { $where[] = "transaction_date <= ?"; $params[] = $_GET['end_date']; }
    $whereSql = implode(" AND ", $where);

    $wSql  = "SELECT COALESCE(SUM(balance), 0) AS total_balance FROM wallets WHERE user_id = ?" . (!empty($_GET['wallet_id']) ? " AND id = " . intval($_GET['wallet_id']) : "");
    $wStmt = $pdo->prepare($wSql);
    $wStmt->execute([$userId]);
    $totalBalance = floatval($wStmt->fetch()['total_balance']);

    $tStmt = $pdo->prepare("SELECT 
        COALESCE(SUM(CASE WHEN type='income' THEN amount ELSE 0 END), 0) AS total_income,
        COALESCE(SUM(CASE WHEN type='expense' THEN amount ELSE 0 END), 0) AS total_expense
        FROM transactions WHERE $whereSql");
    $tStmt->execute($params);
    $totals = $tStmt->fetch();

    $catWhere = str_replace(["user_id", "wallet_id", "transaction_date"], ["t.user_id", "t.wallet_id", "t.transaction_date"], $whereSql);
    $cStmt = $pdo->prepare("SELECT c.name, c.color, SUM(t.amount) AS total FROM transactions t JOIN categories c ON t.category_id = c.id WHERE $catWhere AND t.type = 'expense' GROUP BY c.id ORDER BY total DESC");
    $cStmt->execute($params);

    $mStmt = $pdo->prepare("SELECT DATE_FORMAT(transaction_date, '%Y-%m') AS month, SUM(CASE WHEN type='income' THEN amount ELSE 0 END) AS income, SUM(CASE WHEN type='expense' THEN amount ELSE 0 END) AS expense FROM transactions WHERE $whereSql GROUP BY month ORDER BY month ASC");
    $mStmt->execute($params);

    sendJson([
        "status" => "success",
        "cards" => [
            "total_balance"     => $totalBalance,
            "total_income"      => floatval($totals['total_income']),
            "total_expense"     => floatval($totals['total_expense']),
            "remaining_balance" => floatval($totals['total_income']) - floatval($totals['total_expense'])
        ],
        "by_category" => $cStmt->fetchAll(),
        "by_month"    => $mStmt->fetchAll()
    ]);
}

sendJson(["status" => "error", "message" => "Bad Request: Invalid or missing 'resource' parameter"], 400);
?>
