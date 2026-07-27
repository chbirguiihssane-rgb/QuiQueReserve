<?php
// Fix permissions OneDrive puis lance le serveur
chmod(__DIR__ . '/bootstrap/cache', 0777);
chmod(__DIR__ . '/storage', 0777);
chmod(__DIR__ . '/storage/logs', 0777);
chmod(__DIR__ . '/storage/framework', 0777);
chmod(__DIR__ . '/storage/framework/cache', 0777);
chmod(__DIR__ . '/storage/framework/sessions', 0777);
chmod(__DIR__ . '/storage/framework/views', 0777);
echo "Permissions OK\n";
passthru('php artisan serve --port=8000');
