<?php

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

use Illuminate\Support\Facades\Hash;
use App\Models\User;

echo "=== Vérification des comptes de test ===\n\n";

$testUsers = [
    'assmae@test.com',
    'youssef@test.com', 
    'sara@test.com',
    'karim@test.com',
    'fatima@test.com',
    'client1@test.com',
    'client2@test.com',
    'admin@test.com',
];

foreach ($testUsers as $email) {
    $user = User::where('email', $email)->first();
    
    if ($user) {
        echo "Email: $email\n";
        echo "  ID: {$user->id}\n";
        echo "  Nom: {$user->first_name} {$user->last_name}\n";
        echo "  Rôle: {$user->role}\n";
        
        $check = Hash::check('password', $user->password);
        echo "  Mot de passe 'password' valide: " . ($check ? '✅ OUI' : '❌ NON') . "\n";
        
        if (!$check) {
            echo "  Réinitialisation du mot de passe...\n";
            $user->password = 'password';
            $user->save();
            $check2 = Hash::check('password', $user->password);
            echo "  Nouveau test: " . ($check2 ? '✅ OUI' : '❌ NON') . "\n";
        }
        
        echo "\n";
    } else {
        echo "❌ Utilisateur non trouvé: $email\n\n";
    }
}

echo "=== Terminé ===";
