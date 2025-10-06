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
        Schema::create('teacher_profiles', function (Blueprint $table) {
            $table->id();

            // 🔗 Relation avec la table users
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');

            // 🔗 Relation avec la table establishments (établissements scolaires)
            $table->foreignId('establishment_id')->constrained('establishments')->onDelete('cascade');

            // 🧾 Informations sur le profil enseignant
            $table->string('grade'); // Exemple : "أستاذ التعليم الابتدائي"
            $table->string('category'); // Exemple : "الدرجة الثانية"
            $table->string('qualification'); // Exemple : "إجازة في التربية"
            $table->string('specialization'); // Exemple : "التعليم الابتدائي"
            $table->date('hire_date'); // Exemple : "2020-09-01"

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('teacher_profiles');
    }
};
