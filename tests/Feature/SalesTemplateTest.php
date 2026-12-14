<?php

namespace Tests\Feature;

use App\Models\SalesTemplate;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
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

    private function plantilla(): SalesTemplate
    {
        return SalesTemplate::create(['industry' => 'Ópticas', 'channel' => 'WhatsApp', 'content' => 'Hola']);
    }

    public function test_las_imagenes_se_suben_se_listan_y_se_quitan()
    {
        Storage::fake('public');
        $t = $this->plantilla();

        $this->post("/sales-templates/{$t->id}/imagenes", ['imagen' => UploadedFile::fake()->image('a.jpg')])
            ->assertRedirect(route('login'));
        $this->assertSame(0, $t->imagenes()->count());

        $this->actingAs(User::factory()->create());
        $this->post("/sales-templates/{$t->id}/imagenes", ['imagen' => UploadedFile::fake()->image('a.jpg', 800, 600)])->assertSessionHasNoErrors();
        $this->post("/sales-templates/{$t->id}/imagenes", ['imagen' => UploadedFile::fake()->image('b.png')])->assertSessionHasNoErrors();

        $imagenes = $t->imagenes()->get();
        $this->assertCount(2, $imagenes);
        Storage::disk('public')->assertExists($imagenes[0]->getRawOriginal('ruta'));
        $this->assertStringStartsWith('/storage/plantillas/', $imagenes[0]->url);

        $this->get(route('sales-templates.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->has('templates.0.imagenes', 2)
                ->where('templates.0.imagenes.0.url', $imagenes[0]->url)
                ->missing('templates.0.imagenes.0.ruta')
            );

        $this->delete("/sales-templates/imagenes/{$imagenes[0]->id}");
        Storage::disk('public')->assertMissing($imagenes[0]->getRawOriginal('ruta'));
        $this->assertSame(1, $t->imagenes()->count());
    }

    public function test_solo_acepta_imagenes_y_hasta_el_maximo()
    {
        Storage::fake('public');
        $t = $this->plantilla();
        $this->actingAs(User::factory()->create());

        $this->post("/sales-templates/{$t->id}/imagenes", ['imagen' => UploadedFile::fake()->create('a.pdf', 10, 'application/pdf')])
            ->assertSessionHasErrors('imagen');

        foreach (range(1, \App\Http\Controllers\SalesTemplateController::MAX_IMAGENES) as $i) {
            $this->post("/sales-templates/{$t->id}/imagenes", ['imagen' => UploadedFile::fake()->image("$i.jpg")]);
        }
        $this->post("/sales-templates/{$t->id}/imagenes", ['imagen' => UploadedFile::fake()->image('extra.jpg')])
            ->assertSessionHasErrors('imagen');
        $this->assertSame(\App\Http\Controllers\SalesTemplateController::MAX_IMAGENES, $t->imagenes()->count());
    }

    public function test_el_texto_se_edita_y_no_se_pisa_al_volver_a_sembrar()
    {
        $this->seed(SalesTemplateSeeder::class);
        $t = SalesTemplate::where('industry', 'Ópticas')->where('channel', 'WhatsApp')->firstOrFail();

        $this->patch("/sales-templates/{$t->id}", ['content' => 'x'])->assertRedirect(route('login'));

        $this->actingAs(User::factory()->create());
        $this->patch("/sales-templates/{$t->id}", ['content' => ''])->assertSessionHasErrors('content');
        $this->patch("/sales-templates/{$t->id}", ['content' => "  Hola\r\nequipo  "])->assertSessionHasNoErrors();
        $this->assertSame("Hola\nequipo", $t->fresh()->content);

        $this->seed(SalesTemplateSeeder::class);
        $this->assertSame("Hola\nequipo", $t->fresh()->content);
        $this->assertSame(15, SalesTemplate::count());
    }
}
