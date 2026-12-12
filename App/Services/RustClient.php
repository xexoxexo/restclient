<?php

namespace App\Services;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use RuntimeException;

class RustClient
{
    private string $baseUrl;
    private string $secret;
    private int $timeout;

    public function __construct()
    {
        $this->baseUrl = rtrim((string) config('services.rust.url'), '/');
        $this->secret = (string) config('services.rust.secret');
        $this->timeout = (int) config('services.rust.timeout', 5);

        if ($this->baseUrl === '' || $this->secret === '') {
            throw new RuntimeException('Konfigurasi services.rust.url dan services.rust.secret wajib diisi.');
        }
    }

    public function health(): bool
    {
        try {
            return Http::baseUrl($this->baseUrl)
                ->acceptJson()
                ->connectTimeout(1)
                ->timeout(2)
                ->get('/health')
                ->successful();
        } catch (ConnectionException) {
            return false;
        }
    }

    public function uppercase(string $text, ?string $requestId = null): string
    {
        $response = $this->client($requestId)
            ->retry(
                times: 2,
                sleepMilliseconds: 100,
                when: fn ($e) => $e instanceof ConnectionException
                    || ($e instanceof RequestException && $e->response->serverError())
            )
            ->post('/uppercase', ['text' => $text])
            ->throw();

        $result = $response->json('result');

        if (! is_string($result)) {
            throw new RuntimeException('Respons dari layanan Rust tidak valid.');
        }

        return $result;
    }

    private function client(?string $requestId = null): PendingRequest
    {
        return Http::baseUrl($this->baseUrl)
            ->acceptJson()
            ->connectTimeout(2)
            ->timeout($this->timeout)
            ->withHeaders([
                'X-Internal-Secret' => $this->secret,
                'X-Request-ID' => $requestId ?: (string) Str::uuid(),
            ]);
    }
}
