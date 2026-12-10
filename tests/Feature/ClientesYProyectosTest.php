<?php

namespace Tests\Feature;

use App\Models\Cliente;
use App\Models\Proyecto;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ClientesYProyectosTest extends TestCase
{
    use RefreshDatabase;

    private function cliente(array $datos = []): Cliente
    {
        return Cliente::create(['nombre' => 'Óptica Ejemplo', 'estado' => 'activo', ...$datos]);
    }

    private function proyecto(Cliente $cliente, array $datos = []): Proyecto
    {
        return Proyecto::create([
            'cliente_id' => $cliente->id,
            'nombre' => 'Tienda online',
            'tipo' => 'ecommerce',
            'estado' => 'en_desarrollo',
            'cobro' => 'unico',
            ...$datos,
        ]);
    }

    public function test_las_visitas_van_al_login()
    {
        $this->get('/clientes')->assertRedirect(route('login'));
        $this->get('/proyectos')->assertRedirect(route('login'));
        $this->post('/clientes', ['nombre' => 'X'])->assertRedirect(route('login'));
        $this->assertSame(0, Cliente::count());
    }

    public function test_crea_un_cliente_y_lo_muestra()
    {
        $this->actingAs(User::factory()->create());

        $this->post('/clientes', [
            'nombre' => 'Concanon',
            'rubro' => 'Distribuidora óptica',
            'email' => 'contacto@concanon.cl',
            'estado' => 'activo',
        ])->assertRedirect();

        $cliente = Cliente::sole();
        $this->assertSame('Distribuidora óptica', $cliente->rubro);

        $this->get("/clientes/{$cliente->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('clientes/show')
                ->where('cliente.nombre', 'Concanon')
                ->has('cliente.proyectos', 0));
    }

    public function test_valida_el_cliente()
    {
        $this->actingAs(User::factory()->create());

        $this->post('/clientes', ['nombre' => '', 'email' => 'no-es-correo', 'estado' => 'otro'])
            ->assertSessionHasErrors(['nombre', 'email', 'estado']);
    }

    public function test_el_listado_filtra_y_cuenta_proyectos()
    {
        $this->actingAs(User::factory()->create());
        $a = $this->cliente(['nombre' => 'Cabañas de Catillo']);
        $this->cliente(['nombre' => 'Arroz Santa Regina', 'estado' => 'prospecto']);
        $this->proyecto($a);
        $this->proyecto($a, ['estado' => 'terminado']);

        $this->get('/clientes?buscar=catillo')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('clientes/index')
                ->has('clientes', 1)
                ->where('clientes.0.proyectos_count', 2)
                ->where('clientes.0.proyectos_vigentes_count', 1)
                ->where('resumen.total', 2)
                ->where('resumen.prospectos', 1));

        $this->get('/clientes?estado=prospecto')
            ->assertInertia(fn (Assert $page) => $page->has('clientes', 1)->where('clientes.0.nombre', 'Arroz Santa Regina'));
    }

    public function test_no_borra_un_cliente_con_proyectos()
    {
        $this->actingAs(User::factory()->create());
        $cliente = $this->cliente();
        $this->proyecto($cliente);

        $this->delete("/clientes/{$cliente->id}")->assertSessionHas('error');
        $this->assertModelExists($cliente);

        $vacio = $this->cliente(['nombre' => 'Sin proyectos']);
        $this->delete("/clientes/{$vacio->id}")->assertRedirect('/clientes');
        $this->assertModelMissing($vacio);
    }

    public function test_crea_edita_y_borra_un_proyecto()
    {
        $this->actingAs(User::factory()->create());
        $cliente = $this->cliente();

        $this->get("/proyectos/create?cliente={$cliente->id}")
            ->assertInertia(fn (Assert $page) => $page->component('proyectos/form')->where('clienteInicial', $cliente->id));

        $this->post('/proyectos', [
            'cliente_id' => $cliente->id,
            'nombre' => 'ERP',
            'tipo' => 'erp',
            'estado' => 'cotizacion',
            'fecha_inicio' => '2026-12-01',
            'fecha_entrega' => '2027-02-28',
            'monto' => '3500000',
            'cobro' => 'unico',
        ])->assertRedirect("/clientes/{$cliente->id}");

        $proyecto = Proyecto::sole();
        $this->assertSame(3500000, $proyecto->monto);
        $this->assertSame('2027-02-28', $proyecto->fecha_entrega->format('Y-m-d'));

        $this->put("/proyectos/{$proyecto->id}", [
            ...$proyecto->only(['cliente_id', 'nombre', 'tipo', 'cobro']),
            'estado' => 'en_produccion',
            'monto' => '',
        ])->assertRedirect("/clientes/{$cliente->id}");
        $this->assertSame('en_produccion', $proyecto->fresh()->estado);
        $this->assertNull($proyecto->fresh()->monto);

        $this->delete("/proyectos/{$proyecto->id}")->assertRedirect("/clientes/{$cliente->id}");
        $this->assertSame(0, Proyecto::count());
    }

    public function test_valida_el_proyecto()
    {
        $this->actingAs(User::factory()->create());
        $cliente = $this->cliente();

        $this->post('/proyectos', [
            'cliente_id' => 999,
            'nombre' => '',
            'tipo' => 'web',
            'estado' => 'cotizacion',
            'cobro' => 'unico',
            'fecha_inicio' => '2027-01-10',
            'fecha_entrega' => '2027-01-01',
            'monto' => '-5',
        ])->assertSessionHasErrors(['cliente_id', 'nombre', 'fecha_entrega', 'monto']);

        $this->assertSame(0, $cliente->proyectos()->count());
    }

    public function test_el_resumen_suma_el_ingreso_mensual_vigente()
    {
        $this->actingAs(User::factory()->create());
        $cliente = $this->cliente();
        $this->proyecto($cliente, ['estado' => 'mantencion', 'cobro' => 'mensual', 'monto' => 90000]);
        $this->proyecto($cliente, ['estado' => 'en_produccion', 'cobro' => 'mensual', 'monto' => 60000]);
        $this->proyecto($cliente, ['estado' => 'cancelado', 'cobro' => 'mensual', 'monto' => 500000]);
        $this->proyecto($cliente, ['estado' => 'en_desarrollo', 'cobro' => 'unico', 'monto' => 2000000]);

        $this->get('/proyectos')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('proyectos/index')
                ->has('proyectos', 4)
                ->where('proyectos.0.estado', 'en_desarrollo')
                ->where('resumen.mensual', 150000)
                ->where('resumen.en_produccion', 2)
                ->where('resumen.en_desarrollo', 1));
    }
}
