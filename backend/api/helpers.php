<?php
// CORS headers for local development with Vite
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS, PUT, DELETE");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Start session if not started
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

$data_dir = __DIR__ . "/../data/";

// Helper functions for JSON files
function read_json($filename) {
    global $data_dir;
    $filepath = $data_dir . $filename;
    if (!file_exists($filepath)) {
        file_put_contents($filepath, json_encode([]));
    }
    $content = file_get_contents($filepath);
    return json_decode($content, true) ?: [];
}

function write_json($filename, $data) {
    global $data_dir;
    $filepath = $data_dir . $filename;
    file_put_contents($filepath, json_encode($data, JSON_PRETTY_PRINT));
}

// Simple JSON response helper
function send_response($status_code, $data) {
    http_response_code($status_code);
    header('Content-Type: application/json');
    echo json_encode($data);
    exit();
}

// Encryption helpers (for passwords and bank data)
define('ENCRYPTION_KEY', 'HCSS_SUPER_SECRET_KEY_2026_!@#$'); // In production, move to ENV

function encrypt_data($data) {
    $cipher = "aes-256-cbc";
    $ivlen = openssl_cipher_iv_length($cipher);
    $iv = openssl_random_pseudo_bytes($ivlen);
    $ciphertext_raw = openssl_encrypt($data, $cipher, ENCRYPTION_KEY, $options=OPENSSL_RAW_DATA, $iv);
    $hmac = hash_hmac('sha256', $ciphertext_raw, ENCRYPTION_KEY, $as_binary=true);
    return base64_encode( $iv.$hmac.$ciphertext_raw );
}

function decrypt_data($c) {
    $c = base64_decode($c);
    $cipher = "aes-256-cbc";
    $ivlen = openssl_cipher_iv_length($cipher);
    $iv = substr($c, 0, $ivlen);
    $hmac = substr($c, $ivlen, $sha2len=32);
    $ciphertext_raw = substr($c, $ivlen+$sha2len);
    $original_plaintext = openssl_decrypt($ciphertext_raw, $cipher, ENCRYPTION_KEY, $options=OPENSSL_RAW_DATA, $iv);
    $calcmac = hash_hmac('sha256', $ciphertext_raw, ENCRYPTION_KEY, $as_binary=true);
    if (hash_equals($hmac, $calcmac)) {
        return $original_plaintext;
    }
    return false;
}

// Helper to check authentication
function check_auth() {
    if (!isset($_SESSION['user_id'])) {
        send_response(401, ["success" => false, "message" => "Unauthorized"]);
    }
    return $_SESSION['user_id'];
}
?>
