<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class EstablishmentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $establishments = [
            [
                'name' => 'مدرسة الأمل الابتدائية',
                'code' => 'EST001',
                'commune_name' => 'الرباط',
                'type' => 'primary',
                'address' => 'حي الرياض، الرباط',
                'phone' => '0537123456'
            ],
            [
                'name' => 'ثانوية ابن سينا الإعدادية',
                'code' => 'EST002',
                'commune_name' => 'الرباط',
                'type' => 'secondary',
                'address' => 'حي أكدال، الرباط',
                'phone' => '0537234567'
            ],
            [
                'name' => 'ثانوية الخوارزمي التأهيلية',
                'code' => 'EST003',
                'commune_name' => 'سلا',
                'type' => 'high_school',
                'address' => 'حي السلام، سلا',
                'phone' => '0537345678'
            ],
            [
                'name' => 'مدرسة النور الابتدائية',
                'code' => 'EST004',
                'commune_name' => 'القنيطرة',
                'type' => 'primary',
                'address' => 'حي المعاريف، القنيطرة',
                'phone' => '0537456789'
            ],
            [
                'name' => 'ثانوية الفارابي الإعدادية',
                'code' => 'EST005',
                'commune_name' => 'الدار البيضاء',
                'type' => 'secondary',
                'address' => 'حي المعاريف، الدار البيضاء',
                'phone' => '0522567890'
            ]
        ];

        foreach ($establishments as $establishmentData) {
            $commune = \App\Models\Commune::where('name', $establishmentData['commune_name'])->first();
            
            if ($commune) {
                \App\Models\Establishment::create([
                    'name' => $establishmentData['name'],
                    'code' => $establishmentData['code'],
                    'commune_id' => $commune->id,
                    'type' => $establishmentData['type'],
                    'address' => $establishmentData['address'],
                    'phone' => $establishmentData['phone']
                ]);
            }
        }
    }
}
