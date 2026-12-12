<?php

use App\Http\Controllers\RustController;
use Illuminate\Support\Facades\Route;

Route::post('/rust/uppercase', [RustController::class, 'uppercase']);
