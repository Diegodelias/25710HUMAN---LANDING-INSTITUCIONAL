<?php
/* Respuestas JSON uniformes y registro interno sin datos personales. */

function responder(int $codigo, array $cuerpo, array $cabeceras = []): void
{
    http_response_code($codigo);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    foreach ($cabeceras as $nombre => $valor) {
        header($nombre . ': ' . $valor);
    }
    echo json_encode($cuerpo, JSON_UNESCAPED_UNICODE);
    exit;
}

function responder_error(int $codigo, string $error, array $extra = [], array $cabeceras = []): void
{
    responder($codigo, array_merge(['ok' => false, 'error' => $error], $extra), $cabeceras);
}

/**
 * Registra solo el motivo técnico: nunca nombre, WhatsApp ni texto de la consulta.
 */
function registrar_error(string $codigo, string $motivo): void
{
    $dir = dirname(__DIR__) . '/data';
    if (!is_dir($dir) && !@mkdir($dir, 0750, true)) {
        return;
    }
    $archivo = $dir . '/errores.log';

    // Rotación simple: al pasar de 200 KB se conserva solo el anterior.
    if (is_file($archivo) && filesize($archivo) > 200 * 1024) {
        @rename($archivo, $archivo . '.1');
    }

    $motivo = preg_replace('/[\r\n\t]+/', ' ', $motivo);
    $motivo = mb_substr((string) $motivo, 0, 300, 'UTF-8');
    @file_put_contents(
        $archivo,
        gmdate('c') . ' ' . $codigo . ' ' . $motivo . "\n",
        FILE_APPEND | LOCK_EX
    );
}
