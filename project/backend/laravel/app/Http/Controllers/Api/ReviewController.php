<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Review;
use App\Models\Reservation;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    // GET /api/reviews?service_id=X  (public)
    public function index(Request $request)
    {
        $request->validate([
            'service_id' => 'required|exists:services,id',
        ]);

        $reviews = Review::with('user:id,name,avatar')
            ->where('service_id', $request->service_id)
            ->latest()
            ->get();

        $avg = $reviews->avg('rating');

        return response()->json([
            'reviews'    => $reviews,
            'avg_rating' => $avg ? round($avg, 1) : null,
            'count'      => $reviews->count(),
        ]);
    }

    // POST /api/reviews
    public function store(Request $request)
    {
        $data = $request->validate([
            'service_id' => 'required|exists:services,id',
            'rating'     => 'required|integer|min:1|max:5',
            'comment'    => 'nullable|string|max:1000',
        ]);

        $userId = $request->user()->id;

        // Vérifier que le client a une réservation terminée ou acceptée pour ce service
        $hasValidReservation = Reservation::where('client_id', $userId)
            ->where('service_id', $data['service_id'])
            ->whereIn('status', ['accepted', 'completed'])
            ->exists();

        if (!$hasValidReservation) {
            return response()->json([
                'message' => 'Vous ne pouvez laisser un avis que si vous avez une réservation acceptée ou terminée pour ce service.'
            ], 403);
        }

        // Vérifier s'il a déjà laissé un avis
        $existing = Review::where('user_id', $userId)
            ->where('service_id', $data['service_id'])
            ->exists();

        if ($existing) {
            return response()->json([
                'message' => 'Vous avez déjà laissé un avis pour ce service.'
            ], 422);
        }

        $review = Review::create([
            'user_id'    => $userId,
            'service_id' => $data['service_id'],
            'rating'     => $data['rating'],
            'comment'    => $data['comment'],
        ]);

        return response()->json($review->load('user:id,name,avatar'), 201);
    }
}

