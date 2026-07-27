<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Reservation;
use Illuminate\Http\Request;

class ReservationController extends Controller
{
    // GET /api/reservations  (réservations du client connecté)
    public function index(Request $request)
    {
        $reservations = Reservation::with(['service.category', 'service.user'])
            ->where('client_id', $request->user()->id)
            ->latest()
            ->get();

        $stats = [
            'total'     => $reservations->count(),
            'pending'   => $reservations->where('status', 'pending')->count(),
            'confirmed' => $reservations->where('status', 'accepted')->count(),
            'cancelled' => $reservations->where('status', 'cancelled')->count(),
            'completed' => $reservations->where('status', 'completed')->count(),
        ];

        return response()->json([
            'reservations' => $reservations,
            'stats'        => $stats
        ]);
    }

    // POST /api/reservations
    public function store(Request $request)
    {
        $data = $request->validate([
            'service_id'   => 'required|exists:services,id',
            'scheduled_at' => 'required|date|after:now',
            'notes'        => 'nullable|string|max:500',
        ]);

        // Vérification de disponibilité
        $existing = Reservation::where('service_id', $data['service_id'])
            ->where('scheduled_at', $data['scheduled_at'])
            ->whereNotIn('status', ['cancelled', 'rejected'])
            ->exists();

        if ($existing) {
            return response()->json([
                'message' => 'Ce créneau est déjà réservé.'
            ], 422);
        }

        $reservation = Reservation::create([
            'client_id'    => $request->user()->id,
            'service_id'   => $data['service_id'],
            'scheduled_at' => $data['scheduled_at'],
            'notes'        => $data['notes'] ?? null,
            'status'       => 'pending',
        ]);

        return response()->json($reservation->load(['service.category']), 201);
    }

    // PUT /api/reservations/{id}  (annuler)
    public function update(Request $request, $id)
    {
        $reservation = Reservation::findOrFail($id);

        if ($reservation->client_id !== $request->user()->id) {
            return response()->json(['message' => 'Non autorisé.'], 403);
        }

        $data = $request->validate([
            'status' => 'required|in:cancelled',
        ]);

        $reservation->update($data);

        return response()->json($reservation);
    }

    // DELETE /api/reservations/{id}
    public function destroy(Request $request, $id)
    {
        $reservation = Reservation::findOrFail($id);

        if ($reservation->client_id !== $request->user()->id) {
            return response()->json(['message' => 'Non autorisé.'], 403);
        }

        $reservation->delete();

        return response()->json(['message' => 'Réservation supprimée.']);
    }
}
