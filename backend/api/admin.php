<?php
require_once 'helpers.php';

$user_id = check_auth();
$action = $_GET['action'] ?? '';

// Check if user is admin
$users = read_json('users.json');
$is_admin = false;
foreach ($users as $u) {
    if ($u['id'] === $user_id && $u['role'] === 'admin') {
        $is_admin = true;
        break;
    }
}

if (!$is_admin) {
    send_response(403, ["success" => false, "message" => "Forbidden: Admin access required"]);
}

if ($action === 'stats') {
    // Generate summary reports
    $passwords = read_json('passwords.json');
    $banks = read_json('banks.json');
    $files = read_json('files.json');

    $stats = [
        "total_users" => count($users),
        "total_passwords" => count($passwords),
        "total_banks" => count($banks),
        "total_files" => count($files),
        "files_by_category" => [
            "images" => 0,
            "videos" => 0,
            "music" => 0,
            "documents" => 0
        ]
    ];

    foreach ($files as $f) {
        if (isset($stats['files_by_category'][$f['category']])) {
            $stats['files_by_category'][$f['category']]++;
        }
    }

    send_response(200, ["success" => true, "data" => $stats]);
}

if ($action === 'users') {
    $safe_users = array_map(function($u) {
        unset($u['password_hash']);
        return $u;
    }, $users);
    
    send_response(200, ["success" => true, "data" => $safe_users]);
}

if ($action === 'report') {
    // Generate a simple CSV report of system stats
    $filename = "hcss_admin_report_" . date('Ymd_His') . ".csv";
    
    header('Content-Type: text/csv');
    header('Content-Disposition: attachment; filename="' . $filename . '"');
    
    $output = fopen("php://output", "w");
    fputcsv($output, ["Metric", "Value"]);
    
    $passwords = read_json('passwords.json');
    $banks = read_json('banks.json');
    $files = read_json('files.json');
    
    fputcsv($output, ["Total Users", count($users)]);
    fputcsv($output, ["Total Password Entries", count($passwords)]);
    fputcsv($output, ["Total Bank Entries", count($banks)]);
    fputcsv($output, ["Total Uploaded Files", count($files)]);
    
    fputcsv($output, []);
    fputcsv($output, ["Category", "File Count"]);
    
    $categories = ["images" => 0, "videos" => 0, "music" => 0, "documents" => 0];
    foreach ($files as $f) {
        if (isset($categories[$f['category']])) {
            $categories[$f['category']]++;
        }
    }
    
    foreach ($categories as $cat => $count) {
        fputcsv($output, [ucfirst($cat), $count]);
    }
    
    fclose($output);
    exit;
}

send_response(404, ["success" => false, "message" => "Endpoint not found"]);
?>
