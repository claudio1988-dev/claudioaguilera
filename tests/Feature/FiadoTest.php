<?php

namespace Tests\Feature;

use App\Models\Fiado;
use App\Models\FiadoPago;
use App\Models\FiadoUsuario;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class FiadoTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
    }

    public function test_requiere_login_propio_de_fiados(): void
    {
        $this->get('/fiados')->assertRedirect('/fiados/login');
        $this->post('/fiados', ['detalle' => 'Pan', 'precio' => 1500])->assertRedirect('/fiados/login');
        $this->get('/fiados/login')->assertOk();
    }

    public function test_login_de_claudio_y_mireya_y_cuenta_compartida(): void
    {
        // Ambos usuarios vienen sembrados desde la migración
        $this->assertDatabaseHas('fiado_usuarios', ['email' => 'claudio.datos@gmail.com']);
        $this->assertDatabaseHas('fiado_usuarios', ['email' => 'mireya.datos@gmail.com']);

        // Clave incorrecta falla
        $this->post('/fiados/login', [
            'email' => 'claudio.datos@gmail.com',
            'password' => 'incorrecta',
        ])->assertSessionHasErrors('email');

        // Login real de Claudio
        $this->post('/fiados/login', [
            'email' => 'claudio.datos@gmail.com',
            'password' => '168075672',
        ])->assertRedirect('/fiados');

        // Claudio agrega una compra con formato de miles
        $this->post('/fiados', ['detalle' => 'Pan y leche', 'precio' => '2.500'])->assertRedirect();

        // Logout y login real de Mireya
        $this->post('/fiados/logout')->assertRedirect('/fiados/login');
        $this->post('/fiados/login', [
            'email' => 'mireya.datos@gmail.com',
            'password' => '168075672',
        ])->assertRedirect('/fiados');

        // Mireya NO tiene acceso al CRM comercial (/dashboard)
        $this->get('/dashboard')->assertRedirect('/login');

        // Mireya agrega otra compra a la misma cuenta compartida
        $this->post('/fiados', ['detalle' => 'Huevos docena', 'precio' => 3800])->assertRedirect();
        $this->post('/fiados', ['detalle' => 'Item error', 'precio' => 990])->assertRedirect();

        $itemError = Fiado::where('detalle', 'Item error')->firstOrFail();
        $itemPan = Fiado::where('detalle', 'Pan y leche')->firstOrFail();

        // Editar y eliminar
        $this->put("/fiados/{$itemPan->id}", ['detalle' => 'Pan, leche y mantequilla', 'precio' => '4.200'])->assertRedirect();
        $this->delete("/fiados/{$itemError->id}")->assertRedirect();

        // Saldo compartido: 4200 + 3800 = 8000
        $this->get('/fiados')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('fiados/index')
                ->where('usuario.nombre', 'Mireya')
                ->where('saldoActual', 8000)
                ->has('pendientes', 2)
                ->has('pagos', 0)
            );

        // Pagar toda la cuenta -> queda en $0 y se archiva en historial
        $this->post('/fiados/pagar', ['nota' => 'Transferencia'])
            ->assertRedirect()
            ->assertSessionHas('mensaje');

        $this->get('/fiados')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('fiados/index')
                ->where('saldoActual', 0)
                ->has('pendientes', 0)
                ->has('pagos', 1)
                ->where('pagos.0.total', 8000)
                ->where('pagos.0.cantidad_items', 2)
                ->where('pagos.0.pagado_por', 'Mireya')
                ->where('pagos.0.nota', 'Transferencia')
                ->where('totalPagadoHistorico', 8000)
            );

        // No deja modificar ítems ya pagados
        $itemPan->refresh();
        $this->assertNotNull($itemPan->fiado_pago_id);
        $this->put("/fiados/{$itemPan->id}", ['detalle' => 'Cambio', 'precio' => 100])
            ->assertSessionHas('error');

        $this->assertSame(1, FiadoPago::count());
        $this->assertSame(2, FiadoUsuario::count());
    }
}
