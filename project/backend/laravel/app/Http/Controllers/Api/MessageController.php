<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Message;
use App\Models\User;
use Illuminate\Http\Request;

class MessageController extends Controller
{
    // GET /api/messages/unread-count
    // Récupérer le nombre de messages non lus
    public function unreadCount(Request $request)
    {
        $userId = $request->user()->id;
        $count = Message::where('receiver_id', $userId)->where('is_read', false)->count();
        return response()->json(['count' => $count]);
    }

    // GET /api/messages/conversations
    // Récupérer la liste des utilisateurs avec qui on a discuté
    public function conversations(Request $request)
    {
        $userId = $request->user()->id;

        $sent = Message::where('sender_id', $userId)->pluck('receiver_id');
        $received = Message::where('receiver_id', $userId)->pluck('sender_id');

        $contactIds = $sent->merge($received)->unique();

        $contacts = User::whereIn('id', $contactIds)->get(['id', 'name', 'avatar', 'role']);

        // Ajouter le nombre de messages non lus et le dernier message pour chaque contact
        $contacts = $contacts->map(function ($contact) use ($userId) {
            $unreadCount = Message::where('sender_id', $contact->id)
                ->where('receiver_id', $userId)
                ->where('is_read', false)
                ->count();

            $lastMessage = Message::where(function ($q) use ($userId, $contact) {
                $q->where('sender_id', $userId)->where('receiver_id', $contact->id);
            })->orWhere(function ($q) use ($userId, $contact) {
                $q->where('sender_id', $contact->id)->where('receiver_id', $userId);
            })->latest()->first();

            $contact->unread_count = $unreadCount;
            $contact->last_message = $lastMessage ? $lastMessage->message : null;
            $contact->last_message_time = $lastMessage ? $lastMessage->created_at : null;
            return $contact;
        });

        return response()->json($contacts);
    }

    // GET /api/messages/potential-partners
    // Récupérer les utilisateurs avec qui on a une réservation confirmée (pour client/prestataire)
    public function potentialPartners(Request $request)
    {
        $user = $request->user();
        $userId = $user->id;

        $partnerIds = [];

        if ($user->role === 'client') {
            // Client: tous les prestataires avec qui il a des réservations confirmées
            $partnerIds = \App\Models\Reservation::where('client_id', $userId)
                ->whereIn('status', ['confirmed', 'completed'])
                ->with('service.user')
                ->get()
                ->pluck('service.user_id')
                ->unique()
                ->filter()
                ->values();
        } elseif ($user->role === 'prestataire') {
            // Prestataire: tous les clients avec qui il a des réservations confirmées
            $partnerIds = \App\Models\Reservation::whereHas('service', function ($q) use ($userId) {
                $q->where('user_id', $userId);
            })->whereIn('status', ['confirmed', 'completed'])
            ->pluck('client_id')
            ->unique()
            ->filter()
            ->values();
        }

        $partners = User::whereIn('id', $partnerIds)->get(['id', 'name', 'avatar', 'role']);

        return response()->json($partners);
    }

    // GET /api/messages/{userId}
    // Récupérer les messages avec un utilisateur spécifique
    public function show(Request $request, $userId)
    {
        $myId = $request->user()->id;

        $messages = Message::where(function ($q) use ($myId, $userId) {
                $q->where('sender_id', $myId)->where('receiver_id', $userId);
            })
            ->orWhere(function ($q) use ($myId, $userId) {
                $q->where('sender_id', $userId)->where('receiver_id', $myId);
            })
            ->orderBy('created_at', 'asc')
            ->get();

        // Marquer comme lu
        Message::where('sender_id', $userId)
            ->where('receiver_id', $myId)
            ->where('is_read', false)
            ->update(['is_read' => true]);

        return response()->json($messages);
    }

    // POST /api/messages
    // Envoyer un message
    public function store(Request $request)
    {
        $data = $request->validate([
            'receiver_id' => 'required|exists:users,id',
            'message'     => 'required|string|max:1000',
        ]);

        $message = Message::create([
            'sender_id'   => $request->user()->id,
            'receiver_id' => $data['receiver_id'],
            'message'     => $data['message'],
        ]);

        return response()->json($message, 201);
    }
}
