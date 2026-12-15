<?php
/*
 * Endpoint del formulario de contacto.
 * POST application/json → correo a la casilla institucional.
 *
 * Respuestas: {"ok":true} o {"ok":false,"error":"<codigo>","campos":[...]}
 *   400 validacion · 403 origen · 405 metodo · 413 tamano · 415 tipo · 500/503 envio
 */

require_once __DIR__ . '/lib/respuesta.php';
require_once __DIR__ . '/lib/validacion.php';

// Nunca mostrar errores de PHP al visitante: se registran en el log interno.
ini_set('display_errors', '0');
error_reporting(E_ALL);

// --- Configuración (archivo real subido a mano; ver config.example.php) -----
$rutaConfig = getenv('CONTACTO_CONFIG') ?: (__DIR__ . '/config.php');
if (!is_file($rutaConfig)) {
    registrar_error('config', 'Falta config.php');
    responder_error(500, 'servidor');
}
$config = require $rutaConfig;
if (!is_array($config) || empty($config['smtp']['host']) || empty($config['mail']['to'])) {
    registrar_error('config', 'config.php incompleto');
    responder_error(500, 'servidor');
}

// --- 1. Método -------------------------------------------------------------
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    responder_error(405, 'metodo', [], ['Allow' => 'POST']);
}

// --- 2. Tipo de contenido --------------------------------------------------
$tipo = strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0]));
if ($tipo !== 'application/json') {
    responder_error(415, 'tipo');
}

// --- 3. Tamaño del cuerpo --------------------------------------------------
$maximo = (int) ($config['max_body'] ?? 8192);
if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > $maximo) {
    responder_error(413, 'tamano');
}
$cuerpo = file_get_contents('php://input', false, null, 0, $maximo + 1);
if ($cuerpo === false || strlen($cuerpo) > $maximo) {
    responder_error(413, 'tamano');
}

// --- 4. Origen: el navegador siempre manda Origin en un POST con fetch ------
$origen = $_SERVER['HTTP_ORIGIN'] ?? ($_SERVER['HTTP_REFERER'] ?? '');
$hostOrigen = strtolower((string) parse_url($origen, PHP_URL_HOST));
$permitidos = array_map('strtolower', (array) ($config['origins'] ?? []));
if ($hostOrigen === '' || !in_array($hostOrigen, $permitidos, true)) {
    responder_error(403, 'origen');
}

// --- 5. Contenido ----------------------------------------------------------
$entrada = json_decode($cuerpo, true);
if (!is_array($entrada)) {
    responder_error(400, 'validacion', ['campos' => []]);
}

// --- 6. Campo trampa -------------------------------------------------------
// Las personas no lo ven. Si trae algo es un bot: se responde "ok" sin enviar,
// para no darle pistas.
if (!empty($entrada['website'])) {
    responder(200, ['ok' => true]);
}

// --- 7. Tiempo desde que se cargó el formulario ----------------------------
// Llega en milisegundos transcurridos (no la hora del reloj del visitante).
$minimo = (int) ($config['min_seconds'] ?? 3);
$vence = (int) ($config['max_age_seconds'] ?? 86400);
$t = $entrada['t'] ?? null;
if (!is_int($t) && !is_float($t)) {
    responder_error(400, 'tiempo');
}
$segundos = $t / 1000;
if ($segundos < $minimo) {
    responder_error(400, 'tiempo');
}
if ($segundos > $vence) {
    responder_error(400, 'expirado');
}

// --- 8. Validación (barata y local, antes de gastar una llamada externa) ----
[$datos, $errores] = validar_consulta($entrada);
if ($errores) {
    responder_error(400, 'validacion', ['campos' => $errores]);
}

// --- 9. Límite por IP ------------------------------------------------------
require_once __DIR__ . '/lib/antiabuso.php';
$ip = ip_cliente($config);
$espera = limitar_por_ip($config, $ip);
if ($espera > 0) {
    responder_error(429, 'limite', ['retry_after' => $espera], ['Retry-After' => (string) $espera]);
}

// --- 10. Cloudflare Turnstile ----------------------------------------------
if (($config['turnstile']['enabled'] ?? true) !== false) {
    $token = is_string($entrada['cf_token'] ?? null) ? $entrada['cf_token'] : '';
    $veredicto = verificar_turnstile($config, $token, $ip);
    if ($veredicto === 'invalido') {
        responder_error(403, 'verificacion');
    }
    if ($veredicto === 'no_disponible') {
        responder_error(503, 'verificacion_no_disponible');
    }
}

// --- 11. Envío -------------------------------------------------------------
require_once __DIR__ . '/lib/correo.php';
try {
    enviar_consulta($config, $datos);
} catch (Throwable $e) {
    // Solo el motivo técnico; nada del contenido de la consulta.
    registrar_error('envio', get_class($e) . ': ' . $e->getMessage());
    responder_error(500, 'envio');
}

responder(200, ['ok' => true]);
