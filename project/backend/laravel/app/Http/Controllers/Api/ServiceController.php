<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Service;
use Illuminate\Http\Request;

class ServiceController extends Controller
{
    // GET /api/services?search=coiffure&city=Casablanca&category_id=1
    public function index(Request $request)
    {
        $query = Service::with(['user', 'category'])
            ->where('is_active', true)
            ->where('status', 'approved')
            ->whereHas('user', function ($q) {
                $q->where('is_approved', true);
            });

        // Recherche par mot-clé (titre ou description)
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        // Filtre par ville
        if ($request->filled('city')) {
            $query->where('city', 'like', "%{$request->city}%");
        }

        // Filtre par catégorie
        if ($request->filled('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        $services = $query->latest()->get();

        return response()->json($services);
    }

    // GET /api/services/{id}
    public function show(int $id)
    {
        $service = Service::with(['user', 'category'])->findOrFail($id);

        return response()->json($service);
    }

    // POST /api/services
    public function store(Request $request)
    {
        $this->authorize_prestataire($request);

        $data = $request->validate([
                'category'    => 'required|string|max:255',
                'title'       => 'required|string|max:255',
                'description' => 'nullable|string',
                'price'       => 'nullable|numeric|min:0',
                'city'        => 'nullable|string|max:100',
                'address'     => 'nullable|string|max:255',
                'latitude'    => 'nullable|numeric|between:-90,90',
                'longitude'   => 'nullable|numeric|between:-180,180',
                'image'       => 'required|file|mimes:jpg,jpeg,png|max:5120',
            ]);

        // Find or create category by name
        $category = \App\Models\Category::firstOrCreate(
            ['name' => $data['category']],
            ['slug' => \Illuminate\Support\Str::slug($data['category'])]
        );

        // Handle file upload
        if ($request->hasFile('image')) {
            $data['image'] = $request->file('image')->store('services', 'public');
        }

        $service = $request->user()->services()->create([
            ...$data,
            'category_id' => $category->id,
            'is_active' => true,
            'status' => 'approved'
        ]);

        return response()->json($service->load(['user', 'category']), 201);
    }

    // PUT /api/services/{id}
    public function update(Request $request, int $id)
    {
        $service = Service::findOrFail($id);

        if ($service->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Non autorisé.'], 403);
        }

        $data = $request->validate([
            'title'       => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'price'       => 'nullable|numeric|min:0',
            'city'        => 'nullable|string|max:100',
            'address'     => 'nullable|string|max:255',
            'latitude'    => 'nullable|numeric|between:-90,90',
            'longitude'   => 'nullable|numeric|between:-180,180',
            'image'       => 'nullable|string',
            'is_active'   => 'boolean',
        ]);

        $service->update($data);

        return response()->json($service->load(['user', 'category']));
    }

    // DELETE /api/services/{id}
    public function destroy(Request $request, int $id)
    {
        $service = Service::findOrFail($id);

        if ($service->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Non autorisé.'], 403);
        }

        $service->delete();

        return response()->json(['message' => 'Service supprimé.']);
    }

    private function authorize_prestataire(Request $request)
    {
        if ($request->user()->role !== 'prestataire') {
            abort(403, 'Seuls les prestataires peuvent créer des services.');
        }
    }
}
