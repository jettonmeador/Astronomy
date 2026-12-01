<?php
// Launch-updates signup: stores emails in a CSV outside the public web folder.
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
// The SkyLens app (skylensar.app, and the GitHub Pages copy) posts here from another origin.
$allowed = ['https://skylensar.app', 'https://www.skylensar.app', 'https://jettonmeador.github.io'];
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, $allowed, true)) {
  header('Access-Control-Allow-Origin: ' . $origin);
  header('Access-Control-Allow-Methods: POST, OPTIONS');
  header('Access-Control-Allow-Headers: Content-Type');
  header('Access-Control-Max-Age: 86400');
  header('Vary: Origin');
}
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }
function out($ok, $msg, $code = 200) { http_response_code($code); echo json_encode(['ok' => $ok, 'message' => $msg]); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') out(false, 'Method not allowed', 405);
if (!empty($_POST['website'])) out(true, 'You’re on the list!'); // honeypot: quietly ignore bots
$email = trim((string)($_POST['email'] ?? ''));
if (strlen($email) > 254 || !filter_var($email, FILTER_VALIDATE_EMAIL)) out(false, 'Please enter a valid email address.', 422);
$source = ($_POST['source'] ?? '') === 'app' ? 'app' : 'site';
$file = dirname(__DIR__) . '/subscribers.csv';
$fh = @fopen($file, 'c+');
if (!$fh) out(false, 'Sorry, something went wrong. Please try again later.', 500);
flock($fh, LOCK_EX);
$lower = strtolower($email); $exists = false;
while (($row = fgetcsv($fh)) !== false) { if (isset($row[0]) && strtolower($row[0]) === $lower) { $exists = true; break; } }
if (!$exists) { fseek($fh, 0, SEEK_END); fputcsv($fh, [$email, gmdate('c'), substr(hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . 'skylens'), 0, 12), $source]); }
flock($fh, LOCK_UN); fclose($fh);
out(true, $exists ? 'You’re already on the list. Thanks!' : 'You’re on the list! We’ll email you when new shows arrive and before launch.');
