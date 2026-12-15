<?php
/*
 * Plantilla de configuración. NO contiene secretos.
 *
 * Pasos:
 *   1. Copiar este archivo como config.php (en el servidor, a mano).
 *   2. Completar la contraseña SMTP y la sal.
 *   3. config.php NO se versiona ni se sube con el build.
 */
return [
    // Servidor de correo saliente (Ferozo)
    'smtp' => [
        'host'    => 'a0141454.ferozo.com',
        'port'    => 465,
        'secure'  => 'ssl',                  // 'ssl' (465), 'tls' (587) o '' (solo pruebas locales)
        'user'    => 'info@posibilia.com.ar',
        'pass'    => 'COMPLETAR_EN_EL_SERVIDOR',
        'timeout' => 10,
    ],

    // Remitente y destino. El remitente debe ser la misma casilla autenticada.
    'mail' => [
        'from'      => 'info@posibilia.com.ar',
        'from_name' => 'Web Posibilia',
        'to'        => 'info@posibilia.com.ar',
    ],

    // Dominios desde los que se acepta el formulario (Origin / Referer).
    'origins' => ['posibilia.com.ar', 'www.posibilia.com.ar'],

    // Tamaño máximo del cuerpo de la solicitud, en bytes.
    'max_body' => 8192,

    // Tiempo mínimo entre que carga el formulario y se envía, y vencimiento (segundos).
    'min_seconds'     => 3,
    'max_age_seconds' => 86400,

    // Límite de envíos por IP: 'max' en 'window' segundos.
    'rate' => ['max' => 5, 'window' => 3600],

    // Solo si el hosting está detrás de un proxy: nombre del encabezado con la IP real
    // (p. ej. 'HTTP_X_FORWARDED_FOR'). Vacío = usar la IP de la conexión.
    // Verificar antes con el README: si todas las visitas figuran con la misma IP,
    // el límite las bloquearía a todas.
    'proxy_header' => '',

    // Cloudflare Turnstile. Con 'enabled' => true y sin clave, el formulario NO envía
    // (falla cerrado, nunca queda sin protección por un olvido).
    'turnstile' => [
        'enabled' => true,
        'secret'  => 'COMPLETAR_CLAVE_SECRETA_DE_TURNSTILE',
    ],

    // Cadena aleatoria larga, propia de este sitio (se usa para hashear datos).
    'salt' => 'COMPLETAR_CON_UNA_CADENA_ALEATORIA_LARGA',
];
