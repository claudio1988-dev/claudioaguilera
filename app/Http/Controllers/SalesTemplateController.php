<?php

namespace App\Http\Controllers;

use App\Models\SalesTemplate;
use Inertia\Inertia;
use Inertia\Response;

class SalesTemplateController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('sales-templates/index', [
            'templates' => SalesTemplate::orderBy('industry')->orderBy('channel')->get(),
        ]);
    }
}
