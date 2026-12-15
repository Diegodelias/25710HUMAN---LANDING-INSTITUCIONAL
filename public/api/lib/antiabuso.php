<?php
/* Defensas anti-abuso: IP del cliente, límite por IP y verificación de Turnstile. */

const TURNSTILE_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

/**
 * IP del visitante. Solo se confía en un encabezado de proxy si la configuración
 * lo declara (p. ej. 'HTTP_X_FORWARDED_FOR'); si no, REMOTE_ADDR.
 */
function ip_cliente(array $config): string
{
    $ip = $_SERVER['REMOTE_ADDR'] ?? '';
    $cabecera = (string) ($config['proxy_header'] ?? '');
    if ($cabecera !== '' && !empty($_SERVER[$cabecera])) {
        $primera = trim(explode(',', (string) $_SERVER[$cabecera])[0]);
        if (filter_var($primera, FILTER_VALIDATE_IP)) {
            $ip = $primera;
        }
    }
    return $ip !== '' ? $ip : '0.0.0.0';
}

/**
 * Límite de envíos por IP en una ventana de tiempo, con archivos y bloqueo.
 * Guarda solo un hash de la IP y los instantes de envío; vence solo.
 *
 * @return int 0 si puede enviar; si no, segundos que debe esperar
 */
function limitar_por_ip(array $config, string $ip, ?int $ahora = null): int
{
    $max = (int) ($config['rate']['max'] ?? 5);
    $ventana = (int) ($config['rate']['window'] ?? 3600);
    $ahora = $ahora ?? time();

    $dir = dirname(__DIR__) . '/data/rl';
    if (!is_dir($dir) && !@mkdir($dir, 0750, true) && !is_dir($dir)) {
        // Sin dónde guardar contadores no se puede limitar: se registra y se deja pasar
        // (Turnstile y el resto de las defensas siguen activas).
        registrar_error('limite', 'No se pudo crear data/rl');
        return 0;
    }

    limpiar_vencidos($dir, $ventana, $ahora);

    $clave = substr(hash_hmac('sha256', $ip, (string) ($config['salt'] ?? '')), 0, 32);
    $fh = @fopen($dir . '/' . $clave . '.json', 'c+');
    if (!$fh) {
        registrar_error('limite', 'No se pudo abrir el contador');
        return 0;
    }

    $espera = 0;
    if (flock($fh, LOCK_EX)) {
        $previos = json_decode((string) stream_get_contents($fh), true);
        $instantes = [];
        foreach ((is_array($previos) ? $previos : []) as $t) {
            if (is_int($t) && $t > $ahora - $ventana) {
                $instantes[] = $t;
            }
        }

        if (count($instantes) >= $max) {
            $espera = max(1, min($instantes) + $ventana - $ahora);
        } else {
            $instantes[] = $ahora;
        }

        ftruncate($fh, 0);
        rewind($fh);
        fwrite($fh, json_encode($instantes));
        fflush($fh);
        flock($fh, LOCK_UN);
    }
    fclose($fh);
    return $espera;
}

function limpiar_vencidos(string $dir, int $ventana, int $ahora): void
{
    foreach ((array) glob($dir . '/*.json') as $archivo) {
        $mtime = @filemtime($archivo);
        if ($mtime !== false && $mtime < $ahora - $ventana) {
            @unlink($archivo);
        }
    }
}

/**
 * Verifica el token de Turnstile contra Cloudflare.
 *
 * @return string 'ok' | 'invalido' | 'no_disponible'
 */
function verificar_turnstile(array $config, string $token, string $ip): string
{
    $secreto = (string) ($config['turnstile']['secret'] ?? '');
    if ($secreto === '') {
        registrar_error('turnstile', 'Falta la clave secreta en config.php');
        return 'no_disponible';
    }
    if ($token === '' || strlen($token) > 2048) {
        return 'invalido';
    }

    $url = (string) ($config['turnstile']['verify_url'] ?? TURNSTILE_URL);
    $campos = ['secret' => $secreto, 'response' => $token, 'remoteip' => $ip];
    $respuesta = null;

    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => http_build_query($campos),
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_TIMEOUT => 8,
        ]);
        $respuesta = curl_exec($ch);
        $http = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $falla = curl_error($ch);
        curl_close($ch);
        if ($respuesta === false || $http !== 200) {
            registrar_error('turnstile', 'Sin respuesta de Cloudflare: HTTP ' . $http . ' ' . $falla);
            return 'no_disponible';
        }
    } else {
        $contexto = stream_context_create(['http' => [
            'method' => 'POST',
            'header' => "Content-Type: application/x-www-form-urlencoded\r\n",
            'content' => http_build_query($campos),
            'timeout' => 8,
        ]]);
        $respuesta = @file_get_contents($url, false, $contexto);
        if ($respuesta === false) {
            registrar_error('turnstile', 'Sin respuesta de Cloudflare (stream)');
            return 'no_disponible';
        }
    }

    $json = json_decode((string) $respuesta, true);
    if (!is_array($json) || !array_key_exists('success', $json)) {
        registrar_error('turnstile', 'Respuesta ilegible de Cloudflare');
        return 'no_disponible';
    }
    if ($json['success'] === true) {
        return 'ok';
    }
    $codigos = isset($json['error-codes']) && is_array($json['error-codes']) ? implode(',', array_map('strval', $json['error-codes'])) : '';
    // Un problema de nuestra clave no es culpa del visitante.
    if (strpos($codigos, 'invalid-input-secret') !== false || strpos($codigos, 'missing-input-secret') !== false) {
        registrar_error('turnstile', 'Clave secreta rechazada: ' . $codigos);
        return 'no_disponible';
    }
    return 'invalido';
}
