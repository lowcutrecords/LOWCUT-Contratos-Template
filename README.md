# Contratos de LOWCUT// Records

## Plantillas del portal

Los acuerdos nuevos se crean en la sección Contratos del portal. Cada referencia identifica el texto en dos idiomas, las condiciones privadas y la versión. El enlace de firma usa el parámetro `contract`. El enlace por sí solo no concede acceso.

- `release_contract` solicita los datos del lanzamiento, con un mínimo de catorce días de anticipación y detalle por pista para EP y álbumes.
- `exclusive_artist` solicita los datos del artista y de la persona que firma. El plazo y la remuneración se leen del acuerdo individual.
- `band_agreement` solicita integrantes y representación. Si hay varias personas, el firmante debe aportar su autorización conjunta.
- `partner_agreement` utiliza la cuenta privada de partner. La firma puede corresponder a una persona física, una persona jurídica mediante representante o una persona representada. El anexo de campaña, si corresponde, se acepta junto con las condiciones del acuerdo.

Cada cuenta nueva requiere invitación y correo verificado. Las cuentas de partner usan el UID en el campo interno `artistId` por compatibilidad y no crean documentos de artista. Una cuenta de artista existente conserva su rol. Se debe invitar a una cuenta compatible con el tipo de contrato.

El formulario no solicita números ni fotos de documentos de identidad. La representación se acredita mediante un PDF privado de hasta 150 KiB. Antes de contratar con un menor se debe coordinar la intervención de su representante legal. La casilla de declaración no sustituye la verificación. Quien administra el sello revisa los respaldos y la identidad antes de firmar con el nombre adulto especificado en las condiciones.

La aceptación conserva el texto exacto en el idioma de la firma y los datos del anexo. Una vez firmado, se puede volver a abrir el documento para descargar una copia de texto. Los avisos nuevos de Formspree contienen referencia, enlace, tipo, revisión, fecha y estado, sin remitir nombres, anexos ni archivos. Una falla del aviso no invalida el registro.

## Compatibilidad

Las versiones anteriores conservan su tipo, su texto aceptado y sus enlaces. Se mantienen los PDF históricos y el modo de solo lectura. La nueva versión del mismo acuerdo tiene otro identificador. Los documentos privados no deben subirse a GitHub.

Las reglas de Firestore se mantienen en `LOWCUT-Records-Portal`. Las pruebas de este repositorio se ejecutan con `node --test *.test.mjs`. Las pruebas locales usan cuentas ficticias.

