<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Service;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Catégories
        $categories = [
            ['name' => 'Coiffure',     'slug' => 'coiffure',     'image' => 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&h=220&fit=crop'],
            ['name' => 'Plomberie',    'slug' => 'plomberie',    'image' => 'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?w=400&h=220&fit=crop'],
            ['name' => 'Ménage',       'slug' => 'menage',       'image' => 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=400&h=220&fit=crop'],
            ['name' => 'Électricité',  'slug' => 'electricite',  'image' => 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=400&h=220&fit=crop'],
            ['name' => 'Jardinage',    'slug' => 'jardinage',    'image' => 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400&h=220&fit=crop'],
            ['name' => 'Cours',        'slug' => 'cours',        'image' => 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=400&h=220&fit=crop'],
        ];

        foreach ($categories as $cat) {
            Category::firstOrCreate(['slug' => $cat['slug']], $cat);
        }

        // Prestataires de test (villes du Maroc)
        $prestataires = [
            ['name' => 'Fatima Zahra',    'email' => 'fatima@test.com',   'city' => 'Casablanca',  'lat' => 33.5731,  'lng' => -7.5898, 'avatar' => 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop'],
            ['name' => 'Ahmed Benali',    'email' => 'ahmed@test.com',    'city' => 'Rabat',       'lat' => 34.0209,  'lng' => -6.8416, 'avatar' => 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop'],
            ['name' => 'Youssef Amrani',  'email' => 'youssef@test.com',  'city' => 'Marrakech',   'lat' => 31.6295,  'lng' => -7.9811, 'avatar' => 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop'],
            ['name' => 'Karim Idrissi',   'email' => 'karim@test.com',    'city' => 'Fès',         'lat' => 34.0331,  'lng' => -5.0003, 'avatar' => 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop'],
            ['name' => 'Nadia El Fassi',  'email' => 'nadia@test.com',    'city' => 'Tanger',      'lat' => 35.7595,  'lng' => -5.8340, 'avatar' => 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop'],
            ['name' => 'Omar Tazi',       'email' => 'omar@test.com',     'city' => 'Agadir',      'lat' => 30.4278,  'lng' => -9.5981, 'avatar' => 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&h=150&fit=crop'],
            ['name' => 'Assmae',          'email' => 'assmae@test.com',   'city' => 'Meknès',      'lat' => 33.8938,  'lng' => -5.5466, 'avatar' => 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop'],
        ];

        $services_data = [
            ['title' => 'Coiffure à domicile',       'category' => 'coiffure',    'price' => 150,  'desc' => 'Coupe, brushing et coloration à domicile par une professionnelle certifiée.', 'image' => 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=600&h=400&fit=crop'],
            ['title' => 'Dépannage plomberie urgent', 'category' => 'plomberie',   'price' => 250,  'desc' => 'Intervention rapide pour fuites, débouchage et installation sanitaire.', 'image' => 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&h=400&fit=crop'],
            ['title' => 'Ménage et repassage',        'category' => 'menage',      'price' => 120,  'desc' => 'Nettoyage complet de votre domicile avec produits écologiques.', 'image' => 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600&h=400&fit=crop'],
            ['title' => 'Électricien certifié',       'category' => 'electricite', 'price' => 200,  'desc' => 'Installation, dépannage et mise aux normes électriques.', 'image' => 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600&h=400&fit=crop'],
            ['title' => 'Entretien jardin',           'category' => 'jardinage',   'price' => 180,  'desc' => 'Taille, tonte, plantation et entretien de votre espace vert.', 'image' => 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&h=400&fit=crop'],
            ['title' => 'Cours de soutien scolaire',  'category' => 'cours',       'price' => 100,  'desc' => 'Cours particuliers en maths, physique et français pour collège et lycée.', 'image' => 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=600&h=400&fit=crop'],
            ['title' => 'Cours de cuisine marocaine', 'category' => 'cours',       'price' => 180,  'desc' => 'Apprenez à cuisiner des plats traditionnels marocains avec Assmae, chef passionnée.', 'image' => 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=600&h=400&fit=crop'],
        ];

        foreach ($prestataires as $i => $p) {
            $user = User::updateOrCreate(
                ['email' => $p['email']],
                [
                    'name'        => $p['name'],
                    'password'    => 'password',
                    'role'        => 'prestataire',
                    'city'        => $p['city'],
                    'avatar'      => $p['avatar'],
                    'is_approved' => true,
                    'description' => 'Professionnel expérimenté basé à ' . $p['city'] . '.',
                ]
            );

            $svc = $services_data[$i];
            $cat = Category::where('slug', $svc['category'])->first();

            $service = Service::firstOrCreate(
                ['user_id' => $user->id, 'title' => $svc['title']],
                [
                    'category_id' => $cat->id,
                    'description' => $svc['desc'],
                    'price'       => $svc['price'],
                    'city'        => $p['city'],
                    'latitude'    => $p['lat'],
                    'longitude'   => $p['lng'],
                    'image'       => $svc['image'],
                    'is_active'   => true,
                    'status'      => 'approved',
                ]
            );
            // Si le service existe déjà mais sans status, mettre à jour
            if (!$service->status) {
                $service->update(['status' => 'approved']);
            }
        }

        // Client de test
        User::updateOrCreate(
            ['email' => 'client@test.com'],
            [
                'name'        => 'Hassan Client',
                'password'    => 'password',
                'role'        => 'client',
                'city'        => 'Casablanca',
                'is_approved' => true,
            ]
        );

        // Administrateur de test
        $admin = User::updateOrCreate(
            ['email' => 'admin@test.com'],
            [
                'name'        => 'Super Admin',
                'password'    => 'password',
                'role'        => 'admin',
                'city'        => 'Rabat',
                'is_approved' => true,
            ]
        );

        // Client de test
        $client = User::where('email', 'client@test.com')->first();
        
        // Créer des réservations de test
        $services = Service::all();
        if ($client && $services->count() > 0) {
            foreach ($services as $i => $service) {
                \App\Models\Reservation::firstOrCreate(
                    ['client_id' => $client->id, 'service_id' => $service->id, 'scheduled_at' => now()->addDays($i+1)->setHour(10)],
                    [
                        'status' => $i % 3 === 0 ? 'pending' : ($i %3 ===1 ? 'confirmed' : 'completed'),
                        'notes' => $i %2 ===0 ? 'Réservation test' : null,
                    ]
                );
            }
        }
    }
}
