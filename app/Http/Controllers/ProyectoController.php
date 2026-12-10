<?php

namespace App\Http\Controllers;

use App\Models\Cliente;
use App\Models\Proyecto;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProyectoController extends Controller
{
    public function index(Request $request): Response
    {
        $filtros = [
            'buscar' => trim((string) $request->input('buscar', '')),
            'estado' => (string) $request->input('estado', ''),
            'tipo' => (string) $request->input('tipo', ''),
        ];

        $proyectos = Proyecto::query()
            ->with('cliente:id,nombre')
            ->when($filtros['buscar'] !== '', function ($q) use ($filtros) {
                $t = '%'.$filtros['buscar'].'%';
                $q->where(fn ($w) => $w->where('nombre', 'like', $t)
                    ->orWhere('url', 'like', $t)
                    ->orWhere('tecnologias', 'like', $t)
                    ->orWhereHas('cliente', fn ($c) => $c->where('nombre', 'like', $t)));
            })
            ->when(isset(Proyecto::ESTADOS[$filtros['estado']]), fn ($q) => $q->where('estado', $filtros['estado']))
            ->when(isset(Proyecto::TIPOS[$filtros['tipo']]), fn ($q) => $q->where('tipo', $filtros['tipo']))
            ->orderByRaw("CASE estado WHEN 'en_desarrollo' THEN 0 WHEN 'cotizacion' THEN 1 WHEN 'en_produccion' THEN 2 WHEN 'mantencion' THEN 3 WHEN 'pausado' THEN 4 ELSE 5 END")
            ->orderBy('nombre')
            ->get();

        return Inertia::render('proyectos/index', [
            'proyectos' => $proyectos,
            'filtros' => $filtros,
            'estados' => Proyecto::ESTADOS,
            'tipos' => Proyecto::TIPOS,
            'resumen' => [
                'en_desarrollo' => Proyecto::where('estado', 'en_desarrollo')->count(),
                'en_produccion' => Proyecto::whereIn('estado', ['en_produccion', 'mantencion'])->count(),
                'cotizacion' => Proyecto::where('estado', 'cotizacion')->count(),
                // Lo que entra cada mes por los proyectos con cobro mensual vigentes.
                'mensual' => (int) Proyecto::where('cobro', 'mensual')
                    ->whereIn('estado', ['en_desarrollo', 'en_produccion', 'mantencion'])
                    ->sum('monto'),
            ],
        ]);
    }

    public function create(Request $request): Response
    {
        return Inertia::render('proyectos/form', [
            'proyecto' => null,
            'clienteInicial' => $request->integer('cliente') ?: null,
            ...$this->opciones(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $proyecto = Proyecto::create($this->validar($request));

        return redirect()->route('clientes.show', $proyecto->cliente_id)->with('mensaje', 'Proyecto creado.');
    }

    public function edit(Proyecto $proyecto): Response
    {
        return Inertia::render('proyectos/form', [
            'proyecto' => $proyecto,
            'clienteInicial' => null,
            ...$this->opciones(),
        ]);
    }

    public function update(Request $request, Proyecto $proyecto): RedirectResponse
    {
        $proyecto->update($this->validar($request));

        return redirect()->route('clientes.show', $proyecto->cliente_id)->with('mensaje', 'Proyecto guardado.');
    }

    public function destroy(Proyecto $proyecto): RedirectResponse
    {
        $cliente = $proyecto->cliente_id;
        $proyecto->delete();

        return redirect()->route('clientes.show', $cliente)->with('mensaje', 'Proyecto eliminado.');
    }

    private function opciones(): array
    {
        return [
            'clientes' => Cliente::orderBy('nombre')->get(['id', 'nombre']),
            'estados' => Proyecto::ESTADOS,
            'tipos' => Proyecto::TIPOS,
            'cobros' => Proyecto::COBROS,
        ];
    }

    private function validar(Request $request): array
    {
        return $request->validate([
            'cliente_id' => ['required', 'integer', Rule::exists('clientes', 'id')],
            'nombre' => ['required', 'string', 'max:255'],
            'tipo' => ['required', Rule::in(array_keys(Proyecto::TIPOS))],
            'estado' => ['required', Rule::in(array_keys(Proyecto::ESTADOS))],
            'url' => ['nullable', 'string', 'max:255'],
            'repositorio' => ['nullable', 'string', 'max:255'],
            'servidor' => ['nullable', 'string', 'max:255'],
            'tecnologias' => ['nullable', 'string', 'max:255'],
            'fecha_inicio' => ['nullable', 'date'],
            'fecha_entrega' => ['nullable', 'date', 'after_or_equal:fecha_inicio'],
            'monto' => ['nullable', 'integer', 'min:0', 'max:9999999999'],
            'cobro' => ['required', Rule::in(array_keys(Proyecto::COBROS))],
            'descripcion' => ['nullable', 'string', 'max:5000'],
        ], [
            'cliente_id.required' => 'Elige el cliente.',
            'nombre.required' => 'El nombre del proyecto es obligatorio.',
            'fecha_entrega.after_or_equal' => 'La entrega no puede ser antes del inicio.',
        ]);
    }
}
