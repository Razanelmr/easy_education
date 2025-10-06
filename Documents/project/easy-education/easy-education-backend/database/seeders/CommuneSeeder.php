<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class CommuneSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $communes = [
            [
                'name' => 'الرباط',
                'code' => 'RBT001',
                'province' => 'الرباط سلا القنيطرة'
            ],
            [
                'name' => 'سلا',
                'code' => 'SLA001', 
                'province' => 'الرباط سلا القنيطرة'
            ],
            [
                'name' => 'القنيطرة',
                'code' => 'KNT001',
                'province' => 'الرباط سلا القنيطرة'
            ],
            [
                'name' => 'الدار البيضاء',
                'code' => 'CAS001',
                'province' => 'الدار البيضاء سطات'
            ],
            [
                'name' => 'المحمدية',
                'code' => 'MOH001',
                'province' => 'الدار البيضاء سطات'
            ]
        ];

        foreach ($communes as $commune) {
            \App\Models\Commune::create($commune);
        }
    }
}
