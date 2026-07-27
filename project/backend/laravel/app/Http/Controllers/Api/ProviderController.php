<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Reservation;
use App\Models\Review;
use App\Models\Service;
use Illuminate\Http\Request;

class ProviderController extends Controller
{
    // GET /api/providers/{id}  (public)
    // Profil public d'un prestataire + ses services + ses avis
    public function profile($id)
    {
        $provider = User::where('id', $id)
            ->where('role', 'prestataire')
            ->where('is_approved', true)
            ->firstOrFail();

        $services = Service::with('category')
            ->where('user_id', $id)
            ->where('is_active', true)
            ->where('status', 'approved')
            ->get();

        $reviews = Review::with('user:id,name,avatar')
            ->whereIn('service_id', $services->pluck('id'))
            ->latest()
            ->get();

        $avgRating = $reviews->count() > 0 ? round($reviews->avg('rating'), 1) : null;

        return response()->json([
            'provider'   => $provider,
            'services'   => $services,
            'reviews'    => $reviews,
            'avg_rating' => $avgRating,
            'review_count' => $reviews->count(),
        ]);
    }

    // GET /api/provider/reservations  (prestataire connecté)
    // Liste des réservations reçues pour ses services
    public function reservations(Request $request)
    {
        $user = $request->user();

        if ($user->role !== 'prestataire') {
            return response()->json(['message' => 'Non autorisé.'], 403);
        }

        $reservations = Reservation::with(['service', 'client:id,name,email,phone,avatar'])
            ->whereHas('service', function ($q) use ($user) {
                $q->where('user_id', $user->id);
            })
            ->latest()
            ->get();

        $stats = [
            'total'     => $reservations->count(),
            'pending'   => $reservations->where('status', 'pending')->count(),
            'accepted'  => $reservations->where('status', 'accepted')->count(),
            'completed' => $reservations->where('status', 'completed')->count(),
            'rejected'  => $reservations->where('status', 'rejected')->count(),
        ];

        return response()->json([
            'reservations' => $reservations,
            'stats'        => $stats,
        ]);
    }

    // PUT /api/provider/reservations/{id}  (prestataire connecté)
    // Accepter / Rejeter / Marquer comme terminé
    public function updateReservation(Request $request, $id)
    {
        $user = $request->user();

        if ($user->role !== 'prestataire') {
            return response()->json(['message' => 'Non autorisé.'], 403);
        }

        $reservation = Reservation::with('service')->findOrFail($id);

        // Vérifier que c'est bien une réservation pour un service du prestataire
        if ($reservation->service->user_id !== $user->id) {
            return response()->json(['message' => 'Non autorisé.'], 403);
        }

        $data = $request->validate([
            'status' => 'required|in:confirmed,rejected,completed,accepted',
        ]);

        // Si le statut est 'accepted', utiliser 'confirmed'
        if ($data['status'] === 'accepted') {
            $data['status'] = 'confirmed';
        }

        $reservation->update($data);

        // Si la réservation est acceptée, envoyer un message automatique
        if ($data['status'] === 'confirmed') {
            \App\Models\Message::create([
                'sender_id' => $user->id,
                'receiver_id' => $reservation->client_id,
                'message' => "Bonjour, j'ai accepté votre réservation pour le service : " . $reservation->service->title . ". À bientôt !",
                'is_read' => false,
            ]);
        }

        return response()->json($reservation->load(['service', 'client:id,name,email,phone,avatar']));
    }

    // GET /api/provider/services  (prestataire connecté)
    // Liste de ses propres services
    public function services(Request $request)
    {
        $user = $request->user();

        if ($user->role !== 'prestataire') {
            return response()->json(['message' => 'Non autorisé.'], 403);
        }

        $services = Service::with('category')
            ->where('user_id', $user->id)
            ->latest()
            ->get();

        return response()->json($services);
    }

    // PUT /api/provider/working-hours
    public function updateWorkingHours(Request $request)
    {
        $user = $request->user();

        if ($user->role !== 'prestataire') {
            return response()->json(['message' => 'Non autorisé.'], 403);
        }

        $data = $request->validate([
            'working_hours' => 'required|array',
        ]);

        $user->update([
            'working_hours' => $data['working_hours']
        ]);

        return response()->json(['message' => 'Horaires mis à jour.', 'working_hours' => $user->working_hours]);
    }

    // GET /api/provider/dashboard  (prestataire connecté)
    // Stats complètes pour le tableau de bord
    public function dashboard(Request $request)
    {
        $user = $request->user();

        if ($user->role !== 'prestataire') {
            return response()->json(['message' => 'Non autorisé.'], 403);
        }

        // Récupérer toutes les réservations
        $reservations = Reservation::with(['service', 'client:id,name,email,phone,avatar'])
            ->whereHas('service', function ($q) use ($user) {
                $q->where('user_id', $user->id);
            })
            ->latest()
            ->get();

        // Calculer les revenus
        $totalRevenue = $reservations->whereIn('status', ['confirmed', 'completed'])->sum(function ($r) {
            return $r->service->price ?? 0;
        });

        // Calculer les stats
        $totalClients = $reservations->pluck('client_id')->unique()->count();
        $totalReservations = $reservations->count();
        $commission = $totalRevenue * 0.20; // 20%
        $netRevenue = $totalRevenue - $commission;
        $pendingReservations = $reservations->where('status', 'pending')->count();

        // Statistiques mensuelles (pour les diagrammes)
        $currentYear = date('Y');
        $monthlyRevenue = [];
        $monthlyReservations = [];

        for ($month = 1; $month <= 12; $month++) {
            // Revenu mensuel
            $monthlyRev = $reservations->filter(function($res) use ($currentYear, $month) {
                return $res->status === 'confirmed' || $res->status === 'completed';
            })->filter(function($res) use ($currentYear, $month) {
                return date('Y', strtotime($res->scheduled_at)) == $currentYear && date('n', strtotime($res->scheduled_at)) == $month;
            })->sum(function($r) {
                return $r->service->price ?? 0;
            });
            $monthlyRevenue[] = $monthlyRev;

            // Réservations mensuelles
            $monthlyResCount = $reservations->filter(function($res) use ($currentYear, $month) {
                return date('Y', strtotime($res->scheduled_at)) == $currentYear && date('n', strtotime($res->scheduled_at)) == $month;
            })->count();
            $monthlyReservations[] = $monthlyResCount;
        }

        return response()->json([
            'total_clients' => $totalClients,
            'total_reservations' => $totalReservations,
            'total_revenue' => $totalRevenue,
            'commission' => $commission,
            'net_revenue' => $netRevenue,
            'pending_reservations' => $pendingReservations,
            'reservations' => $reservations,
            'monthly_revenue' => $monthlyRevenue,
            'monthly_reservations' => $monthlyReservations
        ]);
    }
}
