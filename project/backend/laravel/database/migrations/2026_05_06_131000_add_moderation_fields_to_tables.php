<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->boolean('is_approved')->default(false)->after('avatar');
            $table->string('cv')->nullable()->after('is_approved');
            $table->string('diplomas')->nullable()->after('cv');
            $table->text('description')->nullable()->after('diplomas');
        });

        Schema::table('services', function (Blueprint $table) {
            $table->enum('status', ['pending', 'approved', 'rejected'])->default('pending')->after('is_active');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['is_approved', 'cv', 'diplomas', 'description']);
        });

        Schema::table('services', function (Blueprint $table) {
            $table->dropColumn('status');
        });
    }
};
