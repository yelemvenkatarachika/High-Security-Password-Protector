<?php
require_once 'helpers.php';

$action = $_GET['action'] ?? '';

if ($action === 'register') {
    $data = json_decode(file_get_contents("php://input"), true);
    if (!isset($data['email'], $data['password'], $data['name'])) {
        send_response(400, ["success" => false, "message" => "Missing required fields"]);
    }

    $users = read_json('users.json');
    foreach ($users as $user) {
        if ($user['email'] === $data['email']) {
            send_response(400, ["success" => false, "message" => "Email already exists"]);
        }
    }

    $newUser = [
        "id" => uniqid(),
        "name" => htmlspecialchars($data['name']),
        "email" => filter_var($data['email'], FILTER_SANITIZE_EMAIL),
        "password_hash" => password_hash($data['password'], PASSWORD_DEFAULT),
        "role" => "user",
        "created_at" => date("Y-m-d H:i:s")
    ];

    $users[] = $newUser;
    write_json('users.json', $users);

    send_response(201, ["success" => true, "message" => "User registered successfully"]);
}

if ($action === 'login') {
    $data = json_decode(file_get_contents("php://input"), true);
    if (!isset($data['email'], $data['password'])) {
        send_response(400, ["success" => false, "message" => "Both email and password are required"]);
    }

    $users = read_json('users.json');
    foreach ($users as $user) {
        if ($user['email'] === $data['email'] && password_verify($data['password'], $user['password_hash'])) {
            $_SESSION['user_id'] = $user['id'];
            $_SESSION['role'] = $user['role'];
            send_response(200, [
                "success" => true,
                "user" => [
                    "id" => $user['id'],
                    "name" => $user['name'],
                    "email" => $user['email'],
                    "role" => $user['role']
                ]
            ]);
        }
    }

    send_response(401, ["success" => false, "message" => "Invalid credentials"]);
}

if ($action === 'logout') {
    session_destroy();
    send_response(200, ["success" => true, "message" => "Logged out securely"]);
}

if ($action === 'me') {
    $user_id = check_auth();
    $users = read_json('users.json');
    foreach ($users as $user) {
        if ($user['id'] === $user_id) {
            send_response(200, [
                "success" => true,
                "user" => [
                    "id" => $user['id'],
                    "name" => $user['name'],
                    "email" => $user['email'],
                    "role" => $user['role']
                ]
            ]);
        }
    }
    send_response(404, ["success" => false, "message" => "User not found"]);
}

send_response(404, ["success" => false, "message" => "Endpoint not found"]);
?>
