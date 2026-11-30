<?php
// Launch-updates signup: stores emails in a CSV outside the public web folder.
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
function out($ok, $msg, $code = 200) { http_response_code($code); echo json_encode(['ok' => $ok, 'message' => $msg]); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') out(false, 'Method not allowed', 405);
if (!empty($_POST['website'])) out(true, 'You’re on the list!'); // honeypot: quietly ignore bots
$email = trim((string)($_POST['email'] ?? ''));
if (strlen($email) > 254 || !filter_var($email, FILTER_VALIDATE_EMAIL)) out(false, 'Please enter a valid email address.', 422);
$file = dirname(__DIR__) . '/subscribers.csv';
$fh = @fopen($file, 'c+');
if (!$fh) out(false, 'Sorry, something went wrong. Please try again later.', 500);
flock($fh, LOCK_EX);
$lower = strtolower($email); $exists = false;
while (($row = fgetcsv($fh)) !== false) { if (isset($row[0]) && strtolower($row[0]) === $lower) { $exists = true; break; } }
if (!$exists) { fseek($fh, 0, SEEK_END); fputcsv($fh, [$email, gmdate('c'), substr(hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . 'skylens'), 0, 12)]); }
flock($fh, LOCK_UN); fclose($fh);
out(true, $exists ? 'You’re already on the list. Thanks!' : 'You’re on the list! We’ll be in touch before launch.');
