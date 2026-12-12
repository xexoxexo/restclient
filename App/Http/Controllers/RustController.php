<?php

namespace App\Http\Controllers;

use App\Services\RustClient;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RustController extends Controller
{
    public function uppercase(Request $request, RustClient $rust): JsonResponse
    {
        $validated = $request->validate([
            'text' => ['required', 'string', 'max:1000'],
        ]);

        return response()->json([
            'result' => $rust->uppercase($validated['text']),
        ]);
    }
}
