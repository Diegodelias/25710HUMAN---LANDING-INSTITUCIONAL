<?php
/* Validación y saneamiento de la consulta. Repite las reglas del formulario. */

const SERVICIOS_PERMITIDOS = [
    'Diagnóstico inicial',
    'Fórmula SuperW',
    'Mejora de procesos',
    'Ámbito educativo',
    'Ámbito empresas',
];

/** Quita caracteres de control; los saltos de línea se reemplazan por espacio. */
function limpiar_linea(string $valor): string
{
    $valor = preg_replace('/[\x00-\x1F\x7F\x{2028}\x{2029}]+/u', ' ', $valor);
    $valor = preg_replace('/\s{2,}/u', ' ', (string) $valor);
    return trim((string) $valor);
}

/** Para texto largo: conserva saltos de línea, quita el resto de controles. */
function limpiar_texto(string $valor): string
{
    $valor = str_replace(["\r\n", "\r"], "\n", $valor);
    $valor = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $valor);
    $valor = preg_replace("/\n{3,}/", "\n\n", (string) $valor);
    return trim((string) $valor);
}

function largo(string $valor): int
{
    return mb_strlen($valor, 'UTF-8');
}

/**
 * @param mixed $entrada JSON decodificado
 * @return array{0: array<string,string>, 1: string[]} [datos limpios, campos con error]
 */
function validar_consulta($entrada): array
{
    $datos = ['nombre' => '', 'empresa' => '', 'whatsapp' => '', 'consulta' => '', 'servicio' => ''];
    $errores = [];

    if (!is_array($entrada)) {
        return [$datos, ['nombre', 'empresa', 'whatsapp', 'consulta']];
    }

    // Todo valor debe ser texto; arreglos u objetos se rechazan.
    $crudo = [];
    foreach (array_keys($datos) as $clave) {
        $v = $entrada[$clave] ?? '';
        if (!is_string($v)) {
            $errores[] = $clave;
            $v = '';
        }
        $crudo[$clave] = $v;
    }

    $datos['nombre']   = limpiar_linea($crudo['nombre']);
    $datos['empresa']  = limpiar_linea($crudo['empresa']);
    $datos['whatsapp'] = limpiar_linea($crudo['whatsapp']);
    $datos['consulta'] = limpiar_texto($crudo['consulta']);
    $datos['servicio'] = limpiar_linea($crudo['servicio']);

    if (largo($datos['nombre']) < 2 || largo($datos['nombre']) > 100) {
        $errores[] = 'nombre';
    }
    if (largo($datos['empresa']) < 2 || largo($datos['empresa']) > 120) {
        $errores[] = 'empresa';
    }

    $digitos = preg_replace('/\D/', '', $datos['whatsapp']);
    $formatoOk = $datos['whatsapp'] !== ''
        && largo($datos['whatsapp']) <= 30
        && preg_match('/^[0-9+\s().\-]+$/', $datos['whatsapp']) === 1;
    if (!$formatoOk || strlen($digitos) < 8 || strlen($digitos) > 15) {
        $errores[] = 'whatsapp';
    }

    if (largo($datos['consulta']) < 8 || largo($datos['consulta']) > 2000) {
        $errores[] = 'consulta';
    }

    if ($datos['servicio'] !== '' && !in_array($datos['servicio'], SERVICIOS_PERMITIDOS, true)) {
        $errores[] = 'servicio';
    }

    return [$datos, array_values(array_unique($errores))];
}
