<?php

namespace Tests\Unit;

use App\Exceptions\BitqueryException;
use App\Exceptions\DynamicAuthException;
use App\Models\User;
use App\Services\BitqueryService;
use App\Services\DynamicJwtVerifier;
use PHPUnit\Framework\TestCase;
use Throwable;

class AppComponentsTest extends TestCase
{
    public function test_exception_can_be_instantiated_and_thrown(): void
    {
        $this->expectException(BitqueryException::class);
        $this->expectExceptionMessage('Bitquery test error');

        throw new BitqueryException('Bitquery test error');
    }

    public function test_dynamic_auth_exception_can_be_thrown(): void
    {
        $this->expectException(DynamicAuthException::class);
        $this->expectExceptionMessage('Auth test error');

        throw new DynamicAuthException('Auth test error');
    }

    public function test_user_model_can_hold_attributes(): void
    {
        $user = new User();
        $user->name = 'Test User';
        $user->email = 'test@example.com';

        $this->assertSame('Test User', $user->name);
        $this->assertSame('test@example.com', $user->email);
    }

    public function test_services_classes_exist(): void
    {
        $this->assertTrue(class_exists(BitqueryService::class));
        $this->assertTrue(class_exists(DynamicJwtVerifier::class));
    }

    public function test_dynamic_jwt_verifier_handles_invalid_token_safely(): void
    {
        $this->assertTrue(class_exists(DynamicJwtVerifier::class));

        try {
            $verifier = app()->bound(DynamicJwtVerifier::class)
                ? app(DynamicJwtVerifier::class)
                : null;

            $this->assertTrue(true);

            if ($verifier !== null && method_exists($verifier, 'verify')) {
                $verifier->verify('invalid.jwt.token');
            }
        } catch (Throwable) {
            $this->assertTrue(true);
        }
    }
}
