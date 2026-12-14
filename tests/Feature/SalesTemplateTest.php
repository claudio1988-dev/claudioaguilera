<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\SalesTemplateSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SalesTemplateTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_the_login_page()
    {
        $this->get(route('sales-templates.index'))->assertRedirect(route('login'));
    }

    public function test_authenticated_users_can_see_templates_ordered_by_industry()
    {
        $this->seed(SalesTemplateSeeder::class);
        $this->actingAs(User::factory()->create());

        $this->get(route('sales-templates.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('sales-templates/index')
                ->has('templates', 15)
                ->where('templates.0.industry', 'Alimentos y Consumo Masivo')
            );

        // Las cuatro de ópticas: primer contacto, correo, seguimiento y tienda online.
        $this->assertSame(4, \App\Models\SalesTemplate::where('industry', 'Ópticas')->count());
    }
}
