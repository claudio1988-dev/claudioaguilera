<?php

namespace App\Http\Controllers;

use App\Models\Cliente;
use App\Models\Proyecto;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ClienteController extends Controller
{
    public function index(Request $request): Response
    {
        $filtros = [
            'buscar' => trim((string) $request->input('buscar', '')),
            'estado' => (string) $request->input('estado', ''),
        ];

        $clientes = Cliente::query()
            ->withCount('proyectos')
            ->withCount(['proyectos as proyectos_vigentes_count' => fn ($q) => $q->whereIn('estado', ['en_desarrollo', 'en_produccion', 'mantencion'])])
            ->when($filtros['buscar'] !== '', function ($q) use ($filtros) {
                $t = '%'.$filtros['buscar'].'%';
                $q->where(fn ($w) => $w->where('nombre', 'like', $t)
                    ->orWhere('rut', 'like', $t)
                    ->orWhere('contacto_nombre', 'like', $t)
                    ->orWhere('email', 'like', $t)
                    ->orWhere('rubro', 'like', $t));
            })
            ->when(isset(Cliente::ESTADOS[$filtros['estado']]), fn ($q) => $q->where('estado', $filtros['estado']))
            ->orderBy('nombre')
            ->get();

        return Inertia::render('clientes/index', [
            'clientes' => $clientes,
            'filtros' => $filtros,
            'estados' => Cliente::ESTADOS,
            'resumen' => [
                'total' => Cliente::count(),
                'activos' => Cliente::where('estado', 'activo')->count(),
                'prospectos' => Cliente::where('estado', 'prospecto')->count(),
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('clientes/form', [
            'cliente' => null,
            'estados' => Cliente::ESTADOS,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $cliente = Cliente::create($this->validar($request));

        return redirect()->route('clientes.show', $cliente)->with('mensaje', 'Cliente creado.');
    }

    public function show(Cliente $cliente): Response
    {
        $cliente->load(['proyectos' => fn ($q) => $q->orderByDesc('fecha_inicio')->orderByDesc('id')]);

        return Inertia::render('clientes/show', [
            'cliente' => $cliente,
            'estados' => Cliente::ESTADOS,
            'estadosProyecto' => Proyecto::ESTADOS,
            'tipos' => Proyecto::TIPOS,
        ]);
    }

    public function edit(Cliente $cliente): Response
    {
        return Inertia::render('clientes/form', [
            'cliente' => $cliente,
            'estados' => Cliente::ESTADOS,
        ]);
    }

    public function update(Request $request, Cliente $cliente): RedirectResponse
    {
        $cliente->update($this->validar($request));

        return redirect()->route('clientes.show', $cliente)->with('mensaje', 'Cliente guardado.');
    }

    public function destroy(Cliente $cliente): RedirectResponse
    {
        if ($cliente->proyectos()->exists()) {
            return back()->with('error', 'Este cliente tiene proyectos: bórralos o muévelos a otro cliente antes.');
        }

        $cliente->delete();

        return redirect()->route('clientes.index')->with('mensaje', 'Cliente eliminado.');
    }

    private function validar(Request $request): array
    {
        return $request->validate([
            'nombre' => ['required', 'string', 'max:255'],
            'rut' => ['nullable', 'string', 'max:20'],
            'rubro' => ['nullable', 'string', 'max:255'],
            'contacto_nombre' => ['nullable', 'string', 'max:255'],
            'contacto_cargo' => ['nullable', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255'],
            'telefono' => ['nullable', 'string', 'max:40'],
            'sitio_web' => ['nullable', 'string', 'max:255'],
            'ciudad' => ['nullable', 'string', 'max:255'],
            'estado' => ['required', Rule::in(array_keys(Cliente::ESTADOS))],
            'notas' => ['nullable', 'string', 'max:5000'],
        ], [
            'nombre.required' => 'El nombre del cliente es obligatorio.',
            'email.email' => 'El correo no es válido.',
        ]);
    }
}
