<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use RuntimeException;

class RustClient
{
    public function uppercase(string $text): string
    {
        $response = Http::baseUrl(config('services.rust.url'))
            ->acceptJson()
            ->timeout(5)
            ->post('/uppercase', ['text' => $text])
            ->throw();

        $result = $response->json('result');

        if (! is_string($result)) {
            throw new RuntimeException('Respons dari layanan Rust tidak valid.');
        }

        return $result;
    }
}
