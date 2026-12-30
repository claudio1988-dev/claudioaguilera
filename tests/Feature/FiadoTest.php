<?php

namespace Tests\Feature;

use App\Models\Fiado;
use App\Models\FiadoPago;
use App\Models\FiadoUsuario;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class FiadoTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        Storage::fake('local');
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

        // Mireya agrega otra compra con detalle y otra SIN detalle (opcional)
        $this->post('/fiados', ['detalle' => 'Huevos docena', 'precio' => 3800])->assertRedirect();
        $this->post('/fiados', ['detalle' => '', 'precio' => 1000])->assertRedirect();
        $this->post('/fiados', ['detalle' => 'Item error', 'precio' => 990])->assertRedirect();

        $this->assertDatabaseHas('fiados', ['detalle' => 'Compra minimarket', 'precio' => 1000]);

        $itemError = Fiado::where('detalle', 'Item error')->firstOrFail();
        $itemPan = Fiado::where('detalle', 'Pan y leche')->firstOrFail();

        // Editar y eliminar
        $this->put("/fiados/{$itemPan->id}", ['detalle' => 'Pan, leche y mantequilla', 'precio' => '4.200'])->assertRedirect();
        $this->delete("/fiados/{$itemError->id}")->assertRedirect();

        // Saldo compartido: 4200 + 3800 + 1000 = 9000
        $this->get('/fiados')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('fiados/index')
                ->where('usuario.nombre', 'Mireya')
                ->where('saldoActual', 9000)
                ->has('pendientes', 3)
                ->has('pagos', 0)
            );

        // Pagar toda la cuenta adjuntando foto del comprobante -> queda en $0 y se archiva
        $this->post('/fiados/pagar', [
            'nota' => 'Transferencia',
            'comprobante' => UploadedFile::fake()->image('boleta.jpg', 800, 1000),
        ])
            ->assertRedirect()
            ->assertSessionHas('mensaje');

        $pago = FiadoPago::firstOrFail();
        $this->assertNotNull($pago->comprobante_ruta);
        Storage::disk('local')->assertExists($pago->comprobante_ruta);

        // El comprobante privado se puede ver autenticado
        $this->get("/fiados/pagos/{$pago->id}/comprobante")->assertOk();

        $this->get('/fiados')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('fiados/index')
                ->where('saldoActual', 0)
                ->has('pendientes', 0)
                ->has('pagos', 1)
                ->where('pagos.0.total', 9000)
                ->where('pagos.0.cantidad_items', 3)
                ->where('pagos.0.pagado_por', 'Mireya')
                ->where('pagos.0.nota', 'Transferencia')
                ->where('pagos.0.comprobante_url', fn ($u) => is_string($u) && str_contains($u, "/fiados/pagos/{$pago->id}/comprobante"))
                ->where('totalPagadoHistorico', 9000)
            );

        // Reemplazar foto del comprobante desde el historial borra la anterior
        $rutaAnterior = $pago->comprobante_ruta;
        $this->post("/fiados/pagos/{$pago->id}/comprobante", [
            'comprobante' => UploadedFile::fake()->image('nuevo_comprobante.jpg', 600, 800),
        ])->assertRedirect();

        $pago->refresh();
        $this->assertNotSame($rutaAnterior, $pago->comprobante_ruta);
        Storage::disk('local')->assertMissing($rutaAnterior);
        Storage::disk('local')->assertExists($pago->comprobante_ruta);

        // Sin sesión no se puede ver el comprobante privado
        $this->post('/fiados/logout');
        $this->get("/fiados/pagos/{$pago->id}/comprobante")->assertRedirect('/fiados/login');

        // Re-login para validar bloqueo de edición en ítems ya pagados
        $this->post('/fiados/login', [
            'email' => 'mireya.datos@gmail.com',
            'password' => '168075672',
        ]);

        // No deja modificar ítems ya pagados
        $itemPan->refresh();
        $this->assertNotNull($itemPan->fiado_pago_id);
        $this->put("/fiados/{$itemPan->id}", ['detalle' => 'Cambio', 'precio' => 100])
            ->assertSessionHas('error');

        $this->assertSame(1, FiadoPago::count());
        $this->assertSame(2, FiadoUsuario::count());
    }

    public function test_configurar_perfil_y_avatar_de_usuario(): void
    {
        $this->post('/fiados/login', [
            'email' => 'claudio.datos@gmail.com',
            'password' => '168075672',
        ])->assertRedirect('/fiados');

        $claudio = FiadoUsuario::where('email', 'claudio.datos@gmail.com')->firstOrFail();

        // Actualizar nombre y subir avatar (se recorta a cuadrado 256x256)
        $this->post('/fiados/perfil', [
            'nombre' => 'Claudio A.',
            'avatar' => UploadedFile::fake()->image('selfie.jpg', 600, 400),
        ])->assertRedirect()->assertSessionHas('mensaje');

        $claudio->refresh();
        $this->assertSame('Claudio A.', $claudio->nombre);
        $this->assertNotNull($claudio->avatar_ruta);
        Storage::disk('local')->assertExists($claudio->avatar_ruta);

        $info = getimagesizefromstring(Storage::disk('local')->get($claudio->avatar_ruta));
        $this->assertSame(256, $info[0]);
        $this->assertSame(256, $info[1]);

        // Avatar visible autenticado, protegido para invitados
        $this->get("/fiados/avatares/{$claudio->id}")->assertOk();

        // Quitar avatar elimina archivo antiguo
        $rutaVieja = $claudio->avatar_ruta;
        $this->post('/fiados/perfil', [
            'nombre' => 'Claudio',
            'eliminar_avatar' => true,
        ])->assertRedirect();

        $claudio->refresh();
        $this->assertNull($claudio->avatar_ruta);
        Storage::disk('local')->assertMissing($rutaVieja);
    }
}
