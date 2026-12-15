<?php
/* Envío por SMTP autenticado con PHPMailer. */

use PHPMailer\PHPMailer\Exception as MailException;
use PHPMailer\PHPMailer\PHPMailer;

require_once dirname(__DIR__) . '/vendor/phpmailer/Exception.php';
require_once dirname(__DIR__) . '/vendor/phpmailer/PHPMailer.php';
require_once dirname(__DIR__) . '/vendor/phpmailer/SMTP.php';

/**
 * @param array<string,mixed>  $config
 * @param array<string,string> $datos  ya validados y limpios
 * @throws MailException si el servidor de correo rechaza o no responde
 */
function enviar_consulta(array $config, array $datos): void
{
    $smtp = $config['smtp'];
    $mail = $config['mail'];

    $m = new PHPMailer(true);
    $m->CharSet = 'UTF-8';
    $m->Encoding = 'base64';
    $m->isSMTP();
    $m->Host = $smtp['host'];
    $m->Port = (int) $smtp['port'];
    $m->Timeout = (int) ($smtp['timeout'] ?? 10);
    $m->SMTPAuth = ($smtp['user'] ?? '') !== '';
    if ($m->SMTPAuth) {
        $m->Username = $smtp['user'];
        $m->Password = $smtp['pass'];
    }
    if (($smtp['secure'] ?? '') === 'ssl') {
        $m->SMTPSecure = PHPMailer::ENCRYPTION_SMTPS;
    } elseif (($smtp['secure'] ?? '') === 'tls') {
        $m->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    } else {
        $m->SMTPSecure = '';
        $m->SMTPAutoTLS = false;
    }

    // Remitente y destino salen solo de la configuración, nunca del visitante.
    $m->setFrom($mail['from'], $mail['from_name']);
    $m->addAddress($mail['to']);

    $m->isHTML(false);
    $m->Subject = $datos['servicio'] !== ''
        ? 'Consulta desde la web — ' . $datos['servicio']
        : 'Consulta desde la web — Posibilia';

    $lineas = [
        'Nombre: ' . $datos['nombre'],
        'Empresa: ' . $datos['empresa'],
        'WhatsApp: ' . $datos['whatsapp'],
    ];
    if ($datos['servicio'] !== '') {
        $lineas[] = 'Servicio de interés: ' . $datos['servicio'];
    }
    $lineas[] = '';
    $lineas[] = 'Consulta:';
    $lineas[] = $datos['consulta'];
    $lineas[] = '';
    $lineas[] = '— Enviado desde el formulario de la web (' . gmdate('Y-m-d H:i') . ' UTC)';
    $m->Body = implode("\n", $lineas);

    $m->send();
}
