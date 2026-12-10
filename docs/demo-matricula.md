# Demostración: validación de cruces al matricular

## Objetivo

Evitar que el formulario envíe una matrícula cuando el estudiante ya tiene un cruce de horario. El botón permanece desactivado mientras se consulta la validación.

## Pasos para mostrarlo

1. Iniciar sesión como administrador y abrir la pantalla de matrículas.
2. Seleccionar un estudiante y un curso con cruce de horario. Mostrar el aviso y el botón desactivado.
3. Seleccionar una combinación sin cruce. Mostrar la confirmación de horario disponible y el botón habilitado.
4. Explicar que si falla la consulta, el formulario también bloquea la matrícula para no asumir que el horario está libre.

## Recorrido de Git

- Crear una rama para el cambio.
- Registrar la mejora de validación en un commit.
- Registrar esta guía de demostración en un segundo commit.
- Subir la rama y abrir un Pull Request hacia `main`, explicando el problema, el cambio y los pasos de revisión.
