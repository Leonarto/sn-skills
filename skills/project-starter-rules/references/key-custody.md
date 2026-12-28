# Custodia de llaves y firma

Aplica cuando el servidor guarda una llave privada, un certificado o una credencial **de una
persona o empresa** y actúa con ella: firma documentos, se autentica ante una autoridad o un
banco, o usa tokens de terceros. Las claves de API propias siguen en
[operations.md](operations.md#configuración-y-secretos).

Las reglas de firma y certificados (3, 5, 10) no aplican si solo se guardan tokens.

Contenido: [Dónde vive la llave maestra](#dónde-vive-la-llave-maestra) · [Reglas](#reglas) ·
[Verificación](#verificación)

## Dónde vive la llave maestra

Los secretos se guardan cifrados; la decisión es dónde queda la llave que los abre. Se elige
antes de cargar material real, la aprueba el dueño y se escribe junto con lo que **no** evita:

| Opción | Cuándo | Qué evita | Qué no evita |
| --- | --- | --- | --- |
| Variable secreta, solo en el servicio que firma | certificado de la propia empresa | que una copia de la BD o del disco sirva de algo | que quien controle ese proceso, o la cuenta del hosting, copie la llave y el certificado |
| KMS o HSM con llave no exportable | antes del primer certificado de un cliente | además, que se copie la llave maestra; permite cortar el acceso y ver cada uso | que quien controle el proceso la use mientras tenga acceso, o copie el certificado al abrirlo |

El momento de pasar a KMS es una recomendación de esta política, no una exigencia legal; tiene
costo mensual y se informa antes de contratar.

El cifrado se accede por una interfaz (`wrap` / `unwrap`), para pasar de una opción a otra sin
cambiar los flujos. Nunca se inventa un algoritmo.

## Reglas

1. **Quien firma es un proceso aparte.** Sin dominio público, sin acceso a la BD de la
   aplicación y con sus propias variables. La aplicación le pide; nunca recibe la llave.
2. **Pedir y administrar son credenciales distintas.** La de la aplicación solo pide firmas y
   puede **apagar** el servicio. Cargar o revocar certificados y volver a encender exige la del
   dueño, que no está en la aplicación. El servicio no arranca si ambas son iguales.
3. **Recibe datos, no bytes.** El servicio arma el documento desde campos validados y elige la
   llave según empresa, firmante y ambiente. Firmar un hash o un archivo cualquiera deja que
   quien tome la aplicación firme lo que quiera.
4. **Cifrado en dos niveles**, autenticado (por ejemplo AES-256-GCM): una llave de datos por
   secreto, cifrada con la maestra. El tipo, el id, la empresa y el ambiente van como datos
   autenticados, así un registro no se puede cambiar por otro. La maestra nunca se guarda junto
   a lo cifrado ([OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html)).
   Un certificado y su contraseña son dos secretos separados.
5. **Revisar al cargar:** vigencia, titular esperado, uso permitido y que la llave corresponda al
   certificado. Quien es titular lo carga por un canal protegido y con consentimiento registrado.
6. **Parte apagado y se corta de inmediato.** Apagar o revocar se comprueba antes de firmar y
   otra vez antes de entregar el resultado, también para lo que estaba en cola.
7. **Topes en el servicio que firma**, no en quien pide: operaciones por día y, si hay montos,
   máximo por documento. Llegar al tope o recibir rechazos seguidos avisa a una persona.
8. **Registro antes del efecto.** Cada carga, firma, rechazo y cambio de estado se escribe en
   almacenamiento durable antes de responder; si no se puede escribir, no se firma. Las líneas
   van encadenadas con HMAC y una copia sale a otro lugar, porque la cadena no detecta que
   falten las últimas. Sin llaves, contraseñas ni contenido del documento.
9. **Rotación ensayada.** Lo cifrado dice con qué versión de la maestra se hizo. La anterior solo
   abre mientras todo pasa a la nueva, y un corte a la mitad se puede retomar. Rotar no arregla
   un robo: si la llave pudo copiarse, el certificado se revoca con quien lo emitió.
10. **Vencimiento vigilado:** aviso con semanas de anticipación, y un certificado vencido se
    rechaza **antes** de gastar un número o iniciar el trámite.
11. **Volver a un estado anterior deja la firma apagada** hasta comparar lo firmado con la BD y
    con la autoridad: el estado viejo no sabe qué se firmó después.
12. **Pruebas solo con material ficticio.** Mientras la custodia no esté aprobada, el servicio
    rechaza certificados reales por su contenido, no por una etiqueta de quien los envía.

## Verificación

1. Con la credencial de la aplicación, cargar un certificado o encender la firma da `403`;
   apagar funciona.
2. Cambiar de archivo un secreto cifrado, o su empresa, impide abrirlo.
3. Revocar o apagar con una firma en curso: no se entrega el resultado.
4. Alterar, borrar o reordenar una línea intermedia del registro deja la firma apagada al
   arrancar. Borrar las últimas se detecta al comparar con la copia externa.
5. Rotar con un corte a la mitad: al reiniciar todo abre con la nueva y nada con la anterior.
6. Superar cada tope: rechazo con código propio y aviso.
7. Buscar la contraseña y la llave de prueba en logs, respuestas, BD y registro: cero resultados.
