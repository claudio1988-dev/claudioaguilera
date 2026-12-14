<?php

namespace Tests\Feature;

use App\Models\Cliente;
use App\Models\Prospecto;
use App\Models\SalesTemplate;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ProspectosTest extends TestCase
{
    use RefreshDatabase;

    /** Como llega desde la planilla: con el número de fila del editor delante y columnas que no se usan. */
    private const PLANILLA = "DIRECTORIO DE ÓPTICAS — SAN FERNANDO\n"
        ."2\t#\tCiudad\tNombre Óptica\tSector / Calle\tDirección\tWhatsApp / Móvil\tLink Directo WhatsApp\tFijo / Call Center\tTipo de Contacto\tSitio Web / Red Social\tRating Maps\tReseñas\tEstado Prospección\n"
        ."3\t1\tSan Fernando\tOpticasPlus San Fernando\tAv. Manuel Rodríguez\tAv. Manuel Rodríguez 714, San Fernando\t+56 9 3218 5480\tAbrir WhatsApp\t\tMóvil (Probable WhatsApp)\thttp://opticasplus.cl/\t5,0\t9\tPendiente\n"
        ."8\t6\tSan Fernando\tGMO (San Fernando)\tAv. Bernardo O'Higgins\tAv. Bernardo O'Higgins 636, San Fernando\t\t\t600 822 0200\tSolo Fijo / Call Center\thttps://gmo.cl/\t4,9\t1.730\tPendiente\n"
        ."15\t13\tSanta Cruz\tOpticas Plus Santa Cruz 2\tAv. Rafael Casanova\tAv. Rafael Casanova 149, Santa Cruz\t+56 9 4687 6456\tAbrir WhatsApp\t\tMóvil (Probable WhatsApp)\thttp://opticasplus.cl/\t4,1\t17\tPendiente\n"
        ."21\t19\tSanta Cruz\tOPTICA SANTA CRUZ\tJosé Toribio Medina\tJosé Toribio Medina 48, Santa Cruz\n"
        ."22\t20\t\t\t\n";

    private function usuario(): User
    {
        return User::factory()->create();
    }

    public function test_las_visitas_van_al_login()
    {
        $this->get('/prospectos')->assertRedirect(route('login'));
        $this->post('/prospectos/importar', ['rubro' => 'Ópticas', 'texto' => self::PLANILLA])->assertRedirect(route('login'));
        $this->assertSame(0, Prospecto::count());
    }

    public function test_importa_la_planilla_reconociendo_las_columnas_por_su_titulo()
    {
        $this->actingAs($this->usuario())
            ->post('/prospectos/importar', ['rubro' => 'Ópticas', 'texto' => self::PLANILLA])
            ->assertSessionHas('mensaje', fn ($m) => str_contains($m, '4 nuevos') && str_contains($m, '1 filas'));

        $plus = Prospecto::where('nombre', 'OpticasPlus San Fernando')->firstOrFail();
        $this->assertSame(['Ópticas', 'San Fernando', 'Av. Manuel Rodríguez 714, San Fernando', '56932185480', null, 'http://opticasplus.cl/', 5.0, 9, 'pendiente'],
            [$plus->rubro, $plus->ciudad, $plus->direccion, $plus->whatsapp, $plus->telefono, $plus->sitio_web, $plus->rating, $plus->resenas, $plus->estado]);

        $gmo = Prospecto::where('nombre', 'GMO (San Fernando)')->firstOrFail();
        $this->assertNull($gmo->whatsapp);
        $this->assertSame('600 822 0200', $gmo->telefono);
        $this->assertSame(4.9, $gmo->rating);
        $this->assertSame(1730, $gmo->resenas);

        // La fila cortada entra con lo que trae.
        $this->assertSame('José Toribio Medina 48, Santa Cruz', Prospecto::where('nombre', 'OPTICA SANTA CRUZ')->value('direccion'));
    }

    public function test_importar_de_nuevo_no_duplica_ni_pisa_lo_corregido()
    {
        $this->actingAs($this->usuario());
        $this->post('/prospectos/importar', ['rubro' => 'Ópticas', 'texto' => self::PLANILLA]);

        $plus = Prospecto::where('nombre', 'OpticasPlus San Fernando')->firstOrFail();
        $plus->update(['direccion' => 'Corregida a mano', 'estado' => 'reunion']);

        $this->post('/prospectos/importar', ['rubro' => 'Ópticas', 'texto' => self::PLANILLA])
            ->assertSessionHas('mensaje', fn ($m) => str_contains($m, '4 ya estaban'));

        $this->assertSame(4, Prospecto::count());
        $this->assertSame(['Corregida a mano', 'reunion'], [$plus->fresh()->direccion, $plus->fresh()->estado]);
    }

    public function test_sin_titulos_avisa_en_vez_de_cargar_basura()
    {
        $this->actingAs($this->usuario())
            ->post('/prospectos/importar', ['rubro' => 'Ópticas', 'texto' => "1\tSan Fernando\tÓptica X"])
            ->assertSessionHasErrors('texto');

        $this->assertSame(0, Prospecto::count());
    }

    public function test_la_lista_va_por_rubro_y_ciudad()
    {
        Prospecto::create(['rubro' => 'Ópticas', 'ciudad' => 'Santa Cruz', 'nombre' => 'B']);
        Prospecto::create(['rubro' => 'Cabañas', 'ciudad' => 'Pichilemu', 'nombre' => 'C']);
        Prospecto::create(['rubro' => 'Ópticas', 'ciudad' => 'San Fernando', 'nombre' => 'A']);

        $this->actingAs($this->usuario())
            ->get('/prospectos')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('prospectos/index')
                ->where('prospectos.0.nombre', 'C')
                ->where('prospectos.1.ciudad', 'San Fernando')
                ->where('prospectos.2.ciudad', 'Santa Cruz')
                ->where('rubros', ['Cabañas', 'Ópticas'])
            );
    }

    public function test_contactar_anota_el_contacto_y_agenda_el_seguimiento()
    {
        $p = Prospecto::create(['rubro' => 'Ópticas', 'ciudad' => 'San Fernando', 'nombre' => 'Óptica X', 'whatsapp' => '56932185480']);
        $plantilla = SalesTemplate::create(['industry' => 'Ópticas', 'channel' => 'WhatsApp', 'content' => 'Hola']);

        $this->actingAs($this->usuario())
            ->post("/prospectos/{$p->id}/contactos", ['canal' => 'whatsapp', 'sales_template_id' => $plantilla->id, 'mensaje' => 'Hola', 'seguimiento_en_dias' => 3])
            ->assertSessionHas('mensaje');

        $p->refresh();
        $this->assertSame('contactado', $p->estado);
        $this->assertNotNull($p->ultimo_contacto);
        $this->assertSame(now()->addDays(3)->toDateString(), $p->proximo_seguimiento->toDateString());
        $this->assertSame($plantilla->id, $p->contactos()->first()->sales_template_id);

        // Una nota no cuenta como contacto ni retrocede el estado.
        $p->update(['estado' => 'reunion']);
        $this->post("/prospectos/{$p->id}/contactos", ['canal' => 'nota', 'mensaje' => 'Decide la dueña']);
        $this->assertSame('reunion', $p->fresh()->estado);
        $this->assertSame(2, $p->contactos()->count());
    }

    public function test_cambia_el_estado_y_valida_el_whatsapp()
    {
        $p = Prospecto::create(['rubro' => 'Ópticas', 'ciudad' => 'San Fernando', 'nombre' => 'Óptica X']);
        $this->actingAs($this->usuario());

        $this->patch("/prospectos/{$p->id}", ['estado' => 'respondio'])->assertSessionHasNoErrors();
        $this->assertSame('respondio', $p->fresh()->estado);

        $this->patch("/prospectos/{$p->id}", ['whatsapp' => '9 5853 0201'])->assertSessionHasNoErrors();
        $this->assertSame('56958530201', $p->fresh()->whatsapp);

        $this->patch("/prospectos/{$p->id}", ['whatsapp' => '72 271 2061'])->assertSessionHasErrors('whatsapp');
        $this->patch("/prospectos/{$p->id}", ['estado' => 'inventado'])->assertSessionHasErrors('estado');
    }

    public function test_ganado_pasa_a_clientes_una_sola_vez()
    {
        $p = Prospecto::create(['rubro' => 'Ópticas', 'ciudad' => 'Santa Cruz', 'nombre' => 'Óptica Casanova', 'whatsapp' => '56953022452', 'direccion' => 'Av. Rafael Casanova 120']);
        $this->actingAs($this->usuario());

        $this->post("/prospectos/{$p->id}/cliente")->assertRedirect();
        $this->post("/prospectos/{$p->id}/cliente")->assertRedirect();

        $this->assertSame(1, Cliente::count());
        $cliente = Cliente::first();
        $this->assertSame(['Óptica Casanova', 'Ópticas', 'Santa Cruz', '+56953022452', 'activo'], [$cliente->nombre, $cliente->rubro, $cliente->ciudad, $cliente->telefono, $cliente->estado]);
        $this->assertSame(['ganado', $cliente->id], [$p->fresh()->estado, $p->fresh()->cliente_id]);
    }

    public function test_adjunta_una_cotizacion_la_anota_y_pasa_a_propuesta()
    {
        \Illuminate\Support\Facades\Storage::fake('local');
        $p = Prospecto::create(['rubro' => 'Ópticas', 'ciudad' => 'Rancagua', 'nombre' => 'Óptica Uno', 'estado' => 'respondio']);

        $this->actingAs($this->usuario())
            ->post("/prospectos/{$p->id}/documentos", [
                'archivo' => \Illuminate\Http\UploadedFile::fake()->create('cotizacion.pdf', 120, 'application/pdf'),
                'tipo' => 'cotizacion',
                'monto' => '2500000',
            ])
            ->assertSessionHasNoErrors()
            ->assertSessionHas('mensaje', fn ($m) => str_contains($m, 'Propuesta enviada'));

        $doc = $p->documentos()->firstOrFail();
        $this->assertSame([2500000, 'cotizacion.pdf'], [$doc->monto, $doc->nombre]);
        \Illuminate\Support\Facades\Storage::disk('local')->assertExists($doc->ruta);
        $this->assertSame('propuesta', $p->fresh()->estado);
        $this->assertStringContainsString('$2.500.000 + IVA', $p->contactos()->first()->mensaje);

        $this->get("/prospectos/documentos/{$doc->id}")->assertOk();

        $this->delete("/prospectos/documentos/{$doc->id}");
        \Illuminate\Support\Facades\Storage::disk('local')->assertMissing($doc->ruta);
        $this->assertSame(0, $p->documentos()->count());
    }

    public function test_un_documento_no_retrocede_el_estado_ni_se_ve_sin_sesion()
    {
        \Illuminate\Support\Facades\Storage::fake('local');
        $p = Prospecto::create(['rubro' => 'Ópticas', 'ciudad' => 'Rancagua', 'nombre' => 'Óptica Dos', 'estado' => 'ganado']);

        $this->actingAs($this->usuario())
            ->post("/prospectos/{$p->id}/documentos", ['archivo' => \Illuminate\Http\UploadedFile::fake()->create('contrato.exe', 10), 'tipo' => 'contrato'])
            ->assertSessionHasErrors('archivo');

        $this->post("/prospectos/{$p->id}/documentos", ['archivo' => \Illuminate\Http\UploadedFile::fake()->create('cotizacion.pdf', 10, 'application/pdf'), 'tipo' => 'cotizacion']);
        $this->assertSame('ganado', $p->fresh()->estado);
        $doc = $p->documentos()->firstOrFail();

        auth()->logout();
        $this->get("/prospectos/documentos/{$doc->id}")->assertRedirect(route('login'));
    }

    public function test_la_cotizacion_agenda_el_seguimiento()
    {
        \Illuminate\Support\Facades\Storage::fake('local');
        $p = Prospecto::create(['rubro' => 'Ópticas', 'ciudad' => 'Rancagua', 'nombre' => 'Óptica Tres', 'estado' => 'reunion']);

        $this->actingAs($this->usuario())->post("/prospectos/{$p->id}/documentos", [
            'archivo' => \Illuminate\Http\UploadedFile::fake()->create('cotizacion.pdf', 10, 'application/pdf'),
            'tipo' => 'cotizacion',
            'seguimiento_en_dias' => 3,
        ])->assertSessionHas('mensaje', fn ($m) => str_contains($m, 'Seguimiento el'));

        $this->assertSame(now()->addDays(3)->toDateString(), $p->fresh()->proximo_seguimiento->toDateString());
    }

    public function test_el_descarte_guarda_el_motivo_y_se_borra_al_reactivar()
    {
        $p = Prospecto::create(['rubro' => 'Ópticas', 'ciudad' => 'Rancagua', 'nombre' => 'Óptica Cuatro', 'estado' => 'propuesta']);
        $this->actingAs($this->usuario());

        $this->patch("/prospectos/{$p->id}", ['estado' => 'descartado', 'motivo_descarte' => 'precio'])->assertSessionHasNoErrors();
        $this->assertSame(['descartado', 'precio'], [$p->fresh()->estado, $p->fresh()->motivo_descarte]);

        $this->patch("/prospectos/{$p->id}", ['estado' => 'descartado', 'motivo_descarte' => 'inventado'])->assertSessionHasErrors('motivo_descarte');

        $this->patch("/prospectos/{$p->id}", ['estado' => 'respondio']);
        $this->assertNull($p->fresh()->motivo_descarte);
    }

    public function test_genera_la_cotizacion_en_pdf_con_numero_y_al_ganar_crea_el_proyecto()
    {
        \Illuminate\Support\Facades\Storage::fake('local');
        $p = Prospecto::create(['rubro' => 'Ópticas', 'ciudad' => 'Rancagua', 'nombre' => 'Óptica Cinco', 'estado' => 'respondio']);
        $this->actingAs($this->usuario());

        $datos = [
            'items' => [
                ['descripcion' => "Sistema ERP para ópticas\nVentas, recetas e inventario", 'cantidad' => 1, 'precio' => 2500000],
                ['descripcion' => 'Capacitación', 'cantidad' => 2, 'precio' => 100000],
            ],
            'tipo_proyecto' => 'erp',
            'validez_dias' => '15',
            'condiciones' => '50% al inicio.',
            'seguimiento_en_dias' => '3',
        ];
        $this->post("/prospectos/{$p->id}/cotizaciones", $datos)->assertSessionHasNoErrors();
        $this->post("/prospectos/{$p->id}/cotizaciones", $datos)->assertSessionHasNoErrors();

        $docs = $p->documentos()->get();
        $this->assertSame([2, 1], $docs->pluck('numero')->all());
        $this->assertSame(2700000, $docs[0]->monto);
        $this->assertStringStartsWith('Cotización 0002', $docs[0]->nombre);
        $this->assertStringStartsWith('%PDF', \Illuminate\Support\Facades\Storage::disk('local')->get($docs[0]->ruta));
        $this->assertSame('propuesta', $p->fresh()->estado);

        $this->post("/prospectos/{$p->id}/cotizaciones", ['items' => [], 'validez_dias' => 15])->assertSessionHasErrors('items');

        $this->post("/prospectos/{$p->id}/cliente");
        $proyecto = \App\Models\Proyecto::firstOrFail();
        $this->assertSame(['Sistema ERP para ópticas', 'erp', 2700000, 'en_desarrollo'], [$proyecto->nombre, $proyecto->tipo, $proyecto->monto, $proyecto->estado]);
        $this->assertStringContainsString('Cotización N° 0002', $proyecto->descripcion);
    }
}
