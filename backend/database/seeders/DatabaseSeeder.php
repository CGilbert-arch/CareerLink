<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Category;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Create admin user
        User::create([
            'name' => 'Admin User',
            'email' => 'admin@jobconnect.com',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'status' => 'active',
            'email_verified_at' => now(),
        ]);

        // Create test job seeker
        User::create([
            'name' => 'John Doe',
            'email' => 'john@example.com',
            'password' => Hash::make('password'),
            'role' => 'seeker',
            'status' => 'active',
            'email_verified_at' => now(),
            'phone' => '+1234567890',
            'location' => 'San Francisco, CA',
        ]);

        // Create categories
        $categories = [
            [
                'name' => 'Engineering',
                'slug' => 'engineering',
                'description' => 'Software development, DevOps, and technical roles',
                'is_active' => true
            ],
            [
                'name' => 'Design',
                'slug' => 'design',
                'description' => 'UI/UX, graphic design, and creative roles',
                'is_active' => true
            ],
            [
                'name' => 'Product',
                'slug' => 'product',
                'description' => 'Product management and strategy roles',
                'is_active' => true
            ],
            [
                'name' => 'Marketing',
                'slug' => 'marketing',
                'description' => 'Digital marketing, content, and growth roles',
                'is_active' => true
            ],
            [
                'name' => 'Sales',
                'slug' => 'sales',
                'description' => 'Business development and sales roles',
                'is_active' => true
            ],
            [
                'name' => 'Data Science',
                'slug' => 'data-science',
                'description' => 'Data analysis, machine learning, and AI roles',
                'is_active' => true
            ],
        ];

        foreach ($categories as $category) {
            Category::create($category);
        }

        $this->command->info('Database seeded successfully!');
        $this->command->info('Admin credentials: admin@jobconnect.com / password');
        $this->command->info('Test user credentials: john@example.com / password');
    }
}
