<?php
header('Content-Type: application/json');

function respond($payload, $status = 200) {
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

$votesFile = 'votes.json';
$rakiplerFile = 'rakipler.json';

// Veritabanı dosyaları yoksa oluştur
if (!file_exists($votesFile)) file_put_contents($votesFile, json_encode([]));
if (!file_exists($rakiplerFile)) file_put_contents($rakiplerFile, json_encode([]));

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input)) {
        respond(['status' => 'error', 'message' => 'Geçersiz JSON verisi.'], 400);
    }
    $action = isset($input['action']) ? $input['action'] : '';

    if ($action === 'vote') {
        $id = isset($input['id']) ? (string)$input['id'] : '';
        $change = isset($input['change']) ? filter_var($input['change'], FILTER_VALIDATE_INT) : false;

        if (!preg_match('/^[a-zA-Z0-9_-]{1,64}$/', $id) || $change === false || abs($change) > 1000000) {
            respond(['status' => 'error', 'message' => 'Geçersiz oy verisi.'], 422);
        }

        // Dosya kilitlenerek aynı anda birden fazla kişinin veriyi bozması önleniyor
        $fileLock = fopen($votesFile, 'c+');
        flock($fileLock, LOCK_EX);

        $filesize = filesize($votesFile);
        $data = [];
        if ($filesize > 0) {
            $jsonStr = fread($fileLock, $filesize);
            $data = json_decode($jsonStr, true) ?: [];
        }

        if (!isset($data[$id])) {
            $data[$id] = 0;
        }

        $data[$id] += $change;
        if ($data[$id] < 0) $data[$id] = 0; // Oyların eksiye düşmesine izin verilmez

        ftruncate($fileLock, 0);
        rewind($fileLock);
        fwrite($fileLock, json_encode($data));
        flock($fileLock, LOCK_UN);
        fclose($fileLock);

        respond(['status' => 'success', 'data' => $data]);
    }

    if ($action === 'reset') {
        file_put_contents($votesFile, json_encode([]));
        respond(['status' => 'success', 'data' => []]);
    }

    if ($action === 'save_rakipler') {
        $rakiData = isset($input['data']) ? $input['data'] : null;
        if (!is_array($rakiData)) {
            respond(['status' => 'error', 'message' => 'Geçersiz rakip verisi.'], 422);
        }
        foreach ($rakiData as $categoryId => $competitors) {
            if (!preg_match('/^[a-zA-Z0-9_-]{1,64}$/', (string)$categoryId) || !is_array($competitors) || count($competitors) > 100) {
                respond(['status' => 'error', 'message' => 'Geçersiz rakip verisi.'], 422);
            }
            foreach ($competitors as $competitor) {
                $name = isset($competitor['name']) ? trim((string)$competitor['name']) : '';
                $votes = isset($competitor['votes']) ? filter_var($competitor['votes'], FILTER_VALIDATE_INT) : false;
                if ($name === '' || strlen($name) > 120 || $votes === false || $votes < 0) {
                    respond(['status' => 'error', 'message' => 'Geçersiz rakip kaydı.'], 422);
                }
            }
        }
        file_put_contents($rakiplerFile, json_encode($rakiData, JSON_UNESCAPED_UNICODE), LOCK_EX);
        respond(['status' => 'success']);
    }

    respond(['status' => 'error', 'message' => 'Bilinmeyen işlem.'], 400);
}

// GET İsteği
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $action = isset($_GET['action']) ? $_GET['action'] : '';

    if ($action === 'get_rakipler') {
        $data = file_get_contents($rakiplerFile);
        echo $data ?: '{}';
        exit;
    }

    // Varsayılan: Mevcut oyları dön
    $data = file_get_contents($votesFile);
    echo $data ?: '{}';
    exit;
}

respond(['status' => 'error', 'message' => 'Desteklenmeyen istek yöntemi.'], 405);
?>
