<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    // POST /api/register
    public function register(Request $request)
    {
        $rules = [
            'name'     => 'required|string|max:255',
            'email'    => 'required|email|unique:users',
            'password' => 'required|string|min:8|confirmed',
            'role'     => 'in:client,prestataire',
            'phone'    => 'nullable|string|max:20',
            'city'     => 'nullable|string|max:100',
        ];

        // Validation supplémentaire pour les prestataires
        if ($request->role === 'prestataire') {
            $rules['description'] = 'required|string|max:2000';
            $rules['cv']          = 'required|file|mimes:pdf,doc,docx|max:5120';
            $rules['diplomas']    = 'required|file|mimes:pdf,jpg,jpeg,png|max:5120';
            $rules['avatar']      = 'required|file|mimes:jpg,jpeg,png|max:2048';
        }

        $data = $request->validate($rules);

        $role = $data['role'] ?? 'client';

        $userData = [
            'name'        => $data['name'],
            'email'       => $data['email'],
            'password'    => Hash::make($data['password']),
            'role'        => $role,
            'phone'       => $data['phone'] ?? null,
            'city'        => $data['city'] ?? null,
            'is_approved' => true, // Tout le monde est approuvé directement pour les tests
        ];

        // Gestion des fichiers pour les prestataires
        if ($role === 'prestataire') {
            $userData['description'] = $data['description'] ?? null;

            if ($request->hasFile('cv')) {
                $userData['cv'] = $request->file('cv')->store('cvs', 'public');
            }
            if ($request->hasFile('diplomas')) {
                $userData['diplomas'] = $request->file('diplomas')->store('diplomas', 'public');
            }
            if ($request->hasFile('avatar')) {
                $userData['avatar'] = $request->file('avatar')->store('avatars', 'public');
            }
        }

        $user = User::create($userData);
        $token = $user->createToken('auth_token')->plainTextToken;

        $message = $role === 'prestataire'
            ? 'Votre compte est en attente d\'approbation par l\'administrateur.'
            : 'Bienvenue sur QuiQueReserve !';

        return response()->json([
            'user'    => $user,
            'token'   => $token,
            'message' => $message,
        ], 201);
    }

    // POST /api/login
    public function login(Request $request)
    {
        $data = $request->validate([
            'email'    => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', $data['email'])->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Email ou mot de passe incorrect.'],
            ]);
        }

        // Supprimer les anciens tokens
        $user->tokens()->delete();

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'user'  => $user,
            'token' => $token,
        ]);
    }

    // POST /api/logout
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Déconnecté avec succès.']);
    }

    // GET /api/me
    public function me(Request $request)
    {
        return response()->json($request->user());
    }
}
