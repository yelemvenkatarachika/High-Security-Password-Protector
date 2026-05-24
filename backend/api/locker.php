<?php
require_once 'helpers.php';

$user_id = check_auth();
$action = $_GET['action'] ?? '';
$type = $_GET['type'] ?? 'passwords'; // 'passwords' or 'banks'

$file_name = $type === 'banks' ? 'banks.json' : 'passwords.json';

if ($action === 'get') {
    $items = read_json($file_name);
    $user_items = array_filter($items, fn($item) => $item['user_id'] === $user_id);
    
    // Decrypt sensitive fields before returning
    $result = array_map(function($item) use ($type) {
        if ($type === 'banks') {
            $item['account_number'] = decrypt_data($item['account_number_encrypted']);
            unset($item['account_number_encrypted']);
        } else {
            $item['password'] = decrypt_data($item['password_encrypted']);
            unset($item['password_encrypted']);
        }
        return $item;
    }, array_values($user_items));

    send_response(200, ["success" => true, "data" => $result]);
}

if ($action === 'add') {
    $data = json_decode(file_get_contents("php://input"), true);
    $items = read_json($file_name);
    
    if ($type === 'banks') {
        $newItem = [
            "id" => uniqid(),
            "user_id" => $user_id,
            "bank_name" => htmlspecialchars($data['bank_name']),
            "account_number_encrypted" => encrypt_data($data['account_number']),
            "ifsc" => htmlspecialchars($data['ifsc']),
            "notes" => htmlspecialchars($data['notes'] ?? ''),
            "created_at" => date("Y-m-d H:i:s")
        ];
    } else {
        $newItem = [
            "id" => uniqid(),
            "user_id" => $user_id,
            "website" => htmlspecialchars($data['website']),
            "username" => htmlspecialchars($data['username']),
            "password_encrypted" => encrypt_data($data['password']),
            "notes" => htmlspecialchars($data['notes'] ?? ''),
            "created_at" => date("Y-m-d H:i:s")
        ];
    }

    $items[] = $newItem;
    write_json($file_name, $items);
    
    send_response(201, ["success" => true, "message" => ucfirst($type) . " item added securely"]);
}

if ($action === 'delete') {
    $id = $_GET['id'] ?? '';
    $items = read_json($file_name);
    $new_items = array_filter($items, fn($item) => !($item['id'] === $id && $item['user_id'] === $user_id));
    
    if (count($items) === count($new_items)) {
        send_response(404, ["success" => false, "message" => "Item not found or unauthorized"]);
    }

    write_json($file_name, array_values($new_items));
    send_response(200, ["success" => true, "message" => "Item deleted"]);
}

send_response(404, ["success" => false, "message" => "Endpoint not found"]);
?>
