<?php
require_once 'helpers.php';

$user_id = check_auth();
$action = $_GET['action'] ?? '';

if ($action === 'upload') {
    if (!isset($_FILES['file'])) {
        send_response(400, ["success" => false, "message" => "No file uploaded"]);
    }

    $file = $_FILES['file'];
    $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    
    $allowed_extensions = ['jpg', 'jpeg', 'png', 'mp4', 'mp3', 'pdf'];
    if (!in_array($ext, $allowed_extensions)) {
        send_response(400, ["success" => false, "message" => "File type not allowed"]);
    }
    
    // Categorize
    if (in_array($ext, ['jpg', 'jpeg', 'png'])) {
        $category = 'images';
    } elseif ($ext === 'mp4') {
        $category = 'videos';
    } elseif ($ext === 'mp3') {
        $category = 'music';
    } elseif ($ext === 'pdf') {
        $category = 'documents';
    }

    $upload_dir = __DIR__ . '/../uploads/' . $category . '/';
    $filename = uniqid() . '_' . time() . '.' . $ext;
    $target_file = $upload_dir . $filename;

    if (move_uploaded_file($file['tmp_name'], $target_file)) {
        $files_db = read_json('files.json');
        
        $newFile = [
            "id" => uniqid(),
            "user_id" => $user_id,
            "original_name" => htmlspecialchars($file['name']),
            "filename" => $filename,
            "category" => $category,
            "type" => $file['type'],
            "size" => $file['size'],
            "upload_date" => date("Y-m-d H:i:s")
        ];
        
        $files_db[] = $newFile;
        write_json('files.json', $files_db);
        
        send_response(201, ["success" => true, "message" => "File uploaded successfully", "file" => $newFile]);
    } else {
        send_response(500, ["success" => false, "message" => "Failed to move uploaded file"]);
    }
}

if ($action === 'get') {
    $category = $_GET['category'] ?? ''; // images, videos, music, documents
    $files_db = read_json('files.json');
    $user_files = array_filter($files_db, fn($f) => $f['user_id'] === $user_id && ($category === '' || $f['category'] === $category));
    
    send_response(200, ["success" => true, "data" => array_values($user_files)]);
}

if ($action === 'download' || $action === 'stream') {
    $file_id = $_GET['id'] ?? '';
    $files_db = read_json('files.json');
    
    $file_meta = null;
    foreach ($files_db as $f) {
        if ($f['id'] === $file_id && $f['user_id'] === $user_id) {
            $file_meta = $f;
            break;
        }
    }
    
    if (!$file_meta) {
        send_response(404, ["success" => false, "message" => "File not found"]);
    }
    
    $filepath = __DIR__ . '/../uploads/' . $file_meta['category'] . '/' . $file_meta['filename'];
    if (file_exists($filepath)) {
        header('Content-Type: ' . $file_meta['type']);
        if ($action === 'download') {
            header('Content-Disposition: attachment; filename="' . $file_meta['original_name'] . '"');
        } else {
            header('Content-Disposition: inline; filename="' . $file_meta['original_name'] . '"');
        }
        header('Content-Length: ' . filesize($filepath));
        readfile($filepath);
        exit;
    } else {
        send_response(404, ["success" => false, "message" => "Physical file missing"]);
    }
}

send_response(404, ["success" => false, "message" => "Endpoint not found"]);
?>
