<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Créer les utilisateurs enseignants
        $teachers = [
            [
                'numero_emploi' => 'T001234',
                'password' => bcrypt('password123'),
                'role' => 'teacher',
                'first_name' => 'أحمد',
                'last_name' => 'الحسني',
                'email' => 'ahmed.hassani@education.ma',
                'phone' => '0612345678',
                'profile' => [
                    'establishment_code' => 'EST001',
                    'grade' => 'أستاذ التعليم الابتدائي',
                    'category' => 'الدرجة الثانية',
                    'qualification' => 'إجازة في التربية',
                    'specialization' => 'التعليم الابتدائي',
                    'hire_date' => '2020-09-01'
                ]
            ],
            [
                'numero_emploi' => 'T002345',
                'password' => bcrypt('password123'),
                'role' => 'teacher',
                'first_name' => 'فاطمة',
                'last_name' => 'المرابط',
                'email' => 'fatima.morabit@education.ma',
                'phone' => '0623456789',
                'profile' => [
                    'establishment_code' => 'EST002',
                    'grade' => 'أستاذ التعليم الثانوي الإعدادي',
                    'category' => 'الدرجة الأولى',
                    'qualification' => 'إجازة في الرياضيات',
                    'specialization' => 'الرياضيات',
                    'hire_date' => '2018-09-01'
                ]
            ],
            [
                'numero_emploi' => 'T003456',
                'password' => bcrypt('password123'),
                'role' => 'teacher',
                'first_name' => 'محمد',
                'last_name' => 'العلوي',
                'email' => 'mohamed.alaoui@education.ma',
                'phone' => '0634567890',
                'profile' => [
                    'establishment_code' => 'EST003',
                    'grade' => 'أستاذ التعليم الثانوي التأهيلي',
                    'category' => 'الدرجة الممتازة',
                    'qualification' => 'دكتوراه في الفيزياء',
                    'specialization' => 'الفيزياء والكيمياء',
                    'hire_date' => '2015-09-01'
                ]
            ]
        ];

        foreach ($teachers as $teacherData) {
            $establishment = \App\Models\Establishment::where('code', $teacherData['profile']['establishment_code'])->first();
            
            if ($establishment) {
                $user = \App\Models\User::create([
                    'numero_emploi' => $teacherData['numero_emploi'],
                    'password' => $teacherData['password'],
                    'role' => $teacherData['role'],
                    'first_name' => $teacherData['first_name'],
                    'last_name' => $teacherData['last_name'],
                    'email' => $teacherData['email'],
                    'phone' => $teacherData['phone'],
                ]);

                \App\Models\TeacherProfile::create([
                    'user_id' => $user->id,
                    'establishment_id' => $establishment->id,
                    'grade' => $teacherData['profile']['grade'],
                    'category' => $teacherData['profile']['category'],
                    'qualification' => $teacherData['profile']['qualification'],
                    'specialization' => $teacherData['profile']['specialization'],
                    'hire_date' => $teacherData['profile']['hire_date'],
                ]);
            }
        }

        // Créer les utilisateurs inspecteurs
        $inspectors = [
            [
                'numero_emploi' => 'I001234',
                'password' => bcrypt('password123'),
                'role' => 'inspector',
                'first_name' => 'عبد الرحمن',
                'last_name' => 'التازي',
                'email' => 'abderrahman.tazi@education.ma',
                'phone' => '0645678901',
                'profile' => [
                    'specialization' => 'التعليم الابتدائي',
                    'communes' => ['الرباط', 'سلا']
                ]
            ],
            [
                'numero_emploi' => 'I002345',
                'password' => bcrypt('password123'),
                'role' => 'inspector',
                'first_name' => 'خديجة',
                'last_name' => 'الفاسي',
                'email' => 'khadija.fassi@education.ma',
                'phone' => '0656789012',
                'profile' => [
                    'specialization' => 'الرياضيات والعلوم',
                    'communes' => ['القنيطرة', 'الدار البيضاء']
                ]
            ]
        ];

        foreach ($inspectors as $inspectorData) {
            $user = \App\Models\User::create([
                'numero_emploi' => $inspectorData['numero_emploi'],
                'password' => $inspectorData['password'],
                'role' => $inspectorData['role'],
                'first_name' => $inspectorData['first_name'],
                'last_name' => $inspectorData['last_name'],
                'email' => $inspectorData['email'],
                'phone' => $inspectorData['phone'],
            ]);

            $inspectorProfile = \App\Models\InspectorProfile::create([
                'user_id' => $user->id,
                'specialization' => $inspectorData['profile']['specialization'],
            ]);

            // Associer les communes à l'inspecteur
            foreach ($inspectorData['profile']['communes'] as $communeName) {
                $commune = \App\Models\Commune::where('name', $communeName)->first();
                if ($commune) {
                    \DB::table('inspector_communes')->insert([
                        'inspector_id' => $inspectorProfile->id,
                        'commune_id' => $commune->id,
                        'created_at' => now()
                    ]);
                }
            }
        }

        // Créer les utilisateurs directeurs
        $directors = [
            [
                'numero_emploi' => 'D001234',
                'password' => bcrypt('password123'),
                'role' => 'director',
                'first_name' => 'يوسف',
                'last_name' => 'البركاني',
                'email' => 'youssef.berkani@education.ma',
                'phone' => '0667890123',
                'profile' => [
                    'establishment_code' => 'EST001',
                    'appointment_date' => '2019-09-01'
                ]
            ],
            [
                'numero_emploi' => 'D002345',
                'password' => bcrypt('password123'),
                'role' => 'director',
                'first_name' => 'نادية',
                'last_name' => 'الشرقاوي',
                'email' => 'nadia.charkaoui@education.ma',
                'phone' => '0678901234',
                'profile' => [
                    'establishment_code' => 'EST002',
                    'appointment_date' => '2021-09-01'
                ]
            ]
        ];

        foreach ($directors as $directorData) {
            $establishment = \App\Models\Establishment::where('code', $directorData['profile']['establishment_code'])->first();
            
            if ($establishment) {
                $user = \App\Models\User::create([
                    'numero_emploi' => $directorData['numero_emploi'],
                    'password' => $directorData['password'],
                    'role' => $directorData['role'],
                    'first_name' => $directorData['first_name'],
                    'last_name' => $directorData['last_name'],
                    'email' => $directorData['email'],
                    'phone' => $directorData['phone'],
                ]);

                \App\Models\DirectorProfile::create([
                    'user_id' => $user->id,
                    'establishment_id' => $establishment->id,
                    'appointment_date' => $directorData['profile']['appointment_date'],
                ]);
            }
        }
    }
}
