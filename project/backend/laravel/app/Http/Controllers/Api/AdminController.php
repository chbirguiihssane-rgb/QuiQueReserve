<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Service;
use App\Models\Reservation;
use Illuminate\Http\Request;

class AdminController extends Controller
{

    public function dashboard(Request $request)
    {
        $user = $request->user();
        if (!$user || $user->role !== 'admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        
        $users = User::all();
        $totalClients = $users->where('role', 'client')->count();
        $totalProviders = $users->where('role', 'prestataire')->count();
        $totalServices = Service::count();
        $reservations = Reservation::with('service')->get();
        $totalReservations = $reservations->count();

        $totalRevenue = $reservations->whereIn('status', ['confirmed', 'completed'])->sum(function ($r) {
            return $r->service ? $r->service->price : 0;
        });

        $totalCommission = $totalRevenue * 0.20;

        $pendingProviders = User::where('role', 'prestataire')->where('is_approved', false)->count();
        $pendingServices = Service::where('status', 'pending')->count();

        // Statistiques mensuelles pour le dashboard admin
        $currentYear = date('Y');
        $monthlyRevenue = [];
        $monthlyReservations = [];

        for ($month = 1; $month <=12; $month++) {
            // Revenu mensuel
            $monthlyRev = $reservations->filter(function($res) {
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
            'stats' => [
                'total_clients' => $totalClients,
                'total_providers' => $totalProviders,
                'total_services' => $totalServices,
                'total_reservations' => $totalReservations,
                'total_revenue' => $totalRevenue,
                'total_commission' => $totalCommission,
                'pending_providers' => $pendingProviders,
                'pending_services' => $pendingServices,
                'monthly_revenue' => $monthlyRevenue,
                'monthly_reservations' => $monthlyReservations
            ]
        ]);
    }

    public function providers(Request $request)
    {
        $user = $request->user();
        if (!$user || $user->role !== 'admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        
        $providers = User::where('role', 'prestataire')
            ->with('services')
            ->latest()
            ->get();
        return response()->json($providers);
    }

    public function approveProvider(Request $request, $id)
    {
        $user = $request->user();
        if (!$user || $user->role !== 'admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        
        $provider = User::findOrFail($id);
        if ($provider->role !== 'prestataire') {
            return response()->json(['message' => 'Not a provider'], 400);
        }
        $provider->update(['is_approved' => true]);
        return response()->json(['message' => 'Provider approved']);
    }

    public function rejectProvider(Request $request, $id)
    {
        $user = $request->user();
        if (!$user || $user->role !== 'admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        
        $provider = User::findOrFail($id);
        if ($provider->role !== 'prestataire') {
            return response()->json(['message' => 'Not a provider'], 400);
        }
        $provider->update(['is_approved' => false]);
        return response()->json(['message' => 'Provider rejected']);
    }

    public function services(Request $request)
    {
        $user = $request->user();
        if (!$user || $user->role !== 'admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        
        $services = Service::with(['user', 'category'])
            ->latest()
            ->get();
        return response()->json($services);
    }

    public function approveService(Request $request, $id)
    {
        $user = $request->user();
        if (!$user || $user->role !== 'admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        
        $service = Service::findOrFail($id);
        $service->update(['status' => 'approved']);
        return response()->json(['message' => 'Service approved']);
    }

    public function rejectService(Request $request, $id)
    {
        $user = $request->user();
        if (!$user || $user->role !== 'admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        
        $service = Service::findOrFail($id);
        $service->update(['status' => 'rejected']);
        return response()->json(['message' => 'Service rejected']);
    }

    public function users(Request $request)
    {
        $user = $request->user();
        if (!$user || $user->role !== 'admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        
        $clients = User::where('role', 'client')->get();
        $providers = User::where('role', 'prestataire')->with('services')->get();
        return response()->json([
            'clients' => $clients,
            'providers' => $providers
        ]);
    }

    public function financial(Request $request)
    {
        $user = $request->user();
        if (!$user || $user->role !== 'admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        
        $reservations = Reservation::with(['service', 'client', 'service.user'])
            ->whereIn('status', ['confirmed', 'completed'])
            ->latest()
            ->get();

        $financialData = $reservations->map(function ($r) {
            $servicePrice = $r->service ? $r->service->price : 0;
            $commission = $servicePrice * 0.20;
            $providerRevenue = $servicePrice - $commission;

            return [
                'id' => $r->id,
                'date' => $r->scheduled_at,
                'service' => $r->service ? $r->service->title : null,
                'client' => $r->client ? $r->client->name : null,
                'provider' => $r->service && $r->service->user ? $r->service->user->name : null,
                'price' => $servicePrice,
                'commission' => $commission,
                'provider_revenue' => $providerRevenue
            ];
        });

        $totalRevenue = $reservations->sum(function ($r) {
            return $r->service ? $r->service->price : 0;
        });
        $totalCommission = $totalRevenue * 0.20;
        $totalProviderRevenue = $totalRevenue - $totalCommission;

        return response()->json([
            'transactions' => $financialData,
            'totals' => [
                'total_revenue' => $totalRevenue,
                'total_commission' => $totalCommission,
                'total_provider_revenue' => $totalProviderRevenue
            ]
        ]);
    }

    // Get ALL users (for admin messaging)
    public function allUsers(Request $request)
    {
        $user = $request->user();
        if (!$user || $user->role !== 'admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $allUsers = User::where('id', '!=', $user->id)
            ->get(['id', 'name', 'email', 'avatar', 'role']);
        
        return response()->json($allUsers);
    }

    public function deleteUser(Request $request, $id)
    {
        $user = $request->user();
        if (!$user || $user->role !== 'admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        
        $userToDelete = User::findOrFail($id);
        
        // Supprimer les services associés si c'est un prestataire
        if ($userToDelete->role === 'prestataire') {
            Service::where('user_id', $userToDelete->id)->delete();
        }
        
        // Supprimer les réservations associées
        Reservation::where('client_id', $userToDelete->id)->orWhereHas('service', function($q) use ($userToDelete) {
            $q->where('user_id', $userToDelete->id);
        })->delete();
        
        $userToDelete->delete();
        
        return response()->json(['message' => 'Utilisateur supprimé avec succès']);
    }
}
