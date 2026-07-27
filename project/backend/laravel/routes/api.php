<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ServiceController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\ReservationController;
use App\Http\Controllers\Api\ReviewController;
use App\Http\Controllers\Api\MessageController;
use App\Http\Controllers\Api\ProviderController;
use App\Http\Controllers\Api\AdminController;

// ── Routes publiques ──
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login',    [AuthController::class, 'login']);

// Recherche et consultation publique
Route::get('/categories',         [CategoryController::class, 'index']);
Route::get('/services',           [ServiceController::class, 'index']);   // ?search=coiffure&city=Paris
Route::get('/services/{id}',      [ServiceController::class, 'show']);

// Profil public prestataire
Route::get('/providers/{id}',     [ProviderController::class, 'profile']);

// Avis publics d'un service
Route::get('/reviews',            [ReviewController::class, 'index']);    // ?service_id=X

// ── Routes protégées (token requis) ──
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::post('/logout',       [AuthController::class, 'logout']);
    Route::get('/me',            [AuthController::class, 'me']);

    // Services (prestataire)
    Route::post('/services',         [ServiceController::class, 'store']);
    Route::put('/services/{id}',     [ServiceController::class, 'update']);
    Route::delete('/services/{id}',  [ServiceController::class, 'destroy']);

    // Réservations (client)
    Route::get('/reservations',          [ReservationController::class, 'index']);
    Route::post('/reservations',         [ReservationController::class, 'store']);
    Route::put('/reservations/{id}',     [ReservationController::class, 'update']);
    Route::delete('/reservations/{id}',  [ReservationController::class, 'destroy']);

    // Messagerie
    Route::get('/messages/unread-count',           [MessageController::class, 'unreadCount']);
    Route::get('/messages/conversations',          [MessageController::class, 'conversations']);
    Route::get('/messages/potential-partners',     [MessageController::class, 'potentialPartners']);
    Route::get('/messages/{userId}',               [MessageController::class, 'show']);
    Route::post('/messages',                       [MessageController::class, 'store']);

    // Avis (Reviews)
    Route::post('/reviews', [ReviewController::class, 'store']);

    // Espace Prestataire
    Route::get('/provider/dashboard',             [ProviderController::class, 'dashboard']);
    Route::get('/provider/reservations',          [ProviderController::class, 'reservations']);
    Route::put('/provider/reservations/{id}',     [ProviderController::class, 'updateReservation']);
    Route::get('/provider/services',              [ProviderController::class, 'services']);
    Route::put('/provider/working-hours',         [ProviderController::class, 'updateWorkingHours']);

    // Espace Administrateur (protected by auth)
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/admin/dashboard',                [AdminController::class, 'dashboard']);
        Route::get('/admin/providers',                [AdminController::class, 'providers']);
        Route::put('/admin/providers/{id}/approve',   [AdminController::class, 'approveProvider']);
        Route::put('/admin/providers/{id}/reject',    [AdminController::class, 'rejectProvider']);
        Route::delete('/admin/users/{id}',            [AdminController::class, 'deleteUser']);
        Route::get('/admin/services',                 [AdminController::class, 'services']);
        Route::put('/admin/services/{id}/approve',    [AdminController::class, 'approveService']);
        Route::put('/admin/services/{id}/reject',     [AdminController::class, 'rejectService']);
        Route::get('/admin/users',                    [AdminController::class, 'users']);
        Route::get('/admin/financial',                [AdminController::class, 'financial']);
        Route::get('/admin/all-users',                [AdminController::class, 'allUsers']);
    });
});

