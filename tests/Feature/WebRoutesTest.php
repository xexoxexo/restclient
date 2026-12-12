<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class WebRoutesTest extends TestCase
{
    public function test_trades_route_is_accessible(): void
    {
        $response = $this->get('/trades');

        $response->assertStatus(200);
    }

    public function test_tokens_route_is_accessible(): void
    {
        $response = $this->get('/tokens');

        $response->assertStatus(200);
    }

    public function test_wallet_route_is_accessible(): void
    {
        $response = $this->get('/wallet');

        $response->assertStatus(200);
    }

    public function test_live_feed_requires_auth_user_session(): void
    {
        $response = $this->get('/trades/feed');

        $response->assertStatus(401)
            ->assertExactJson([
                'message' => 'Masuk dulu untuk memakai Live Feed.',
            ]);
    }

    public function test_live_feed_passes_middleware_when_auth_user_session_exists(): void
    {
        Http::fake([
            '*' => Http::response([
                'data' => [
                    'EVM' => [
                        'DEXTrades' => [],
                    ],
                ],
            ], 200),
        ]);

        $response = $this->withSession(['auth_user' => ['id' => 1]])
            ->get('/trades/feed');

        $response->assertStatus(200);
    }

    public function test_auth_logout_route_responds(): void
    {
        $response = $this->post('/auth/logout');

        $this->assertNotEquals(404, $response->getStatusCode());
    }

    public function test_auth_dynamic_route_responds(): void
    {
        $response = $this->post('/auth/dynamic', []);

        $this->assertNotEquals(404, $response->getStatusCode());
    }
}