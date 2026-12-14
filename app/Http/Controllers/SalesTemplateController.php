<?php

namespace App\Http\Controllers;

use App\Models\SalesTemplate;
use App\Models\SalesTemplateImagen;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class SalesTemplateController extends Controller
{
    /** Más no caben en un mensaje de WhatsApp sin que se vea como spam. */
    public const MAX_IMAGENES = 6;

    public function index(): Response
    {
        return Inertia::render('sales-templates/index', [
            'templates' => SalesTemplate::with('imagenes')->orderBy('industry')->orderBy('channel')->get(),
            'maxImagenes' => self::MAX_IMAGENES,
        ]);
    }

    public function update(Request $request, SalesTemplate $template): RedirectResponse
    {
        $datos = $request->validate([
            'content' => ['required', 'string', 'max:5000'],
        ], [
            'content.required' => 'El mensaje no puede quedar vacío.',
            'content.max' => 'El mensaje es demasiado largo.',
        ]);

        $template->update(['content' => trim(str_replace("\r\n", "\n", $datos['content']))]);

        return back();
    }

    public function subirImagen(Request $request, SalesTemplate $template): RedirectResponse
    {
        $request->validate([
            'imagen' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ], [
            'imagen.image' => 'El archivo tiene que ser una imagen.',
            'imagen.mimes' => 'Sólo JPG, PNG o WEBP.',
            'imagen.max' => 'La imagen pesa más de 5 MB.',
        ]);

        if ($template->imagenes()->count() >= self::MAX_IMAGENES) {
            return back()->withErrors(['imagen' => 'Una plantilla lleva como máximo '.self::MAX_IMAGENES.' imágenes.']);
        }

        $template->imagenes()->create([
            'ruta' => $request->file('imagen')->store('plantillas', 'public'),
            'orden' => (int) $template->imagenes()->max('orden') + 1,
        ]);

        return back();
    }

    public function borrarImagen(SalesTemplateImagen $imagen): RedirectResponse
    {
        Storage::disk('public')->delete($imagen->getRawOriginal('ruta'));
        $imagen->delete();

        return back();
    }
}
