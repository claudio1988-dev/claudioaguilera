<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SalesTemplate extends Model
{
    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'industry',
        'channel',
        'content',
    ];
}
