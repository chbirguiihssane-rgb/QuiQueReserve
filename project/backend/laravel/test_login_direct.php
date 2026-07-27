<?php

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

use Illuminate\Support\Facades\Hash;
use App\Models\User;

echo "=== Test Direct Login\n";
echo "==================\n\n";

$email = 'assmae@test.com';
$password = 'password';

echo "Testing user: $email\n";

$user = User::where('email', $email)->first();

if ($user) {
    echo "User found:\n";
    echo "  ID: {$user->id}\n";
    echo "  Email: {$user->email}\n";
    echo "  Role: {$user->role}\n";
    echo "  Password hash: " . substr($user->password, 0, 50) . "...\n";

    $check = Hash::check($password, $user->password);
    echo "  Password check: " . ($check ? "✅ SUCCESS!\n" : "❌ FAILED!\n");
    
    if ($check) {
        echo "\n✅ Login would work perfectly!\n";
    }
} else {
    echo "❌ User not found!\n";
}
