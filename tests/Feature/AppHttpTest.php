<?php

namespace Tests\Feature;

use App\Http\Controllers\BitqueryController;
use App\Http\Controllers\Controller;
use App\Http\Controllers\DynamicAuthController;
use App\Http\Middleware\RequireLogin;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Tests\TestCase;

class AppHttpTest extends TestCase
{
    public function test_controllers_exist(): void
    {
        $this->assertTrue(class_exists(Controller::class));
        $this->assertTrue(class_exists(BitqueryController::class));
        $this->assertTrue(class_exists(DynamicAuthController::class));
    }

    public function test_require_login_middleware_blocks_guest_with_401(): void
    {
        $middleware = new RequireLogin();
        $request = Request::create('/trades/feed', 'GET');
        $request->setLaravelSession(app('session.store'));

        $response = $middleware->handle($request, fn () => response('OK', 200));

        $this->assertSame(401, $response->getStatusCode());
        $this->assertJsonStringEqualsJsonString(
            json_encode(['message' => 'Masuk dulu untuk memakai Live Feed.']),
            (string) $response->getContent()
        );
    }

    public function test_require_login_middleware_allows_authenticated_session(): void
    {
        $middleware = new RequireLogin();
        $request = Request::create('/trades/feed', 'GET');
        $session = app('session.store');
        $session->put('auth_user', ['id' => 1]);
        $request->setLaravelSession($session);

        /** @var Response $response */
        $response = $middleware->handle($request, fn () => response('OK', 200));

        $this->assertSame(200, $response->getStatusCode());
        $this->assertSame('OK', $response->getContent());
    }
}
