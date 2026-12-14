<?php

namespace Tests\Feature;

use App\Models\Prospecto;
use App\Models\User;
use App\Models\WhatsappCampana;
use App\Models\WhatsappConversacion;
use App\Models\WhatsappPlantilla;
use App\Services\Whatsapp\Campanas;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class WhatsappTest extends TestCase
{
    use RefreshDatabase;

    private const SECRETO = '0123456789abcdef0123456789abcdef';

    protected function setUp(): void
    {
        parent::setUp();

        Cache::flush();
        config([
            'whatsapp.token' => 'token-de-prueba',
            'whatsapp.phone_number_id' => '111222333',
            'whatsapp.waba_id' => '999888777',
            'whatsapp.app_secret' => self::SECRETO,
            'whatsapp.verify_token' => 'verificar-123',
            'whatsapp.url_publica' => 'https://claudioaguilera.cl',
        ]);

        Http::fake([
            'graph.facebook.com/*/111222333/messages' => Http::sequence()->whenEmpty(Http::response(['messages' => [['id' => 'wamid.SALIENTE'.uniqid()]]])),
            // Lo demás (los datos del número al conectar, la subida de un archivo).
            'graph.facebook.com/*' => Http::response(['id' => 'media-123', 'display_phone_number' => '+56 9 5427 7834', 'verified_name' => 'Claudio Aguilera'], 200),
        ]);
    }

    private function prospecto(array $datos = []): Prospecto
    {
        return Prospecto::create($datos + [
            'rubro' => 'Ópticas', 'ciudad' => 'San Fernando', 'nombre' => 'Óptica Uno', 'whatsapp' => '56911112222', 'estado' => 'pendiente',
        ]);
    }

    /** Un aviso de Meta, firmado como lo firma Meta. */
    private function aviso(array $valor)
    {
        $cuerpo = json_encode(['object' => 'whatsapp_business_account', 'entry' => [['changes' => [['value' => $valor + ['metadata' => ['phone_number_id' => '111222333']]]]]]]);

        return $this->call('POST', '/webhooks/whatsapp', [], [], [], [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_X_HUB_SIGNATURE_256' => 'sha256='.hash_hmac('sha256', $cuerpo, self::SECRETO),
        ], $cuerpo);
    }

    private function entrante(string $texto, string $wamid = 'wamid.ENTRA1', string $de = '56911112222'): array
    {
        return [
            'contacts' => [['wa_id' => $de, 'profile' => ['name' => 'Perfil Uno']]],
            'messages' => [['id' => $wamid, 'from' => $de, 'timestamp' => (string) now()->timestamp, 'type' => 'text', 'text' => ['body' => $texto]]],
        ];
    }

    public function test_el_webhook_se_verifica_con_el_token_y_exige_firma()
    {
        $this->get('/webhooks/whatsapp?hub_mode=subscribe&hub_verify_token=verificar-123&hub_challenge=abc')->assertOk()->assertSee('abc');
        $this->get('/webhooks/whatsapp?hub_mode=subscribe&hub_verify_token=otro&hub_challenge=abc')->assertForbidden();

        $this->call('POST', '/webhooks/whatsapp', [], [], [], ['CONTENT_TYPE' => 'application/json', 'HTTP_X_HUB_SIGNATURE_256' => 'sha256=malo'], '{}')->assertStatus(401);
        $this->assertSame(0, DB::table('whatsapp_eventos')->count());
    }

    public function test_un_mensaje_entrante_queda_en_la_conversacion_del_prospecto_y_lo_pasa_a_respondio()
    {
        $p = $this->prospecto(['estado' => 'contactado']);

        $this->aviso($this->entrante('Hola, me interesa'))->assertOk();
        $this->aviso($this->entrante('Hola, me interesa'))->assertOk(); // Meta reintenta: no se duplica.

        $c = WhatsappConversacion::firstOrFail();
        $this->assertSame($p->id, $c->prospecto_id);
        $this->assertSame(1, $c->no_leidos);
        $this->assertTrue($c->ventanaAbierta());
        $this->assertSame(1, $c->mensajes()->count());
        $this->assertSame('respondio', $p->fresh()->estado);
        $this->assertStringContainsString('me interesa', $p->contactos()->latest('id')->value('mensaje'));
    }

    public function test_baja_deja_de_recibir_campanas_y_se_le_confirma()
    {
        $this->aviso($this->entrante('BAJA'))->assertOk();

        $this->assertTrue(DB::table('whatsapp_bajas')->where('telefono', '56911112222')->exists());
        Http::assertSent(fn (Request $r) => str_ends_with($r->url(), '/messages') && str_contains((string) ($r['text']['body'] ?? ''), 'no te enviaré más'));
    }

    public function test_los_estados_no_retroceden()
    {
        $c = WhatsappConversacion::create(['telefono' => '56911112222']);
        $m = $c->mensajes()->create(['wamid' => 'wamid.X', 'direccion' => 'saliente', 'autor' => 'persona', 'texto' => 'hola', 'estado' => 'enviado']);

        $this->aviso(['statuses' => [['id' => 'wamid.X', 'status' => 'read']]]);
        $this->aviso(['statuses' => [['id' => 'wamid.X', 'status' => 'delivered']]]);

        $this->assertSame('leido', $m->fresh()->estado);
    }

    public function test_el_panel_pide_sesion()
    {
        $this->get('/whatsapp')->assertRedirect(route('login'));
        $this->getJson('/whatsapp/novedades')->assertUnauthorized();
    }

    public function test_texto_libre_solo_dentro_de_las_24_horas()
    {
        $this->actingAs(User::factory()->create());
        $c = WhatsappConversacion::create(['telefono' => '56911112222', 'ultimo_entrante_en' => now()->subHours(30), 'ultimo_mensaje_en' => now()->subHours(30)]);

        $this->postJson("/whatsapp/conversaciones/{$c->id}/enviar", ['texto' => 'Hola'])->assertStatus(422);
        Http::assertNothingSent();

        $c->update(['ultimo_entrante_en' => now()->subHour()]);
        $this->postJson("/whatsapp/conversaciones/{$c->id}/enviar", ['texto' => 'Hola'])
            ->assertOk()
            ->assertJsonPath('mensajes.0.texto', 'Hola')
            ->assertJsonPath('mensajes.0.estado', 'enviado');
    }

    public function test_a_un_prospecto_se_le_abre_con_una_plantilla_con_imagen()
    {
        $this->actingAs(User::factory()->create());
        $p = $this->prospecto();
        $plantilla = WhatsappPlantilla::create(['nombre' => 'presentacion', 'idioma' => 'es', 'estado' => 'APPROVED', 'cuerpo' => 'Hola {{1}}, soy Claudio.', 'variables' => 1, 'encabezado' => 'IMAGE']);

        $this->getJson("/whatsapp/prospecto/{$p->id}")->assertJsonPath('ventana_abierta', false)->assertJsonPath('conversacion_id', null);

        $id = $this->postJson('/whatsapp/iniciar', ['prospecto_id' => $p->id])->assertOk()->json('conversacion.id');

        $this->postJson("/whatsapp/conversaciones/{$id}/plantilla", ['plantilla_id' => $plantilla->id, 'variables' => []])->assertStatus(422);

        $this->postJson("/whatsapp/conversaciones/{$id}/plantilla", [
            'plantilla_id' => $plantilla->id,
            'variables' => ['Óptica Uno'],
            'imagen_url' => '/storage/plantillas/a.jpg',
        ])->assertOk()->assertJsonPath('mensajes.0.texto', 'Hola Óptica Uno, soy Claudio.');

        Http::assertSent(fn (Request $r) => ($r['type'] ?? null) === 'template'
            && $r['template']['name'] === 'presentacion'
            && $r['template']['components'][0]['parameters'][0]['image']['link'] === 'https://claudioaguilera.cl/storage/plantillas/a.jpg'
            && $r['template']['components'][1]['parameters'][0]['text'] === 'Óptica Uno');

        // Se anota en el historial del prospecto y pasa a contactado.
        $this->assertSame('contactado', $p->fresh()->estado);
        $this->assertSame(1, $p->contactos()->where('canal', 'whatsapp')->count());
    }

    public function test_la_conexion_se_prueba_contra_meta_y_no_devuelve_el_token()
    {
        config(['whatsapp.token' => null, 'whatsapp.phone_number_id' => null, 'whatsapp.waba_id' => null, 'whatsapp.app_secret' => null]);
        $this->actingAs(User::factory()->create());

        $this->post('/whatsapp/conexion', ['token' => 'EAAG-secreto', 'phone_number_id' => '444555666', 'waba_id' => '777888999', 'app_secret' => self::SECRETO])
            ->assertSessionHas('mensaje', fn ($m) => str_contains($m, '+56 9 5427 7834'));

        $this->assertNotSame('EAAG-secreto', DB::table('whatsapp_ajustes')->where('clave', 'token')->value('valor'));
        $this->assertSame('EAAG-secreto', config('whatsapp.token'));

        $this->get('/whatsapp/conexion')
            ->assertInertia(fn ($page) => $page->where('conexion.conectado', true)->where('conexion.numero', '+56 9 5427 7834'))
            ->assertDontSee('EAAG-secreto')
            ->assertDontSee(self::SECRETO);
    }

    public function test_una_campana_se_envia_a_los_prospectos_del_segmento_sin_las_bajas()
    {
        $usuario = User::factory()->create();
        $this->actingAs($usuario);
        $a = $this->prospecto();
        $b = $this->prospecto(['nombre' => 'Óptica Dos', 'whatsapp' => '56933334444']);
        $this->prospecto(['nombre' => 'Óptica Sin WhatsApp', 'whatsapp' => null]);
        $this->prospecto(['nombre' => 'Otra ciudad', 'ciudad' => 'Santa Cruz', 'whatsapp' => '56955556666']);
        Campanas::darDeBaja('56933334444', 'whatsapp');

        $plantilla = WhatsappPlantilla::create(['nombre' => 'presentacion', 'idioma' => 'es', 'estado' => 'APPROVED', 'cuerpo' => 'Hola {{1}}', 'variables' => 1]);

        $this->postJson('/whatsapp/campanas/previsualizar', ['filtros' => ['rubro' => 'Ópticas', 'ciudad' => 'San Fernando', 'estados' => ['pendiente']]])
            ->assertJsonPath('total', 2)->assertJsonPath('bajas', 1)->assertJsonPath('a_enviar', 1);

        $this->post('/whatsapp/campanas', [
            'nombre' => 'Prueba',
            'plantilla_id' => $plantilla->id,
            'variables' => [['tipo' => 'nombre']],
            'filtros' => ['rubro' => 'Ópticas', 'ciudad' => 'San Fernando', 'estados' => ['pendiente']],
        ])->assertSessionHasNoErrors();

        $campana = WhatsappCampana::firstOrFail();
        $this->post("/whatsapp/campanas/{$campana->id}/aprobar")->assertSessionHas('mensaje');
        $this->artisan('whatsapp:campanas')->assertSuccessful();

        $campana->refresh();
        $this->assertSame('terminada', $campana->estado);
        $this->assertSame(1, $campana->destinatarios);
        $this->assertSame('enviado', $campana->envios()->value('estado'));
        $this->assertSame('contactado', $a->fresh()->estado);
        $this->assertSame('pendiente', $b->fresh()->estado);
        Http::assertSent(fn (Request $r) => ($r['type'] ?? null) === 'template' && $r['to'] === '56911112222' && $r['template']['components'][0]['parameters'][0]['text'] === 'Óptica Uno');
        Http::assertNotSent(fn (Request $r) => ($r['to'] ?? null) === '56933334444' && ($r['type'] ?? null) === 'template');
    }

    public function test_la_cotizacion_se_envia_por_whatsapp_solo_dentro_de_las_24_horas()
    {
        \Illuminate\Support\Facades\Storage::fake('local');
        $p = $this->prospecto(['estado' => 'propuesta']);
        $this->actingAs(User::factory()->create())->post("/prospectos/{$p->id}/documentos", [
            'archivo' => \Illuminate\Http\UploadedFile::fake()->createWithContent('cotizacion.pdf', "%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF"),
            'tipo' => 'cotizacion',
        ]);
        $doc = $p->documentos()->firstOrFail();

        // Nunca ha escrito: Meta no deja mandar archivos.
        $this->post("/prospectos/documentos/{$doc->id}/whatsapp")->assertSessionHasErrors('whatsapp');
        Http::assertNotSent(fn (Request $r) => str_contains($r->url(), '/messages'));

        WhatsappConversacion::where('telefono', '56911112222')->update(['ultimo_entrante_en' => now()->subHour()]);
        $this->post("/prospectos/documentos/{$doc->id}/whatsapp")->assertSessionHasNoErrors();

        Http::assertSent(fn (Request $r) => str_contains($r->url(), '/messages') && $r['type'] === 'document' && $r['document']['filename'] === 'cotizacion.pdf');
        $this->assertStringContainsString('enviada por WhatsApp', $p->contactos()->first()->mensaje);
    }
}
