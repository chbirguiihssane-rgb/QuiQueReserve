<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // Ajouter les colonnes seulement si elles n'existent pas déjà
            if (!Schema::hasColumn('users', 'description')) {
                $table->text('description')->nullable()->after('is_approved');
            }
            if (!Schema::hasColumn('users', 'cv')) {
                $table->string('cv')->nullable()->after('description');
            }
            if (!Schema::hasColumn('users', 'diplomas')) {
                $table->string('diplomas')->nullable()->after('cv');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // Supprimer seulement si elles existent
            if (Schema::hasColumn('users', 'diplomas')) {
                $table->dropColumn('diplomas');
            }
            if (Schema::hasColumn('users', 'cv')) {
                $table->dropColumn('cv');
            }
            if (Schema::hasColumn('users', 'description')) {
                $table->dropColumn('description');
            }
        });
    }
};
