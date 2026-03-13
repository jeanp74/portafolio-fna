# Manual de Usuario

## ¿Qué es este sistema?

Es una aplicación web para gestionar consignaciones bancarias internas. Permite iniciar sesión, registrar consignaciones con soportes PDF, revisar alertas y consultar el histórico desde un dashboard central.

## Cómo iniciar sesión

1. Abre la pantalla de acceso.
2. Ingresa tu correo electrónico.
3. Escribe tu contraseña.
4. Haz clic en `Entrar al sistema`.

Si las credenciales son válidas, entrarás al dashboard principal.

## Cómo interpretar el dashboard

En el dashboard encontrarás:

- `Total de consignaciones`: cantidad acumulada de registros.
- `Valor acumulado`: suma total consignada.
- `Alertas activas`: avisos visibles sobre posibles pendientes.
- `Últimas consignaciones`: los registros más recientes.

## Cómo registrar una consignación

1. Ve a `Nueva consignación`.
2. Completa los campos:
   - `Valor consignado`: monto del depósito.
   - `Banco`: entidad bancaria relacionada.
   - `Número de comprobante`: referencia o soporte de operación.
   - `PDF banco saliente`: comprobante del banco que envía.
   - `PDF banco receptor`: comprobante del banco que recibe.
3. Haz clic en `Guardar consignación`.

Notas:

- El número de consignación se genera automáticamente.
- La fecha y hora también se guardan de forma automática.
- Solo se aceptan archivos PDF.
- Cada PDF debe pesar máximo 5 MB.

## Cómo ver el listado de consignaciones

En la sección `Consignaciones` puedes:

- filtrar por banco
- filtrar por rango de fechas
- filtrar por estado
- navegar entre páginas
- abrir el detalle de cada registro

## Cómo ver o descargar los PDFs

1. Abre el detalle de una consignación.
2. En la sección `Soportes PDF` usa:
   - `Ver PDF saliente`
   - `Ver PDF receptor`
   - `Descargar`

## Qué significan las alertas

Las alertas son avisos informativos. No bloquean el uso del sistema.

- `Sin consignaciones en el periodo actual`: no se registró ninguna consignación en el periodo vigente según tu frecuencia.
- `Valor mínimo no alcanzado`: el total consignado del periodo es menor al mínimo configurado.
- `Consignaciones incompletas`: hay registros con información faltante.

## Cómo resolver alertas

- Si falta una consignación en el periodo, registra una nueva.
- Si no alcanzas el mínimo, revisa el total esperado y las consignaciones registradas.
- Si hay consignaciones incompletas, verifica que los datos y PDFs estén completos.

## Cómo configurar tu perfil

En la sección `Perfil` puedes cambiar:

- nombre
- email
- frecuencia de consignación:
  - semanal
  - quincenal
  - mensual
- valor mínimo requerido por periodo
- contraseña

Después de editar, haz clic en `Actualizar perfil`.

## Preguntas frecuentes

### ¿Puedo editar el número de consignación?

No. El sistema lo genera automáticamente para asegurar consistencia.

### ¿Puedo subir imágenes o archivos Word?

No. Solo se aceptan archivos PDF.

### ¿Qué pasa si el PDF pesa más de 5 MB?

El sistema rechazará el archivo y te pedirá uno más liviano.

### ¿Las alertas me impiden seguir usando la plataforma?

No. Son alertas visibles, pero no bloquean el trabajo.

### ¿Qué hago si olvidé mi contraseña?

Debes solicitar al administrador que actualice el usuario inicial o cambiarla desde perfil si todavía tienes acceso.
